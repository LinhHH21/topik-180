export const lessonModules = {
  GrammarLessonSection: () => import("@/components/GrammarLessonSection"),
  ReadingSection: () => import("@/components/ReadingSection"),
  ListeningSection: () => import("@/components/ListeningSection"),
  SpeakingSection: () => import("@/components/SpeakingSection"),
  WritingSection: () => import("@/components/WritingSection"),
  DailyQuizSection: () => import("@/components/DailyQuizSection"),
};
