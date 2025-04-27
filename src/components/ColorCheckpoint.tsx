import { useState, useEffect } from "react";
import { AlertCircle, Check, Loader2, Lock } from "lucide-react";
import { cn } from "@/lib/utils";

// The correct sequence users need to enter to gain access
// This would typically be stored securely in an environment variable or retrieved from an API
const CORRECT_SEQUENCE = ["red", "blue", "yellow", "green", "purple"];

const COLORS = [
  { name: "red", value: "#e63946", shadow: "#c1121f", label: "Red" },
  { name: "blue", value: "#3a86ff", shadow: "#0077b6", label: "Blue" },
  { name: "green", value: "#06d6a0", shadow: "#2a9d8f", label: "Green" },
  { name: "yellow", value: "#ffbe0b", shadow: "#fb8500", label: "Yellow" },
  { name: "purple", value: "#9c27b0", shadow: "#7209b7", label: "Purple" },
  { name: "orange", value: "#fb8500", shadow: "#f4a261", label: "Orange" },
  { name: "teal", value: "#4cc9f0", shadow: "#0096c7", label: "Teal" },
  { name: "pink", value: "#ff4d6d", shadow: "#c9184a", label: "Pink" },
];

// Define CSS for advanced 3D effects
const cardStyle = `
  @keyframes float {
    0%, 100% { transform: translateY(0) rotate3d(1, 1, 1, 0deg); }
    25% { transform: translateY(-5px) rotate3d(1, 1, 1, 2deg); }
    50% { transform: translateY(0) rotate3d(1, 1, 1, 0deg); }
    75% { transform: translateY(5px) rotate3d(1, 1, 1, -2deg); }
  }

  .card-container {
    perspective: 1000px;
  }

  .card {
    position: relative;
    transform-style: preserve-3d;
    transition: transform 0.6s cubic-bezier(0.175, 0.885, 0.32, 1.275);
  }

  .card:hover {
    transform: rotateY(15deg) translateZ(10px);
  }

  .card:active {
    transform: rotateY(25deg) translateZ(5px) scale(0.95);
  }

  .floating-card {
    animation: float 3s ease-in-out infinite;
  }

  .glow {
    box-shadow: 0 0 15px 2px rgba(255, 255, 255, 0.3);
  }

  .animation-delay-200 { animation-delay: 0.2s; }
  .animation-delay-400 { animation-delay: 0.4s; }
  .animation-delay-600 { animation-delay: 0.6s; }
  .animation-delay-800 { animation-delay: 0.8s; }
`;

type ColorCheckpointProps = {
  onAccessGranted: () => void;
};

const ColorCheckpoint = ({ onAccessGranted }: ColorCheckpointProps) => {
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [status, setStatus] = useState<"idle" | "checking" | "error" | "success">("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const [shake, setShake] = useState(false);

  // Reset errors after showing them
  useEffect(() => {
    if (status === "error") {
      const timer = setTimeout(() => {
        setStatus("idle");
        setErrorMessage("");
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [status]);

  // Shake animation when error occurs
  useEffect(() => {
    if (shake) {
      const timer = setTimeout(() => {
        setShake(false);
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [shake]);

  const handleColorClick = (colorName: string) => {
    if (status === "checking" || status === "success") return;

    // Add the selected color to the sequence
    const newSelectedColors = [...selectedColors, colorName];
    setSelectedColors(newSelectedColors);

    // If we've selected the required number of colors, check if they're correct
    if (newSelectedColors.length === CORRECT_SEQUENCE.length) {
      setStatus("checking");

      // Simulate a server check with timeout
      setTimeout(() => {
        const isCorrect = newSelectedColors.every(
          (color, index) => color === CORRECT_SEQUENCE[index]
        );

        if (isCorrect) {
          setStatus("success");
          // Store that user has passed the checkpoint
          localStorage.setItem("checkpointPassed", "true");
          // Execute the callback after a bit to show the success animation
          setTimeout(() => {
            onAccessGranted();
          }, 1500);
        } else {
          setStatus("error");
          setErrorMessage("Incorrect sequence. Try again.");
          setShake(true);
          // Reset sequence
          setSelectedColors([]);
        }
      }, 1000);
    }
  };

  const handleReset = () => {
    setSelectedColors([]);
    setStatus("idle");
    setErrorMessage("");
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-gradient-to-b from-black to-slate-900 overflow-hidden">
      {/* Background decoration elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-20 left-20 w-20 h-20 rounded-full bg-blue-500/10 blur-3xl"></div>
        <div className="absolute bottom-20 right-20 w-32 h-32 rounded-full bg-red-500/10 blur-3xl"></div>
        <div className="absolute top-1/3 right-1/4 w-24 h-24 rounded-full bg-green-500/10 blur-3xl"></div>
      </div>

      {/* Add style tag for 3D effects */}
      <style>{cardStyle}</style>

      <div className={cn(
        "w-full max-w-md rounded-xl bg-black/40 p-6 md:p-8 backdrop-blur-md",
        "transition-all duration-300 transform-gpu",
        "border border-white/10 shadow-2xl",
        "z-10",
        shake && "animate-shake"
      )}>
        <div className="flex items-center justify-center mb-4">
          <Lock className="h-6 w-6 text-white/80 mr-2" />
          <h1 className="text-center text-2xl font-bold text-white">Security Checkpoint</h1>
        </div>
        <p className="mb-8 text-center text-sm text-gray-300">
          Enter the correct color sequence to access the reviewer.
        </p>

        {/* Selected colors display */}
        <div className="mb-8 flex justify-center">
          <div className="grid grid-cols-5 gap-3 p-2 rounded-lg bg-black/30 border border-white/5 shadow-inner">
            {Array.from({ length: CORRECT_SEQUENCE.length }).map((_, index) => (
              <div
                key={`slot-${index}`}
                className={cn(
                  "h-12 w-12 rounded transition-all duration-300 transform-gpu flex items-center justify-center",
                  "border-2",
                  selectedColors[index]
                    ? "border-white/30 scale-105"
                    : "border-white/10 border-dashed"
                )}
                style={{
                  backgroundColor: selectedColors[index]
                    ? COLORS.find(c => c.name === selectedColors[index])?.value
                    : "transparent",
                  boxShadow: selectedColors[index]
                    ? `0 0 10px 0 ${COLORS.find(c => c.name === selectedColors[index])?.value}80`
                    : "none",
                }}
              >
                {selectedColors[index] && (
                  <span className="text-xs font-bold text-white drop-shadow-md">
                    {index + 1}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Status message */}
        {status === "error" && (
          <div className="mb-6 flex items-center justify-center p-2 rounded-lg bg-red-500/10 text-red-400">
            <AlertCircle className="mr-2 h-5 w-5" />
            <span>{errorMessage}</span>
          </div>
        )}

        {status === "checking" && (
          <div className="mb-6 flex items-center justify-center p-2 rounded-lg bg-blue-500/10 text-blue-400">
            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
            <span>Verifying sequence...</span>
          </div>
        )}

        {status === "success" && (
          <div className="mb-6 flex items-center justify-center p-2 rounded-lg bg-green-500/10 text-green-400">
            <Check className="mr-2 h-5 w-5" />
            <span>Access granted! Opening reviewer...</span>
          </div>
        )}

        {/* Color cards grid with improved visibility */}
        <div className="grid grid-cols-4 gap-4">
          {COLORS.map((color, idx) => (
            <div key={color.name} className="flex flex-col items-center">
              <button
                onClick={() => handleColorClick(color.name)}
                disabled={status === "checking" || status === "success"}
                className={cn(
                  "card-container relative h-20 w-full cursor-pointer rounded-lg mb-1",
                  "transition-all duration-300",
                  status === "checking" || status === "success" ? "opacity-70 cursor-not-allowed" : ""
                )}
                aria-label={`Select ${color.name} color`}
              >
                <div
                  className={cn(
                    "card absolute inset-0 rounded-lg flex items-center justify-center",
                    status !== "checking" && status !== "success" && "floating-card",
                    `animation-delay-${(idx * 200) % 1000}`
                  )}
                  style={{
                    backgroundColor: color.value,
                    boxShadow: `0 8px 0 ${color.shadow}, 0 15px 20px rgba(0, 0, 0, 0.4)`,
                    filter: `drop-shadow(0 0 8px ${color.value}40)`,
                    animationDelay: `${idx * 0.2}s`,
                  }}
                >
                  {/* Sheen effect */}
                  <div className="absolute inset-0 rounded-lg bg-gradient-to-br from-white/20 to-transparent opacity-50"></div>

                  {/* Card content */}
                  <span className="font-bold text-white drop-shadow-lg text-lg select-none">
                    {color.name.charAt(0).toUpperCase()}
                  </span>
                </div>
              </button>

              {/* Color label below each card */}
              <span className="text-xs text-center text-white/80 font-medium select-none">
                {color.label}
              </span>
            </div>
          ))}
        </div>

        {/* Reset button */}
        {selectedColors.length > 0 && status !== "checking" && status !== "success" && (
          <button
            onClick={handleReset}
            className="mx-auto mt-8 block rounded-md bg-white/10 px-5 py-2 text-sm font-medium text-white transition-all hover:bg-white/20 hover:shadow-md hover:shadow-white/5"
          >
            Reset Sequence
          </button>
        )}

        {/* Instructions */}
        <p className="mt-6 text-center text-xs text-white/50">
          Click the cards in the correct order to gain access
        </p>
      </div>
    </div>
  );
};

export default ColorCheckpoint;
