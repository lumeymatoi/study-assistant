const texts = {
  en: {
    title: "Study Assistant", placeholder: "Paste your text here...",
    generate: "Summary", quiz: "Quiz", copy: "Copy", copied: "Copied!",
    easy: "Easy", medium: "Medium", hard: "Hard",
    q5: "5 questions", q10: "10 questions",
    loading: "Loading...", creating: "Creating quiz...",
    check: "Check answers", score: "Score",
    cards: "Flashcards", back: "Back to quiz",
    reading: "Reading PDF...", loaded: "PDF loaded!",
    cut: "Only the first 8000 characters were used.",
    large: "PDF is larger than 5 MB",
  },
  pt: {
    title: "Assistente de Estudos", placeholder: "Cole seu texto aqui...",
    generate: "Resumo", quiz: "Quiz", copy: "Copiar", copied: "Copiado!",
    easy: "Fácil", medium: "Médio", hard: "Difícil",
    q5: "5 perguntas", q10: "10 perguntas",
    loading: "Carregando...", creating: "Criando quiz...",
    check: "Corrigir", score: "Pontuação",
    cards: "Flashcards", back: "Voltar ao quiz",
    reading: "Lendo PDF...", loaded: "PDF carregado!",
    cut: "Só os primeiros 8000 caracteres foram usados.",
    large: "O PDF tem mais de 5 MB",
  },
  es: {
    title: "Asistente de Estudio", placeholder: "Pega tu texto aquí...",
    generate: "Resumen", quiz: "Cuestionario", copy: "Copiar", copied: "¡Copiado!",
    easy: "Fácil", medium: "Medio", hard: "Difícil",
    q5: "5 preguntas", q10: "10 preguntas",
    loading: "Cargando...", creating: "Creando cuestionario...",
    check: "Corregir", score: "Puntuación",
    cards: "Tarjetas", back: "Volver al cuestionario",
    reading: "Leyendo PDF...", loaded: "¡PDF cargado!",
    cut: "Solo se usaron los primeros 8000 caracteres.",
    large: "El PDF supera los 5 MB",
  },
};

const langSelect = document.getElementById("lang");

function t(key) {
  return texts[langSelect.value][key];
}

function translate() {
  document.documentElement.lang = langSelect.value;
  document.querySelector("h1").textContent = t("title");
  document.getElementById("text").placeholder = t("placeholder");
  document.getElementById("generate").textContent = t("generate");
  document.getElementById("quizButton").textContent = t("quiz");
  document.getElementById("copy").textContent = t("copy");
  for (const value of ["easy", "medium", "hard"]) {
    document.querySelector(`option[value="${value}"]`).textContent = t(value);
  }
  document.querySelector('option[value="5"]').textContent = t("q5");
  document.querySelector('option[value="10"]').textContent = t("q10");
}

langSelect.addEventListener("change", translate);