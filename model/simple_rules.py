"""Could a rule with no model do the same job? Follow the answer key, but say "no
named mistake" when the reason has little maths in it or is short.

    python model/simple_rules.py data/dataset_minus_700_for_github.csv

Every version is scored on the learning answers. Only the best one is then scored
on the 639 held-out answers. Added after the main test, as a follow-up.
"""
import json
import re
import sys
from pathlib import Path

import pandas as pd

sys.path.insert(0, str(Path(__file__).parent))
from evaluate import OUT, split
from mistake_finder import NO_NAMED_MISTAKE, load_real

MATHS = re.compile(r"\d|\b(one|two|three|four|five|six|seven|eight|nine|ten|half|third|quarter|fifth|"
                   r"add|plus|sum|subtract|minus|take|times|multipl|divid|share|equal|numerator|denominator|"
                   r"top|bottom|fraction|simplif|common|factor|negative|positive|bigger|smaller|larger|greater|"
                   r"longer|shorter|decimal|digit|whole|zero|angle|side|regular|pattern|certain|likely|chance)", re.I)


def says_nothing(why, need_maths, min_words):
    return (need_maths and not MATHS.search(why)) or len(why.split()) < min_words


def main(path):
    learn, held = split(load_real(path))
    keys = learn.groupby(["QuestionId", "MC_Answer"]).label.agg(lambda s: s.mode()[0])

    def wrong(rows, need_maths, min_words):
        key = [keys[q, o] for q, o in zip(rows.QuestionId, rows.MC_Answer)]
        said = [NO_NAMED_MISTAKE if says_nothing(w, need_maths, min_words) else k
                for w, k in zip(rows.StudentExplanation, key)]
        return int((rows.label.values != said).sum())

    tried = {(m, n): wrong(learn, m, n) for m in (False, True) for n in range(0, 16)}
    best = min(tried, key=tried.get)
    cases = pd.read_csv(OUT / "held_out_cases.csv", keep_default_na=False).merge(
        held[["rowid", "QuestionId", "StudentExplanation"]], on=["rowid", "QuestionId"], validate="1:1")
    said = [NO_NAMED_MISTAKE if says_nothing(w, *best) else k for w, k in zip(cases.StudentExplanation, cases.key)]
    bad, none = cases.label != said, cases.label == NO_NAMED_MISTAKE
    out = {"rules_tried": len(tried), "needs_maths_word": best[0], "min_words": best[1],
           "learning_wrong": tried[best], "learning_answers": len(learn),
           "held_out_wrong": wrong(held, *best), "held_out_answers": len(held),
           "key_alone_held_out_wrong": wrong(held, False, 0),
           "no_mistake_wrong": int(bad[none].sum()), "named_mistake_wrong": int(bad[~none].sum()),
           "sorted_480_wrong": int(bad[cases.confidence >= 0.71].sum())}
    (OUT / "simple_rules.json").write_text(json.dumps(out, indent=1))
    print(json.dumps(out, indent=1))


if __name__ == "__main__":
    main(sys.argv[1])
