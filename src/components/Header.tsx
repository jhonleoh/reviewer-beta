import { Book, Trophy, ActivitySquare } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";

const Header = () => {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <header className="bg-primary py-4">
      <div className="container mx-auto flex items-center justify-between px-4">
        <div
          className="flex cursor-pointer items-center"
          onClick={() => navigate("/")}
        >
          <Book className="mr-2 h-6 w-6 text-primary-foreground" />
          <h1 className="text-2xl font-bold text-primary-foreground">
            IT1F Reviewer
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant={location.pathname === "/leaderboard" ? "secondary" : "ghost"}
            size="sm"
            className="text-primary-foreground"
            onClick={() => navigate("/leaderboard")}
          >
            <Trophy className="mr-2 h-4 w-4" />
            Leaderboard
          </Button>

          <Button
            variant={location.pathname === "/status" ? "secondary" : "ghost"}
            size="sm"
            className="text-primary-foreground"
            onClick={() => navigate("/status")}
          >
            <ActivitySquare className="mr-2 h-4 w-4" />
            API Status
          </Button>
        </div>
      </div>
    </header>
  );
};

export default Header;
