import { useRef, useEffect, useState } from "react";
import type { Announcement } from "@/data/announcements";

interface NewsTickerProps {
  announcement: Announcement;
}

const NewsTicker = ({ announcement }: NewsTickerProps) => {
  const [isVisible, setIsVisible] = useState(true);
  const [key, setKey] = useState(0); // Add a key state to force re-render
  const [isAppearing, setIsAppearing] = useState(true);
  const tickerRef = useRef<HTMLDivElement>(null);

  // Default values if not specified in the announcement
  const displayDuration = announcement.displayDuration || 20; // Default 20 seconds (increased)
  const repeatInterval = announcement.repeatInterval || 60; // Default 60 seconds (1 minute)

  // Get the color class based on the announcement color
  const getColorClass = (color?: string) => {
    switch (color) {
      case "red":
        return "bg-red-600 text-white";
      case "green":
        return "bg-green-600 text-white";
      case "blue":
        return "bg-blue-600 text-white";
      case "orange":
        return "bg-orange-500 text-white";
      default:
        return "bg-primary text-primary-foreground";
    }
  };

  // Initialize the animation when the component mounts or is reset
  useEffect(() => {
    const ticker = tickerRef.current;
    if (!ticker) return;

    // Set appearing state for animation
    setIsAppearing(true);
    const appearTimeout = setTimeout(() => {
      setIsAppearing(false);
    }, 500); // Match to the CSS animation duration

    // Calculate animation duration based on content length
    const contentWidth = ticker.scrollWidth;
    // Calculate viewport width
    const viewportWidth = window.innerWidth;
    // Calculate total animation distance
    const totalDistance = contentWidth + viewportWidth;

    // Slower speed: pixels per second (reduced even more for slower scrolling)
    const pixelsPerSecond = 25;

    // Calculate duration based on distance and slower speed
    const duration = totalDistance / pixelsPerSecond;

    // Apply animation duration
    ticker.style.animationDuration = `${duration}s`;

    // Hide the ticker after the specified displayDuration
    const hideTimeout = setTimeout(() => {
      setIsVisible(false);
    }, displayDuration * 1000);

    return () => {
      clearTimeout(hideTimeout);
      clearTimeout(appearTimeout);
    };
  }, [displayDuration, key]); // Add key as dependency to re-run effect when key changes

  // Setup repeat interval
  useEffect(() => {
    if (repeatInterval <= 0) return;

    const intervalId = setInterval(() => {
      // Reset animation by changing key and making visible
      setKey(prevKey => prevKey + 1);
      setIsVisible(true);

      // Hide again after displayDuration
      const hideTimeout = setTimeout(() => {
        setIsVisible(false);
      }, displayDuration * 1000);

      return () => clearTimeout(hideTimeout);
    }, repeatInterval * 1000);

    return () => clearInterval(intervalId);
  }, [repeatInterval, displayDuration]);

  if (!isVisible) {
    return null;
  }

  return (
    <div
      className={`w-full z-50 ${getColorClass(announcement.color)} py-2 shadow-md`}
    >
      <div className={`ticker-container relative overflow-hidden whitespace-nowrap ${isAppearing ? 'appearing' : ''}`}>
        <div
          key={key} // Add key to force re-render of the element
          ref={tickerRef}
          className="ticker-content inline-block animate-ticker whitespace-nowrap px-4 text-sm font-medium"
        >
          {announcement.tag && (
            <span className="ticker-tag">{announcement.tag}</span>
          )}
          {announcement.message}
        </div>
      </div>
    </div>
  );
};

export default NewsTicker;
