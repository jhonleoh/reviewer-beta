import { type PracticeSet, QuestionType } from "./types";

// Test subject practice set with 5 questions of different types for leaderboard testing
export const testSubjectPractice: PracticeSet = {
  subjectId: "test_subject",
  title: "Test Subject Practice",
  description: "This is a test subject with 5 questions to verify leaderboard recording",
  questions: [
    {
      id: "test-mc-1",
      type: QuestionType.MULTIPLE_CHOICE,
      question: "What is the capital of France?",
      options: ["Berlin", "Madrid", "Paris", "Rome"],
      correctAnswer: 2, // Paris
      explanation: "Paris is the capital and largest city of France."
    },
    {
      id: "test-tf-1",
      type: QuestionType.TRUE_FALSE,
      question: "HTML stands for HyperText Markup Language.",
      correctAnswer: true,
      explanation: "HTML is indeed an acronym for HyperText Markup Language."
    },
    {
      id: "test-qa-1",
      type: QuestionType.QUESTION_ANSWER,
      question: "What programming language is React built with?",
      correctAnswer: "javascript",
      explanation: "React is a JavaScript library for building user interfaces."
    },
    {
      id: "test-enum-1",
      type: QuestionType.ENUMERATION,
      question: "Name three primary colors.",
      correctAnswers: ["red", "blue", "yellow"],
      ignoreOrder: true,
      explanation: "The three primary colors in the RYB color model are red, yellow, and blue."
    },
    {
      id: "test-mc-2",
      type: QuestionType.MULTIPLE_CHOICE,
      question: "Which planet is known as the Red Planet?",
      options: ["Venus", "Mars", "Jupiter", "Saturn"],
      correctAnswer: 1, // Mars
      explanation: "Mars is often called the Red Planet due to its reddish appearance."
    }
  ]
};
