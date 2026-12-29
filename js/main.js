 // main.js - connects the data, the classes and the page (Lectures 8, 9 and 11)
import Question from "./question.js";
import Quiz from "./quiz.js";
import { getJSON, loadQuestions } from "./api.js";
import { categoriesOf, filterByCategory, topScores } from "./stats.js";
import {
  validateQuestionText,
  validateOptions,
  validateAnswer,
  validatePlayerName,
} from "./validate.js";
import { QUESTIONS_PER_ROUND, ACCENT_COLOUR } from "./config.js";


const els = {
  status: document.querySelector("#status"),
  retry: document.querySelector("#retry"),
  bankSection: document.querySelector("#bank-section"),
  categories: document.querySelector("#categories"),
  bank: document.querySelector("#bank"),
  startBtn: document.querySelector("#start"),
  quiz: document.querySelector("#quiz"),
  progress: document.querySelector("#progress"),
  score: document.querySelector("#score"),
  questionText: document.querySelector("#question-text"),
  options: document.querySelector("#options"),
  nextBtn: document.querySelector("#next"),
  result: document.querySelector("#result"),
  saveScoreForm: document.querySelector("#save-score"),
  playerName: document.querySelector("#player-name"),
  playerNameError: document.querySelector("#player-name-error"),
  leaderboard: document.querySelector("#leaderboard"),
  addQuestionForm: document.querySelector("#add-question"),
  qText: document.querySelector("#q-text"),
  qTextError: document.querySelector("#q-text-error"),
  qCategory: document.querySelector("#q-category"),
  qOptions: [
    document.querySelector("#q-option-1"),
    document.querySelector("#q-option-2"),
    document.querySelector("#q-option-3"),
    document.querySelector("#q-option-4"),
  ],
  qOptionsError: document.querySelector("#q-options-error"),
  qAnswer: document.querySelector("#q-answer"),
  qAnswerError: document.querySelector("#q-answer-error"),
  formMessage: document.querySelector("#form-message"),
};

// TODO 1: one state object
const state = {
  questions: [],
  leaderboard: [],
  category: "All",
  quiz: null,
  loading: false,
  error: "",
  answeredCurrent: false,
};


function hydrateQuestions(rawList) {
  if (!Array.isArray(rawList)) return [];
  const list = [];
  for (const item of rawList) {
    if (item instanceof Question) {
      list.push(item);
      continue;
    }
    try {
      list.push(Question.fromJSON(item));
    } catch {
      // Skip invalid stored records
    }
  }
  return list;
}

function applyAccentColour() {
  if (ACCENT_COLOUR) {
    document.documentElement.style.setProperty("--accent", ACCENT_COLOUR);
  }
}

function getFilteredQuestions() {
  if (state.category === "All") return state.questions;
  return filterByCategory(state.questions, state.category);
}

// TODO 3: render functions using createElement + textContent
function renderStatus() {
  if (els.status) {
    if (state.loading) {
      els.status.textContent = "Loading questions...";
    } else if (state.error) {
      els.status.textContent = state.error;
    } else if (state.questions.length === 0) {
      els.status.textContent = "No questions available.";
    } else {
      els.status.textContent = `Loaded ${state.questions.length} questions.`;
    }
  }
  if (els.retry) {
    els.retry.hidden = !state.error;
  }
}
 function renderCategories() {
  if (!els.categories) return;
  els.categories.textContent = "";

  const cats = ["All", ...categoriesOf(state.questions)];
  for (const cat of cats) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = cat;
    btn.dataset.category = cat;
    btn.setAttribute("aria-pressed", String(cat === state.category));
    els.categories.appendChild(btn);
  }

  if (els.qCategory) {
    const prev = els.qCategory.value;
    const formCats = categoriesOf(state.questions);
    const list = formCats.length > 0 ? formCats : ["General"];
    els.qCategory.textContent = "";
    for (const cat of list) {
      const opt = document.createElement("option");
      opt.value = cat;
      opt.textContent = cat;
      els.qCategory.appendChild(opt);
    }
    if (prev && list.includes(prev)) {
      els.qCategory.value = prev;
    }
  }
}

function renderBank() {
  const filtered = getFilteredQuestions();
  if (els.bank) {
    els.bank.textContent = "";
    for (const q of filtered) {
      const li = document.createElement("li");
      li.textContent = `[${q.category}] ${q.text}`;
      els.bank.appendChild(li);
    }
  }
  if (els.startBtn) {
    els.startBtn.disabled = filtered.length === 0 || state.loading;
  }
}

function renderLeaderboard() {
  if (!els.leaderboard) return;
  els.leaderboard.textContent = "";

  const ranked = topScores(state.leaderboard, 10);
  for (const entry of ranked) {
    const li = document.createElement("li");
    const accText =
      typeof entry.accuracy === "number" ?  (`${entry.accuracy}%`) : "";
    li.textContent = `${entry.name} — ${entry.score} pts${accText}`;
    els.leaderboard.appendChild(li);
  }
}

function renderQuiz() {
  const quiz = state.quiz;
  if (!els.quiz || !quiz) return;

  els.quiz.hidden = false;

  if (quiz.isFinished) {
    const stats = quiz.summary();
    if (els.progress) {
      els.progress.textContent = `Completed ${stats.total} of ${stats.total}`;
    }
    if (els.score) {
      els.score.textContent = `Score: ${stats.score}`;
    }
    if (els.questionText) {
      els.questionText.textContent = "Round complete!";
    }
    if (els.options) {
      els.options.textContent = "";
    }
    if (els.nextBtn) {
      els.nextBtn.hidden = true;
    }
    if (els.result) {
      els.result.textContent = `Final score: ${stats.score} | Accuracy: ${stats.accuracy}% | Best streak: ${stats.streak}`;
    }
    if (els.saveScoreForm) {
      els.saveScoreForm.hidden = false;
    }
    return;
  }

  const current = quiz.current;
  if (els.progress) {
    els.progress.textContent = `Question ${quiz.index + 1} of ${quiz.total}`;
  }
  if (els.score) {
    els.score.textContent = `Score: ${quiz.score}`;
  }
  if (els.questionText) {
    els.questionText.textContent = current.text;
  }
  if (els.options) {
    els.options.textContent = "";
    current.options.forEach((optText, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = optText;
      btn.dataset.index = String(idx);
      btn.disabled = state.answeredCurrent;
      els.options.appendChild(btn);
    });
  }
  if (!state.answeredCurrent && els.result) {
    els.result.textContent = "";
  }
  if (els.nextBtn) {
    els.nextBtn.hidden = !state.answeredCurrent;
    els.nextBtn.textContent =
      quiz.index + 1 >= quiz.total ? "See summary" : "Next";
  }
}

function renderAll() {
  renderStatus();
  renderCategories();
  renderBank();
  renderLeaderboard();
  renderQuiz();
}

// TODO 2: loadAll() - loading / loaded / error / empty states
async function loadAll() {
  state.loading = true;
  state.error = "";
  renderStatus();
els.startBtn.disabled = true;

  try {
    const [questions, leaderboard] = await Promise.all([
    loadQuestions("./data/questions.json"),
    getJSON("./data/leaderboard.json"),
  ]);
  state.questions = questions;
  state.leaderboard = leaderboard;
  state.error = "";
} catch (err) {
  state.questions = [];
  state.error = `Could not load questions (${err.message})`;
  } finally {
    state.loading = false;
    renderAll();
  }
}

function startQuiz() {
  const pool = getFilteredQuestions();
  if (pool.length === 0) return;

  try {
    state.quiz = new Quiz(pool, QUESTIONS_PER_ROUND);
    state.answeredCurrent = false;
    if (els.saveScoreForm) els.saveScoreForm.hidden = true;
    if (els.result) els.result.textContent = "";
    renderAll();
  } catch (err) {
    state.error = err?.message || "Unable to start quiz.";
    renderStatus();
  }
}

function answerCurrent(optionIndex) {
  const quiz = state.quiz;
  if (!quiz || quiz.isFinished || state.answeredCurrent) return;

  const outcome = quiz.answer(optionIndex);
  state.answeredCurrent = true;

  if (els.options) {
    const buttons = [...els.options.querySelectorAll("button")];
    buttons.forEach((btn, idx) => {
      btn.disabled = true;
      if (idx === outcome.correctAnswer) btn.classList.add("correct");
      if (idx === optionIndex && !outcome.correct) btn.classList.add("wrong");
    });
  }

  if (els.score) {
    els.score.textContent = `Score: ${quiz.score}`;
  }
  if (els.nextBtn) {
    els.nextBtn.hidden = false;
    els.nextBtn.textContent = quiz.isFinished ? "See summary" : "Next";
  }
}

// TODO 4: ONE delegated click listener on #categories and ONE on #options
els.categories?.addEventListener("click", (event) => {
  const btn = event.target.closest("button[data-category]");
  if (!btn) return;
  state.category = btn.dataset.category || "All";
  renderCategories();
  renderBank();
});

els.options?.addEventListener("click", (event) => {
  const btn = event.target.closest("button[data-index]");
  if (!btn) return;
  const idx = Number(btn.dataset.index);
  if (Number.isInteger(idx)) {
    answerCurrent(idx);
  }
});

// TODO 5: quiz flow, Next button and keys "1" to "4"
els.startBtn?.addEventListener("click", startQuiz);

els.nextBtn?.addEventListener("click", () => {
  if (!state.quiz) return;
  state.answeredCurrent = false;
  renderAll();
});

document.addEventListener("keydown", (event) => {
  const tag = document.activeElement?.tagName;
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

  if (["1", "2", "3", "4"].includes(event.key)) {
    const idx = Number(event.key) - 1;
    if (state.quiz && !state.quiz.isFinished && !state.answeredCurrent) {
      const current = state.quiz.current;
      if (current && idx < current.options.length) {
        answerCurrent(idx);
      }
    }
  }
});

// TODO 6: add-question form and save-score form with validation
els.addQuestionForm?.addEventListener("submit", (event) => {
  event.preventDefault();

  if (els.qTextError) els.qTextError.textContent = "";
  if (els.qOptionsError) els.qOptionsError.textContent = "";
  if (els.qAnswerError) els.qAnswerError.textContent = "";
  if (els.formMessage) els.formMessage.textContent = "";

  const text = els.qText?.value.trim() ?? "";
  const category = els.qCategory?.value.trim() || "General";
  const filledOptions = (els.qOptions ?? [])
    .map((input) => input?.value.trim() ?? "");
  const answerIndex = (Number(els.qAnswer?.value) || 1) - 1;

  const textError = validateQuestionText(text);
  const optionsError = validateOptions(filledOptions);
  const answerError = validateAnswer(answerIndex, filledOptions);
  if (els.qTextError) els.qTextError.textContent = textError;
  if (els.qOptionsError) els.qOptionsError.textContent = optionsError;
  if (els.qAnswerError) els.qAnswerError.textContent = answerError;

  if (textError || optionsError || answerError) return;
  const cleanOptions = filledOptions.filter((n) => n !=="");
  const cleanAnswer = filledOptions.slice(0, answerIndex).filter((n) => n !=="").length;

  try {
    const newQuestion = new Question({
      id: Math.max(...state.questions.map(q => Number(q.id)), 0) + 1,
      category,
      text,
      options: cleanOptions,
      answer: cleanAnswer,
    });

    state.questions = [...state.questions, newQuestion];
    els.addQuestionForm.reset();
    if (els.formMessage) {
      els.formMessage.textContent = "Question added to bank.";
    }
    renderCategories();
    renderBank();
  } catch (err) {
    if (els.formMessage) {
      els.formMessage.textContent = `err?.message || "Unable to add question."`;
    }
  }
});

els.saveScoreForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!state.quiz) return;

  if (els.playerNameError) els.playerNameError.textContent = "";
  const name = els.playerName?.value.trim() ?? "";
  const nameError = validatePlayerName(name);

  if (nameError) {
    if (els.playerNameError) els.playerNameError.textContent = nameError;
    return;
  }

  const stats = state.quiz.summary();
  state.leaderboard = [
    ...state.leaderboard,
    {
      name,
      score: stats.score,
      accuracy: stats.accuracy,
      date: new Date().toISOString(),
    },
  ];
  renderLeaderboard();

  els.saveScoreForm.hidden = true;
  els.saveScoreForm.reset();
  if (els.result) {
    els.result.textContent = `Score saved for ${name}!`;
  }
});

els.retry?.addEventListener("click", loadAll);

// TODO 7: call loadAll() when the page starts
applyAccentColour();
loadAll();
