import { useEffect, useState } from "react";
import {
  getActiveAnnouncements,
  AnnouncementType,
  type Announcement
} from "@/data/announcements";
import MessageBox from "./MessageBox";
import NewsTicker from "./NewsTicker";

interface AnnouncementsProps {
  // Optional prop to specify which types of announcements to show
  types?: AnnouncementType[];
}

const Announcements = ({ types }: AnnouncementsProps) => {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [dismissedIds, setDismissedIds] = useState<string[]>([]);

  useEffect(() => {
    // Get active announcements based on types
    const active = getActiveAnnouncements();
    let filtered = [...active];

    // Filter by types if provided
    if (types && types.length > 0) {
      filtered = active.filter(a => types.includes(a.type));
    }

    setAnnouncements(filtered);
  }, [types]);

  // Handle announcement dismissal
  const handleDismiss = (id: string) => {
    setDismissedIds(prev => [...prev, id]);
  };

  // Get announcements that haven't been dismissed
  const visibleAnnouncements = announcements.filter(
    a => !dismissedIds.includes(a.id)
  );

  // Group announcements by type
  const messageBoxes = visibleAnnouncements
    .filter(a => a.type === AnnouncementType.MESSAGE_BOX);

  const tickers = visibleAnnouncements
    .filter(a => a.type === AnnouncementType.NEWS_TICKER);

  // If showing news tickers
  if (types?.includes(AnnouncementType.NEWS_TICKER)) {
    // Only show the first news ticker for each unique tag
    const uniqueTagTickers: Announcement[] = [];
    const processedTags = new Set<string>();

    // Prioritize tickers with tags
    tickers.forEach(ticker => {
      const tag = ticker.tag || 'default';
      if (!processedTags.has(tag)) {
        processedTags.add(tag);
        uniqueTagTickers.push(ticker);
      }
    });

    // If we found tickers, show them
    if (uniqueTagTickers.length > 0) {
      return (
        <div className="news-ticker-container">
          {uniqueTagTickers.map((ticker) => (
            <NewsTicker key={ticker.id} announcement={ticker} />
          ))}
        </div>
      );
    }

    return null;
  }

  // If showing message boxes
  if (types?.includes(AnnouncementType.MESSAGE_BOX)) {
    // Message Boxes
    return (
      <div className="mx-auto max-w-7xl px-4 py-2">
        {messageBoxes.map(announcement => (
          <MessageBox
            key={announcement.id}
            announcement={announcement}
            onDismiss={handleDismiss}
          />
        ))}
      </div>
    );
  }

  return null;
};

export default Announcements;
