/**
 * Simple utility functions to encode and decode data
 * This is not meant to be secure encryption, but rather a way
 * to make it harder for users to directly view or modify the data
 */

// Base64 encoding
export const encodeData = <T>(data: T): string => {
  try {
    const jsonString = JSON.stringify(data);
    // Simple string reversal and base64 encoding
    const reversed = jsonString.split("").reverse().join("");
    return btoa(reversed);
  } catch (error) {
    console.error("Error encoding data:", error);
    return "";
  }
};

// Base64 decoding
export const decodeData = <T>(encodedData: string): T | null => {
  try {
    // Decode from base64 and reverse the string
    const reversed = atob(encodedData);
    const jsonString = reversed.split("").reverse().join("");
    return JSON.parse(jsonString) as T;
  } catch (error) {
    console.error("Error decoding data:", error);
    return null;
  }
};

// Function to make it harder to view source by disabling right-click and keyboard shortcuts
export const applySourceProtection = (): void => {
  if (typeof window !== "undefined") {
    // Disable right-click context menu
    document.addEventListener("contextmenu", (e) => {
      e.preventDefault();
      return false;
    });

    // Disable various keyboard shortcuts
    document.addEventListener("keydown", (e) => {
      // Disable F12, Ctrl+Shift+I, Ctrl+Shift+J, Ctrl+U
      if (
        e.key === "F12" ||
        (e.ctrlKey && e.shiftKey && (e.key === "I" || e.key === "i" || e.key === "J" || e.key === "j")) ||
        (e.ctrlKey && (e.key === "U" || e.key === "u"))
      ) {
        e.preventDefault();
        return false;
      }
    });

    // Add a console warning
    console.warn(
      "This application contains protected educational content. Unauthorized access or modification is prohibited."
    );
  }
};
