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
import { Shield, AlertCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

// In a production app, this should be in an environment variable and properly secured
const ADMIN_PASSWORD = "admin1234";

interface AdminAuthProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onAuthenticated: () => void;
}

const AdminAuth = ({
  isOpen,
  onOpenChange,
  onAuthenticated
}: AdminAuthProps) => {
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    // Simulate a short delay for better UX
    setTimeout(() => {
      if (password === ADMIN_PASSWORD) {
        // Store admin authentication in localStorage
        localStorage.setItem("admin_authenticated", "true");
        setPassword("");
        onAuthenticated();
        onOpenChange(false);
      } else {
        setError("Incorrect password. Please try again.");
      }

      setLoading(false);
    }, 500);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            <span>Admin Authentication</span>
          </DialogTitle>
          <DialogDescription>
            This area is restricted to administrators. Please enter your admin password to continue.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 py-4">
          <div className="space-y-2">
            <Input
              type="password"
              placeholder="Enter admin password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setError(null);
              }}
              className={error ? "border-red-500" : ""}
              autoFocus
            />

            {error && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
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
              {loading ? "Verifying..." : "Login"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default AdminAuth;
