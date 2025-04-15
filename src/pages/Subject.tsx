import { useParams, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Icon } from "@/utils/icons";
import { getSubjectById } from "@/data/subjects";
import { getPracticeSetBySubjectId } from "@/data/practice";
import { getFlashcardSetBySubjectId } from "@/data/flashcards";
import { useAppState } from "@/context/StateContext";
import { usePrivacy } from "@/context/PrivacyContext";
import { Archive, Calendar, EyeOff, Lock, ArrowLeft } from "lucide-react";
import PasswordPrompt from "@/components/PasswordPrompt";

const Subject = () => {
  const { subjectId } = useParams<{ subjectId: string }>();
  const navigate = useNavigate();
  const { state, dispatch } = useAppState();
  const { isSubjectPrivate, hasAccessToSubject } = usePrivacy();
  const [activeTab, setActiveTab] = useState<string>("overview");
  const [isPasswordPromptOpen, setIsPasswordPromptOpen] = useState(false);

  // Get subject data
  const subject = subjectId ? getSubjectById(subjectId) : null;
  const practiceSet = subjectId ? getPracticeSetBySubjectId(subjectId) : null;
  const flashcardSet = subjectId ? getFlashcardSetBySubjectId(subjectId) : null;

  // Check privacy status
  const isPrivate = subject ? isSubjectPrivate(subject.id) : false;
  const hasAccess = subject ? hasAccessToSubject(subject.id) : false;

  // Check if practice/flashcard modes are completed
  const isPracticeCompleted = subjectId ? state.practiceModeCompleted[subjectId] : false;
  const isFlashcardCompleted = subjectId ? state.flashcardModeCompleted[subjectId] : false;

  // Set the current subject in the global state
  useEffect(() => {
    if (subjectId) {
      dispatch({ type: "SET_CURRENT_SUBJECT", payload: subjectId });
    }
    return () => {
      dispatch({ type: "SET_CURRENT_SUBJECT", payload: null });
    };
  }, [subjectId, dispatch]);

  // Check if the subject is private and the user doesn't have access
  useEffect(() => {
    if (isPrivate && !hasAccess) {
      setIsPasswordPromptOpen(true);
    }
  }, [isPrivate, hasAccess]);

  // Handle navigation if subject not found
  if (!subject) {
    return (
      <div className="container mx-auto px-3 py-4 md:px-4 md:py-6">
        <Alert variant="destructive">
          <AlertTitle>Subject Not Found</AlertTitle>
          <AlertDescription>
            The requested subject could not be found. Please select a valid subject.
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

  // If the subject is private and user doesn't have access, show a locked message
  if (isPrivate && !hasAccess) {
    return (
      <div className="container mx-auto px-3 py-4 md:px-4 md:py-6">
        <div className="flex items-center mb-4 md:mb-6">
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate("/")}
            className="mr-3 h-8 w-8 p-0 md:mr-4 md:h-9 md:w-auto md:px-3"
          >
            <ArrowLeft className="h-4 w-4" />
            <span className="sr-only md:not-sr-only md:ml-2">Back</span>
          </Button>
          <h1 className="text-xl font-bold flex items-center gap-2 md:text-3xl">
            {subject.title}
            <Lock className="h-4 w-4 text-amber-500 md:h-5 md:w-5" />
          </h1>
        </div>

        <Alert>
          <Lock className="h-4 w-4" />
          <AlertTitle>Password Protected Subject</AlertTitle>
          <AlertDescription>
            This subject requires a password to access. Please enter the password to view its content.
          </AlertDescription>
        </Alert>

        <Button
          className="mt-4"
          size="sm"
          onClick={() => setIsPasswordPromptOpen(true)}
        >
          Unlock Subject
        </Button>

        <PasswordPrompt
          subjectId={subject.id}
          subjectTitle={subject.title}
          isOpen={isPasswordPromptOpen}
          onOpenChange={setIsPasswordPromptOpen}
          onAuthenticated={() => window.location.reload()}
        />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-3 py-4 md:px-4 md:py-6">
      <div className="mb-4 flex items-center justify-between md:mb-6">
        <div className="flex items-center">
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate("/")}
            className="mr-3 h-8 w-8 p-0 md:mr-4 md:h-9 md:w-auto md:px-3"
          >
            <ArrowLeft className="h-4 w-4" />
            <span className="sr-only md:not-sr-only md:ml-2">Back</span>
          </Button>
          <div>
            <div className="flex items-center flex-wrap gap-1.5 md:gap-2">
              <h1 className="text-xl font-bold md:text-3xl">{subject.title}</h1>

              {/* Show locked/unlocked status for private subjects */}
              {isPrivate && (
                <Lock
                  className="h-4 w-4 text-green-500 md:h-5 md:w-5"
                  aria-label="Unlocked"
                />
              )}

              {/* Hidden status badge */}
              {subject.hidden && (
                <Badge
                  variant="outline"
                  className="text-[10px] bg-amber-100 md:text-xs"
                >
                  Hidden
                </Badge>
              )}

              {/* Archive status badge */}
              {subject.archived && (
                <Badge
                  variant="secondary"
                  className="text-[10px] md:text-xs"
                >
                  Archived
                </Badge>
              )}
            </div>

            {/* Archive date */}
            {subject.archived && subject.archivedDate && (
              <div className="mt-1 flex items-center gap-1 text-[10px] text-muted-foreground md:text-xs">
                <Calendar className="h-2.5 w-2.5 md:h-3 md:w-3" />
                <span>Archived on {subject.archivedDate}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Display notice when subject is hidden */}
      {subject.hidden && (
        <Alert variant="info" className="mb-4 bg-amber-50 border-amber-200 md:mb-6">
          <EyeOff className="h-4 w-4" />
          <AlertTitle>Hidden Subject</AlertTitle>
          <AlertDescription className="text-xs md:text-sm">
            This subject is hidden from the main subject list. It can only be accessed directly via its URL.
          </AlertDescription>
        </Alert>
      )}

      <Tabs
        defaultValue="overview"
        value={activeTab}
        onValueChange={setActiveTab}
        className="w-full"
      >
        <TabsList className="w-full grid grid-cols-3 h-auto">
          <TabsTrigger value="overview" className="text-xs py-1.5 px-1 md:text-sm md:py-2 md:px-2">Overview</TabsTrigger>
          <TabsTrigger
            value="practice"
            className="text-xs py-1.5 px-1 md:text-sm md:py-2 md:px-2"
            disabled={!subject.hasPractice}
          >
            Practice
          </TabsTrigger>
          <TabsTrigger
            value="flashcards"
            className="text-xs py-1.5 px-1 md:text-sm md:py-2 md:px-2"
            disabled={!subject.hasFlashcards}
          >
            Flashcards
          </TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="mt-4 md:mt-6">
          <Card>
            <CardHeader className="p-4 pb-2 md:pb-2">
              <div className="flex items-center gap-2">
                <Icon
                  name={subject.icon}
                  className="h-6 w-6 text-primary md:h-8 md:w-8"
                />
                <CardTitle className="text-lg md:text-2xl">{subject.title}</CardTitle>
              </div>
              <CardDescription className="text-sm md:text-lg">
                {subject.description}
              </CardDescription>
            </CardHeader>
            <CardContent className="p-4">
              <div className="space-y-3 md:space-y-4">
                <div>
                  <h3 className="text-base font-medium md:text-lg">Available Review Modes:</h3>
                  <ul className="mt-1.5 space-y-1.5 md:mt-2 md:space-y-2">
                    {subject.hasPractice && (
                      <li className="flex items-center">
                        <span className={`mr-2 inline-block h-2.5 w-2.5 rounded-full md:h-3 md:w-3 ${isPracticeCompleted ? 'bg-green-500' : 'bg-amber-500'}`} />
                        <span className="text-xs md:text-base">Practice Mode: Test your knowledge with quizzes</span>
                      </li>
                    )}
                    {subject.hasFlashcards && (
                      <li className="flex items-center">
                        <span className={`mr-2 inline-block h-2.5 w-2.5 rounded-full md:h-3 md:w-3 ${isFlashcardCompleted ? 'bg-green-500' : 'bg-amber-500'}`} />
                        <span className="text-xs md:text-base">Flashcard Mode: Study the material</span>
                      </li>
                    )}
                    {(!subject.hasPractice && !subject.hasFlashcards) && (
                      <li className="flex items-center text-muted-foreground text-xs md:text-base">
                        <span>No review modes available for this subject.</span>
                      </li>
                    )}
                  </ul>
                </div>

                {(subject.hasPractice || subject.hasFlashcards) && (
                  <div className="rounded-md bg-muted p-3 md:p-4">
                    <h3 className="mb-1.5 text-xs font-medium md:mb-2 md:text-base">Suggested Learning Path:</h3>
                    <ol className="ml-4 list-decimal space-y-1 text-xs md:ml-5 md:space-y-1 md:text-sm">
                      <li>Start with Flashcards to study the subject material</li>
                      <li>Practice with quizzes to test your knowledge</li>
                      <li>Review any incorrect answers</li>
                    </ol>
                  </div>
                )}

                {/* Hidden subject info */}
                {subject.hidden && (
                  <Alert variant="secondary" className="text-xs md:text-sm">
                    <AlertTitle className="flex items-center gap-2">
                      <EyeOff className="h-3 w-3 md:h-4 md:w-4" />
                      Hidden Subject
                    </AlertTitle>
                    <AlertDescription>
                      This subject is hidden from the main subject list. It can be accessed directly via its URL or shared with specific users.
                    </AlertDescription>
                  </Alert>
                )}

                {/* Archive status info */}
                {subject.archived && (
                  <Alert variant="secondary" className="text-xs md:text-sm">
                    <AlertTitle className="flex items-center gap-2">
                      <Archive className="h-3 w-3 md:h-4 md:w-4" />
                      Archived Subject
                    </AlertTitle>
                    <AlertDescription>
                      This subject is archived. You can still view its content, but it won't appear in the main subjects list. Archived subjects cannot be restored.
                    </AlertDescription>
                  </Alert>
                )}

                {/* Private subject info */}
                {isPrivate && (
                  <Alert variant="secondary" className="text-xs md:text-sm">
                    <AlertTitle className="flex items-center gap-2">
                      <Lock className="h-3 w-3 md:h-4 md:w-4" />
                      Password Protected Subject
                    </AlertTitle>
                    <AlertDescription>
                      This subject is password protected. You have unlocked it for this session.
                    </AlertDescription>
                  </Alert>
                )}
              </div>
            </CardContent>
            <CardFooter className="flex flex-col sm:flex-row justify-end gap-2 border-t p-4">
              {subject.hasFlashcards && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setActiveTab("flashcards")}
                  className="w-full justify-center sm:w-auto text-xs md:text-sm"
                >
                  Study Flashcards
                </Button>
              )}
              {subject.hasPractice && (
                <Button
                  size="sm"
                  onClick={() => setActiveTab("practice")}
                  className="w-full justify-center sm:w-auto text-xs md:text-sm"
                >
                  Take Practice Quiz
                </Button>
              )}
            </CardFooter>
          </Card>
        </TabsContent>

        {/* Practice Tab */}
        <TabsContent value="practice" className="mt-4 md:mt-6">
          <Card>
            <CardHeader className="p-4">
              <CardTitle className="text-base md:text-xl">Practice Quiz</CardTitle>
              <CardDescription className="text-xs md:text-sm">
                Test your knowledge of {subject.title.toLowerCase()}
              </CardDescription>
            </CardHeader>
            <CardContent className="p-4">
              {practiceSet ? (
                <div className="space-y-3 md:space-y-4">
                  <p className="text-xs md:text-sm">{practiceSet.description}</p>
                  <div className="rounded-md bg-muted p-3 md:p-4">
                    <p className="font-medium text-xs md:text-sm">This quiz contains {practiceSet.questions.length} questions.</p>
                    <p className="mt-1 text-[10px] text-muted-foreground md:text-xs">
                      Questions include multiple choice, true/false, and short answers.
                    </p>
                  </div>
                </div>
              ) : (
                <p className="text-xs md:text-sm">No practice questions available for this subject.</p>
              )}
            </CardContent>
            <CardFooter className="border-t p-4">
              {practiceSet && (
                <Button
                  className="w-full text-xs md:text-sm"
                  size="sm"
                  onClick={() => navigate(`/practice/${subject.id}`)}
                >
                  Start Practice Quiz
                </Button>
              )}
            </CardFooter>
          </Card>
        </TabsContent>

        {/* Flashcards Tab */}
        <TabsContent value="flashcards" className="mt-4 md:mt-6">
          <Card>
            <CardHeader className="p-4">
              <CardTitle className="text-base md:text-xl">Flashcards</CardTitle>
              <CardDescription className="text-xs md:text-sm">
                Study key concepts in {subject.title.toLowerCase()}
              </CardDescription>
            </CardHeader>
            <CardContent className="p-4">
              {flashcardSet ? (
                <div className="space-y-3 md:space-y-4">
                  <p className="text-xs md:text-sm">{flashcardSet.description}</p>
                  <div className="rounded-md bg-muted p-3 md:p-4">
                    <p className="font-medium text-xs md:text-sm">
                      This set contains {flashcardSet.cards.length} flashcards.
                    </p>
                    <p className="mt-1 text-[10px] text-muted-foreground md:text-xs">
                      Review the cards to learn key concepts before taking the practice quiz.
                    </p>
                  </div>
                </div>
              ) : (
                <p className="text-xs md:text-sm">No flashcards available for this subject.</p>
              )}
            </CardContent>
            <CardFooter className="border-t p-4">
              {flashcardSet && (
                <Button
                  className="w-full text-xs md:text-sm"
                  size="sm"
                  onClick={() => navigate(`/flashcards/${subject.id}`)}
                >
                  Study Flashcards
                </Button>
              )}
            </CardFooter>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Subject;
