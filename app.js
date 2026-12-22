const scale = [[91, "A"], [81, "B"], [71, "C"], [61, "D"], [51, "E"], [41, "FX"]];
let test = null;
let currentIndex = 0;
let timerId = null;

function $(id) {
  return document.getElementById(id);
}

function makeElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) {
    element.className = className;
  }
  if (text !== undefined) {
    element.textContent = text;
  }
  return element;
}

function showView(name) {
  const views = document.querySelectorAll(".view");
  for (let i = 0; i < views.length; i++) {
    views[i].classList.remove("active");
  }
  $(name).classList.add("active");
}

function loadList(key) {
  try {
    return JSON.parse(localStorage.getItem(key)) || [];
  } catch (error) {
    return [];
  }
}

function saveList(key, list) {
  try {
    localStorage.setItem(key, JSON.stringify(list));
  } catch (error) {
    console.log("შენახვა ვერ მოხერხდა");
  }
}

function getQuestions() {
  return questions.concat(loadList("customQuestions"));
}

function getTopics() {
  const all = getQuestions();
  const topics = [];
  for (let i = 0; i < all.length; i++) {
    if (!topics.includes(all[i].topic)) {
      topics.push(all[i].topic);
    }
  }
  return topics;
}

function shuffleList(list) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const temp = list[i];
    list[i] = list[j];
    list[j] = temp;
  }
}

function shuffleOptions(question) {
  const order = [];
  for (let i = 0; i < question.options.length; i++) {
    order.push(i);
  }
  shuffleList(order);
  const newOptions = [];
  for (let i = 0; i < order.length; i++) {
    newOptions.push(question.options[order[i]]);
  }
  return {
    topic: question.topic,
    text: question.text,
    options: newOptions,
    answer: order.indexOf(question.answer)
  };
}

function makeTest(name, topic, count) {
  const all = getQuestions();
  const pool = [];
  for (let i = 0; i < all.length; i++) {
    if (topic === "all" || all[i].topic === topic) {
      pool.push(all[i]);
    }
  }
  shuffleList(pool);
  const chosen = pool.slice(0, Math.min(count, pool.length));
  const items = [];
  const answers = [];
  for (let i = 0; i < chosen.length; i++) {
    items.push(shuffleOptions(chosen[i]));
    answers.push(null);
  }
  return {
    name: name,
    topic: topic,
    items: items,
    answers: answers,
    minutes: items.length,
    startTime: Date.now(),
    finished: false
  };
}

function countScore(currentTest) {
  let score = 0;
  for (let i = 0; i < currentTest.items.length; i++) {
    if (currentTest.answers[i] === currentTest.items[i].answer) {
      score += 1;
    }
  }
  return score;
}

function getPercent(score, total) {
  if (total === 0) {
    return 0;
  }
  return Math.round(score * 100 / total);
}

function getGrade(percent) {
  for (let i = 0; i < scale.length; i++) {
    if (percent >= scale[i][0]) {
      return scale[i][1];
    }
  }
  return "F";
}

function answeredCount() {
  let count = 0;
  for (let i = 0; i < test.answers.length; i++) {
    if (test.answers[i] !== null) {
      count += 1;
    }
  }
  return count;
}

function secondsLeft() {
  const left = test.minutes * 60 - (Date.now() - test.startTime) / 1000;
  return Math.max(0, Math.floor(left));
}

function twoDigits(number) {
  return String(number).padStart(2, "0");
}

function fillTopicSelects() {
  const topics = getTopics();
  const startSelect = $("topicSelect");
  const addSelect = $("addTopicSelect");
  startSelect.innerHTML = "";
  addSelect.innerHTML = "";
  startSelect.appendChild(new Option("ყველა თემა", "all"));
  for (let i = 0; i < topics.length; i++) {
    startSelect.appendChild(new Option(topics[i], topics[i]));
    addSelect.appendChild(new Option(topics[i], topics[i]));
  }
}

function showStart() {
  fillTopicSelects();
  showView("startView");
}

function startTest(event) {
  event.preventDefault();
  const name = $("nameInput").value.trim();
  const topic = $("topicSelect").value;
  const count = Number($("countSelect").value);
  test = makeTest(name, topic, count);
  if (test.items.length === 0) {
    alert("ამ თემაში კითხვები არ არის");
    return;
  }
  startTimer();
  showQuestion(0);
}

function startTimer() {
  clearInterval(timerId);
  updateTimer();
  timerId = setInterval(updateTimer, 1000);
}

function updateTimer() {
  const left = secondsLeft();
  $("timerText").textContent = twoDigits(Math.floor(left / 60)) + ":" + twoDigits(left % 60);
  if (left === 0 && !test.finished) {
    finishTest();
  }
}

function updateProgress() {
  $("progress").max = test.items.length;
  $("progress").value = currentIndex + 1;
}

function chooseAnswer(choice) {
  test.answers[currentIndex] = choice;
  updateProgress();
}

function showQuestion(index) {
  currentIndex = index;
  const item = test.items[index];
  $("topicTag").textContent = item.topic;
  $("countText").textContent = "კითხვა " + (index + 1) + " / " + test.items.length;
  $("questionText").textContent = item.text;
  updateProgress();

  const box = $("options");
  box.innerHTML = "";
  for (let i = 0; i < item.options.length; i++) {
    const row = makeElement("div", "option");
    const radio = document.createElement("input");
    radio.type = "radio";
    radio.name = "choice";
    radio.id = "option" + i;
    radio.checked = test.answers[index] === i;
    radio.onchange = function () {
      chooseAnswer(i);
    };
    const label = document.createElement("label");
    label.htmlFor = "option" + i;
    label.appendChild(makeElement("span", "letter", "ABCD"[i]));
    label.appendChild(document.createTextNode(item.options[i]));
    row.appendChild(radio);
    row.appendChild(label);
    box.appendChild(row);
  }

  $("prevButton").disabled = index === 0;
  if (index === test.items.length - 1) {
    $("nextButton").textContent = "დასრულება";
  } else {
    $("nextButton").textContent = "შემდეგი";
  }
  showView("questionView");
}

function goNext() {
  if (currentIndex === test.items.length - 1) {
    showConfirm();
  } else {
    showQuestion(currentIndex + 1);
  }
}

function showConfirm() {
  const left = test.items.length - answeredCount();
  if (left === 0) {
    $("confirmText").textContent = "ყველა კითხვას უპასუხე.";
  } else {
    $("confirmText").textContent = "უპასუხო კითხვების რაოდენობა: " + left;
  }
  showView("confirmView");
}

function saveResult() {
  const now = new Date();
  const date = twoDigits(now.getDate()) + "." + twoDigits(now.getMonth() + 1) + "." + now.getFullYear() +
    " " + twoDigits(now.getHours()) + ":" + twoDigits(now.getMinutes());
  const results = loadList("results");
  results.unshift({
    name: test.name,
    topic: test.topic === "all" ? "ყველა თემა" : test.topic,
    score: test.score,
    total: test.items.length,
    percent: test.percent,
    grade: test.grade,
    date: date
  });
  saveList("results", results);
}

function finishTest() {
  if (test.finished) {
    return;
  }
  test.finished = true;
  clearInterval(timerId);
  test.score = countScore(test);
  test.percent = getPercent(test.score, test.items.length);
  test.grade = getGrade(test.percent);
  saveResult();
  showResult();
}

function showResult() {
  $("resultCard").className = test.percent >= 51 ? "card result pass" : "card result fail";
  $("ringText").textContent = test.percent + "%";
  $("resultName").textContent = test.name;
  $("resultScore").textContent = "სწორია " + test.score + " პასუხი " + test.items.length + "-დან";
  $("resultGrade").textContent = test.grade;

  const review = $("review");
  review.innerHTML = "";
  for (let i = 0; i < test.items.length; i++) {
    const item = test.items[i];
    const answer = test.answers[i];
    const isRight = answer === item.answer;
    const article = makeElement("article", isRight ? "review right" : "review wrong");
    article.appendChild(makeElement("h3", "", (i + 1) + ". " + item.text));
    const mine = answer === null ? "პასუხი არ გაგიცია" : item.options[answer];
    const mineLine = makeElement("p", "", "შენი პასუხი: ");
    mineLine.appendChild(makeElement("b", "", mine));
    article.appendChild(mineLine);
    article.appendChild(makeElement("p", "status", isRight ? "სწორია" : "არასწორია"));
    if (!isRight) {
      const rightLine = makeElement("p", "", "სწორი პასუხი: ");
      rightLine.appendChild(makeElement("b", "", item.options[item.answer]));
      article.appendChild(rightLine);
    }
    review.appendChild(article);
  }
  showView("resultView");
}

function showResults() {
  const rows = loadList("results");
  const body = $("resultsBody");
  body.innerHTML = "";
  if (rows.length === 0) {
    const tr = makeElement("tr");
    const td = makeElement("td", "", "ჯერ შედეგები არ არის");
    td.colSpan = 6;
    tr.appendChild(td);
    body.appendChild(tr);
  }
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    const tr = makeElement("tr");
    const values = [row.name, row.topic, row.score + "/" + row.total, row.percent + "%", row.grade, row.date];
    for (let j = 0; j < values.length; j++) {
      tr.appendChild(makeElement("td", "", values[j]));
    }
    body.appendChild(tr);
  }
  showView("resultsView");
}

function showAdd() {
  fillTopicSelects();
  $("addMessage").hidden = true;
  showView("addView");
}

function addQuestion(event) {
  event.preventDefault();
  let topic = $("newTopic").value.trim();
  if (topic === "") {
    topic = $("addTopicSelect").value;
  }
  const options = [];
  for (let i = 0; i < 4; i++) {
    options.push($("newOption" + i).value.trim());
  }
  const answer = Number(document.querySelector("input[name=correct]:checked").value);
  const list = loadList("customQuestions");
  list.push({ topic: topic, text: $("newText").value.trim(), options: options, answer: answer });
  saveList("customQuestions", list);
  $("addForm").reset();
  fillTopicSelects();
  $("addMessage").textContent = "კითხვა დაემატა!";
  $("addMessage").hidden = false;
}

$("navStart").onclick = showStart;
$("navAdd").onclick = showAdd;
$("navResults").onclick = showResults;
$("startForm").onsubmit = startTest;
$("addForm").onsubmit = addQuestion;
$("prevButton").onclick = function () {
  showQuestion(currentIndex - 1);
};
$("nextButton").onclick = goNext;
$("backButton").onclick = function () {
  showQuestion(currentIndex);
};
$("finishButton").onclick = finishTest;
$("againButton").onclick = showStart;

showStart();
