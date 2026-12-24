// quiz.js - one round of the quiz (lecture 6: private fields, getters)
import { QUESTIONS_PER_ROUND, POINTS_PER_CORRECT, STREAK_BONUS } from "./config.js";

export default class Quiz {
  #questions;
  #index;
  #score;
  #streak;
  #correctCount;
  #history;

  constructor(questions, perRound = QUESTIONS_PER_ROUND) {
    if (!Array.isArray(questions) || questions.length === 0) {
      throw new Error("Questions must be a non-empty array");
    }

    const limit = Math.max(1, Number(perRound) || QUESTIONS_PER_ROUND);
    this.#questions = questions.slice(0, limit);
    this.#index = 0;
    this.#score = 0;
    this.#streak = 0;
    this.#correctCount = 0;
    this.#history = [];
  }

  get total() {
    return this.#questions.length;
  }

  get index() {
    return this.#index;
  }

  get current() {
    return this.isFinished ? null : this.#questions[this.#index];
  }

  get score() {
    return this.#score;
  }

  get streak() {
    return this.#streak;
  }

  get correctCount() {
    return this.#correctCount;
  }

  get isFinished() {
    return this.#index >= this.#questions.length;
  }

  answer(optionIndex) {
    if (this.isFinished) {
      throw new Error("Quiz is already finished");
    }

    const question = this.#questions[this.#index];
    const correctIndex =
      question.answer ?? question.correctIndex ?? question.answerIndex;
    const isCorrect =
      typeof question.isCorrect === "function"
        ? question.isCorrect(optionIndex)
        : optionIndex === correctIndex;

    let pointsEarned = 0;
    if (isCorrect) {
      this.#streak += 1;
      this.#correctCount += 1;
      const bonus = this.#streak > 1 ? (this.#streak - 1) * STREAK_BONUS : 0;
      pointsEarned = POINTS_PER_CORRECT + bonus;
      this.#score += pointsEarned;
    } else {
      this.#streak = 0;
    }

    this.#history.push({
      questionId: question.id ?? this.#index,
      optionIndex,
      correctIndex,
      isCorrect,
      pointsEarned,
    });

    this.#index += 1;

    return {
      isCorrect,
      correctIndex,
      pointsEarned,
      score: this.#score,
      streak: this.#streak,
      isFinished: this.isFinished,
    };
  }

  summary() {
    return {
      total: this.total,
      answered: this.#history.length,
      correctCount: this.#correctCount,
      score: this.#score,
      streak: this.#streak,
      accuracy:
        this.total > 0 ? Math.round((this.#correctCount / this.total) * 100) : 0,
      history: [...this.#history],
    };
  }
}
