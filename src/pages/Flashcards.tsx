import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ArrowLeft, ChevronLeft, ChevronRight, Rotate3D } from "lucide-react";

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

      <div className="mb-4 md:mb-6">
        <Card
          className={`min-h-[250px] md:min-h-[300px] cursor-pointer transform transition-all duration-200 ${
            isFlipped ? "bg-primary/5" : ""
          }`}
          onClick={flipCard}
        >
          <CardContent className="flex h-full flex-col items-center justify-center p-3 text-center md:p-6">
            <div className="absolute right-3 top-3 text-muted-foreground/50 md:right-6 md:top-6">
              <Rotate3D className="h-4 w-4 md:h-5 md:w-5" />
            </div>

            {isFlipped ? (
              <>
                <h3 className="mb-2 text-sm font-medium uppercase tracking-wide text-muted-foreground md:text-base">
                  Answer
                </h3>
                <div className="text-base md:text-lg">
                  {currentCard.back}
                </div>
              </>
            ) : (
              <>
                <h3 className="mb-2 text-sm font-medium uppercase tracking-wide text-muted-foreground md:text-base">
                  Question
                </h3>
                <div className="text-base font-medium md:text-xl">
                  {currentCard.front}
                </div>
              </>
            )}

            <div className="mt-6 text-xs text-muted-foreground md:text-sm">
              {isFlipped ? "Tap to see question" : "Tap to see answer"}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex justify-between gap-2 md:gap-4">
        <Button
          variant="outline"
          size="sm"
          onClick={prevCard}
          disabled={currentCardIndex === 0}
          className="flex-1 text-xs md:text-sm"
        >
          <ChevronLeft className="mr-1 h-4 w-4 md:mr-2" />
          Previous
        </Button>

        <Button
          variant="outline"
          size="sm"
          onClick={flipCard}
          className="flex-1 text-xs md:text-sm"
        >
          <Rotate3D className="mr-1 h-4 w-4 md:mr-2" />
          Flip Card
        </Button>

        <Button
          size="sm"
          onClick={nextCard}
          disabled={currentCardIndex === flashcardSet.cards.length - 1 && isCompleted}
          className="flex-1 text-xs md:text-sm"
        >
          {currentCardIndex === flashcardSet.cards.length - 1 ? "Finish" : "Next"}
          <ChevronRight className="ml-1 h-4 w-4 md:ml-2" />
        </Button>
      </div>

      {currentCardIndex === flashcardSet.cards.length - 1 && (
        <div className="mt-4 text-center md:mt-6">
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
