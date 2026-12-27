"""ConstructEd mistake finder: names the likely mistake behind a wrong math answer.

Learns from rater-coded past answers in the MIME dataset (CC BY-NC 4.0),
github.com/scrosseye/mime_dataset, file dataset_minus_700_for_github.csv.
Works only for the 15 questions in that file.

    finder = MistakeFinder("dataset_minus_700_for_github.csv")
    finder.guess(33472, r"\\( \\frac{3}{8} \\)", "i added the tops and the bottoms")
    -> [("Adding across", 0.9), ...]

Run this file with the CSV path to repeat the test in CONSTRUCTED-RESULTS.md.
"""
import sys

import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import GridSearchCV, StratifiedKFold
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import OneHotEncoder

NO_NAMED_MISTAKE = "No named misconception"
MIN_EXAMPLES = 5


def load_real(path):
    """All answers written by real students. Computer-made rows are dropped."""
    rows = pd.read_csv(path, keep_default_na=False)
    return rows[rows.Source == "real"]


def wrong_answers(rows):
    wrong = rows[rows.Category.str.startswith("False")].copy()
    wrong["label"] = wrong.FinalCode.where(
        ~wrong.FinalCode.isin(["Neither", "Correct"]), NO_NAMED_MISTAKE
    )
    return wrong


def build_model():
    features = ColumnTransformer([
        ("words", TfidfVectorizer(ngram_range=(1, 2), sublinear_tf=True, min_df=2), "StudentExplanation"),
        ("letters", TfidfVectorizer(analyzer="char_wb", ngram_range=(2, 5), sublinear_tf=True, min_df=3), "StudentExplanation"),
        ("option", OneHotEncoder(handle_unknown="ignore"), ["MC_Answer"]),
    ])
    return GridSearchCV(
        make_pipeline(features, LogisticRegression(max_iter=2000)),
        {"logisticregression__C": [1, 3, 10, 30]},
        cv=StratifiedKFold(5, shuffle=True, random_state=0),
        n_jobs=-1,
    )


class MistakeFinder:
    def __init__(self, path=None, answers=None):
        answers = wrong_answers(load_real(path)) if answers is None else answers
        self.models = {}
        for question, group in answers.groupby("QuestionId"):
            common = group.label.map(group.label.value_counts()) >= MIN_EXAMPLES
            self.models[question] = build_model().fit(group[common], group.label[common])

    def guess(self, question, option, reason, top=3):
        """Ranked (mistake, probability) pairs. `option` must match the dataset's text."""
        row = pd.DataFrame({"StudentExplanation": [reason], "MC_Answer": [option]})
        model = self.models[question]
        ranked = sorted(zip(model.classes_, model.predict_proba(row)[0]), key=lambda p: -p[1])
        return [(name, float(p)) for name, p in ranked[:top]]


def main(path):
    real = load_real(path)
    answers = wrong_answers(real)
    learn = answers[answers.split != "test"]
    seen_students = set(real[real.split != "test"].UserId)
    test = answers[(answers.split == "test") & ~answers.UserId.isin(seen_students)]
    finder = MistakeFinder(answers=learn)
    rows = []
    for question, group in test.groupby("QuestionId"):
        past = learn[learn.QuestionId == question]
        key = past.groupby("MC_Answer").label.agg(lambda s: s.mode()[0])
        rows.append({
            "question": question,
            "answers": len(group),
            "finder_wrong": (finder.models[question].predict(group) != group.label).mean(),
            "answer_key_wrong": (group.MC_Answer.map(key) != group.label).mean(),
        })
    table = pd.DataFrame(rows).set_index("question")
    print(table.round(3).to_string())
    mean = table[["finder_wrong", "answer_key_wrong"]].mean()
    print(mean.round(3).to_string())
    print("errors removed vs answer key:", round(1 - mean.finder_wrong / mean.answer_key_wrong, 3))


if __name__ == "__main__":
    main(sys.argv[1])
