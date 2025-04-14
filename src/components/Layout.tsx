import type { ReactNode } from "react";
import Header from "./Header";
import Footer from "./Footer";
import Announcements from "./announcements/Announcements";
import { AnnouncementType } from "@/data/announcements";
import ChatBox from "./ChatBox";
import chatConfig from "../config/chatConfig";

interface LayoutProps {
  children: ReactNode;
}

const Layout = ({ children }: LayoutProps) => {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />

      {/* News ticker announcements displayed below header */}
      <Announcements types={[AnnouncementType.NEWS_TICKER]} />

      {/* Message box announcements displayed below news ticker */}
      <Announcements types={[AnnouncementType.MESSAGE_BOX]} />

      <main className="flex-1 bg-background py-8">{children}</main>

      <Footer />

      {/* Chat component - only rendered if enabled in config */}
      {chatConfig.enabled && <ChatBox />}
    </div>
  );
};

export default Layout;
