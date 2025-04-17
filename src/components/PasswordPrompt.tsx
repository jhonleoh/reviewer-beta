import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Lock } from "lucide-react";
import { usePrivacy } from "@/context/PrivacyContext";

interface PasswordPromptProps {
  subjectId: string;
  subjectTitle: string;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onAuthenticated: () => void;
}

const PasswordPrompt = ({
  subjectId,
  subjectTitle,
  isOpen,
  onOpenChange,
  onAuthenticated
}: PasswordPromptProps) => {
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const { authenticateSubject } = usePrivacy();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      // Use the async authenticateSubject method
      const isAuthenticated = await authenticateSubject(subjectId, password);

      if (isAuthenticated) {
        setPassword("");
        onAuthenticated();
        onOpenChange(false);
      } else {
        setError("Incorrect password. Please try again.");
      }
    } catch (error) {
      console.error("Authentication error:", error);
      setError("An error occurred during authentication. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Lock className="h-5 w-5" />
            <span>Password Protected Subject</span>
          </DialogTitle>
          <DialogDescription>
            {subjectTitle} is password protected. Please enter the password to access it.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 py-4">
          <div className="space-y-2">
            <Input
              type="password"
              placeholder="Enter password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setError(null);
              }}
              className={error ? "border-red-500" : ""}
              autoFocus
            />

            {error && (
              <p className="text-sm text-red-500">{error}</p>
            )}
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={loading}
            >
              Cancel
            </Button>

            <Button
              type="submit"
              disabled={!password.trim() || loading}
            >
              {loading ? "Verifying..." : "Unlock Subject"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default PasswordPrompt;
