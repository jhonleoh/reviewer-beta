import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ArrowLeft, ChevronLeft, ChevronRight, Rotate3D } from "lucide-react";

import { getSubjectById } from "@/data/subjects";
import { getFlashcardSetBySubjectId } from "@/data/flashcards";
import { useAppState } from "@/context/StateContext";

// SIMPLEST APPROACH: Use basic inline styles for the flip animation
// This ensures compatibility across browsers and avoids complex CSS issues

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
  const [isAnimating, setIsAnimating] = useState(false);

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
      <div className="container mx-auto px-3 py-4 md:px-4 md:py-6">
        <Alert variant="destructive">
          <AlertTitle>Flashcards Not Found</AlertTitle>
          <AlertDescription className="text-xs md:text-sm">
            The requested flashcard set could not be found. Please select a valid subject.
          </AlertDescription>
        </Alert>
        <Button
          className="mt-4"
          size="sm"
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
    if (isAnimating) return;

    setIsAnimating(true);
    setIsFlipped(!isFlipped);

    // Allow animations again after transition completes
    setTimeout(() => {
      // Mark card as completed when flipped to back
      if (isFlipped && !completedCards[currentCard.id]) {
        setCompletedCards({
          ...completedCards,
          [currentCard.id]: true
        });
      }
      setIsAnimating(false);
    }, 500); // Match the duration-500 class (500ms)
  };

  // Navigate to previous card
  const prevCard = () => {
    if (isAnimating) return;
    setIsFlipped(false);
    if (currentCardIndex > 0) {
      setCurrentCardIndex(currentCardIndex - 1);
    }
  };

  // Navigate to next card
  const nextCard = () => {
    if (isAnimating) return;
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

  const isCompleted = Object.keys(completedCards).length === flashcardSet.cards.length;

  return (
    <div className="container mx-auto px-3 py-4 md:px-4 md:py-6">
      <div className="mb-4 flex items-center justify-between md:mb-6">
        <div className="flex items-center">
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate(`/subject/${subject.id}`)}
            className="mr-3 h-8 w-8 p-0 md:mr-4 md:h-9 md:w-auto md:px-3"
          >
            <ArrowLeft className="h-4 w-4" />
            <span className="sr-only md:not-sr-only md:ml-2">Back</span>
          </Button>
          <div>
            <h1 className="text-lg font-bold md:text-2xl">{flashcardSet.title}</h1>
            <p className="text-xs text-muted-foreground md:text-sm">{subject.title}</p>
          </div>
        </div>
        <Badge variant="outline" className="text-xs md:text-sm">
          Card {currentCardIndex + 1} of {flashcardSet.cards.length}
        </Badge>
      </div>

      <Progress
        value={progress}
        className="mb-4 h-1.5 md:mb-6 md:h-2"
      />

      {isCompleted && (
        <Alert className="mb-4 md:mb-6">
          <AlertTitle className="text-sm md:text-base">Great job!</AlertTitle>
          <AlertDescription className="text-xs md:text-sm">
            You've completed all the flashcards. Feel free to continue reviewing or return to the subject.
          </AlertDescription>
        </Alert>
      )}

      {/* Simple card container with flip animation handled by opacity and transform */}
      <div className="mb-8">
        <div className="relative cursor-pointer min-h-[300px] md:min-h-[350px] perspective-1000" onClick={flipCard} style={{ perspective: '1000px' }}>
          <div
            className="relative w-full h-full transition-transform duration-500"
            style={{
              transformStyle: 'preserve-3d',
              transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
              borderRadius: '0.5rem',
              height: '100%',
              minHeight: '300px'
            }}
          >
            {/* FRONT CARD */}
            <Card
              className={`w-full absolute inset-0 shadow-md ${isFlipped ? 'pointer-events-none' : ''} border border-gray-200`}
              style={{
                backfaceVisibility: 'hidden',
                transform: 'rotateY(0deg)',
                zIndex: isFlipped ? 0 : 1,
                boxShadow: isFlipped ? 'none' : '0 4px 10px rgba(0, 0, 0, 0.1)',
                display: 'flex',
                flexDirection: 'column'
              }}
            >
              <CardContent className="flex h-full flex-col items-center justify-center p-4 text-center">
                <div className="absolute right-3 top-3 text-muted-foreground/50 md:right-6 md:top-6">
                  <Rotate3D className="h-4 w-4 md:h-5 md:w-5" />
                </div>
                <div className="card-content-wrapper">
                  <h3 className="mb-2 text-sm font-medium uppercase tracking-wide text-muted-foreground md:text-base">
                    Question
                  </h3>
                  <div className="card-text text-base font-medium md:text-xl">
                    {currentCard.front}
                  </div>
                  <div className="mt-6 text-xs text-muted-foreground md:text-sm animate-pulse">
                    Tap to see answer
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* BACK CARD */}
            <Card
              className={`w-full absolute inset-0 bg-primary/5 shadow-md ${isFlipped ? '' : 'pointer-events-none'} border border-primary/20`}
              style={{
                backfaceVisibility: 'hidden',
                transform: 'rotateY(180deg)',
                zIndex: isFlipped ? 1 : 0,
                boxShadow: isFlipped ? '0 4px 10px rgba(0, 0, 0, 0.1)' : 'none',
                display: 'flex',
                flexDirection: 'column'
              }}
            >
              <CardContent className="flex h-full flex-col items-center justify-center p-4 text-center">
                <div className="absolute right-3 top-3 text-muted-foreground/50 md:right-6 md:top-6">
                  <Rotate3D className="h-4 w-4 md:h-5 md:w-5" />
                </div>
                <div className="card-content-wrapper">
                  <h3 className="mb-2 text-sm font-medium uppercase tracking-wide text-muted-foreground md:text-base">
                    Answer
                  </h3>
                  <div className="card-text text-base md:text-lg">
                    {currentCard.back}
                  </div>
                  <div className="mt-6 text-xs text-muted-foreground md:text-sm animate-pulse">
                    Tap to see question
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Navigation buttons completely separate from the card */}
      <div className="mt-4 relative z-10">
        <div className="flex justify-between gap-2 md:gap-4">
          <Button
            variant="outline"
            size="sm"
            onClick={prevCard}
            disabled={currentCardIndex === 0 || isAnimating}
            className="flex-1 text-xs md:text-sm"
          >
            <ChevronLeft className="mr-1 h-4 w-4 md:mr-2" />
            Previous
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={flipCard}
            disabled={isAnimating}
            className="flex-1 text-xs md:text-sm"
          >
            <Rotate3D className="mr-1 h-4 w-4 md:mr-2" />
            Flip Card
          </Button>

          <Button
            size="sm"
            onClick={nextCard}
            disabled={(currentCardIndex === flashcardSet.cards.length - 1 && isCompleted) || isAnimating}
            className="flex-1 text-xs md:text-sm"
          >
            {currentCardIndex === flashcardSet.cards.length - 1 ? "Finish" : "Next"}
            <ChevronRight className="ml-1 h-4 w-4 md:ml-2" />
          </Button>
        </div>
      </div>

      {currentCardIndex === flashcardSet.cards.length - 1 && (
        <div className="mt-6 text-center">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => navigate(`/subject/${subject.id}`)}
            className="text-xs md:text-sm"
          >
            Return to Subject
          </Button>
        </div>
      )}
    </div>
  );
};

export default Flashcards;
