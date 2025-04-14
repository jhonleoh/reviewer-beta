import { createContext, useContext, type ReactNode, useState, useEffect } from "react";
import {
  getVisibleActiveSubjects,
  getActiveSubjects,
  getArchivedSubjects,
  toggleArchiveStatus,
  type Subject
} from "@/data/subjects";

interface ArchiveContextType {
  visibleSubjects: Subject[];
  allActiveSubjects: Subject[];
  archivedSubjects: Subject[];
  toggleArchive: (subjectId: string) => void;
}

const ArchiveContext = createContext<ArchiveContextType | undefined>(undefined);

export function ArchiveProvider({ children }: { children: ReactNode }) {
  const [visibleSubjects, setVisibleSubjects] = useState<Subject[]>([]);
  const [allActiveSubjects, setAllActiveSubjects] = useState<Subject[]>([]);
  const [archivedSubjects, setArchivedSubjects] = useState<Subject[]>([]);

  // Load subjects on mount
  useEffect(() => {
    refreshSubjects();
  }, []);

  // Function to refresh the subjects lists
  const refreshSubjects = () => {
    setVisibleSubjects(getVisibleActiveSubjects());
    setAllActiveSubjects(getActiveSubjects());
    setArchivedSubjects(getArchivedSubjects());
  };

  // Function to toggle archive status
  const toggleArchive = (subjectId: string) => {
    toggleArchiveStatus(subjectId);
    refreshSubjects();
  };

  const value = {
    visibleSubjects,
    allActiveSubjects,
    archivedSubjects,
    toggleArchive,
  };

  return (
    <ArchiveContext.Provider value={value}>
      {children}
    </ArchiveContext.Provider>
  );
}

// Custom hook to use the archive context
export function useArchive() {
  const context = useContext(ArchiveContext);
  if (context === undefined) {
    throw new Error("useArchive must be used within an ArchiveProvider");
  }
  return context;
}
