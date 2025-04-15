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
    <div className="mb-3 md:mb-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold md:text-xl">
          Active Subjects
        </h2>

        <div className="flex gap-2">
          {/* Archive button */}
          <Button
            variant="outline"
            size="sm"
            onClick={goToArchivePage}
            className="h-8 text-xs md:h-9 md:text-sm"
            disabled={archivedSubjects.length === 0}
          >
            <Archive className="mr-1.5 h-3.5 w-3.5 md:mr-2 md:h-4 md:w-4" />
            <span className="hidden xs:inline">View Archive</span>
            <span className="xs:hidden">Archive</span>
          </Button>
        </div>
      </div>

      {/* Archive info - no mention of hidden subjects */}
      <div className="mt-1 text-xs text-muted-foreground md:mt-2 md:text-sm">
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
