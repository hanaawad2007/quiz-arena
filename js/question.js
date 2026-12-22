// question.js - one quiz question (Lecture 6: classes)
export default class Question {
  constructor({ id, category, text, options, answer }) {
    const hasValidId =
      (typeof id === "string" && id.trim().length > 0) ||
      (typeof id === "number" && Number.isFinite(id));
    if (!hasValidId) {
      throw new Error("Invalid question id");
    }

    if (typeof category !== "string" || category.trim().length === 0) {
      throw new Error("Invalid question category");
    }

    if (typeof text !== "string" || text.trim().length === 0) {
      throw new Error("Invalid question text");
    }

    if (!Array.isArray(options) || options.length < 2 || options.length > 4) {
      throw new Error("Options must be an array of 2 to 4 items");
    }

    const allOptionsValid = options.every(
      (opt) => typeof opt === "string" && opt.trim().length > 0
    );
    if (!allOptionsValid) {
      throw new Error("Each option must be a non-empty string");
    }

    if (
      !Number.isInteger(answer) ||
      answer < 0 ||
      answer >= options.length
    ) {
      throw new Error("Invalid answer index");
    }

    this.id = id;
    this.category = category.trim();
    this.text = text.trim();
    this.options = options.map((opt) => opt.trim());
    this.answer = answer;
  }

  isCorrect(index) {
    return Number.isInteger(index) && index === this.answer;
  }

  toJSON() {
    return {
      id: this.id,
      category: this.category,
      text: this.text,
      options: [...this.options],
      answer: this.answer,
    };
  }

  static fromJSON(data) {
    if (!data || typeof data !== "object") {
      throw new Error("Invalid question data");
    }
    return new Question(data);
  }
}