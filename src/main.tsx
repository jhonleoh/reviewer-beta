import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";
import { applySourceProtection } from "./utils/dataProtection";

// Apply source protection for the entire application
if (process.env.NODE_ENV === 'production') {
  applySourceProtection();
}

const rootElement = document.getElementById("root");
if (!rootElement) {
  throw new Error("Failed to find root element");
}

createRoot(rootElement).render(<App />);
