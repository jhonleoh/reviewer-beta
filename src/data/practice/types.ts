// Base question interface
export interface BaseQuestion {
  id: string;
  type: QuestionType;
  question: string;
  explanation?: string;
}

// Question types
export enum QuestionType {
  MULTIPLE_CHOICE = "MULTIPLE_CHOICE",
  TRUE_FALSE = "TRUE_FALSE",
  QUESTION_ANSWER = "QUESTION_ANSWER",
  ENUMERATION = "ENUMERATION",
}

// Multiple choice question
export interface MultipleChoiceQuestion extends BaseQuestion {
  type: QuestionType.MULTIPLE_CHOICE;
  options: string[];
  correctAnswer: number; // Index of the correct answer in options array
}

// True/False question
export interface TrueFalseQuestion extends BaseQuestion {
  type: QuestionType.TRUE_FALSE;
  correctAnswer: boolean;
}

// Question/Answer question
export interface QuestionAnswerQuestion extends BaseQuestion {
  type: QuestionType.QUESTION_ANSWER;
  correctAnswer: string;
  ignoreOrder?: boolean; // Whether to ignore the order of words in the answer
}

// Enumeration question
export interface EnumerationQuestion extends BaseQuestion {
  type: QuestionType.ENUMERATION;
  correctAnswers: string[]; // Array of correct answers
  ignoreOrder: boolean; // Whether to ignore the order of answers
  minCorrectAnswers?: number; // Minimum number of correct answers needed (optional)
}

// Union type for all question types
export type Question =
  | MultipleChoiceQuestion
  | TrueFalseQuestion
  | QuestionAnswerQuestion
  | EnumerationQuestion;

// Practice set interface
export interface PracticeSet {
  subjectId: string;
  title: string;
  description: string;
  questions: Question[];
}
