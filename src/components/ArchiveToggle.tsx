import { Archive } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useArchive } from "@/context/ArchiveContext";
import { useNavigate } from "react-router-dom";

const ArchiveToggle = () => {
  const { archivedSubjects } = useArchive();
  const navigate = useNavigate();

  // Navigate to the dedicated archive page
  const goToArchivePage = () => {
    navigate("/archive");
  };

  return (
    <div className="mb-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">
          Active Subjects
        </h2>

        <div className="flex gap-2">
          {/* Archive button */}
          <Button
            variant="outline"
            size="sm"
            onClick={goToArchivePage}
            className="flex items-center gap-2"
            disabled={archivedSubjects.length === 0}
          >
            <Archive className="h-4 w-4" />
            <span>View Archive</span>
          </Button>
        </div>
      </div>

      {/* Archive info - no mention of hidden subjects */}
      <div className="mt-2 text-sm text-muted-foreground">
        <p>
          {archivedSubjects.length > 0 ? (
            <span>
              {archivedSubjects.length} subject(s) in archive.
            </span>
          ) : (
            "No archived subjects."
          )}
        </p>
      </div>
    </div>
  );
};

export default ArchiveToggle;
