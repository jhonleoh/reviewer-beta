import { Heart } from "lucide-react";

const Footer = () => {
  return (
    <footer className="bg-muted py-4 md:py-6">
      <div className="container mx-auto px-3 md:px-4">
        <div className="flex flex-col items-center justify-center gap-2 text-center">
          <p className="text-xs md:text-sm text-muted-foreground flex items-center gap-1">
            © {new Date().getFullYear()} IT1F Reviewer
            <Heart className="h-3 w-3 text-red-400" />
          </p>
          <p className="text-[10px] md:text-xs text-muted-foreground/80">
            Made with care for better learning experience
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
