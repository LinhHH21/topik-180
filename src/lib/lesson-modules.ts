/** Every lazily loaded part of a lesson. Offline downloads fetch all of these, so list new ones here. */
export const lessonModules = {
  GrammarLessonSection: () => import("@/components/GrammarLessonSection"),
  ReadingSection: () => import("@/components/ReadingSection"),
  ListeningSection: () => import("@/components/ListeningSection"),
  SpeakingSection: () => import("@/components/SpeakingSection"),
  WritingSection: () => import("@/components/WritingSection"),
  DailyQuizSection: () => import("@/components/DailyQuizSection"),
  VocabTyping: () => import("@/components/VocabTyping"),
  Conversation: () => import("@/components/Conversation"),
  CompareGrammar: () => import("@/components/CompareGrammar"),
  TimedReading: () => import("@/components/TimedReading"),
};
