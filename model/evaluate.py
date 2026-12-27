"""Every number the entry quotes, from one command.

    python model/evaluate.py data/dataset_minus_700_for_github.csv

The refusal cutoff and the learning curve use only the learning answers (train and
validation splits). The held-out students are scored with the model from the
original locked test, so nothing here was tuned on them.
"""
import json
import sys
import warnings
from pathlib import Path

import numpy as np
import pandas as pd
from sklearn.model_selection import StratifiedKFold, cross_val_predict

sys.path.insert(0, str(Path(__file__).parent))
from mistake_finder import (MIN_EXAMPLES, NO_NAMED_MISTAKE, MistakeFinder,
                            build_model, load_real, wrong_answers)

warnings.filterwarnings("ignore")
OUT = Path(__file__).parent.parent / "results"
TARGET_ERROR = 0.10   # refuse until at most 1 in 10 of the answers it sorts are wrong
SIZES = [25, 50, 100, 200, 400]


def split(real):
    answers = wrong_answers(real)
    learn = answers[answers.split != "test"]
    seen = set(real[real.split != "test"].UserId)
    held = answers[(answers.split == "test") & ~answers.UserId.isin(seen)].copy()
    return learn, held


def common_only(group):
    return group[group.label.map(group.label.value_counts()) >= MIN_EXAMPLES]


def out_of_fold(learn, finder):
    """Confidence and correctness on learning answers the fold's model did not see."""
    parts = []
    for q, group in learn.groupby("QuestionId"):
        group = common_only(group)
        best = finder.models[q].best_estimator_
        prob = cross_val_predict(best, group, group.label, method="predict_proba",
                                 cv=StratifiedKFold(5, shuffle=True, random_state=1))
        parts.append(pd.DataFrame({
            "q": q, "confidence": prob.max(1),
            "wrong": best.classes_[prob.argmax(1)] != group.label.values}))
    return pd.concat(parts)


def pick_cutoff(oof):
    for cutoff in np.arange(0.30, 1.0, 0.01):
        kept = oof[oof.confidence >= cutoff]
        if kept.wrong.mean() <= TARGET_ERROR:
            return round(float(cutoff), 2)
    raise SystemExit("no cutoff reaches the target")


def learning_curve(learn, finder, repeats=5):
    """Error with only n coded answers per question, on learning answers left out."""
    rows = []
    for q, group in learn.groupby("QuestionId"):
        if len(group) < 600:
            continue
        for r in range(repeats):
            mixed = group.sample(frac=1, random_state=r)
            check, pool = mixed[:200], mixed[200:]
            for n in SIZES:
                few = pool[:n]
                few = few[few.label.map(few.label.value_counts()) >= 2]
                model = build_model().estimator.set_params(
                    **finder.models[q].best_params_).fit(few, few.label)
                key = few.groupby("MC_Answer").label.agg(lambda s: s.mode()[0])
                guess = check.MC_Answer.map(key).fillna(few.label.mode()[0])
                rows.append((q, n, (model.predict(check) != check.label).mean(),
                             (guess != check.label).mean()))
    return pd.DataFrame(rows, columns=["q", "n", "finder", "key"])


def main(path):
    OUT.mkdir(exist_ok=True)
    real = load_real(path)
    learn, held = split(real)
    finder = MistakeFinder(answers=learn)

    held["guess"], held["confidence"], held["key"] = "", 0.0, ""
    for q, group in held.groupby("QuestionId"):
        model, past = finder.models[q], learn[learn.QuestionId == q]
        prob = model.predict_proba(group)
        held.loc[group.index, "guess"] = model.classes_[prob.argmax(1)]
        held.loc[group.index, "confidence"] = prob.max(1)
        key = past.groupby("MC_Answer").label.agg(lambda s: s.mode()[0])
        held.loc[group.index, "key"] = group.MC_Answer.map(key)
    held["finder_wrong"] = held.guess != held.label
    held["key_wrong"] = held["key"] != held.label

    oof = out_of_fold(learn, finder)
    cutoff = pick_cutoff(oof)
    kept = held[held.confidence >= cutoff]
    named = held[held.label != NO_NAMED_MISTAKE]
    unnamed = held[held.label == NO_NAMED_MISTAKE]
    top = learn.groupby(["QuestionId", "MC_Answer"]).label.agg(lambda s: (s != s.mode()[0]).sum()).sum()
    curve = learning_curve(learn, finder)

    # resample questions, then students inside each, as in the original test
    rng = np.random.default_rng(0)
    by_q = [g[["finder_wrong", "key_wrong"]].to_numpy(float) for _, g in held.groupby("QuestionId")]
    cuts = []
    for _ in range(2000):
        means = np.array([by_q[i][rng.integers(len(by_q[i]), size=len(by_q[i]))].mean(0)
                          for i in rng.integers(len(by_q), size=len(by_q))]).mean(0)
        cuts.append(1 - means[0] / means[1])

    per_q = held.groupby("QuestionId")[["finder_wrong", "key_wrong"]].mean()
    out = {
        "learning_answers": len(learn), "learning_students": int(learn.UserId.nunique()),
        "held_out_answers": len(held), "held_out_students": int(held.UserId.nunique()),
        "finder_wrong": int(held.finder_wrong.sum()), "key_wrong": int(held.key_wrong.sum()),
        "finder_avg_per_question": round(per_q.finder_wrong.mean(), 4),
        "key_avg_per_question": round(per_q.key_wrong.mean(), 4),
        "reduction": round(1 - per_q.finder_wrong.mean() / per_q.key_wrong.mean(), 4),
        "reduction_ci": [round(float(x), 3) for x in np.percentile(cuts, [2.5, 97.5])],
        "refusal": {"cutoff": cutoff, "practice_answered": round(float((oof.confidence >= cutoff).mean()), 4),
                    "answered": len(kept), "answered_wrong": int(kept.finder_wrong.sum()),
                    "key_wrong_on_same": int(kept.key_wrong.sum()),
                    "left_for_teacher": len(held) - len(kept)},
        "rater_named_a_mistake": {"answers": len(named), "finder_wrong": int(named.finder_wrong.sum()),
                                  "key_wrong": int(named.key_wrong.sum())},
        "rater_named_none": {"answers": len(unnamed), "finder_wrong": int(unnamed.finder_wrong.sum()),
                             "key_wrong": int(unnamed.key_wrong.sum())},
        "same_option_different_reason": {"answers": len(learn), "not_the_most_common_code": int(top)},
        "learning_curve": {int(n): {k: round(float(v), 4) for k, v in row.items()}
                           for n, row in curve.groupby(["q", "n"])[["finder", "key"]].mean()
                           .groupby("n").mean().iterrows()},
        "learning_curve_questions": int(curve.q.nunique()),
    }
    (OUT / "summary.json").write_text(json.dumps(out, indent=1))
    held[["rowid", "QuestionId", "MC_Answer", "label", "guess", "confidence", "key",
          "finder_wrong", "key_wrong"]].round({"confidence": 4}).to_csv(OUT / "held_out_cases.csv", index=False)
    print(json.dumps(out, indent=1))


if __name__ == "__main__":
    main(sys.argv[1])
