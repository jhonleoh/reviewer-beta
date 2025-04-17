import type { PracticeSet } from "./types";
import { itec50Practice } from "./itec50";
import { dalumat_it1cPractice } from "./dalumat_it1c";
import { fitt2Practice } from "./fitt2";
import { testSubjectPractice } from "./test_subject";
import { artsAppreciationPractice } from "./gned01";

// Collection of all practice sets
export const practiceSets: PracticeSet[] = [
  itec50Practice,
  dalumat_it1cPractice,
  fitt2Practice,
  testSubjectPractice,
  artsAppreciationPractice,
];

// Utility function to get a practice set by subject ID
export const getPracticeSetBySubjectId = (
  subjectId: string
): PracticeSet | undefined => {
  return practiceSets.find((set) => set.subjectId === subjectId);
};

// Export everything from types
export * from "./types";
// Export individual practice sets
export { itec50Practice, dalumat_it1cPractice, fitt2Practice, testSubjectPractice, artsAppreciationPractice };
