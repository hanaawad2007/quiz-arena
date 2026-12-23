JavaScript
// stats.js - pure helpers for arrays (Lecture 5)

export function categoriesOf(questions) {
  return [...new Set(questions.map((question) => question.category))].sort();
}

export function countByCategory(questions) {
  return questions.reduce((counts, question) => {
    counts[question.category] = (counts[question.category] || 0) + 1;
    return counts;
  }, {});
}

export function filterByCategory(questions, category) {
  if (category === "All") {
    return [...questions];
  }

  return questions.filter((question) => question.category === category);
}

export function topScores(results, n = 5) {
  return [...results]
    .sort((a, b) => {
      if (b.score !== a.score) {
        return b.score - a.score;
      }

      return a.name.localeCompare(b.name);
    })
    .slice(0, n);
}
