import { useNavigate } from "react-router-dom";
import { useArchive } from "@/context/ArchiveContext";
import SubjectCard from "@/components/SubjectCard";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Archive as ArchiveIcon, ArchiveRestore } from "lucide-react";

const Archive = () => {
  const navigate = useNavigate();
  const { archivedSubjects } = useArchive();

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6 flex items-center">
        <Button
          variant="outline"
          size="sm"
          onClick={() => navigate("/")}
          className="mr-4"
        >
          ← Back to Portal
        </Button>
        <div>
          <h1 className="text-2xl font-bold">Subject Archive</h1>
          <p className="text-sm text-muted-foreground">
            View and access archived subjects
          </p>
        </div>
      </div>

      <div className="mb-6 rounded-lg border bg-card p-4 text-card-foreground shadow-sm">
        <div className="flex items-start gap-4">
          <div className="rounded-full bg-primary/10 p-2">
            <ArchiveIcon className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h3 className="text-lg font-medium">About the Archive</h3>
            <p className="mt-1 text-muted-foreground">
              The archive stores inactive subjects which may be accessed in the future.
              Archived subjects will be kept for reference and will not be restored.
            </p>
          </div>
        </div>
      </div>

      {archivedSubjects.length === 0 ? (
        <Alert>
          <ArchiveRestore className="h-4 w-4" />
          <AlertTitle>No Archived Subjects</AlertTitle>
          <AlertDescription>
            There are currently no archived subjects. Subjects are archived by the administrator when they are no longer needed.
          </AlertDescription>
        </Alert>
      ) : (
        <>
          <p className="mb-4 text-sm font-medium text-muted-foreground">
            {archivedSubjects.length} archived subject(s) found
          </p>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {archivedSubjects.map((subject) => (
              <SubjectCard key={subject.id} subject={subject} />
            ))}
          </div>
        </>
      )}

      <div className="mt-8 text-center">
        <Button
          variant="outline"
          onClick={() => navigate("/")}
        >
          Return to Active Subjects
        </Button>
      </div>
    </div>
  );
};

export default Archive;
