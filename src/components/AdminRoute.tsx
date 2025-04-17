import { useState, useEffect, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Shield, ArrowLeft } from "lucide-react";
import AdminAuth from "@/components/AdminAuth";

interface AdminRouteProps {
  children: ReactNode;
}

const AdminRoute = ({ children }: AdminRouteProps) => {
  const navigate = useNavigate();
  const [isAdminAuthPromptOpen, setIsAdminAuthPromptOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Check admin authentication on mount
  useEffect(() => {
    const adminAuth = localStorage.getItem("admin_authenticated");
    if (adminAuth === "true") {
      setIsAuthenticated(true);
    } else {
      setIsAdminAuthPromptOpen(true);
    }
  }, []);

  // Handle successful authentication
  const handleAuthenticated = () => {
    setIsAuthenticated(true);
  };

  // If not authenticated, show a locked message
  if (!isAuthenticated) {
    return (
      <div className="container mx-auto px-3 py-4 md:px-4 md:py-6">
        <div className="mb-4 flex items-center md:mb-6">
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate("/")}
            className="mr-3 h-8 w-8 p-0 md:mr-4 md:h-9 md:w-auto md:px-3"
          >
            <ArrowLeft className="h-4 w-4" />
            <span className="sr-only md:not-sr-only md:ml-2">Back</span>
          </Button>
          <h1 className="flex items-center gap-2 text-xl font-bold md:text-3xl">
            Admin Panel
            <Shield className="h-4 w-4 text-red-500 md:h-5 md:w-5" />
          </h1>
        </div>

        <Alert variant="destructive">
          <Shield className="h-4 w-4" />
          <AlertTitle>Restricted Area</AlertTitle>
          <AlertDescription>
            This area is restricted to administrators. Please login to access the admin panel.
          </AlertDescription>
        </Alert>

        <Button
          className="mt-4"
          size="sm"
          onClick={() => setIsAdminAuthPromptOpen(true)}
        >
          Admin Login
        </Button>

        <AdminAuth
          isOpen={isAdminAuthPromptOpen}
          onOpenChange={setIsAdminAuthPromptOpen}
          onAuthenticated={handleAuthenticated}
        />
      </div>
    );
  }

  // If authenticated, render children
  return <>{children}</>;
};

export default AdminRoute;
