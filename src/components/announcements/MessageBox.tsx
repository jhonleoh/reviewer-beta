import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { X } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Icon } from "@/utils/icons";
import type { Announcement } from "@/data/announcements";

interface MessageBoxProps {
  announcement: Announcement;
  onDismiss?: (id: string) => void;
}

const MessageBox = ({ announcement, onDismiss }: MessageBoxProps) => {
  const [dismissed, setDismissed] = useState(false);
  const navigate = useNavigate();

  if (dismissed) {
    return null;
  }

  // Determine the alert variant based on the color
  const getVariant = (color?: string) => {
    switch (color) {
      case "red":
        return "destructive";
      case "green":
        return "success";
      case "blue":
        return "info";
      default:
        return "default";
    }
  };

  const handleDismiss = () => {
    setDismissed(true);
    if (onDismiss) {
      onDismiss(announcement.id);
    }
  };

  const handleClick = () => {
    if (announcement.link) {
      navigate(announcement.link);
    }
  };

  return (
    <Alert
      variant={getVariant(announcement.color)}
      className="relative mb-4"
    >
      {announcement.icon && (
        <div className="mr-2">
          <Icon name={announcement.icon} size={18} />
        </div>
      )}
      <AlertTitle className="text-base font-bold">Announcement</AlertTitle>
      <AlertDescription className="mt-1 text-sm">
        {announcement.message}

        {announcement.link && (
          <Button
            variant="link"
            size="sm"
            className="p-0 text-sm font-medium underline"
            onClick={handleClick}
          >
            {announcement.linkText || "Learn more"}
          </Button>
        )}
      </AlertDescription>

      <Button
        variant="ghost"
        size="sm"
        className="absolute right-2 top-2 h-6 w-6 rounded-full p-0"
        onClick={handleDismiss}
      >
        <X className="h-4 w-4" />
        <span className="sr-only">Dismiss</span>
      </Button>
    </Alert>
  );
};

export default MessageBox;
