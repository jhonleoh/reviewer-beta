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
import { Archive, Calendar, EyeOff, Lock } from "lucide-react";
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
      <div className="container mx-auto px-4 py-8">
        <Alert variant="destructive">
          <AlertTitle>Subject Not Found</AlertTitle>
          <AlertDescription>
            The requested subject could not be found. Please select a valid subject.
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

  // If the subject is private and user doesn't have access, show a locked message
  if (isPrivate && !hasAccess) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center mb-6">
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate("/")}
            className="mr-4"
          >
            ← Back
          </Button>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            {subject.title}
            <Lock className="h-5 w-5 text-amber-500" />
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
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center">
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate("/")}
            className="mr-4"
          >
            ← Back
          </Button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-3xl font-bold">{subject.title}</h1>

              {/* Show locked/unlocked status for private subjects */}
              {isPrivate && (
                <Lock
                  className="h-5 w-5 text-green-500"
                  aria-label="Unlocked"
                />
              )}

              {/* Hidden status badge */}
              {subject.hidden && (
                <Badge
                  variant="outline"
                  className="text-xs bg-amber-100"
                >
                  Hidden
                </Badge>
              )}

              {/* Archive status badge */}
              {subject.archived && (
                <Badge
                  variant="secondary"
                  className="text-xs"
                >
                  Archived
                </Badge>
              )}
            </div>

            {/* Archive date */}
            {subject.archived && subject.archivedDate && (
              <div className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                <Calendar className="h-3 w-3" />
                <span>Archived on {subject.archivedDate}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Display notice when subject is hidden */}
      {subject.hidden && (
        <Alert variant="info" className="mb-6 bg-amber-50 border-amber-200">
          <EyeOff className="h-4 w-4" />
          <AlertTitle>Hidden Subject</AlertTitle>
          <AlertDescription>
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
        <TabsList className="w-full">
          <TabsTrigger value="overview" className="flex-1">Overview</TabsTrigger>
          <TabsTrigger
            value="practice"
            className="flex-1"
            disabled={!subject.hasPractice}
          >
            Practice
          </TabsTrigger>
          <TabsTrigger
            value="flashcards"
            className="flex-1"
            disabled={!subject.hasFlashcards}
          >
            Flashcards
          </TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="mt-6">
          <Card>
            <CardHeader className="pb-2">
              <div className="flex items-center gap-2">
                <Icon
                  name={subject.icon}
                  className="h-8 w-8 text-primary"
                />
                <CardTitle className="text-2xl">{subject.title}</CardTitle>
              </div>
              <CardDescription className="text-lg">
                {subject.description}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-medium">Available Review Modes:</h3>
                  <ul className="mt-2 space-y-2">
                    {subject.hasPractice && (
                      <li className="flex items-center">
                        <span className={`mr-2 inline-block h-3 w-3 rounded-full ${isPracticeCompleted ? 'bg-green-500' : 'bg-amber-500'}`} />
                        <span>Practice Mode: Test your knowledge with quizzes</span>
                      </li>
                    )}
                    {subject.hasFlashcards && (
                      <li className="flex items-center">
                        <span className={`mr-2 inline-block h-3 w-3 rounded-full ${isFlashcardCompleted ? 'bg-green-500' : 'bg-amber-500'}`} />
                        <span>Flashcard Mode: Study the material</span>
                      </li>
                    )}
                    {(!subject.hasPractice && !subject.hasFlashcards) && (
                      <li className="flex items-center text-muted-foreground">
                        <span>No review modes available for this subject.</span>
                      </li>
                    )}
                  </ul>
                </div>

                {(subject.hasPractice || subject.hasFlashcards) && (
                  <div className="rounded-md bg-muted p-4">
                    <h3 className="mb-2 font-medium">Suggested Learning Path:</h3>
                    <ol className="ml-5 list-decimal space-y-1">
                      <li>Start with Flashcards to study the subject material</li>
                      <li>Practice with quizzes to test your knowledge</li>
                      <li>Review any incorrect answers</li>
                    </ol>
                  </div>
                )}

                {/* Hidden subject info */}
                {subject.hidden && (
                  <Alert variant="secondary">
                    <AlertTitle className="flex items-center gap-2">
                      <EyeOff className="h-4 w-4" />
                      Hidden Subject
                    </AlertTitle>
                    <AlertDescription>
                      This subject is hidden from the main subject list. It can be accessed directly via its URL or shared with specific users.
                    </AlertDescription>
                  </Alert>
                )}

                {/* Archive status info */}
                {subject.archived && (
                  <Alert variant="secondary">
                    <AlertTitle className="flex items-center gap-2">
                      <Archive className="h-4 w-4" />
                      Archived Subject
                    </AlertTitle>
                    <AlertDescription>
                      This subject is archived. You can still view its content, but it won't appear in the main subjects list. Archived subjects cannot be restored.
                    </AlertDescription>
                  </Alert>
                )}

                {/* Private subject info */}
                {isPrivate && (
                  <Alert variant="secondary">
                    <AlertTitle className="flex items-center gap-2">
                      <Lock className="h-4 w-4" />
                      Password Protected Subject
                    </AlertTitle>
                    <AlertDescription>
                      This subject is password protected. You have unlocked it for this session.
                    </AlertDescription>
                  </Alert>
                )}
              </div>
            </CardContent>
            <CardFooter className="flex justify-end gap-3 border-t p-4">
              {subject.hasFlashcards && (
                <Button
                  variant="outline"
                  onClick={() => setActiveTab("flashcards")}
                >
                  Study Flashcards
                </Button>
              )}
              {subject.hasPractice && (
                <Button
                  onClick={() => setActiveTab("practice")}
                >
                  Take Practice Quiz
                </Button>
              )}
            </CardFooter>
          </Card>
        </TabsContent>

        {/* Practice Tab */}
        <TabsContent value="practice" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Practice Quiz</CardTitle>
              <CardDescription>
                Test your knowledge of {subject.title.toLowerCase()}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {practiceSet ? (
                <div className="space-y-4">
                  <p>{practiceSet.description}</p>
                  <div className="rounded-md bg-muted p-4">
                    <p className="font-medium">This quiz contains {practiceSet.questions.length} questions.</p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Questions include multiple choice, true/false, and short answers.
                    </p>
                  </div>
                </div>
              ) : (
                <p>No practice questions available for this subject.</p>
              )}
            </CardContent>
            <CardFooter className="border-t p-4">
              {practiceSet && (
                <Button
                  className="w-full"
                  onClick={() => navigate(`/practice/${subject.id}`)}
                >
                  Start Practice Quiz
                </Button>
              )}
            </CardFooter>
          </Card>
        </TabsContent>

        {/* Flashcards Tab */}
        <TabsContent value="flashcards" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Flashcards</CardTitle>
              <CardDescription>
                Study key concepts in {subject.title.toLowerCase()}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {flashcardSet ? (
                <div className="space-y-4">
                  <p>{flashcardSet.description}</p>
                  <div className="rounded-md bg-muted p-4">
                    <p className="font-medium">
                      This set contains {flashcardSet.cards.length} flashcards.
                    </p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Review the cards to learn key concepts before taking the practice quiz.
                    </p>
                  </div>
                </div>
              ) : (
                <p>No flashcards available for this subject.</p>
              )}
            </CardContent>
            <CardFooter className="border-t p-4">
              {flashcardSet && (
                <Button
                  className="w-full"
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
