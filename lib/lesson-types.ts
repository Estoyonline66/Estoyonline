export const lessonTypes = ["spanish", "english", "other"] as const;

export type LessonType = (typeof lessonTypes)[number];

export const lessonLabels: Record<LessonType, { tr: string; en: string; payment: string }> = {
  spanish: { tr: "İspanyolca Ders", en: "Spanish Lesson", payment: "İspanyolca" },
  english: { tr: "İngilizce Ders", en: "English Lesson", payment: "İngilizce" },
  other: { tr: "Diğer Dillerde Ders", en: "Lessons in Other Languages", payment: "Diğer Diller" },
};

export function isLessonType(value: unknown): value is LessonType {
  return lessonTypes.some((type) => type === value);
}
