import { useState, useEffect, type ReactNode } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { usePrivacy } from "@/context/PrivacyContext";
import { getSubjectById } from "@/data/subjects";
import PasswordPrompt from "@/components/PasswordPrompt";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Lock, ArrowLeft } from "lucide-react";

interface ProtectedRouteProps {
  children: ReactNode;
}

const ProtectedRoute = ({ children }: ProtectedRouteProps) => {
  const { subjectId } = useParams<{ subjectId: string }>();
  const navigate = useNavigate();
  const { isSubjectPrivate, hasAccessToSubject } = usePrivacy();
  const [isPasswordPromptOpen, setIsPasswordPromptOpen] = useState(false);

  // Get subject data
  const subject = subjectId ? getSubjectById(subjectId) : null;

  // Check privacy status
  const isPrivate = subject ? isSubjectPrivate(subject.id) : false;
  const hasAccess = subject ? hasAccessToSubject(subject.id) : false;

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
        <div className="mb-4 flex items-center md:mb-6">
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate("/")}
            className="mr-3 h-8 w-8 p-0 md:mr-4 md:h-9 md:w-auto md:px-3"
          >
            <ArrowLeft className="h-4 w-4" />
            <span className="sr-only md:not-sr-only md:ml-2">Back</span>
          </Button>
          <h1 className="flex items-center gap-2 text-xl font-bold md:text-3xl">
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

  // If not private or has access, render children
  return <>{children}</>;
};

export default ProtectedRoute;
