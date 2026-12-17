(function (global) {
  "use strict";

  function uniqueKnownLessonIds(values, lessons) {
    const knownIds = new Set(lessons.map(lesson => lesson.id));
    return Array.isArray(values)
      ? [...new Set(values.filter(id => typeof id === "string" && knownIds.has(id)))]
      : [];
  }

  function completedCount(lessons, progress) {
    const lessonIds = new Set(lessons.map(lesson => lesson.id));
    const completedIds = new Set(uniqueKnownLessonIds(progress.completed, lessons));
    return [...lessonIds].filter(id => completedIds.has(id)).length;
  }

  function percentComplete(lessons, progress) {
    const lessonTotal = new Set(lessons.map(lesson => lesson.id)).size;
    return lessonTotal ? Math.round(completedCount(lessons, progress) / lessonTotal * 100) : 0;
  }

  function lessonStatus(lessonId, progress) {
    if ((progress.completed || []).includes(lessonId)) return { className: "is-done", label: "Selesai" };
    if ((progress.practiced || []).includes(lessonId) || (progress.reviewLessons && progress.reviewLessons[lessonId])) {
      return { className: "is-in-progress", label: "Sedang dipelajari" };
    }
    return { className: "is-not-started", label: "Belum dimulai" };
  }

  global.ECONOVA_PROGRESS_LOGIC = Object.freeze({
    uniqueKnownLessonIds,
    completedCount,
    percentComplete,
    lessonStatus
  });
})(window);
