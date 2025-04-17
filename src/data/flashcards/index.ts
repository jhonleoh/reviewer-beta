import type { FlashcardSet } from "./types";
import { itec50Flashcards } from "./itec50";
import { dalumat_it1cFlashcards } from "./dalumat_it1c";
import { fitt2Flashcards } from "./fitt2";
import { artsAppreciationFlashcards } from "./gned01";

// Collection of all flashcard sets
export const flashcardSets: FlashcardSet[] = [
  itec50Flashcards,
  dalumat_it1cFlashcards,
  fitt2Flashcards,
  artsAppreciationFlashcards,
];

// Utility function to get a flashcard set by subject ID
export const getFlashcardSetBySubjectId = (
  subjectId: string
): FlashcardSet | undefined => {
  return flashcardSets.find((set) => set.subjectId === subjectId);
};

// Export everything from types
export * from "./types";
// Export individual flashcard sets
export { itec50Flashcards, dalumat_it1cFlashcards, fitt2Flashcards, artsAppreciationFlashcards };
