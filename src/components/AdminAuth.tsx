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
import { API_ENDPOINTS, apiFetch } from "@/config/apiConfig";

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      // Call the server for authentication
      const response = await apiFetch<{ success: boolean; message: string; token: string }>(
        API_ENDPOINTS.ADMIN.LOGIN,
        {
          method: 'POST',
          body: JSON.stringify({ password })
        }
      );

      if (response.success && response.token) {
        // Store admin authentication and token in localStorage
        localStorage.setItem("admin_authenticated", "true");
        localStorage.setItem("admin_token", response.token);
        setPassword("");
        onAuthenticated();
        onOpenChange(false);
      } else {
        setError("Authentication failed. Please try again.");
      }
    } catch (error) {
      console.error("Admin authentication error:", error);
      setError("Incorrect password. Please try again.");
    } finally {
      setLoading(false);
    }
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
