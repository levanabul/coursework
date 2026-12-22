import os
import shutil
import tempfile
import questions
import testing
import build

tmp = tempfile.mkdtemp()
shutil.copy(questions.questionsFile, tmp)
questions.questionsFile = os.path.join(tmp, "questions.json")
testing.resultsFile = os.path.join(tmp, "results.csv")
build.outputFile = os.path.join(tmp, "questions.js")

def testBase():
    base = questions.loadQuestions()
    assert len(base) == 24
    assert questions.getTopics(base) == ["Python", "ინფორმატიკა", "ვებ და ქსელები"]

def testGenerate():
    base = questions.loadQuestions()
    test = testing.makeTest("ლევანი", "Python", 5, base)
    assert len(test.items) == 5
    for item in test.items:
        assert item.topic == "Python"
        original = [q for q in base if q.text == item.text][0]
        assert item.options[item.answer] == original.options[original.answer]

def testScore():
    base = questions.loadQuestions()
    test = testing.makeTest("ა", "all", 10, base)
    assert testing.countScore(test) == 0
    for i in range(10):
        test.setAnswer(i, test.items[i].answer)
    assert testing.countScore(test) == 10
    assert testing.getPercent(10, 10) == 100
    assert testing.getPercent(1, 3) == 33

def testGrade():
    cases = {100: "A", 91: "A", 90: "B", 81: "B", 80: "C", 71: "C", 70: "D", 61: "D", 60: "E", 51: "E", 50: "FX", 41: "FX", 40: "F", 0: "F"}
    for percent, letter in cases.items():
        assert testing.getGrade(percent) == letter

def testSave():
    base = questions.loadQuestions()
    test = testing.makeTest("ა", "all", 5, base)
    testing.saveResult(test, 3, 60, "E")
    testing.saveResult(test, 5, 100, "A")
    rows = testing.loadResults()
    assert len(rows) == 2
    assert rows[0]["grade"] == "A"

def testTimer():
    base = questions.loadQuestions()
    test = testing.makeTest("ა", "all", 5, base)
    assert test.secondsLeft() > 0
    test.startTime -= 10 * 60
    assert test.secondsLeft() == 0

def testAdd():
    questions.addQuestion("ახალი კითხვა?", ["ა", "ბ", "გ", "დ"], 2, "ახალი თემა")
    base = questions.loadQuestions()
    assert len(base) == 25
    assert "ახალი თემა" in questions.getTopics(base)

def testCheck():
    good = questions.Question("კითხვა", ["ა", "ბ", "გ", "დ"], 1, "თემა")
    assert build.checkQuestion(good) == []
    bad = questions.Question("", ["ა", "ა", "გ"], 5, "თემა")
    assert len(build.checkQuestion(bad)) == 4
    assert len(build.checkAll([good, good])) == 1

def testBuild():
    assert build.buildFile() == True
    text = open(build.outputFile, encoding="utf-8").read()
    assert text.startswith("const questions = [")
    assert text.count('"answer"') == 25

for name, func in list(globals().items()):
    if name.startswith("test") and callable(func):
        func()
        print("OK", name)
