// Types of announcements
export enum AnnouncementType {
  MESSAGE_BOX = "MESSAGE_BOX",
  NEWS_TICKER = "NEWS_TICKER"
}

// Interface for an announcement
export interface Announcement {
  id: string;
  type: AnnouncementType;
  message: string;
  link?: string;
  linkText?: string;
  active: boolean;
  color?: string; // For styling
  icon?: string; // Icon name from Lucide icons
  displayDuration?: number; // Duration in seconds to display the announcement
  repeatInterval?: number; // Interval in seconds before repeating the announcement
  tag?: string; // Category tag for the announcement
}

// List of announcements
export const announcements: Announcement[] = [
  {
    id: "announcement-1",
    type: AnnouncementType.MESSAGE_BOX,
    message: "",
    link: "/subject/itec50",
    linkText: "Try ITEC50 Quiz",
    active: false, // Updated to active
    color: "blue",
    icon: "Info"
  },
  {
    id: "announcement-2",
    type: AnnouncementType.NEWS_TICKER,
    message: "GOODLUCK EVERYONE. :)",
    active: true, // Updated to active
    color: "green",
    displayDuration: 40, // Display for 25 seconds
    repeatInterval: 500,
    tag: "Message"
  },
  {
    id: "announcement-3",
    type: AnnouncementType.MESSAGE_BOX,
    message: "Important announcement: System maintenance scheduled for next week. The app will be unavailable for 2 hours.",
    active: false,
    color: "red",
    icon: "AlertTriangle"
  },
  {
    id: "announcement-4",
    type: AnnouncementType.NEWS_TICKER,
    message: "",
    active: false,
    color: "blue",
    displayDuration: 30, // Display for 30 seconds
    repeatInterval: 120, // Repeat every 2 minutes
    tag: "Update"
  },
  {
    id: "announcement-5",
    type: AnnouncementType.NEWS_TICKER,
    message: "",
    active: false,
    color: "orange",
    displayDuration: 35, // Display for 35 seconds
    repeatInterval: 150, // Repeat every 2.5 minutes
    tag: "Reminder"
  }
];

// Utility to get active announcements
export const getActiveAnnouncements = (type?: AnnouncementType): Announcement[] => {
  if (type) {
    return announcements.filter(a => a.active && a.type === type);
  }
  return announcements.filter(a => a.active);
};
