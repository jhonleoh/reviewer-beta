import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Icon } from "@/utils/icons";
import type { Subject } from "@/data/subjects";
import { Calendar, Lock } from "lucide-react";
import { useState } from "react";
import { usePrivacy } from "@/context/PrivacyContext";
import PasswordPrompt from "./PasswordPrompt";

interface SubjectCardProps {
  subject: Subject;
}

const SubjectCard = ({ subject }: SubjectCardProps) => {
  const navigate = useNavigate();
  const [isPasswordPromptOpen, setIsPasswordPromptOpen] = useState(false);
  const { isSubjectPrivate, hasAccessToSubject } = usePrivacy();

  const isPrivate = isSubjectPrivate(subject.id);
  const hasAccess = hasAccessToSubject(subject.id);

  const handleViewSubject = () => {
    if (isPrivate && !hasAccess) {
      setIsPasswordPromptOpen(true);
    } else {
      navigate(`/subject/${subject.id}`);
    }
  };

  return (
    <>
      <Card className={`overflow-hidden transition-all duration-200 hover:shadow-lg ${
        subject.archived ? 'bg-muted/40' : ''
      }`}>
        <CardHeader className="relative bg-primary/10 pb-4">
          <div className="flex items-center gap-2">
            <Icon
              name={subject.icon}
              className="h-6 w-6 text-primary"
            />
            <CardTitle>{subject.title}</CardTitle>

            {isPrivate && (
              <Lock
                className="h-4 w-4 text-amber-500"
                aria-label={hasAccess ? "Unlocked" : "Password Protected"}
              />
            )}
          </div>

          {subject.archived && (
            <Badge
              variant="secondary"
              className="absolute right-4 top-4"
            >
              Archived
            </Badge>
          )}
        </CardHeader>

        <CardContent className="pt-4">
          <CardDescription className="text-base">
            {subject.description}
          </CardDescription>

          {subject.archived && subject.archivedDate && (
            <div className="mt-4 flex items-center gap-1 text-xs text-muted-foreground">
              <Calendar className="h-3 w-3" />
              <span>Archived on {subject.archivedDate}</span>
            </div>
          )}

          {isPrivate && (
            <div className="mt-4 flex items-center gap-1 text-xs text-muted-foreground">
              <Lock className="h-3 w-3" />
              <span>Password protected</span>
            </div>
          )}
        </CardContent>

        <CardFooter className="flex justify-end gap-2 border-t bg-muted/30 p-4">
          <Button
            variant="outline"
            onClick={handleViewSubject}
          >
            {isPrivate && !hasAccess ? "Unlock" : subject.archived ? "View" : "Start Review"}
          </Button>
        </CardFooter>
      </Card>

      <PasswordPrompt
        subjectId={subject.id}
        subjectTitle={subject.title}
        isOpen={isPasswordPromptOpen}
        onOpenChange={setIsPasswordPromptOpen}
        onAuthenticated={() => navigate(`/subject/${subject.id}`)}
      />
    </>
  );
};

export default SubjectCard;
