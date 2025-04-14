import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Trophy, Loader2 } from "lucide-react";

import { getSubjectById } from "@/data/subjects";
import { getPracticeSetBySubjectId, type Question, QuestionType } from "@/data/practice";
import { useAppState } from "@/context/StateContext";
import { encodeData, decodeData } from "@/utils/dataProtection";
import { useLeaderboard } from "@/context/LeaderboardContext";
import StudentNamePrompt from "@/components/StudentNamePrompt";
import LeaderboardRankingDisplay from "@/components/LeaderboardRankingDisplay";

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

// Component to render the appropriate question type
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
        <div className="space-y-3">
          <h3 className="text-lg font-medium">{question.question}</h3>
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
                className={`w-full justify-start py-6 text-left ${
                  isSubmitted && question.correctAnswer === index && "border-2 border-green-500"
                }`}
                onClick={() => !isSubmitted && setUserAnswer(index)}
                disabled={isSubmitted}
              >
                <span className="mr-2 flex h-6 w-6 items-center justify-center rounded-full border">
                  {String.fromCharCode(65 + index)}
                </span>
                {option}
              </Button>
            ))}
          </div>
          {isSubmitted && (
            <div className={`mt-3 rounded-md p-3 ${isCorrect() ? "bg-green-100" : "bg-red-100"}`}>
              <p className={`font-medium ${isCorrect() ? "text-green-700" : "text-red-700"}`}>
                {isCorrect() ? "Correct!" : "Incorrect"}
              </p>
              {question.explanation && <p className="mt-1 text-sm">{question.explanation}</p>}
            </div>
          )}
        </div>
      );

    case QuestionType.TRUE_FALSE:
      return (
        <div className="space-y-3">
          <h3 className="text-lg font-medium">{question.question}</h3>
          <div className="flex gap-3">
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
              className={`flex-1 ${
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
            <div className={`mt-3 rounded-md p-3 ${isCorrect() ? "bg-green-100" : "bg-red-100"}`}>
              <p className={`font-medium ${isCorrect() ? "text-green-700" : "text-red-700"}`}>
                {isCorrect() ? "Correct!" : "Incorrect"}
              </p>
              {question.explanation && <p className="mt-1 text-sm">{question.explanation}</p>}
            </div>
          )}
        </div>
      );

    case QuestionType.QUESTION_ANSWER:
      return (
        <div className="space-y-3">
          <h3 className="text-lg font-medium">{question.question}</h3>
          {question.ignoreOrder && (
            <p className="text-sm text-muted-foreground">
              Note: The order of words in your answer doesn't matter.
            </p>
          )}
          <div>
            <input
              type="text"
              value={typeof userAnswer === 'string' ? userAnswer : ''}
              onChange={(e) => !isSubmitted && setUserAnswer(e.target.value)}
              className={`w-full rounded-md border p-2 ${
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
            <div className={`mt-3 rounded-md p-3 ${isCorrect() ? "bg-green-100" : "bg-red-100"}`}>
              <p className={`font-medium ${isCorrect() ? "text-green-700" : "text-red-700"}`}>
                {isCorrect() ? "Correct!" : "Incorrect"}
              </p>
              <p className="mt-1 text-sm">
                Correct answer: <span className="font-medium">{question.correctAnswer}</span>
              </p>
              {question.explanation && <p className="mt-1 text-sm">{question.explanation}</p>}
            </div>
          )}
        </div>
      );

    case QuestionType.ENUMERATION:
      return (
        <div className="space-y-3">
          <h3 className="text-lg font-medium">{question.question}</h3>
          {question.ignoreOrder && (
            <p className="text-sm text-muted-foreground">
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
                  className="flex-1 rounded-md border border-gray-300 p-2"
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
                >
                  Add
                </Button>
              </div>

              <div className="rounded-md border p-4">
                <h4 className="mb-2 font-medium">Your Answers:</h4>
                {enumItems.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No items added yet.</p>
                ) : (
                  <ul className="space-y-2">
                    {enumItems.map((item, index) => (
                      <li key={`enum-${index}`} className="flex items-center justify-between">
                        <span className="flex items-center">
                          <span className="mr-2 text-sm font-medium">{index + 1}.</span>
                          {item}
                        </span>
                        <Button
                          variant="outline"
                          size="sm"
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
              <div className="rounded-md border p-4">
                <h4 className="mb-2 font-medium">Your Answers:</h4>
                <ol className="ml-5 list-decimal space-y-1">
                  {enumItems.map((item, index) => (
                    <li key={`enum-result-${index}`}>{item}</li>
                  ))}
                </ol>
              </div>

              <div className={`mt-3 rounded-md p-3 ${isCorrect() ? "bg-green-100" : "bg-red-100"}`}>
                <p className={`font-medium ${isCorrect() ? "text-green-700" : "text-red-700"}`}>
                  {isCorrect() ? "Correct!" : "Incorrect"}
                </p>
                <div className="mt-1 text-sm">
                  <p className="font-medium">Correct answers:</p>
                  <ol className="ml-5 list-decimal space-y-1">
                    {question.correctAnswers.map((answer, index) => (
                      <li key={`correct-${index}`}>{answer}</li>
                    ))}
                  </ol>
                </div>
                {question.explanation && <p className="mt-2 text-sm">{question.explanation}</p>}
              </div>
            </div>
          )}
        </div>
      );

    default:
      return <p>Unknown question type</p>;
  }
};

const Practice = () => {
  const { subjectId } = useParams<{ subjectId: string }>();
  const navigate = useNavigate();
  const { state, dispatch } = useAppState();
  const { addLeaderboardEntry } = useLeaderboard();

  // Get subject and questions
  const subject = subjectId ? getSubjectById(subjectId) : null;
  const practiceSet = subjectId ? getPracticeSetBySubjectId(subjectId) : null;

  // State for the practice quiz
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<(string | number | boolean | null | string[])[]>([]);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [quizCompleted, setQuizCompleted] = useState(false);

  // Leaderboard-related state
  const [showNamePrompt, setShowNamePrompt] = useState(false);
  const [studentName, setStudentName] = useState<string | null>(null);
  const [leaderboardEntryAdded, setLeaderboardEntryAdded] = useState(false);
  const [isAddingToLeaderboard, setIsAddingToLeaderboard] = useState(false);

  // Initialize answers array when practice set loads
  useEffect(() => {
    if (practiceSet) {
      const initialAnswers = practiceSet.questions.map(q => {
        if (q.type === QuestionType.ENUMERATION) return [] as string[];
        return null;
      });
      setUserAnswers(initialAnswers);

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
  };

  // Move to the next question
  const handleNext = () => {
    setIsSubmitted(false);

    if (currentQuestionIndex < practiceSet.questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    } else {
      setQuizCompleted(true);
      dispatch({ type: "COMPLETE_PRACTICE_MODE", payload: subject.id });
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

  // Add to leaderboard when quiz is completed - with robust duplicate prevention
  useEffect(() => {
    let isMounted = true;
    let addEntryInProgress = false;

    const addEntryToLeaderboard = async () => {
      // Guard clauses to strictly control when we add entries
      if (!quizCompleted || !studentName || leaderboardEntryAdded || addEntryInProgress) {
        return;
      }

      // Set flags to prevent duplicate execution
      addEntryInProgress = true;
      setIsAddingToLeaderboard(true);

      try {
        console.log(`Adding entry for ${studentName} on subject ${subject.id} with score ${scoreData.score}`);

        // Only proceed if the component is still mounted
        if (isMounted) {
          await addLeaderboardEntry({
            name: studentName,
            subjectId: subject.id,
            score: scoreData.score,
            totalQuestions: scoreData.total,
            percentage: scoreData.percentage
          });

          // Set flag that we've added the entry to prevent duplicate submissions
          if (isMounted) {
            console.log('Successfully added entry to leaderboard');
            setLeaderboardEntryAdded(true);
          }
        }
      } catch (error) {
        console.error("Error adding entry to leaderboard:", error);
        // We still mark it as added to prevent multiple attempts and get out of loading state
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

    // Use a small delay to ensure state is settled before adding to leaderboard
    if (quizCompleted && studentName && !leaderboardEntryAdded && !addEntryInProgress) {
      const timeoutId = setTimeout(addEntryToLeaderboard, 300);

      // Add a failsafe timeout to ensure we never stay in loading state indefinitely
      const failsafeTimeoutId = setTimeout(() => {
        if (isMounted && isAddingToLeaderboard) {
          console.log('Failsafe timeout triggered - forcing completion of leaderboard submission');
          setIsAddingToLeaderboard(false);
          setLeaderboardEntryAdded(true);
        }
      }, 8000); // 8 seconds timeout

      return () => {
        clearTimeout(timeoutId);
        clearTimeout(failsafeTimeoutId);
        isMounted = false;
      };
    }

    return () => {
      isMounted = false;
    };
  }, [quizCompleted, studentName, leaderboardEntryAdded, addLeaderboardEntry, subject.id, scoreData]);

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
    <div className="container mx-auto px-4 py-8">
      {/* Student name prompt */}
      <StudentNamePrompt
        open={showNamePrompt}
        onClose={handleNamePromptClose}
        subjectId={subject.id}
        subjectTitle={subject.title}
      />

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
            <h1 className="text-2xl font-bold">{practiceSet.title}</h1>
            <p className="text-muted-foreground">{subject.title}</p>
          </div>
        </div>
        <Badge variant="outline" className="text-sm">
          Question {currentQuestionIndex + 1} of {practiceSet.questions.length}
        </Badge>
      </div>

      <Progress value={progress} className="mb-6 h-2" />

      <Card className="mb-6">
        <CardContent className="p-6">
          {currentQuestion && (
            <QuestionRenderer
              question={currentQuestion}
              userAnswer={userAnswers[currentQuestionIndex]}
              setUserAnswer={setUserAnswer}
              isSubmitted={isSubmitted}
            />
          )}
        </CardContent>
        <CardFooter className="flex justify-between border-t p-4">
          {!isSubmitted ? (
            <Button
              onClick={handleSubmit}
              disabled={!isCurrentAnswerValid()}
            >
              Submit Answer
            </Button>
          ) : (
            <Button onClick={handleNext}>
              {currentQuestionIndex < practiceSet.questions.length - 1 ? "Next Question" : "See Results"}
            </Button>
          )}
        </CardFooter>
      </Card>

      {/* Results Dialog */}
      <Dialog open={showResults} onOpenChange={setShowResults}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-center text-2xl">Practice Results</DialogTitle>
          </DialogHeader>
          <div className="py-4 text-center">
            <div className="mx-auto mb-4 flex h-24 w-24 items-center justify-center rounded-full bg-primary/10">
              <span className="text-3xl font-bold text-primary">{scoreData.percentage}%</span>
            </div>
            <p className="mb-2 text-xl font-medium">
              You scored {scoreData.score} out of {scoreData.total}
            </p>
            <p className="text-muted-foreground mb-4">
              {scoreData.percentage >= 70
                ? "Great job! You've mastered this subject."
                : "Keep practicing to improve your score."}
            </p>

            {/* Student Rank Display - New Section */}
            {studentName && (
              <div className="mb-4 border-t border-b py-3 border-primary/20">
                <p className="text-lg font-semibold">Your Ranking</p>
                <div className="mt-2 flex items-center justify-center">
                  <Trophy className="mr-2 h-5 w-5 text-yellow-500" />
                  <span className="text-lg font-bold rank-number">
                    {/* This will be filled by LeaderboardRankingDisplay component via DOM manipulation */}
                    <span id="student-rank-value">--</span>
                    <span className="text-sm font-normal opacity-70"> / </span>
                    <span id="student-rank-total" className="text-sm font-normal opacity-70">--</span>
                  </span>
                </div>
              </div>
            )}

            {/* Always show leaderboard ranking display if we have a student name */}
            {studentName && (
              <LeaderboardRankingDisplay
                studentName={studentName}
                subjectId={subject.id}
                score={scoreData.score}
                total={scoreData.total}
                percentage={scoreData.percentage}
              />
            )}
          </div>
          <DialogFooter className="flex sm:justify-center">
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
