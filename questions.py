import json
import os

baseDir = os.path.dirname(os.path.abspath(__file__))
questionsFile = os.path.join(baseDir, "questions.json")

class Question:
    def __init__(self, text, options, answer, topic):
        self.text = text
        self.options = options
        self.answer = answer
        self.topic = topic

    def check(self, choice):
        return choice == self.answer

    def toDict(self):
        return {"topic": self.topic, "text": self.text, "options": self.options, "answer": self.answer}

def loadQuestions():
    file = open(questionsFile, encoding="utf-8")
    data = json.load(file)
    file.close()
    questions = []
    for item in data:
        questions.append(Question(item["text"], item["options"], item["answer"], item["topic"]))
    return questions

def saveQuestions(questions):
    data = []
    for question in questions:
        data.append(question.toDict())
    file = open(questionsFile, "w", encoding="utf-8")
    json.dump(data, file, ensure_ascii=False, indent=2)
    file.close()

def addQuestion(text, options, answer, topic):
    questions = loadQuestions()
    questions.append(Question(text, options, answer, topic))
    saveQuestions(questions)

def getTopics(questions):
    topics = []
    for question in questions:
        if question.topic not in topics:
            topics.append(question.topic)
    return topics
