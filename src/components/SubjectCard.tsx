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
        <CardHeader className="relative bg-primary/10 p-3 pb-3 md:p-4 md:pb-4">
          <div className="flex items-center gap-1.5 md:gap-2">
            <Icon
              name={subject.icon}
              className="h-5 w-5 text-primary md:h-6 md:w-6"
            />
            <CardTitle className="text-base md:text-lg">{subject.title}</CardTitle>

            {isPrivate && (
              <Lock
                className="h-3.5 w-3.5 text-amber-500 md:h-4 md:w-4"
                aria-label={hasAccess ? "Unlocked" : "Password Protected"}
              />
            )}
          </div>

          {subject.archived && (
            <Badge
              variant="secondary"
              className="absolute right-3 top-3 text-xs md:right-4 md:top-4"
            >
              Archived
            </Badge>
          )}
        </CardHeader>

        <CardContent className="p-3 pt-3 md:p-4 md:pt-4">
          <CardDescription className="line-clamp-3 text-sm md:text-base">
            {subject.description}
          </CardDescription>

          {subject.archived && subject.archivedDate && (
            <div className="mt-3 flex items-center gap-1 text-[10px] text-muted-foreground md:mt-4 md:text-xs">
              <Calendar className="h-2.5 w-2.5 md:h-3 md:w-3" />
              <span>Archived on {subject.archivedDate}</span>
            </div>
          )}

          {isPrivate && (
            <div className="mt-3 flex items-center gap-1 text-[10px] text-muted-foreground md:mt-4 md:text-xs">
              <Lock className="h-2.5 w-2.5 md:h-3 md:w-3" />
              <span>Password protected</span>
            </div>
          )}
        </CardContent>

        <CardFooter className="flex justify-end gap-2 border-t bg-muted/30 p-3 md:p-4">
          <Button
            variant="outline"
            size="sm"
            onClick={handleViewSubject}
            className="text-xs md:text-sm"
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
