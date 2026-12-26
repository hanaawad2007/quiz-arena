import  Question  from "./question.js";
import { QUESTIONS_PER_ROUND,
         POINTS_PER_CORRECT,
         STREAK_BONUS } from "./config.js";

export default class Quiz {
  #questions;
  #perRound;
  #index = 0;
  #correctCount = 0;
  #streak = 0;
  #points = 0;

  constructor(questions, perRound = QUESTIONS_PER_ROUND) {
    if (!Array.isArray(questions) || questions.length === 0) {
      throw new Error("questions must be a non-empty array");
    }

    const limit = Math.max(1, Number(perRound) || QUESTIONS_PER_ROUND);
    this.#perRound = limit;
    this.#questions = questions.slice(0, limit).map((q) => this.#ensureQuestion(q));
  }

  get total() {
    return this.#questions.length;
  }

  get index() {
    return this.#index;
  }

  get score() {
    return this.#points;
  }

  get streak() {
    return this.#streak;
  }

  get isFinished() {
    return this.#index >= this.#questions.length;
  }

   get current() {
    if (this.isFinished) return null;
    return this.#questions[this.#index];
   }

   get correctCount() {
    return this.#correctCount;
   }
   
  
  summary() {
    const total = this.total;
    const correct = this.#correctCount;
    const percent = Math.round((correct / total) * 100);
    return { total, correct, percent, score: this.score };
  }
  answer(choiceIndex) {
    const question = this.current;
    if (!question) {
      throw new Error("Quiz is finished");
    }

    const correct = Boolean(question.isCorrect(choiceIndex));

    let earned =0;
    if (correct) {
      this.#correctCount += 1;
      this.#streak += 1;
      earned += POINTS_PER_CORRECT;

      if (this.#streak % 3 === 0) {
        earned += STREAK_BONUS;
      }
    } else {
      this.#streak = 0;
    }
    this.#points += earned;

    this.#index += 1;

    return {
      correct,
      points: earned,
      correctAnswer: question.answer,
    };
  }

  #ensureQuestion(question) {
    if (question && typeof question.isCorrect === "function") {
      return question;
    }

    if (question && typeof question === "object") {
      
      return Question.fromJSON(question);
    }
    throw new TypeError("Invalid question object");
  }
}