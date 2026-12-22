// quiz.js - one round of the quiz (Lecture 6: private fields, getters)
import { QUESTIONS_PER_ROUND, POINTS_PER_CORRECT, STREAK_BONUS } from "./config.js";

export default class Quiz {
  // TODO: private fields for the questions, index, score, streak and correct count

  constructor(questions, perRound = QUESTIONS_PER_ROUND) {
    throw new Error("TODO: Quiz constructor");
  }

  // TODO: getters total, index, current, score, streak, correctCount, isFinished

  answer(optionIndex) {
    throw new Error("TODO: answer");
  }

  summary() {
    throw new Error("TODO: summary");
  }
}
