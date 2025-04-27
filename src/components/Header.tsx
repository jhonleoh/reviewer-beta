import { useState } from "react";
import { Book, Trophy, ActivitySquare, Menu, User, LogOut } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useStudentAuth } from "@/context/StudentAuthContext";

const Header = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { currentStudent, logout } = useStudentAuth();

  const navigateTo = (path: string) => {
    navigate(path);
    setMobileMenuOpen(false);
  };

  const handleLogout = () => {
    logout();
    window.location.reload(); // Reload to enforce re-authentication
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-primary py-2 md:py-4">
      <div className="container mx-auto flex items-center justify-between px-4">
        <div
          className="flex cursor-pointer items-center"
          onClick={() => navigateTo("/")}
        >
          <Book className="mr-1.5 h-5 w-5 md:mr-2 md:h-6 md:w-6 text-primary-foreground" />
          <h1 className="text-lg font-bold md:text-2xl text-primary-foreground">
            IT1F Reviewer
          </h1>
        </div>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center gap-2">
          {/* Student Welcome Message */}
          {currentStudent && (
            <div className="flex items-center mr-2 bg-primary-foreground/10 px-3 py-1 rounded-full">
              <User className="h-4 w-4 text-primary-foreground/80 mr-2" />
              <span className="text-sm font-medium text-primary-foreground mr-2">
                {currentStudent.name}
              </span>
              <button
                onClick={handleLogout}
                className="text-primary-foreground/70 hover:text-primary-foreground ml-1"
                title="Logout"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          <Button
            variant={location.pathname === "/leaderboard" ? "secondary" : "ghost"}
            size="sm"
            className="text-primary-foreground"
            onClick={() => navigateTo("/leaderboard")}
          >
            <Trophy className="mr-2 h-4 w-4" />
            Leaderboard
          </Button>

          <Button
            variant={location.pathname === "/status" ? "secondary" : "ghost"}
            size="sm"
            className="text-primary-foreground"
            onClick={() => navigateTo("/status")}
          >
            <ActivitySquare className="mr-2 h-4 w-4" />
            API Status
          </Button>
        </div>

        {/* Mobile Menu Button */}
        <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
          <SheetTrigger asChild className="md:hidden">
            <Button variant="ghost" size="icon" className="text-primary-foreground">
              <Menu className="h-5 w-5" />
              <span className="sr-only">Toggle menu</span>
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="px-4 py-8 w-[250px]">
            <div className="flex flex-col space-y-4">
              <h2 className="text-lg font-bold mb-4 flex items-center">
                <Book className="mr-2 h-5 w-5" />
                Menu
              </h2>

              {/* Mobile Student Info */}
              {currentStudent && (
                <div className="bg-muted p-3 rounded-lg mb-2">
                  <div className="flex items-center mb-2">
                    <User className="mr-2 h-4 w-4" />
                    <span className="font-medium">{currentStudent.name}</span>
                  </div>
                  <div className="text-xs text-muted-foreground mb-2">
                    Student ID: {currentStudent.studentNumber}
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full"
                    onClick={handleLogout}
                  >
                    <LogOut className="mr-2 h-3.5 w-3.5" />
                    Sign Out
                  </Button>
                </div>
              )}

              <Button
                variant={location.pathname === "/" ? "secondary" : "ghost"}
                className="justify-start"
                onClick={() => navigateTo("/")}
              >
                <Book className="mr-2 h-4 w-4" />
                Home
              </Button>
              <Button
                variant={location.pathname === "/leaderboard" ? "secondary" : "ghost"}
                className="justify-start"
                onClick={() => navigateTo("/leaderboard")}
              >
                <Trophy className="mr-2 h-4 w-4" />
                Leaderboard
              </Button>
              <Button
                variant={location.pathname === "/status" ? "secondary" : "ghost"}
                className="justify-start"
                onClick={() => navigateTo("/status")}
              >
                <ActivitySquare className="mr-2 h-4 w-4" />
                API Status
              </Button>
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
};

export default Header;
