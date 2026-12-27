"""Write the trained models and the held-out answers as small files the web page reads.

    python model/export.py data/dataset_minus_700_for_github.csv

One JSON per question. The browser repeats scikit-learn's arithmetic, so a
student's sentence never has to leave the page. tests/parity.mjs checks that both
give the same probabilities.
"""
import json
import sys
import warnings
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).parent))
from evaluate import OUT, split
from mistake_finder import MistakeFinder, load_real

warnings.filterwarnings("ignore")
SITE = Path(__file__).parent.parent / "docs" / "data"


def table(vectorizer, coef, start):
    """term -> [idf, weight per mistake]. Weights are centred, which softmax ignores."""
    out = {}
    for term, i in vectorizer.vocabulary_.items():
        w = coef[:, start + i]
        out[term] = [round(float(vectorizer.idf_[i]), 4)] + [round(float(x), 3) for x in w]
    return out


def main(path):
    SITE.mkdir(parents=True, exist_ok=True)
    learn, held = split(load_real(path))
    finder = MistakeFinder(answers=learn)
    parity = []
    for q, group in held.groupby("QuestionId"):
        columns, lr = finder.models[q].best_estimator_.steps[0][1], finder.models[q].best_estimator_.steps[1][1]
        words, letters = columns.named_transformers_["words"], columns.named_transformers_["letters"]
        options = list(columns.named_transformers_["option"].categories_[0])
        assert len(lr.classes_) > 2, "binary models store one row of weights; handle before exporting"
        nw, nl = len(words.vocabulary_), len(letters.vocabulary_)
        coef = lr.coef_ - lr.coef_.mean(0)
        past = learn[learn.QuestionId == q]
        prob = finder.models[q].predict_proba(group)
        (SITE / f"{q}.json").write_text(json.dumps({
            "mistakes": list(lr.classes_),
            "bias": [round(float(b), 4) for b in lr.intercept_ - lr.intercept_.mean()],
            "words": table(words, coef, 0), "letters": table(letters, coef, nw),
            "options": {o: [round(float(x), 4) for x in coef[:, nw + nl + i]] for i, o in enumerate(options)},
            "key": past.groupby("MC_Answer").label.agg(lambda s: s.mode()[0]).to_dict(),
            "learned_from": len(past),
            "answers": [{"id": int(r.rowid), "option": r.MC_Answer, "why": r.StudentExplanation, "rater": r.label}
                        for r in group.itertuples()],
        }, ensure_ascii=False, separators=(",", ":")))
        for r, p in zip(group.itertuples(), prob):
            parity.append({"q": int(q), "option": r.MC_Answer, "why": r.StudentExplanation,
                           "p": [round(float(x), 5) for x in p]})
    (OUT / "parity.json").write_text(json.dumps(parity, ensure_ascii=False))


if __name__ == "__main__":
    main(sys.argv[1])
