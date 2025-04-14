import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

import { getSubjectById } from "@/data/subjects";
import { getFlashcardSetBySubjectId } from "@/data/flashcards";
import { useAppState } from "@/context/StateContext";
import { encodeData, decodeData } from "@/utils/dataProtection";

const Flashcards = () => {
  const { subjectId } = useParams<{ subjectId: string }>();
  const navigate = useNavigate();
  const { state, dispatch } = useAppState();

  // Get subject and flashcards
  const subject = subjectId ? getSubjectById(subjectId) : null;
  const flashcardSet = subjectId ? getFlashcardSetBySubjectId(subjectId) : null;

  // State for the flashcards
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [completedCards, setCompletedCards] = useState<Record<string, boolean>>({});

  // Calculate progress
  const progress = flashcardSet
    ? (Object.keys(completedCards).length / flashcardSet.cards.length) * 100
    : 0;

  // Mark study session as completed if all cards have been viewed
  useEffect(() => {
    if (flashcardSet && Object.keys(completedCards).length === flashcardSet.cards.length && subjectId) {
      dispatch({ type: "COMPLETE_FLASHCARD_MODE", payload: subjectId });
    }
  }, [completedCards, flashcardSet, subjectId, dispatch]);

  // If no subject or flashcard set is found
  if (!subject || !flashcardSet) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Alert variant="destructive">
          <AlertTitle>Flashcards Not Found</AlertTitle>
          <AlertDescription>
            The requested flashcard set could not be found. Please select a valid subject.
          </AlertDescription>
        </Alert>
        <Button
          className="mt-4"
          onClick={() => navigate("/")}
        >
          Return to Portal
        </Button>
      </div>
    );
  }

  const currentCard = flashcardSet.cards[currentCardIndex];

  // Handle flipping the card
  const flipCard = () => {
    setIsFlipped(!isFlipped);

    // Mark card as completed when flipped to back
    if (!isFlipped && !completedCards[currentCard.id]) {
      setCompletedCards({
        ...completedCards,
        [currentCard.id]: true
      });
    }
  };

  // Navigate to previous card
  const prevCard = () => {
    setIsFlipped(false);
    if (currentCardIndex > 0) {
      setCurrentCardIndex(currentCardIndex - 1);
    }
  };

  // Navigate to next card
  const nextCard = () => {
    setIsFlipped(false);
    if (currentCardIndex < flashcardSet.cards.length - 1) {
      setCurrentCardIndex(currentCardIndex + 1);
    } else {
      // User has reached the end of the deck
      // Mark all cards as completed
      const allCompleted: Record<string, boolean> = {};
      for (const card of flashcardSet.cards) {
        allCompleted[card.id] = true;
      }
      setCompletedCards(allCompleted);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center">
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate(`/subject/${subject.id}`)}
            className="mr-4"
          >
            ← Back
          </Button>
          <div>
            <h1 className="text-2xl font-bold">{flashcardSet.title}</h1>
            <p className="text-muted-foreground">{subject.title}</p>
          </div>
        </div>
        <Badge variant="outline" className="text-sm">
          Card {currentCardIndex + 1} of {flashcardSet.cards.length}
        </Badge>
      </div>

      <Progress
        value={progress}
        className="mb-6 h-2"
      />

      <div className="mx-auto max-w-xl">
        <div className="card-flip-container">
          <div
            className={`card-flip ${isFlipped ? 'flipped' : ''}`}
            onClick={flipCard}
          >
            {/* Card Front */}
            <div className="card-front rounded-xl bg-card text-card-foreground shadow-md">
              <div className="flex min-h-[400px] flex-col items-center justify-center p-6">
                <p className="text-center text-lg">
                  {currentCard.front}
                </p>
                <p className="mt-8 text-sm text-muted-foreground">
                  (Click to reveal answer)
                </p>
              </div>
            </div>

            {/* Card Back */}
            <div className="card-back rounded-xl bg-card text-card-foreground shadow-md">
              <div className="flex min-h-[400px] flex-col items-center justify-center p-6">
                <div className="whitespace-pre-line text-center">
                  {currentCard.back}
                </div>
                <p className="mt-8 text-sm text-muted-foreground">
                  (Click to return to question)
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6 flex justify-between">
        <Button
          onClick={prevCard}
          disabled={currentCardIndex === 0}
          variant="outline"
        >
          Previous Card
        </Button>
        <Button
          onClick={nextCard}
        >
          {currentCardIndex === flashcardSet.cards.length - 1 ? "Finish" : "Next Card"}
        </Button>
      </div>

      <div className="mt-8 text-center">
        <p className="text-muted-foreground">
          {Object.keys(completedCards).length} of {flashcardSet.cards.length} cards studied
        </p>
      </div>
    </div>
  );
};

export default Flashcards;
