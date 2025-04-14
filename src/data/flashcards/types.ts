// Flashcard interface
export interface Flashcard {
  id: string;
  front: string;
  back: string;
}

// Flashcard set interface
export interface FlashcardSet {
  subjectId: string;
  title: string;
  description: string;
  cards: Flashcard[];
}
