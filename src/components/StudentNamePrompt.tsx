import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Trophy } from "lucide-react";

interface StudentNamePromptProps {
  open: boolean;
  onClose: (name: string | null, userId?: string) => void;
  subjectId: string;
  subjectTitle: string;
}

const StudentNamePrompt = ({ open, onClose, subjectId, subjectTitle }: StudentNamePromptProps) => {
  const [name, setName] = useState("");
  const [savedName, setSavedName] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);

  // Load previously used name and userId from localStorage
  useEffect(() => {
    const storedName = localStorage.getItem("studentName");
    const storedUserId = localStorage.getItem("studentUserId");

    if (storedName) {
      setSavedName(storedName);
      setName(storedName);
    }

    if (storedUserId) {
      setUserId(storedUserId);
    } else {
      // Generate a new userId if none exists
      const newUserId = crypto.randomUUID();
      setUserId(newUserId);
      localStorage.setItem("studentUserId", newUserId);
    }
  }, []);

  const handleSubmit = () => {
    if (name.trim()) {
      // Ensure we have a userId
      const currentUserId = userId || crypto.randomUUID();

      // Save name and userId to localStorage for future use
      localStorage.setItem("studentName", name.trim());
      localStorage.setItem("studentUserId", currentUserId);

      // Pass both name and userId to parent component
      onClose(name.trim(), currentUserId);
    }
  };

  const handleSkip = () => {
    onClose(null);
  };

  return (
    <Dialog open={open} onOpenChange={() => onClose(null)}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-center gap-2 text-xl">
            <Trophy className="h-5 w-5 text-yellow-500" />
            Join the Leaderboard
            <Trophy className="h-5 w-5 text-yellow-500" />
          </DialogTitle>
          <DialogDescription className="text-center">
            Enter your name to track your scores in the leaderboard for <strong>{subjectTitle}</strong>
          </DialogDescription>
        </DialogHeader>

        <div className="py-4">
          <div className="space-y-4">
            <div className="space-y-2">
              <label htmlFor="student-name" className="text-sm font-medium">
                Your Name
              </label>
              <Input
                id="student-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your name"
                className="w-full"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && name.trim()) {
                    handleSubmit();
                  }
                }}
              />
            </div>

            {savedName && name !== savedName && (
              <Button
                variant="outline"
                size="sm"
                className="w-full"
                onClick={() => setName(savedName)}
              >
                Use "{savedName}" (Previously Used)
              </Button>
            )}

            <p className="text-xs text-muted-foreground">
              Your performance will be saved to the leaderboard to help track your progress and
              compare with other students.
            </p>
          </div>
        </div>

        <DialogFooter className="flex flex-col-reverse sm:flex-row sm:justify-between sm:space-x-2">
          <Button
            variant="outline"
            onClick={handleSkip}
          >
            Skip for Now
          </Button>

          <Button
            onClick={handleSubmit}
            disabled={!name.trim()}
          >
            Continue to Practice
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default StudentNamePrompt;
