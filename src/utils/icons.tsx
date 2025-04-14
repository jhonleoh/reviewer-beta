import type React from "react";
import {
  Calculator,
  FlaskConical,
  Clock,
  HelpCircle,
  BookOpen,
  Brain,
} from "lucide-react";

// Type for our supported icon names
export type IconName = "Calculator" | "FlaskConical" | "Clock" | "HelpCircle" | "BookOpen" | "Brain";

interface IconProps {
  name: string;
  className?: string;
  size?: number;
}

// Component for dynamic icon rendering
export const Icon: React.FC<IconProps> = ({
  name,
  className = "",
  size = 24
}) => {
  // Return the appropriate icon based on name
  switch (name) {
    case "Calculator":
      return <Calculator className={className} size={size} />;
    case "FlaskConical":
      return <FlaskConical className={className} size={size} />;
    case "Clock":
      return <Clock className={className} size={size} />;
    case "BookOpen":
      return <BookOpen className={className} size={size} />;
    case "Brain":
      return <Brain className={className} size={size} />;
    default:
      return <HelpCircle className={className} size={size} />;
  }
};
