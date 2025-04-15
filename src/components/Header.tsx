import { useState } from "react";
import { Book, Trophy, ActivitySquare, Menu } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

const Header = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navigateTo = (path: string) => {
    navigate(path);
    setMobileMenuOpen(false);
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
