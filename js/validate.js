// validate.js - pure validation functions (Lecture 9)
// Each function returns "" when the value is valid, otherwise the exact message from the brief.
import { MIN_QUESTION_LENGTH } from "./config.js";

export function validateQuestionText(text) {
  const cleaned = typeof text === "string" ? text.trim() : "";
  if (!cleaned) {
    return "Please enter the question.";
  }
  if (cleaned.length < MIN_QUESTION_LENGTH) {
    return `Question must be at least ${MIN_QUESTION_LENGTH} characters.`;
  }
  return "";
}

export function validateOptions(options) {
  const cleanedOptions = Array.isArray(options)
    ? options
        .map((opt) => (typeof opt === "string" ? opt.trim() : ""))
        .filter(Boolean)
    : [];

  if (cleanedOptions.length < 2) {
    return "Enter at least 2 options.";
  }

  const seen = new Set();
  for (const opt of cleanedOptions) {
    const normalized = opt.toLowerCase();
    if (seen.has(normalized)) {
      return "Options must be different.";
    }
    seen.add(normalized);
  }

  return "";
}

export function validateAnswer(answerIndex, options) {
  if (!Array.isArray(options)) {
    return "The correct answer must be one of the filled options.";
  }

  if (
    typeof answerIndex !== "number" ||
    !Number.isInteger(answerIndex) ||
    answerIndex < 0 ||
    answerIndex >= options.length )
   {
    return "The correct answer must be one of the filled options.";
  }

  const selectedOption = options[answerIndex];
  if (typeof selectedOption !== "string" || selectedOption.trim() === "") {
    return "The correct answer must be one of the filled options.";
  }

  return "";
}

export function validatePlayerName(name) {
  const cleaned = typeof name === "string" ? name.trim() : "";
  if (!cleaned) {
    return "Please enter your name.";
  }
  if (cleaned.length < 2 || cleaned.length > 20) {
    return "Name must be 2 to 20 characters.";
  }
  return "";
}

