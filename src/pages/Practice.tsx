import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";

import { getSubjectById } from "@/data/subjects";
import { getPracticeSetBySubjectId, type Question, QuestionType } from "@/data/practice";
import { useAppState } from "@/context/StateContext";
import { encodeData, decodeData } from "@/utils/dataProtection";
import { useLeaderboard } from "@/context/LeaderboardContext";
import StudentNamePrompt from "@/components/StudentNamePrompt";
import LeaderboardRankingDisplay from "@/components/LeaderboardRankingDisplay";
import { ArrowLeft } from "lucide-react"; // Assuming you're using lucide-react for icons

// Helper function to check if answers match regardless of order
const checkAnswersIgnoreOrder = (userAnswer: string, correctAnswer: string): boolean => {
  if (!userAnswer || !correctAnswer) return false;

  // Split by commas, spaces, or 'and' and trim each part
  const normalizeAnswer = (answer: string) => {
    return answer
      .toLowerCase()
      .split(/[ ,]+|(\band\b)/)
      .map(part => part?.trim() || '') // Add null/undefined check
      .filter(part => part && part !== 'and');
  };

  const userParts = normalizeAnswer(userAnswer);
  const correctParts = normalizeAnswer(correctAnswer);

  // Check if same items (ignore order)
  if (userParts.length !== correctParts.length) return false;

  return userParts.every(part => correctParts.includes(part));
};

// Helper function to check enumeration answers
const checkEnumerationAnswer = (
  userAnswers: string[],
  correctAnswers: string[],
  ignoreOrder: boolean,
  minCorrectAnswers?: number
): boolean => {
  // Check for valid arrays
  if (!Array.isArray(userAnswers) || !Array.isArray(correctAnswers)) {
    return false;
  }

  if (userAnswers.length === 0 || correctAnswers.length === 0) {
    return false;
  }

  // Normalize answers
  const normalizeAnswers = (answers: string[]): string[] => {
    return answers.map(answer => (answer || "").toString().trim().toLowerCase());
  };

  const normalizedUserAnswers = normalizeAnswers(userAnswers);
  const normalizedCorrectAnswers = normalizeAnswers(correctAnswers);

  // Check for minimum correct answers
  if (minCorrectAnswers && typeof minCorrectAnswers === 'number') {
    // Count how many correct answers the user got
    const correctCount = normalizedUserAnswers.filter(answer =>
      normalizedCorrectAnswers.includes(answer)
    ).length;

    return correctCount >= minCorrectAnswers;
  }

  // Check if answers match regardless of order
  if (ignoreOrder) {
    // Check if all answers are correct regardless of order
    if (normalizedUserAnswers.length !== normalizedCorrectAnswers.length) {
      return false;
    }

    return normalizedUserAnswers.every(answer =>
      normalizedCorrectAnswers.includes(answer)
    );
  }

  // Order matters, check if answers are in the same order
  if (normalizedUserAnswers.length !== normalizedCorrectAnswers.length) {
    return false;
  }

  return normalizedUserAnswers.every((answer, index) =>
    answer === normalizedCorrectAnswers[index]
  );
};

// Update the start of the QuestionRenderer component to make it more mobile-friendly
const QuestionRenderer = ({
  question,
  userAnswer,
  setUserAnswer,
  isSubmitted
}: {
  question: Question;
  userAnswer: string | number | boolean | null | string[];
  setUserAnswer: (answer: string | number | boolean | string[]) => void;
  isSubmitted: boolean;
}) => {
  const isCorrect = (): boolean => {
    if (isSubmitted && userAnswer !== null) {
      switch (question.type) {
        case QuestionType.MULTIPLE_CHOICE:
          return userAnswer === question.correctAnswer;
        case QuestionType.TRUE_FALSE:
          return userAnswer === question.correctAnswer;
        case QuestionType.QUESTION_ANSWER:
          // Guard against non-string user answers
          if (typeof userAnswer !== 'string') return false;
          if (typeof question.correctAnswer !== 'string') return false;

          // Check if order should be ignored
          if (question.ignoreOrder) {
            return checkAnswersIgnoreOrder(userAnswer, question.correctAnswer);
          }

          // Case-insensitive comparison for text answers
          return question.correctAnswer.toLowerCase().trim() === userAnswer.toLowerCase().trim();
        case QuestionType.ENUMERATION:
          // Guard against non-array user answers
          if (!Array.isArray(userAnswer)) return false;
          // Guard against missing correctAnswers array
          if (!Array.isArray(question.correctAnswers)) return false;

          return checkEnumerationAnswer(
            userAnswer,
            question.correctAnswers,
            question.ignoreOrder,
            question.minCorrectAnswers
          );
        default:
          return false;
      }
    }
    return false;
  };

  // For enumeration questions
  const [currentEnumItem, setCurrentEnumItem] = useState<string>("");
  const [enumItems, setEnumItems] = useState<string[]>([]);

  // Initialize enumeration items when the question loads
  useEffect(() => {
    if (question.type === QuestionType.ENUMERATION && Array.isArray(userAnswer)) {
      setEnumItems(userAnswer as string[]);
    } else {
      setEnumItems([]);
    }
  }, [question, userAnswer]);

  // Add item to enumeration list
  const addEnumItem = () => {
    if (!currentEnumItem.trim()) return;

    const newItems = [...enumItems, currentEnumItem.trim()];
    setEnumItems(newItems);
    setUserAnswer(newItems);
    setCurrentEnumItem("");
  };

  // Remove item from enumeration list
  const removeEnumItem = (index: number) => {
    const newItems = enumItems.filter((_, i) => i !== index);
    setEnumItems(newItems);
    setUserAnswer(newItems);
  };

  switch (question.type) {
    case QuestionType.MULTIPLE_CHOICE:
      return (
        <div className="space-y-2 md:space-y-3">
          <h3 className="text-base font-medium md:text-lg break-words whitespace-normal overflow-wrap-anywhere">{question.question}</h3>
          <div className="space-y-2">
            {question.options.map((option, index) => (
              <Button
                key={`option-${question.id}-${index}`}
                variant={
                  userAnswer === index
                    ? isSubmitted
                      ? isCorrect()
                        ? "success"
                        : "destructive"
                      : "secondary"
                    : "outline"
                }
                className={`w-full justify-start px-3 py-3 text-left text-xs md:px-4 md:py-4 md:text-sm ${
                  isSubmitted && question.correctAnswer === index && "border-2 border-green-500"
                } whitespace-normal break-words`}
                onClick={() => !isSubmitted && setUserAnswer(index)}
                disabled={isSubmitted}
              >
                <span className="mr-2 flex-shrink-0 flex h-5 w-5 items-center justify-center rounded-full border text-xs md:h-6 md:w-6 md:text-sm">
                  {String.fromCharCode(65 + index)}
                </span>
                <span className="break-words overflow-wrap-anywhere">{option}</span>
              </Button>
            ))}
          </div>
          {isSubmitted && (
            <div className={`mt-2 rounded-md p-3 ${isCorrect() ? "bg-green-100" : "bg-red-100"}`}>
              <p className={`text-xs font-medium md:text-sm ${isCorrect() ? "text-green-700" : "text-red-700"}`}>
                {isCorrect() ? "Correct!" : "Incorrect"}
              </p>
              {question.explanation && <p className="mt-1 text-xs md:text-sm break-words">{question.explanation}</p>}
            </div>
          )}
        </div>
      );

    case QuestionType.TRUE_FALSE:
      return (
        <div className="space-y-2 md:space-y-3">
          <h3 className="text-base font-medium md:text-lg break-words whitespace-normal overflow-wrap-anywhere">{question.question}</h3>
          <div className="flex gap-2">
            <Button
              variant={
                userAnswer === true
                  ? isSubmitted
                    ? isCorrect()
                      ? "success"
                      : "destructive"
                    : "secondary"
                  : "outline"
              }
              className={`flex-1 text-xs md:text-sm ${
                isSubmitted && question.correctAnswer === true && "border-2 border-green-500"
              }`}
              onClick={() => !isSubmitted && setUserAnswer(true)}
              disabled={isSubmitted}
            >
              True
            </Button>
            <Button
              variant={
                userAnswer === false
                  ? isSubmitted
                    ? isCorrect()
                      ? "success"
                      : "destructive"
                    : "secondary"
                  : "outline"
              }
              className={`flex-1 ${
                isSubmitted && question.correctAnswer === false && "border-2 border-green-500"
              }`}
              onClick={() => !isSubmitted && setUserAnswer(false)}
              disabled={isSubmitted}
            >
              False
            </Button>
          </div>
          {isSubmitted && (
            <div className={`mt-2 rounded-md p-3 ${isCorrect() ? "bg-green-100" : "bg-red-100"}`}>
              <p className={`text-xs font-medium md:text-sm ${isCorrect() ? "text-green-700" : "text-red-700"}`}>
                {isCorrect() ? "Correct!" : "Incorrect"}
              </p>
              {question.explanation && <p className="mt-1 text-xs md:text-sm break-words">{question.explanation}</p>}
            </div>
          )}
        </div>
      );

    case QuestionType.QUESTION_ANSWER:
      return (
        <div className="space-y-2 md:space-y-3">
          <h3 className="text-base font-medium md:text-lg break-words whitespace-normal overflow-wrap-anywhere">{question.question}</h3>
          {question.ignoreOrder && (
            <p className="text-xs text-muted-foreground md:text-sm">
              Note: The order of words in your answer doesn't matter.
            </p>
          )}
          <div>
            <input
              type="text"
              value={typeof userAnswer === 'string' ? userAnswer : ''}
              onChange={(e) => !isSubmitted && setUserAnswer(e.target.value)}
              className={`w-full rounded-md border p-2 text-xs md:text-sm ${
                isSubmitted
                  ? isCorrect()
                    ? "border-green-500 bg-green-50"
                    : "border-red-500 bg-red-50"
                  : "border-gray-300"
              }`}
              placeholder="Type your answer here..."
              disabled={isSubmitted}
            />
          </div>
          {isSubmitted && (
            <div className={`mt-2 rounded-md p-3 ${isCorrect() ? "bg-green-100" : "bg-red-100"}`}>
              <p className={`text-xs font-medium md:text-sm ${isCorrect() ? "text-green-700" : "text-red-700"}`}>
                {isCorrect() ? "Correct!" : "Incorrect"}
              </p>
              <p className="mt-1 text-xs md:text-sm break-words">
                Correct answer: <span className="font-medium">{question.correctAnswer}</span>
              </p>
              {question.explanation && <p className="mt-1 text-xs md:text-sm break-words">{question.explanation}</p>}
            </div>
          )}
        </div>
      );

    case QuestionType.ENUMERATION:
      return (
        <div className="space-y-2 md:space-y-3">
          <h3 className="text-base font-medium md:text-lg break-words whitespace-normal overflow-wrap-anywhere">{question.question}</h3>
          {question.ignoreOrder && (
            <p className="text-xs text-muted-foreground md:text-sm">
              Note: The order of your answers doesn't matter.
            </p>
          )}
          {!isSubmitted ? (
            <div className="space-y-2">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={currentEnumItem}
                  onChange={(e) => setCurrentEnumItem(e.target.value)}
                  className="flex-1 rounded-md border border-gray-300 p-2 text-xs md:text-sm"
                  placeholder="Type an item and press Add or Enter"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && currentEnumItem.trim()) {
                      e.preventDefault();
                      addEnumItem();
                    }
                  }}
                />
                <Button
                  onClick={addEnumItem}
                  disabled={!currentEnumItem.trim()}
                  size="sm"
                  className="text-xs md:text-sm"
                >
                  Add
                </Button>
              </div>

              <div className="rounded-md border p-3 md:p-4">
                <h4 className="mb-2 text-xs font-medium md:text-sm">Your Answers:</h4>
                {enumItems.length === 0 ? (
                  <p className="text-xs text-muted-foreground md:text-sm">No items added yet.</p>
                ) : (
                  <ul className="space-y-1 md:space-y-2">
                    {enumItems.map((item, index) => (
                      <li key={`enum-${index}`} className="flex items-center justify-between text-xs md:text-sm">
                        <span className="flex items-center break-words overflow-wrap-anywhere max-w-[calc(100%-80px)]">
                          <span className="mr-1 text-xs font-medium md:mr-2 md:text-sm shrink-0">{index + 1}.</span>
                          <span className="break-words">{item}</span>
                        </span>
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-6 px-2 py-0 text-xs shrink-0"
                          onClick={() => removeEnumItem(index)}
                        >
                          Remove
                        </Button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          ) : (
            <div>
              <div className="rounded-md border p-3 md:p-4">
                <h4 className="mb-1 text-xs font-medium md:mb-2 md:text-sm">Your Answers:</h4>
                <ol className="ml-4 list-decimal space-y-1 text-xs md:ml-5 md:text-sm">
                  {enumItems.map((item, index) => (
                    <li key={`enum-result-${index}`} className="break-words">{item}</li>
                  ))}
                </ol>
              </div>

              <div className={`mt-2 rounded-md p-3 ${isCorrect() ? "bg-green-100" : "bg-red-100"}`}>
                <p className={`text-xs font-medium md:text-sm ${isCorrect() ? "text-green-700" : "text-red-700"}`}>
                  {isCorrect() ? "Correct!" : "Incorrect"}
                </p>
                <div className="mt-1 text-xs md:text-sm">
                  <p className="font-medium">Correct answers:</p>
                  <ol className="ml-4 list-decimal space-y-1 md:ml-5">
                    {question.correctAnswers.map((answer, index) => (
                      <li key={`correct-${index}`} className="break-words">{answer}</li>
                    ))}
                  </ol>
                </div>
                {question.explanation && <p className="mt-2 text-xs md:text-sm break-words">{question.explanation}</p>}
              </div>
            </div>
          )}
        </div>
      );

    default:
      return <p className="text-xs md:text-sm">Unknown question type</p>;
  }
};

const Practice = () => {
  const { subjectId } = useParams<{ subjectId: string }>();
  const navigate = useNavigate();
  const { state, dispatch } = useAppState();
  const { addLeaderboardEntry, refreshLeaderboard } = useLeaderboard(); // Added refreshLeaderboard

  // Get subject and questions
  const subject = subjectId ? getSubjectById(subjectId) : null;
  const practiceSet = subjectId ? getPracticeSetBySubjectId(subjectId) : null;

  // State for the practice quiz
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<(string | number | boolean | null | string[])[]>([]);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [quizCompleted, setQuizCompleted] = useState(false);

  // Add a new state to track auto-advancing to results
  const [autoAdvancing, setAutoAdvancing] = useState(false);

  // Leaderboard-related state
  const [showNamePrompt, setShowNamePrompt] = useState(false);
  const [studentName, setStudentName] = useState<string | null>(null);
  const [leaderboardEntryAdded, setLeaderboardEntryAdded] = useState(false);
  const [isAddingToLeaderboard, setIsAddingToLeaderboard] = useState(false);

  // Reset states on component mount (will run only once)
  useEffect(() => {
    // Reset all quiz-related states
    setCurrentQuestionIndex(0);
    setUserAnswers([]);
    setIsSubmitted(false);
    setShowResults(false);
    setQuizCompleted(false);
    setLeaderboardEntryAdded(false);
    setIsAddingToLeaderboard(false);

    return () => {
      // Clean up on unmount
      console.log('Practice component unmounted - resetting states');
    };
  }, []); // Empty dependency array means this runs only once on mount

  // Initialize answers array when practice set loads
  useEffect(() => {
    if (practiceSet) {
      const initialAnswers = practiceSet.questions.map(q => {
        if (q.type === QuestionType.ENUMERATION) return [] as string[];
        return null;
      });
      setUserAnswers(initialAnswers);

      // Reset leaderboard entry state for a new quiz attempt
      setLeaderboardEntryAdded(false);
      setIsAddingToLeaderboard(false);
      setQuizCompleted(false);

      // Show name prompt when practice set loads
      // Check if there's already a saved name
      const savedName = localStorage.getItem("studentName");
      if (savedName) {
        setStudentName(savedName);
      } else {
        setShowNamePrompt(true);
      }
    }
  }, [practiceSet]);

  // If no subject or practice set is found
  if (!subject || !practiceSet) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Alert variant="destructive">
          <AlertTitle>Practice Not Found</AlertTitle>
          <AlertDescription>
            The requested practice set could not be found. Please select a valid subject.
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

  const currentQuestion = practiceSet.questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / practiceSet.questions.length) * 100;

  // Update the user's answer for the current question
  const setUserAnswer = (answer: string | number | boolean | string[]) => {
    const newAnswers = [...userAnswers];
    newAnswers[currentQuestionIndex] = answer;
    setUserAnswers(newAnswers);
  };

  // Handle submitting the current answer
  const handleSubmit = () => {
    setIsSubmitted(true);

    // If this is the last question, automatically show results after a short delay
    if (currentQuestionIndex === practiceSet.questions.length - 1) {
      // Hide any buttons by setting a flag
      setAutoAdvancing(true);

      setTimeout(() => {
        handleNext();
      }, 800); // Reduced from 1500ms to 800ms for faster transition to results
    }
  };

  // Move to the next question
  const handleNext = () => {
    setIsSubmitted(false);

    if (currentQuestionIndex < practiceSet.questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    } else {
      // When the last question is completed, show results immediately
      console.log('Quiz completed, preparing to add leaderboard entry');
      setQuizCompleted(true);

      // Make sure leaderboardEntryAdded is false to allow adding a new entry
      setLeaderboardEntryAdded(false);
      setIsAddingToLeaderboard(false);

      dispatch({ type: "COMPLETE_PRACTICE_MODE", payload: subject.id });

      // Automatically show results without requiring user interaction
      setShowResults(true);
    }
  };

  // Handle name prompt close
  const handleNamePromptClose = (name: string | null) => {
    setShowNamePrompt(false);
    if (name) {
      setStudentName(name);
    }
  };

  // Calculate score
  const calculateScore = () => {
    let correct = 0;

    if (!practiceSet || !Array.isArray(practiceSet.questions)) {
      return {
        score: 0,
        total: 0,
        percentage: 0
      };
    }

    practiceSet.questions.forEach((question, index) => {
      const userAnswer = userAnswers[index];

      if (userAnswer !== null) {
        switch (question.type) {
          case QuestionType.MULTIPLE_CHOICE:
            if (userAnswer === question.correctAnswer) correct++;
            break;
          case QuestionType.TRUE_FALSE:
            if (userAnswer === question.correctAnswer) correct++;
            break;
          case QuestionType.QUESTION_ANSWER:
            if (typeof userAnswer === 'string' && typeof question.correctAnswer === 'string') {
              if (question.ignoreOrder) {
                if (checkAnswersIgnoreOrder(userAnswer, question.correctAnswer)) {
                  correct++;
                }
              } else if (question.correctAnswer.toLowerCase().trim() === userAnswer.toLowerCase().trim()) {
                correct++;
              }
            }
            break;
          case QuestionType.ENUMERATION:
            if (Array.isArray(userAnswer) && Array.isArray(question.correctAnswers)) {
              if (checkEnumerationAnswer(
                userAnswer,
                question.correctAnswers,
                question.ignoreOrder,
                question.minCorrectAnswers
              )) {
                correct++;
              }
            }
            break;
        }
      }
    });

    const total = practiceSet.questions.length || 1; // Prevent division by zero
    const percentage = Math.round((correct / total) * 100);

    return {
      score: correct,
      total: total,
      percentage: percentage
    };
  };

  const scoreData = calculateScore();

  // Add to leaderboard when quiz is completed - with robust duplicate prevention and improved loading states
  useEffect(() => {
    let isMounted = true;
    let addEntryInProgress = false;

    const addEntryToLeaderboard = async () => {
      // Guard clauses to strictly control when we add entries
      if (!quizCompleted || !studentName || leaderboardEntryAdded || addEntryInProgress) {
        console.log('Skipping leaderboard entry - conditions not met:', {
          quizCompleted,
          studentName: !!studentName,
          leaderboardEntryAdded,
          addEntryInProgress
        });
        return;
      }

      // Set flags to prevent duplicate execution
      addEntryInProgress = true;
      setIsAddingToLeaderboard(true);

      try {
        console.log(`Submitting leaderboard entry for ${studentName} with score ${scoreData.score}/${scoreData.total}`);

        // Only proceed if the component is still mounted
        if (isMounted) {
          // Add a timestamp-based unique identifier to avoid duplicates
          const uniqueScore = {
            name: studentName,
            subjectId: subject.id,
            score: scoreData.score,
            totalQuestions: scoreData.total,
            percentage: scoreData.percentage
          };

          await addLeaderboardEntry(uniqueScore);

          // Set flag that we've added the entry to prevent duplicate submissions
          if (isMounted) {
            console.log('Successfully added entry to leaderboard');
            setLeaderboardEntryAdded(true);

            // Force refresh the leaderboard data to update the displayed points immediately
            refreshLeaderboard();
          }
        }
      } catch (error) {
        console.error("Error adding entry to leaderboard:", error);
        // We still mark it as added to prevent multiple attempts
        if (isMounted) {
          console.log('Marking entry as added despite error');
          setLeaderboardEntryAdded(true);
        }
      } finally {
        if (isMounted) {
          setIsAddingToLeaderboard(false);
        }
        addEntryInProgress = false;
      }
    };

    // Use a smaller delay to ensure state is settled before adding to leaderboard
    if (quizCompleted && studentName && !leaderboardEntryAdded && !addEntryInProgress) {
      // Reduced timeout from 300ms to 100ms for faster response
      const timeoutId = setTimeout(addEntryToLeaderboard, 100);
      return () => {
        clearTimeout(timeoutId);
        isMounted = false;
      };
    }

    // Add a timeout to force resolve the loading state in case of any hang
    if (isAddingToLeaderboard && !leaderboardEntryAdded) {
      const forceResolveTimeout = setTimeout(() => {
        if (isMounted && isAddingToLeaderboard) {
          console.log('Force resolving loading state after timeout');
          setIsAddingToLeaderboard(false);
          setLeaderboardEntryAdded(true);
        }
      }, 2000); // Force resolve after 2 seconds (reduced from 3 seconds)

      return () => {
        clearTimeout(forceResolveTimeout);
        isMounted = false;
      };
    }

    return () => {
      isMounted = false;
    };
  }, [quizCompleted, studentName, leaderboardEntryAdded, isAddingToLeaderboard, addLeaderboardEntry, subject.id, scoreData, refreshLeaderboard]);

  // Determine if the current answer is valid for submission
  const isCurrentAnswerValid = () => {
    const answer = userAnswers[currentQuestionIndex];

    if (answer === null) return false;

    if (currentQuestion.type === QuestionType.ENUMERATION) {
      return Array.isArray(answer) && answer.length > 0;
    }

    return true;
  };

  return (
    <div className="container mx-auto px-3 py-4 md:px-4 md:py-6">
      {/* Student name prompt */}
      <StudentNamePrompt
        open={showNamePrompt}
        onClose={handleNamePromptClose}
        subjectId={subject.id}
        subjectTitle={subject.title}
      />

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
            <h1 className="text-lg font-bold md:text-2xl">{practiceSet.title}</h1>
            <p className="text-xs text-muted-foreground md:text-sm">{subject.title}</p>
          </div>
        </div>
        <Badge variant="outline" className="text-xs md:text-sm">
          Question {currentQuestionIndex + 1} of {practiceSet.questions.length}
        </Badge>
      </div>

      <Progress value={progress} className="mb-4 h-1.5 md:mb-6 md:h-2" />

      <Card className="mb-4 md:mb-6 overflow-hidden">
        <CardContent className="p-3 md:p-6">
          {currentQuestion && (
            <QuestionRenderer
              question={currentQuestion}
              userAnswer={userAnswers[currentQuestionIndex]}
              setUserAnswer={setUserAnswer}
              isSubmitted={isSubmitted}
            />
          )}
        </CardContent>
        <CardFooter className="flex justify-between border-t p-3 md:p-4">
          {!isSubmitted ? (
            <Button
              onClick={handleSubmit}
              disabled={!isCurrentAnswerValid()}
              size="sm"
              className="w-full text-xs md:w-auto md:text-sm"
            >
              Submit Answer
            </Button>
          ) : (
            // Only show the Next/See Results button if not auto-advancing
            !autoAdvancing && (
              <Button
                onClick={handleNext}
                size="sm"
                className="w-full text-xs md:w-auto md:text-sm"
              >
                {currentQuestionIndex < practiceSet.questions.length - 1 ? "Next Question" : "See Results"}
              </Button>
            )
          )}
        </CardFooter>
      </Card>

      {/* Results Dialog */}
      <Dialog
        open={showResults}
        onOpenChange={(open) => {
          // Only allow closing via the explicit "Return to Subject" button
          // Prevent closing by clicking outside or pressing escape
          if (open === false) {
            // Allow closing with explicit button click
            navigate(`/subject/${subject.id}`);
            setShowResults(false);
            return;
          }
          setShowResults(open);
        }}
      >
        <DialogContent className="max-h-[90vh] w-[90vw] max-w-lg overflow-y-auto p-4 md:p-6">
          <DialogHeader className="pb-2">
            <DialogTitle className="text-center text-xl md:text-2xl">Practice Results</DialogTitle>
          </DialogHeader>
          <div className="py-2 text-center">
            <div className="mx-auto mb-3 flex h-20 w-20 items-center justify-center rounded-full bg-primary/10 md:h-24 md:w-24">
              <span className="text-2xl font-bold text-primary md:text-3xl">{scoreData.percentage}%</span>
            </div>
            <p className="mb-2 text-lg font-medium md:text-xl">
              You scored {scoreData.score} out of {scoreData.total}
            </p>
            <p className="text-sm text-muted-foreground md:text-base">
              {scoreData.percentage >= 70
                ? "Great job! You've mastered this subject."
                : "Keep practicing to improve your score."}
            </p>

            {/* Show Leaderboard ranking display as soon as possible */}
            {studentName && (
              <div className="mt-2 max-h-[50vh] overflow-y-auto">
                <LeaderboardRankingDisplay
                  studentName={studentName}
                  subjectId={subject.id}
                  score={scoreData.score}
                  total={scoreData.total}
                  percentage={scoreData.percentage}
                />
              </div>
            )}

            {/* Loading indicator only if we haven't recorded the entry yet and loading is in progress */}
            {studentName && isAddingToLeaderboard && !leaderboardEntryAdded && (
              <div className="mt-3 flex justify-center">
                <div className="flex flex-col items-center">
                  <div className="mb-1 text-sm">Updating leaderboard...</div>
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent"></div>
                </div>
              </div>
            )}
          </div>
          <DialogFooter className="mt-2 flex sm:justify-center">
            <Button
              onClick={() => {
                setShowResults(false);
                navigate(`/subject/${subject.id}`);
              }}
            >
              Return to Subject
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Practice;
