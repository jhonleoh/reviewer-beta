import { useEffect, useState, useRef } from "react";
import { Button } from "./ui/button";
import { X, MessageCircle, Loader2 } from "lucide-react";
import { injectLinkHandlerScript } from "./ChatLinkHandler";
import chatConfig from "../config/chatConfig";
import "./ChatBox.css";

const ChatBox = () => {
  // If chat is disabled in config, don't render anything
  if (!chatConfig.enabled) {
    return null;
  }

  const [isOpen, setIsOpen] = useState(false);
  const [scriptLoaded, setScriptLoaded] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [chatInitialized, setChatInitialized] = useState(false);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const chatIframeRef = useRef<HTMLIFrameElement | null>(null);
  const scriptRef = useRef<HTMLScriptElement | null>(null);

  // Counter to force full re-initialization when reopening
  const openCountRef = useRef(0);

  useEffect(() => {
    // Handler to call on window resize
    function handleResize() {
      setIsMobile(window.innerWidth < 768);
    }

    // Add event listener
    window.addEventListener("resize", handleResize);

    // Call handler right away so state gets updated with initial window size
    handleResize();

    // Remove event listener on cleanup
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Function to handle iframe links
  const handleIframeLinks = (iframe: HTMLIFrameElement) => {
    // Store the iframe reference
    chatIframeRef.current = iframe;

    // Only inject the script if blockSpecificElements is enabled
    if (chatConfig.settings.blockSpecificElements) {
      // Inject our custom link handler script to block specific elements
      injectLinkHandlerScript(iframe);
    }
  };

  // Effect to handle chat initialization and cleanup
  useEffect(() => {
    // Only load the script if chat is open and not already initialized
    if (isOpen && !chatInitialized) {
      // Increment the open counter
      openCountRef.current += 1;
      const currentOpenCount = openCountRef.current;

      // Reset state
      setScriptLoaded(false);
      setIsLoading(true);

      // Clear previous iframe reference
      chatIframeRef.current = null;

      // Create and add the script element
      const script = document.createElement("script");
      script.src = `https://minnit.chat/js/embed.js?c=${chatConfig.chatRoomId}&t=${Date.now()}`;
      script.defer = true;

      script.onload = () => {
        // Only proceed if this is still the current open session
        if (currentOpenCount !== openCountRef.current) return;

        setScriptLoaded(true);
        scriptRef.current = script;

        // Check for iframe loaded event
        const checkIframeLoaded = setInterval(() => {
          // Stop checking if chat is closed or if counter changed
          if (!isOpen || currentOpenCount !== openCountRef.current) {
            clearInterval(checkIframeLoaded);
            return;
          }

          if (chatContainerRef.current) {
            const iframe = chatContainerRef.current.querySelector('iframe');
            if (iframe) {
              // Set up iframe load event listener
              iframe.addEventListener('load', () => {
                // Check again for current session
                if (currentOpenCount !== openCountRef.current) return;

                setIsLoading(false);
                // Apply link handling when iframe is loaded
                handleIframeLinks(iframe);
                clearInterval(checkIframeLoaded);
                setChatInitialized(true);
              });

              // Fallback in case the load event doesn't trigger
              setTimeout(() => {
                // Check again for current session
                if (!isOpen || currentOpenCount !== openCountRef.current) return;

                setIsLoading(false);
                // Apply link handling in the fallback as well
                handleIframeLinks(iframe);
                clearInterval(checkIframeLoaded);
                setChatInitialized(true);
              }, 5000);
            }
          }
        }, 500);

        // Clear interval after 10 seconds (failsafe)
        setTimeout(() => {
          // Check again for current session
          if (!isOpen || currentOpenCount !== openCountRef.current) return;

          clearInterval(checkIframeLoaded);
          setIsLoading(false);

          // Final attempt to apply link handling
          if (chatContainerRef.current) {
            const iframe = chatContainerRef.current.querySelector('iframe');
            if (iframe) {
              handleIframeLinks(iframe);
              setChatInitialized(true);
            }
          }
        }, 10000);
      };

      document.body.appendChild(script);

      return () => {
        // We don't remove the script as it needs to persist
      };
    }

    // Cleanup function to handle when chat is closed
    return () => {
      if (!isOpen && chatInitialized) {
        // Reset the state when chat is closed
        setChatInitialized(false);

        // Find and remove the chat iframe from the current container
        if (chatContainerRef.current) {
          const chatEmbed = chatContainerRef.current.querySelector('.minnit-chat-sembed');
          if (chatEmbed) {
            chatEmbed.innerHTML = 'Chat';
          }
        }
      }
    };
  }, [isOpen, chatInitialized]);

  // Reset loading state when chat is closed
  useEffect(() => {
    if (!isOpen) {
      setIsLoading(true);
      setChatInitialized(false);

      // Attempt to find and remove any existing iframe
      document.querySelectorAll('iframe[src*="minnit.chat"]').forEach(frame => {
        frame.remove();
      });
    }
  }, [isOpen]);

  // Toggle chat window
  const toggleChat = () => {
    setIsOpen(prev => !prev);
  };

  // Get button position class from config
  const getButtonPositionClass = () => {
    switch (chatConfig.settings.buttonPosition) {
      case 'bottom-left':
        return 'fixed bottom-4 left-4 z-50';
      case 'top-right':
        return 'fixed top-4 right-4 z-50';
      case 'top-left':
        return 'fixed top-4 left-4 z-50';
      case 'bottom-right':
      default:
        return 'fixed bottom-4 right-4 z-50';
    }
  };

  return (
    <>
      {/* Floating chat button - visible when chat is closed */}
      {!isOpen && (
        <div className={getButtonPositionClass()}>
          <Button
            onClick={toggleChat}
            size="lg"
            className="rounded-full h-14 w-14 shadow-lg"
            aria-label="Open chat"
          >
            <MessageCircle className="h-6 w-6" />
          </Button>
        </div>
      )}

      {/* Chat window - visible when chat is open */}
      {isOpen && (
        <div
          className={`fixed inset-0 z-50 md:inset-auto md:right-4 md:bottom-4 md:top-auto md:left-auto md:w-[400px] md:h-[500px] flex flex-col bg-background border rounded-lg shadow-xl ${
            isMobile ? "minnit-chat-fullscreen" : ""
          }`}
        >
          {/* Chat header */}
          <div className="flex items-center justify-between border-b p-3">
            <h3 className="font-semibold text-foreground">Group Chat</h3>
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleChat}
              aria-label="Close chat"
            >
              <X className="h-5 w-5" />
            </Button>
          </div>

          {/* Chat content */}
          <div
            ref={chatContainerRef}
            className="flex-1 overflow-hidden minnit-chat-container relative"
            key={`chat-container-${openCountRef.current}`}
          >
            {/* Loading overlay */}
            {isLoading && (
              <div className="absolute inset-0 flex items-center justify-center bg-background z-10">
                <div className="flex flex-col items-center">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  <p className="mt-2 text-sm text-muted-foreground">Loading chat...</p>
                </div>
              </div>
            )}

            <span
              className="minnit-chat-sembed absolute inset-0"
              data-chatname={`https://organizations.minnit.chat/${chatConfig.chatRoomId}/${chatConfig.chatRoomName}?embed`}
              data-style="width:100%; height:100%;"
            >
              Chat
            </span>
          </div>

          {/* Attribution - only shown if enabled in config */}
          {chatConfig.settings.showAttribution && (
            <div className="text-xs text-center py-1 border-t text-muted-foreground">
              <a
                href="https://minnit.chat"
                target="_blank"
                rel="noreferrer"
                className="hover:underline"
              >
                Powered by Minnit Chat
              </a>
            </div>
          )}
        </div>
      )}
    </>
  );
};

export default ChatBox;
