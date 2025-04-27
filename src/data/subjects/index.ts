export interface Subject {
  id: string;
  title: string;
  description: string;
  icon: string; // This will be the name of a Lucide icon
  hasPractice: boolean;
  hasFlashcards: boolean;
  archived: boolean; // Whether the subject is archived
  archivedDate?: string; // Optional date when the subject was archived
  isPrivate?: boolean; // Whether the subject is private/password protected
  passwordHash?: string; // Hashed password for private subjects
  hidden?: boolean; // Whether the subject is hidden from the main list
}

// Sample subjects
export const subjects: Subject[] = [
  {
    id: "itec50",
    title: "ITEC50",
    description: "Review/Study ITEC50 Midterm",
    icon: "Computer",
    hasPractice: true,
    hasFlashcards: true,
    archived: false,
  },
  {
    id: "fitt2",
    title: "FITT2",
    description: "Review/Study FITT2 Midterm",
    icon: "ScanHeart",
    hasPractice: true,
    hasFlashcards: true,
    archived: false,
  },
  {
    id: "yz",
    title: "Yz",
    description: "",
    icon: "Flask",
    hasPractice: true,
    hasFlashcards: true,
    archived: true,
    isPrivate: true,
    passwordHash: "23f0db0e23f0db0e23f0db0e23f0db0e", // Hash for "chemistry123"
  },
  {
    id: "dalumat_it1c",
    title: "Dalumat",
    description: "For IT1C",
    icon: "Flask",
    hasPractice: true,
    hasFlashcards: true,
    archived: false,
    isPrivate: true,
    passwordHash: "03b754fd03b754fd03b754fd03b754fd",
    hidden: true,
  },
  {
    id: "gned01",
    title: "Arts Appreciation",
    description: "Review/Study GNED01 Midterm ",
    icon: "TestTube",
    hasPractice: true,
    hasFlashcards: true,
    archived: false,
  },
  // Add test subject for leaderboard testing
  {
    id: "test_subject",
    title: "Test Subject",
    description: "Test subject for leaderboard recording",
    icon: "Beaker",
    hasPractice: true,
    hasFlashcards: false,
    archived: false,
  },
];

// Utility function to get a subject by ID
export const getSubjectById = (id: string): Subject | undefined => {
  return subjects.find((subject) => subject.id === id);
};

// Utility function to get all active (non-archived) subjects
export const getActiveSubjects = (): Subject[] => {
  return subjects.filter((subject) => !subject.archived);
};

// Utility function to get all visible active subjects (not hidden, not archived)
export const getVisibleActiveSubjects = (): Subject[] => {
  return subjects.filter((subject) => !subject.archived && !subject.hidden);
};

// Utility function to get all archived subjects
export const getArchivedSubjects = (): Subject[] => {
  return subjects.filter((subject) => subject.archived);
};

// Utility function to toggle the archived status of a subject
export const toggleArchiveStatus = (id: string): Subject | undefined => {
  const subject = getSubjectById(id);
  if (subject) {
    subject.archived = !subject.archived;
    if (subject.archived) {
      subject.archivedDate = new Date().toISOString().split('T')[0]; // Format: YYYY-MM-DD
    } else {
      subject.archivedDate = undefined; // Use undefined assignment instead of delete
    }
    return subject;
  }
  return undefined;
};

// Utility function to set a subject's private status and password
export const setSubjectPrivacy = (
  id: string,
  isPrivate: boolean,
  password?: string
): Subject | undefined => {
  const subject = getSubjectById(id);
  if (subject) {
    subject.isPrivate = isPrivate;

    if (isPrivate && password) {
      // In a real app, use a proper cryptographic hashing function
      // This is a simple SHA-256 hash simulation
      subject.passwordHash = simpleHash(password);
    } else if (!isPrivate) {
      subject.passwordHash = undefined;
    }

    return subject;
  }
  return undefined;
};

// Utility function to verify a subject's password
export const verifySubjectPassword = (
  id: string,
  password: string
): boolean => {
  const subject = getSubjectById(id);
  if (!subject || !subject.isPrivate || !subject.passwordHash) {
    return false;
  }

  // Compare password hash
  return subject.passwordHash === simpleHash(password);
};

// Simple hash function (for demo purposes only)
// In a real application, use a proper cryptographic library with salt
function simpleHash(text: string): string {
  let hash = 0;
  for (let i = 0; i < text.length; i++) {
    const char = text.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash; // Convert to 32bit integer
  }

  // Convert to hex string and pad to ensure consistent length
  const hashHex = Math.abs(hash).toString(16).padStart(8, '0');
  // Add more complexity by repeating and mixing
  return hashHex.repeat(4);
}
