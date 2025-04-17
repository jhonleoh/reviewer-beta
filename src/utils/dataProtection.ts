/**
 * Enhanced utility functions to encode and decode data
 * and protect the application from unauthorized access to source code
 */

// Base64 encoding with additional obfuscation
export const encodeData = <T>(data: T): string => {
  try {
    const jsonString = JSON.stringify(data);
    // Multiple layers of obfuscation: reverse, base64, and character substitution
    const reversed = jsonString.split("").reverse().join("");
    const base64 = btoa(reversed);
    // Simple substitution cipher (not for real security, just to make it less obvious)
    return base64
      .replace(/a/g, '§')
      .replace(/e/g, '¥')
      .replace(/i/g, '©')
      .replace(/o/g, '±')
      .replace(/u/g, '`');
  } catch (error) {
    console.error("Error encoding data:", error);
    return "";
  }
};

// Base64 decoding with reverse obfuscation
export const decodeData = <T>(encodedData: string): T | null => {
  try {
    // Reverse the substitution
    const base64 = encodedData
      .replace(/§/g, 'a')
      .replace(/¥/g, 'e')
      .replace(/©/g, 'i')
      .replace(/±/g, 'o')
      .replace(/`/g, 'u');

    // Decode from base64 and reverse the string
    const reversed = atob(base64);
    const jsonString = reversed.split("").reverse().join("");
    return JSON.parse(jsonString) as T;
  } catch (error) {
    console.error("Error decoding data:", error);
    return null;
  }
};

// Function to apply comprehensive source protection
export const applySourceProtection = (): void => {
  if (typeof window !== "undefined") {
    // Anti-devtools detection variables
    let devtoolsOpen = false;
    let lastChecked = Date.now();

    // Function to check for devtools
    const checkDevTools = () => {
      const timing = Date.now();
      const threshold = 100; // A threshold that indicates potential debugging
      if (timing - lastChecked > threshold) {
        devtoolsOpen = true;
        console.warn(
          "%cThis application contains protected educational content. Unauthorized access or source code inspection is prohibited.",
          "color: red; font-size: 24px; font-weight: bold;"
        );
      }
      lastChecked = timing;
    };

    // Set interval to check regularly
    setInterval(checkDevTools, 1000);

    // Disable right-click context menu
    document.addEventListener("contextmenu", (e) => {
      e.preventDefault();
      return false;
    });

    // Disable keyboard shortcuts
    document.addEventListener("keydown", (e) => {
      // Disable F12, Ctrl+Shift+I, Ctrl+Shift+J, Ctrl+U, Ctrl+S
      if (
        e.key === "F12" ||
        (e.ctrlKey && e.shiftKey && (e.key === "I" || e.key === "i" || e.key === "J" || e.key === "j")) ||
        (e.ctrlKey && (e.key === "U" || e.key === "u" || e.key === "S" || e.key === "s"))
      ) {
        e.preventDefault();
        return false;
      }
    });

    // Disable copy and cut operations
    document.addEventListener("copy", (e) => {
      // Allow copy in input elements
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return true;
      }
      e.preventDefault();
    });

    document.addEventListener("cut", (e) => {
      // Allow cut in input elements
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return true;
      }
      e.preventDefault();
    });

    // Monitor and override debug functions
    const noop = () => {};
    const originalConsoleDebug = console.debug;
    console.debug = process.env.NODE_ENV === 'production' ? noop : originalConsoleDebug;

    // Add console obfuscation in production
    if (process.env.NODE_ENV === 'production') {
      // Make console methods unusable or misleading
      const originalLog = console.log;
      console.log = (...args: any[]) => {
        if (devtoolsOpen) {
          originalLog(
            "%cConsole logging is disabled in production.",
            "color: red; font-size: 16px;"
          );
          return;
        }
        return originalLog(...args);
      };
    }

    // Disable iframe embedding
    if (window.self !== window.top) {
      window.top.location.href = window.self.location.href;
    }
  }
};

// Generate a session-specific key (not for real security)
export const generateSessionKey = (): string => {
  const now = new Date();
  const timePart = now.getTime() % 10000;
  const randomPart = Math.floor(Math.random() * 10000);
  return `${timePart}${randomPart}`;
};
