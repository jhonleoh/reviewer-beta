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
      <div className="w-full overflow-hidden">
        <Announcements types={[AnnouncementType.NEWS_TICKER]} />
      </div>

      {/* Message box announcements displayed below news ticker */}
      <div className="px-2 md:px-0">
        <Announcements types={[AnnouncementType.MESSAGE_BOX]} />
      </div>

      <main className="flex-1 bg-background py-4 md:py-8">{children}</main>

      <Footer />

      {/* Chat component - only rendered if enabled in config */}
      {chatConfig.enabled && <ChatBox />}
    </div>
  );
};

export default Layout;
