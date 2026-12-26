import test from "node:test";
import assert from "node:assert/strict";
import Quiz from "../js/quiz.js";
import Question from "../js/question.js";
import {
  QUESTIONS_PER_ROUND,
  POINTS_PER_CORRECT,
  STREAK_BONUS,
} from "../js/config.js";

const questions = [
  { id: 1, category: "Science", text: "What is H2O?",
    options: ["Water", "Salt", "Iron", "Gold"], answer: 0 },
  { id: 2, category: "Science", text: "What is the closest star to Earth?",
    options: ["Moon", "Sun", "Mars", "Venus"], answer: 1 },
  { id: 3, category: "Sports", text: "How many players are on a football team?",
    options: ["9", "10", "11", "12"], answer: 2 },
  { id: 4, category: "Sports", text: "How many minutes is a football match?",
    options: ["60", "80", "100", "90"], answer: 3 },
].map((q) => new Question(q));

test("constructor does not mutate or shuffle input questions", () => {
  const original = questions.map((q) => new Question(q));
  const quiz = new Quiz(questions, 3);

  assert.deepEqual(questions, original);
  assert.equal(quiz.total, 3);
});

test("initial getters and current question", () => {
  const quiz = new Quiz(questions, 3);

  assert.equal(quiz.total, 3);
  assert.equal(quiz.index, 0);
  assert.equal(quiz.score, 0);
  assert.equal(quiz.streak, 0);
  assert.equal(quiz.correctCount, 0);
  assert.equal(quiz.isFinished, false);
  assert.deepEqual(quiz.current, questions[0]);
});

test("first correct answer updates score, streak, and index", () => {
  const quiz = new Quiz(questions, 3);
  const res1 = quiz.answer(0);

  assert.equal(res1.correct, true);
  assert.equal(res1.correctAnswer, 0);
  assert.equal(res1.points, POINTS_PER_CORRECT);
  assert.equal(quiz.score, POINTS_PER_CORRECT);
  assert.equal(quiz.streak, 1);
  assert.equal(quiz.correctCount, 1);
  assert.equal(quiz.index, 1);
  assert.equal(quiz.isFinished, false);
});

test("consecutive correct answers apply streak bonus at 3", () => {
  const quiz = new Quiz(questions, 4);

  const r1 = quiz.answer(0); // streak 1
  const r2 = quiz.answer(1); // streak 2
  const r3 = quiz.answer(2); // streak 3 -> bonus
  const r4 = quiz.answer(3); // streak 4 -> isCorrect callback

  assert.equal(r1.points, POINTS_PER_CORRECT);
  assert.equal(r2.points, POINTS_PER_CORRECT);
  assert.equal(r3.correct, true);
  assert.equal(r3.points, POINTS_PER_CORRECT + STREAK_BONUS);
  assert.equal(r4.correct, true);
  assert.equal(r4.correctAnswer, 3);
  assert.equal(r4.points, POINTS_PER_CORRECT);

  assert.equal(quiz.streak, 4);
  assert.equal(quiz.correctCount, 4);
  assert.equal(quiz.isFinished, true);
  assert.equal(quiz.current, null);
});

test("wrong answer resets streak and gives 0 points", () => {
  const quiz = new Quiz(questions, 3);

  quiz.answer(0); // streak 1
  const resWrong = quiz.answer(0); // wrong for q2 (answer is 1)

  assert.equal(resWrong.correct, false);
  assert.equal(resWrong.correctAnswer, 1);
  assert.equal(resWrong.points, 0);
  assert.equal(quiz.streak, 0);
  assert.equal(quiz.score, POINTS_PER_CORRECT);
  assert.equal(quiz.index, 2);
});

test("answer throws after quiz is finished", () => {
  const quiz = new Quiz(questions, 1);
  quiz.answer(0);

  assert.equal(quiz.isFinished, true);
  assert.throws(() => quiz.answer(0), /Quiz is finished/);
});

test("summary returns rounded percentage and totals", () => {
  const quiz = new Quiz(questions, 4);

  quiz.answer(0); // correct
  quiz.answer(0); // wrong
  quiz.answer(2); // correct
  quiz.answer(3); // correct

  const summary = quiz.summary();
  assert.equal(summary.total, 4);
  assert.equal(summary.correct, 3);
  assert.equal(summary.percent, 75);
  assert.equal(summary.score, quiz.score);
});
