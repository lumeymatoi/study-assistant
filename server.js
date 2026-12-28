const express = require("express");
const path = require("path");
const { PDFParse } = require("pdf-parse");

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

const languages = { en: "English", pt: "Brazilian Portuguese", es: "Spanish" };

// Sends a request to Ollama and returns the text of the answer
async function askAI(body) {
  const response = await fetch("http://localhost:11434/api/generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ model: "llama3.2", stream: false, ...body }),
  });
  if (!response.ok) throw new Error(`Ollama error: ${response.status}`);
  const data = await response.json();
  return data.response;
}

// Returns an error message, or null when the text is fine
function textError(text) {
  if (typeof text !== "string" || !text.trim()) return "Text is required";
  if (text.length > 8000) return "Text is too long (max 8000 characters)";
  return null;
}

function shuffle(list) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

// Summary
app.post("/generate", async (req, res) => {
  const { text } = req.body;
  const error = textError(text);
  if (error) return res.status(400).json({ error });

  const language = languages[req.body.lang] || "English";

  try {
    const result = await askAI({
      prompt: `Write a detailed study summary of the text below, entirely in ${language}, including all titles and headings. Never use English words as headings unless ${language} is English. Begin with a brief introduction, then explain the main ideas, names, dates and concepts, and finish with a list of the most important points. Do not write any questions. Use only information from the text.\n\nText:\n${text}\n\nRemember: write the whole answer, headings included, in ${language}.`,
      options: { num_ctx: 8192 },
    });
    res.json({ result });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not reach the AI. Is Ollama running?" });
  }
});

// Quiz
app.post("/quiz", async (req, res) => {
  const { text } = req.body;
  const error = textError(text);
  if (error) return res.status(400).json({ error });

  const count = req.body.count === "10" ? 10 : 5;
  const difficulty = ["easy", "medium", "hard"].includes(req.body.difficulty)
    ? req.body.difficulty
    : "medium";
  const language = languages[req.body.lang] || "English";

  const str = { type: "string" };
  const schema = {
    type: "object",
    properties: {
      questions: {
        type: "array",
        minItems: count,
        maxItems: count,
        items: {
          type: "object",
          properties: {
            question: str,
            correct: str,
            wrong: { type: "array", items: str, minItems: 3, maxItems: 3 },
            explanation: str,
          },
          required: ["question", "correct", "wrong", "explanation"],
        },
      },
    },
    required: ["questions"],
  };

  try {
    const answer = await askAI({
      prompt: `Create ${count} ${difficulty} multiple choice questions about the text below. For each question give "correct" (the right answer), "wrong" (3 different wrong answers) and a short "explanation". Answers are plain text, without numbers or brackets. Use only facts from the text. Write everything in ${language}.\n\nText:\n${text}`,
      format: schema,
      options: { num_ctx: 8192, temperature: 0.3 },
    });

    const questions = JSON.parse(answer).questions.map((q) => {
      const options = shuffle([q.correct, ...q.wrong]);
      return {
        question: q.question,
        options,
        answer: options.indexOf(q.correct),
        explanation: q.explanation,
      };
    });
    res.json({ questions });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not create the quiz. Try again." });
  }
});

// PDF
app.post("/pdf", express.raw({ type: "application/pdf", limit: "5mb" }), async (req, res) => {
  try {
    const parser = new PDFParse({ data: req.body });
    const data = await parser.getText();
    await parser.destroy();

    const text = data.text.replace(/-- \d+ of \d+ --/g, "").trim();
    if (!text) return res.status(400).json({ error: "No text found in this PDF" });

    res.json({ text: text.slice(0, 8000), cut: text.length > 8000 });
  } catch (err) {
    console.error(err);
    res.status(400).json({ error: "Could not read this PDF" });
  }
});

app.listen(3000, () => console.log("Running at http://localhost:3000"));