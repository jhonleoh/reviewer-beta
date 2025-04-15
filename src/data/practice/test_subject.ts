import { type PracticeSet, QuestionType } from "./types";

export const testSubjectPractice: PracticeSet = {
  subjectId: "test_subject",
  title: "Test Practice",
  description: "A simple test practice subject with 2 questions",
  questions: [
    {
      id: "test-subject-q1",
      type: QuestionType.MULTIPLE_CHOICE,
      question: "What is the capital of France?",
      options: ["London", "Berlin", "Paris", "Madrid"],
      correctAnswer: 2, // Paris (index 2)
      explanation: "Paris is the capital and largest city of France."
    },
    {
      id: "test-subject-q2",
      type: QuestionType.TRUE_FALSE,
      question: "The sky is blue because it reflects the color of the ocean.",
      correctAnswer: false,
      explanation: "The sky appears blue due to a phenomenon called Rayleigh scattering, where air molecules scatter blue wavelengths of light more than other colors."
    }
  ]
};
