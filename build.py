import json
import os
from questions import loadQuestions, baseDir

outputFile = os.path.join(baseDir, "questions.js")

def checkQuestion(question):
    problems = []
    if question.text.strip() == "":
        problems.append("კითხვის ტექსტი ცარიელია")
    if len(question.options) != 4:
        problems.append("პასუხების რაოდენობა არ არის 4")
    if question.answer < 0 or question.answer >= len(question.options):
        problems.append("სწორი პასუხის ნომერი არასწორია")
    if len(set(question.options)) != len(question.options):
        problems.append("პასუხები განმეორდა")
    return problems

def checkAll(questions):
    problems = []
    texts = []
    for question in questions:
        for problem in checkQuestion(question):
            problems.append(question.text + " -> " + problem)
        if question.text in texts:
            problems.append(question.text + " -> კითხვა განმეორდა")
        texts.append(question.text)
    return problems

def buildFile():
    questions = loadQuestions()
    problems = checkAll(questions)
    if len(problems) > 0:
        for problem in problems:
            print(problem)
        return False
    data = []
    for question in questions:
        data.append(question.toDict())
    text = "const questions = " + json.dumps(data, ensure_ascii=False, indent=2) + ";\n"
    file = open(outputFile, "w", encoding="utf-8")
    file.write(text)
    file.close()
    print("დასრულდა: " + str(len(questions)) + " კითხვა ჩაიწერა ფაილში questions.js")
    return True

if __name__ == "__main__":
    buildFile()
