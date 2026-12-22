import csv
import os
import random
import time
from questions import Question, baseDir

resultsFile = os.path.join(baseDir, "results.csv")
scale = [(91, "A"), (81, "B"), (71, "C"), (61, "D"), (51, "E"), (41, "FX")]

class Test:
    def __init__(self, name, topic, items, minutes):
        self.name = name
        self.topic = topic
        self.items = items
        self.answers = [None] * len(items)
        self.minutes = minutes
        self.startTime = time.time()
        self.finished = False

    def setAnswer(self, index, choice):
        self.answers[index] = choice

    def answeredCount(self):
        count = 0
        for answer in self.answers:
            if answer is not None:
                count += 1
        return count

    def secondsLeft(self):
        left = self.minutes * 60 - (time.time() - self.startTime)
        return max(0, int(left))

def shuffleOptions(question):
    order = list(range(len(question.options)))
    random.shuffle(order)
    newOptions = []
    for i in order:
        newOptions.append(question.options[i])
    newAnswer = order.index(question.answer)
    return Question(question.text, newOptions, newAnswer, question.topic)

def makeTest(name, topic, count, base):
    pool = []
    for question in base:
        if topic == "all" or question.topic == topic:
            pool.append(question)
    chosen = random.sample(pool, min(count, len(pool)))
    items = list(map(shuffleOptions, chosen))
    return Test(name, topic, items, len(items))

def isCorrect(question, choice):
    return question.check(choice)

def countScore(test):
    return sum(map(isCorrect, test.items, test.answers))

def getPercent(score, total):
    if total == 0:
        return 0
    return round(score * 100 / total)

def getGrade(percent):
    for limit, letter in scale:
        if percent >= limit:
            return letter
    return "F"

def saveResult(test, score, percent, grade):
    isNew = not os.path.exists(resultsFile)
    file = open(resultsFile, "a", newline="", encoding="utf-8-sig")
    writer = csv.writer(file)
    if isNew:
        writer.writerow(["name", "topic", "score", "total", "percent", "grade", "date"])
    date = time.strftime("%d.%m.%Y %H:%M")
    writer.writerow([test.name, test.topic, score, len(test.items), percent, grade, date])
    file.close()

def loadResults():
    if not os.path.exists(resultsFile):
        return []
    file = open(resultsFile, newline="", encoding="utf-8-sig")
    rows = list(csv.DictReader(file))
    file.close()
    rows.reverse()
    return rows
