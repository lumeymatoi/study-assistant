const textInput = document.getElementById("text");
const button = document.getElementById("generate");
const result = document.getElementById("result");

// Resumo
button.addEventListener("click", async () => {
  button.disabled = true;
  result.textContent = t("loading");

  const res = await fetch("/generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text: textInput.value, lang: langSelect.value }),
  });

  const data = await res.json();
  result.textContent = res.ok ? data.result : data.error;
  button.disabled = false;
});

// Quiz
const quizButton = document.getElementById("quizButton");

quizButton.addEventListener("click", async () => {
  quizButton.disabled = true;
  result.textContent = t("creating");

  const res = await fetch("/quiz", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      text: textInput.value,
      count: document.getElementById("count").value,
      difficulty: document.getElementById("difficulty").value,
      lang: langSelect.value,
    }),
  });
  const data = await res.json();
  quizButton.disabled = false;

  if (!res.ok) {
    result.textContent = data.error;
    return;
  }
  showQuiz(data.questions);
});

function showQuiz(questions) {
  result.textContent = "";

  questions.forEach((q, i) => {
    const title = document.createElement("p");
    title.textContent = `${i + 1}. ${q.question}`;
    result.append(title);

    q.options.forEach((option, j) => {
      const label = document.createElement("label");
      const radio = document.createElement("input");
      radio.type = "radio";
      radio.name = `question${i}`;
      radio.value = j;
      label.style.display = "block";
      label.append(radio, ` ${option}`);
      result.append(label);
    });

    const explanation = document.createElement("p");
    explanation.id = `explanation${i}`;
    explanation.hidden = true;
    explanation.textContent = `💡 ${q.explanation}`;
    result.append(explanation);
  });

  const check = document.createElement("button");
  check.textContent = t("check");
  const score = document.createElement("p");

  check.onclick = () => {
    let points = 0;
    questions.forEach((q, i) => {
      const radios = document.querySelectorAll(`input[name="question${i}"]`);
      const right = radios[q.answer].checked;
      document.getElementById(`explanation${i}`).hidden = right;
      radios.forEach((radio, j) => {
        const label = radio.parentElement;
        label.className = "";
        if (j === q.answer) label.className = "correct";
        else if (radio.checked) label.className = "wrong";
      });
      if (right) points++;
    });
    score.textContent = `${t("score")}: ${points}/${questions.length}`;
  };

  const cards = document.createElement("button");
  cards.textContent = t("cards");
  cards.onclick = () => showFlashcards(questions);

  result.append(check, score, cards);
}

// Flashcards
function showFlashcards(questions) {
  result.textContent = "";

  questions.forEach((q) => {
    const card = document.createElement("div");
    card.className = "card";
    card.textContent = q.question;

    card.onclick = () => {
      const flipped = card.classList.toggle("flipped");
      card.textContent = flipped ? q.options[q.answer] : q.question;
    };

    result.append(card);
  });

  const back = document.createElement("button");
  back.textContent = t("back");
  back.onclick = () => showQuiz(questions);
  result.append(back);
}

// Copiar
const copyButton = document.getElementById("copy");

copyButton.addEventListener("click", async () => {
  if (!result.innerText.trim()) return;

  await navigator.clipboard.writeText(result.innerText);
  copyButton.textContent = t("copied");
  setTimeout(() => (copyButton.textContent = t("copy")), 2000);
});

// PDF
document.getElementById("pdf").addEventListener("change", async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  result.textContent = t("reading");

  const res = await fetch("/pdf", {
    method: "POST",
    headers: { "Content-Type": "application/pdf" },
    body: file,
  });
  if (!res.ok) {
    result.textContent = res.status === 413 ? t("large") : (await res.json()).error;
    return;
  }

  const data = await res.json();
  textInput.value = data.text;
  result.textContent = data.cut ? t("cut") : t("loaded");
});