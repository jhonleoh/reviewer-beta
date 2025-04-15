import { useNavigate } from "react-router-dom";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Home, ArrowLeft } from "lucide-react";

const NotFound = () => {
  const navigate = useNavigate();

  return (
    <div className="container mx-auto px-3 py-10 md:px-4 md:py-16">
      <div className="flex flex-col items-center justify-center text-center">
        <div className="mb-6 text-6xl font-bold text-primary/30 md:text-8xl">404</div>

        <Alert className="mb-6 max-w-md">
          <AlertTitle className="text-lg md:text-xl">Page Not Found</AlertTitle>
          <AlertDescription className="text-xs md:text-sm">
            The page you are looking for doesn't exist or has been moved.
          </AlertDescription>
        </Alert>

        <div className="flex flex-col gap-3 sm:flex-row sm:gap-4">
          <Button
            onClick={() => navigate(-1)}
            variant="outline"
            className="flex items-center gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Go Back</span>
          </Button>

          <Button
            onClick={() => navigate("/")}
            className="flex items-center gap-2"
          >
            <Home className="h-4 w-4" />
            <span>Back to Home</span>
          </Button>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
