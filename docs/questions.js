// The 15 questions, their mistakes in plain words, and one check question per mistake.
// Each mistake: name, what it is, check question, right answer, what the mistake gives, what to teach.
// {a/b} draws a stacked fraction. Check questions and teaching steps were written for this project;
// tests/content.mjs works out every right and wrong answer again.
export const NONE = "No named misconception";

export const QUESTIONS = {
  33472: { topic: "Adding fractions", ask: "{1/3} + {2/5} =", right: "{11/15}", mistakes: {
    "Adding across": ["Added across", "Added the tops together and the bottoms together", "{1/2} + {1/4} =", "{3/4}", "{2/6}", "Draw {1/2} and {2/6} as bars of the same length. How can adding {1/4} to {1/2} make it smaller?"],
    "Denominator-only change": ["Changed only the bottoms", "Found a common denominator but left the tops as they were", "{1/4} + {2/3} =", "{11/12}", "{3/12}", "Draw {1/4}, {3/12} and {1/12} as bars. Which one is the same size as {1/4}?"],
    "Incorrect equivalent fraction addition": ["Slipped while converting", "Tried equivalent fractions and made an error converting or adding", "{3/4} + {1/6} =", "{11/12}", "twelfths with the wrong top number", "Write {3/4} = {?/12} and {1/6} = {?/12} on separate lines, then add."] } },
  89443: { topic: "Subtracting negatives", ask: "(−8) − (−5) = ☐", right: "−3", mistakes: {
    "Positive": ["“Two negatives make a positive”", "Applied the rule where it does not belong, so the answer had to be positive", "(−9) − (−4) =", "−5", "13 or 5", "Start at −9 on a number line. Taking away −4 undoes a step left. Which way do you move?"],
    "Tacking": ["Tacked the minus sign on at the end", "Worked with the plain numbers, then put a negative sign on the result", "(−7) − (−2) =", "−5", "−9", "Lay out 7 red counters for −7 and take 2 red ones away. What is left?"] } },
  31772: { topic: "Fraction of a shape", ask: "What fraction of the shape is not shaded? Give your answer in its simplest form.", figure: "triangle", right: "{1/3}", mistakes: {
    "Incomplete": ["Did not simplify", "Found a correct fraction and stopped before the simplest form", "A bar has 8 equal parts and 6 are shaded. What fraction is not shaded, in its simplest form?", "{1/4}", "{2/8}", "Redraw the bar with fewer, equal pieces so the unshaded part is one piece. How many pieces is that?"],
    "WNB": ["Compared part with part", "Counted unshaded against shaded instead of against the whole", "A bar has 5 equal parts and 2 are shaded. What fraction is not shaded?", "{3/5}", "{3/2}", "Ask what the whole is. Can {3/2} of one bar be unshaded?"] } },
  31774: { topic: "Dividing a fraction", ask: "Calculate {1/2} ÷ 6", right: "{1/12}", mistakes: {
    "FlipChange": ["Flipped the wrong number", "Turned the division into a multiplication but inverted the wrong part", "{1/3} ÷ 4 =", "{1/12}", "12 or {3/4}", "Share {1/3} of a bar between 4 people. Is each share bigger or smaller than {1/3}?"],
    "Mult": ["Multiplied instead", "Found the product of the two numbers", "{1/4} ÷ 8 =", "{1/32}", "2", "Share {1/4} of a pizza between 8 people. Could each person get 2 pizzas?"],
    "SwapDividend": ["Divided the wrong way round", "Swapped the order, dividing the second number by the first", "{1/5} ÷ 10 =", "{1/50}", "50", "Read it as “one fifth, shared between 10”. What is being shared?"] } },
  31777: { topic: "Fraction of an amount", ask: "A box contains 120 counters. The counters are red or blue. {3/5} of the counters are red. How many red counters are there?", right: "72", mistakes: {
    "Incomplete": ["Stopped after one step", "Found one share and did not go on to the answer", "{2/7} of 35 counters are red. How many are red?", "10", "5", "Draw 35 as 7 equal boxes. How many boxes does {2/7} cover?"],
    "Irrelevant": ["Used an unrelated number", "Halved, guessed or used a number that does not fit the problem", "{3/4} of 40 pencils are blue. How many are blue?", "30", "20", "Draw 40 as 4 equal boxes and colour {3/4}. What is in each box?"],
    "Wrong Fraction": ["Found the other colour", "Worked out the part that was not asked for", "48 counters are red or blue. {5/8} are red. How many are red?", "30", "18", "Draw 48 as 8 boxes, 5 red and 3 blue. Point to the part the question asks for."] } },
  31778: { topic: "Equivalent fractions", ask: "{A/10} = {9/15} What is the value of A?", right: "6", mistakes: {
    "Additive": ["Added or subtracted the same amount", "Took the same number off the top and bottom instead of scaling", "{A/6} = {10/12} What is A?", "5", "4", "Halve the top and bottom of {10/12}. Then take 6 from both instead. Which one is still the same size?"],
    "Irrelevant": ["Used an unrelated number", "Picked a number that goes into something but does not link the fractions", "{A/8} = {15/20} What is A?", "6", "a number they cannot link to one multiplier", "Simplify {15/20} first, then scale it to eighths."],
    "WNB": ["Copied the top across", "Treated tops and bottoms as separate whole numbers", "{A/4} = {6/8} What is A?", "3", "6", "Draw {6/8} and {6/4}. Are they the same size?"] } },
  32829: { topic: "Solving an equation", ask: "2y = 24 What is the value of y?", right: "12", mistakes: {
    "Adding terms": ["Read 2y as 2 + y", "Subtracted to find the letter", "5n = 35 What is n?", "7", "30", "Write 5n as n + n + n + n + n = 35. What does each n have to be?"],
    "Inverse operation": ["Multiplied instead of dividing", "Used the wrong inverse operation", "3m = 18 What is m?", "6", "54", "Put 54 back in for m. Does 3 × 54 make 18?"],
    "Not variable": ["Read the letter as a missing digit", "Saw 2y as twenty-something", "4k = 48 What is k?", "12", "8", "Put 8 back in for k. Does 4 × 8 make 48?"] } },
  32833: { topic: "Fraction times a whole number", ask: "Calculate {2/3} × 5", right: "3{1/3}", mistakes: {
    "Duplication": ["Multiplied top and bottom", "Multiplied both parts of the fraction by the whole number", "{3/4} × 3 =", "2{1/4}", "{9/12}", "Write {3/4} + {3/4} + {3/4}. Do the pieces change size?"],
    "Inversion": ["Multiplied only the bottom", "Worked as if dividing", "{2/5} × 4 =", "1{3/5}", "{2/20}", "Draw {2/5} four times. Is the total more or less than {2/5}?"],
    "Wrong Operation": ["Added instead", "Used a different operation", "{1/4} × 3 =", "{3/4}", "3{1/4}", "Read it as “three lots of {1/4}” and draw it."] } },
  32835: { topic: "Comparing decimals", ask: "Which number is the greatest?", right: "6.2", mistakes: {
    "Ignores zeroes": ["Skipped the zeros", "Read the decimal digits as if the zeros were not there", "Which is greater, 3.4 or 3.052?", "3.4", "3.052", "Put 3.4 and 3.052 in a place value table. Which has more tenths?"],
    "Longer is bigger": ["Longer means bigger", "Thought more digits make a bigger number", "Which is greater, 5.3 or 5.127?", "5.3", "5.127", "Write 5.3 as 5.300 and compare it with 5.127."],
    "Shorter is bigger": ["Shorter means bigger", "Thought fewer digits make a bigger number", "Which is greater, 2.1 or 2.35?", "2.35", "2.1", "Write 2.1 as 2.10 and compare it with 2.35."],
    "Whole numbers larger": ["Whole numbers win", "Thought a whole number beats any decimal", "Which is greater, 4 or 4.08?", "4.08", "4", "Mark 4 and 4.08 on a number line. Which is further right?"] } },
  33471: { topic: "The other part", ask: "A bag contains 24 yellow and green balls. {3/8} of the balls are yellow. How many of the balls are green?", right: "15", mistakes: {
    "Incomplete": ["Stopped after one step", "Found one share and did not go on", "30 balls are red or blue. {2/5} are red. How many are blue?", "18", "6", "Draw 30 as 5 boxes of 6 and colour 2 red. What is left for blue?"],
    "Wrong fraction": ["Found the other colour", "Worked out yellow instead of green", "28 balls are red or blue. {3/7} are red. How many are blue?", "16", "12", "Draw 28 as 7 boxes, 3 of them red. Point to the part the question asks for."] } },
  33474: { topic: "Fraction of a fraction", ask: "Sally has {2/3} of a whole cake in the fridge. Robert eats {1/3} of this piece. What fraction of the whole cake has Robert eaten? Choose the number sentence that would solve the word problem.", right: "{1/3} × {2/3}", mistakes: {
    "Division": ["Read “of” as dividing", "Thought taking a fraction of an amount means dividing", "{3/4} of a pizza is left. Mia eats {1/2} of it. Which number sentence?", "{1/2} × {3/4}", "{3/4} ÷ {1/2}", "Draw {3/4} of a pizza and shade half of that. Did Mia get more or less than {3/4}?"],
    "Subtraction": ["Read “eats” as taking away", "Subtracted the fractions", "{4/5} of a bottle is left. Sam drinks {1/4} of it. Which number sentence?", "{1/4} × {4/5}", "{4/5} − {1/4}", "Draw {4/5} of a bottle and split that part into 4. Is Sam’s share {1/4} of a full bottle, or of what was there?"] } },
  76870: { topic: "Regular polygons", ask: "This is part of a regular polygon. How many sides does it have?", figure: "angle", right: "10", mistakes: {
    "Definition": ["Unsure what “regular” means", "Matched the picture to a shape they know", "Which is a regular polygon, a square or a 2 cm by 5 cm rectangle?", "the square", "the rectangle, or both", "Sort a square, a rhombus and a rectangle by equal sides and equal angles. Which has both?"],
    "Interior": ["Used the inside angle as the outside one", "Divided 360 by the interior angle", "Each interior angle of a regular polygon is 120°. How many sides?", "6", "3", "Walk round a hexagon. How far do you turn at each corner, and what do the turns add up to?"],
    "Unknowable": ["Said it cannot be known", "Thought one angle is not enough", "Each interior angle of a regular polygon is 135°. Can you tell how many sides it has?", "yes, 8", "not enough information", "Find the outside angle that goes with 135°. How many of those turns make 360°?"] } },
  91695: { topic: "Growing patterns", ask: "Dots have been arranged in these patterns. How many dots would there be in Pattern 6?", figure: "dots", right: "26", mistakes: {
    "Firstterm": ["Multiplied the first pattern", "Took Pattern 1 times the pattern number", "Patterns 1 to 4 have 5, 8, 11 and 14 dots. How many in Pattern 7?", "23", "35", "Write out Patterns 1 to 4. Does Pattern 2 have twice as many dots as Pattern 1?"],
    "Wrong term": ["Stopped at the wrong pattern", "Continued correctly but gave a different pattern’s number", "Patterns 1 to 4 have 4, 9, 14 and 19 dots. How many in Pattern 6?", "29", "24", "Number each pattern as you write it. What comes at number 6?"] } },
  104665: { topic: "More people, less time", ask: "It takes 3 people a total of 192 hours to build a wall. How long would it take if 12 people built the same wall?", right: "48 hours", mistakes: {
    "Base rate": ["Stopped at a single share", "Divided by the first number of people and went no further", "2 people take 60 hours. How long would 10 people take?", "12 hours", "30 hours", "Two people for 60 hours is how many hours of work in total? Share that between 10."],
    "Multiplying by 4": ["Scaled the hours up", "Thought more people means more time", "4 people take 40 hours. How long would 8 people take?", "20 hours", "80 hours", "If more people help, should the job take more hours or fewer?"] } },
  109465: { topic: "Likelihood", ask: "The probability of an event occurring is 0.9. Which of the following most accurately describes the likelihood of the event occurring?", right: "Likely", mistakes: {
    "Certainty": ["Took 0.9 as certain", "Thought close to 1 means it will definitely happen", "An event has probability 0.95. Will it definitely happen?", "no", "yes", "If it happens 95 times in 100, how many times does it not happen?"],
    "Scale": ["Read 0.9 as small", "Misread the 0 to 1 scale", "Which is more likely, probability 0.8 or 0.3?", "0.8", "0.3", "Mark 0, 0.5 and 1 on a line as impossible, even and certain. Where do 0.8 and 0.3 go?"] } },
};
