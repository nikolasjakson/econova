(function (global) {
  "use strict";

  function normalizeResults(results, questionBank) {
    if (!Array.isArray(results)) return [];
    const topicChapters = new Map();
    const knownChapters = new Set();
    questionBank.forEach(question => {
      knownChapters.add(question.chapter);
      const chapters = topicChapters.get(question.topic) || new Set();
      chapters.add(question.chapter);
      topicChapters.set(question.topic, chapters);
    });

    return results.filter(item =>
      item && typeof item.topic === "string" && item.topic.length > 0 &&
      Number.isInteger(item.correct) && item.correct >= 0 &&
      Number.isInteger(item.total) && item.total > 0 && item.correct <= item.total
    ).map(item => {
      const possibleChapters = topicChapters.get(item.topic) || new Set();
      const chapter = typeof item.chapter === "string" && knownChapters.has(item.chapter)
        ? item.chapter
        : possibleChapters.size === 1 ? [...possibleChapters][0] : null;
      return {
        chapter,
        topic: item.topic,
        correct: item.correct,
        total: item.total,
        date: typeof item.date === "string" && Number.isFinite(Date.parse(item.date)) ? item.date : null
      };
    }).slice(-200);
  }

  function lessonIdForTopic(chapter, topic, questionBank) {
    const lessonIds = new Set(questionBank
      .filter(question => question.chapter === chapter && question.topic === topic && typeof question.lessonId === "string")
      .map(question => question.lessonId));
    return lessonIds.size === 1 ? [...lessonIds][0] : null;
  }

  function hrefForTopic(chapter, topic, questionBank) {
    const chapters = new Set(questionBank.map(question => question.chapter));
    if (!chapters.has(chapter)) return "#/review";
    const lessonId = lessonIdForTopic(chapter, topic, questionBank);
    return lessonId ? `#/lesson/${lessonId}` : `#/chapter/${chapter}`;
  }

  function rank(results, questionBank) {
    const stats = new Map();
    normalizeResults(results, questionBank).forEach(item => {
      if (!item.chapter) return;
      const key = `${item.chapter}\u0000${item.topic}`;
      const current = stats.get(key) || { chapter: item.chapter, topic: item.topic, correct: 0, total: 0 };
      current.correct += item.correct;
      current.total += item.total;
      stats.set(key, current);
    });

    const ranked = [...stats.values()].map(item => ({
      ...item,
      percent: Math.round(item.correct / item.total * 100),
      lessonId: lessonIdForTopic(item.chapter, item.topic, questionBank)
    })).sort((a, b) => a.percent - b.percent || a.topic.localeCompare(b.topic, "id"));
    return {
      strengths: ranked.filter(item => item.percent >= 70).sort((a, b) => b.percent - a.percent || a.topic.localeCompare(b.topic, "id")).slice(0, 3),
      weaknesses: ranked.filter(item => item.percent < 70).slice(0, 3)
    };
  }

  global.ECONOVA_TOPIC_INSIGHTS = Object.freeze({ normalizeResults, lessonIdForTopic, hrefForTopic, rank });
})(window);
