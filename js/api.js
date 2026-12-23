JavaScript

 // api.js - Loading JSON with fetch (Lecture 11)
import Question from "./question.js";

export async function getJSON(url, timeoutMs = 5000) {
  const response = await fetch(url, {
    signal: AbortSignal.timeout(timeoutMs),
  });

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }

  return await response.json();
}

export async function loadQuestions(url, timeoutMs = 5000) {
  const data = await getJSON(url, timeoutMs);

  if (!Array.isArray(data)) {
    throw new Error("Questions data must be an array");
  }

  return data.map((item) => Question.fromJSON(item));
}