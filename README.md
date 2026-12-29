# Ask Why

Same wrong answer, different reasons. Sorts a maths class by what students wrote, so the teacher can plan a next step for each group. Built for ConstructEd 2026.

![23 answers of 3/8 sorted into three groups by the reason each student gave](docs/screenshot.png)

Demo: https://aquatichan.github.io/ask-why/

An answer key gives everyone who picked the same wrong option the same mistake. On 282 real answers where trained raters found no mistake in the reason, the key named one anyway 140 times and Ask Why 62 times. Over all 639 held-out answers the key was wrong on 201 and Ask Why on 125. When the reason does show a mistake, Ask Why is no better than the key (63 wrong against 61, of 357).

It covers 15 questions, matches words so it can miss a "not", should not be used for grading, and has not been tried in a classroom.

Open `docs/` with any static server, for example `python3 -m http.server -d docs`. Nothing is installed and nothing typed into the page leaves it.

## Repeat the numbers

Download `dataset_minus_700_for_github.csv` from [the MIME dataset](https://github.com/scrosseye/mime_dataset) (commit 5679ec02) into `data/`.

```sh
pip install scikit-learn pandas
python model/evaluate.py data/dataset_minus_700_for_github.csv   # results/summary.json
python model/simple_rules.py data/dataset_minus_700_for_github.csv   # the no-model rules
python model/export.py data/dataset_minus_700_for_github.csv     # docs/data/
node tests/parity.mjs     # browser and Python agree on 639 answers
node tests/content.mjs    # every check question worked out again
node tests/click.mjs http://localhost:8000/   # needs Playwright
```

## Credit and licence

Student answers, rater codes and anything derived from them (`docs/data/`, `results/`) come from MIME: Rittle-Johnson, Adler, Durkin, Burleigh, King and Crossley, "Detecting Math Misconceptions: An AI Benchmark Dataset", AIME-Con 2025. CC BY-NC 4.0, so credit is required and commercial use is not allowed. Fonts are Schibsted Grotesk and Shantell Sans, both under the SIL Open Font License.

Built with Claude (idea testing, code, interface and text). A first idea that failed used Qwen3-4B. The app calls no AI service.
