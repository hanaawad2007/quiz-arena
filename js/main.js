// main.js - connects the data, the classes and the page (Lectures 8, 9 and 11)
import Question from "./question.js";
import Quiz from "./quiz.js";
import { getJSON, loadQuestions } from "./api.js";
import { categoriesOf, filterByCategory, topScores } from "./stats.js";
import {
  validateQuestionText, validateOptions, validateAnswer, validatePlayerName,
} from "./validate.js";

// TODO 1: one state object (questions, leaderboard, category, quiz ...)
// TODO 2: loadAll() - the loading / loaded / error / empty states (brief, part D)
// TODO 3: render functions that build the page from the state with createElement + textContent
// TODO 4: ONE delegated click listener on #categories and ONE on #options
// TODO 5: the quiz flow, the Next button and the keys "1" to "4"
// TODO 6: the add-question form and the save-score form with validation
// TODO 7: call loadAll() when the page starts
