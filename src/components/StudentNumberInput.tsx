import { useState } from "react";
import { AlertCircle, Check, Loader2, User, FileText, UserCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import { useStudentAuth } from "@/context/StudentAuthContext";

type StudentNumberInputProps = {
  onAccessGranted: () => void;
};

const StudentNumberInput = ({ onAccessGranted }: StudentNumberInputProps) => {
  const [studentNumber, setStudentNumber] = useState("");
  const [status, setStatus] = useState<"idle" | "checking" | "error" | "success">("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const [shake, setShake] = useState(false);

  const { login, currentStudent } = useStudentAuth();

  // Shake animation when error occurs
  const handleShake = () => {
    setShake(true);
    setTimeout(() => {
      setShake(false);
    }, 500);
  };

  const handleLogin = async () => {
    if (status === "checking" || status === "success") return;
    if (!studentNumber.trim()) {
      setErrorMessage("Please enter your student number");
      handleShake();
      return;
    }

    setStatus("checking");
    setErrorMessage("");

    try {
      const result = await login(studentNumber);

      if (result.success) {
        setStatus("success");

        // Mark checkpoint as passed for backward compatibility
        localStorage.setItem("checkpointPassed", "true");

        // Wait a moment to show success message
        setTimeout(() => {
          onAccessGranted();
        }, 1500);
      } else {
        setStatus("error");
        setErrorMessage(result.errorMessage || "Invalid student number");
        handleShake();
      }
    } catch (error) {
      setStatus("error");
      setErrorMessage("An error occurred. Please try again.");
      handleShake();
    } finally {
      if (status !== "success") {
        setTimeout(() => {
          setStatus("idle");
        }, 2000);
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleLogin();
    }
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-gradient-to-b from-black to-slate-900 overflow-hidden">
      {/* Background decoration elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-20 left-20 w-20 h-20 rounded-full bg-blue-500/10 blur-3xl" />
        <div className="absolute bottom-20 right-20 w-32 h-32 rounded-full bg-red-500/10 blur-3xl" />
        <div className="absolute top-1/3 right-1/4 w-24 h-24 rounded-full bg-green-500/10 blur-3xl" />
      </div>

      <div
        className={cn(
          "w-full max-w-md rounded-xl bg-black/40 p-6 md:p-8 backdrop-blur-md",
          "transition-all duration-300 transform-gpu",
          "border border-white/10 shadow-2xl",
          "z-10",
          shake && "animate-shake"
        )}
      >
        <div className="flex flex-col items-center justify-center mb-6">
          <div className="mb-4 p-4 rounded-full bg-primary/10">
            <FileText className="h-8 w-8 text-primary" />
          </div>
          <h1 className="text-center text-2xl font-bold text-white">Student Authentication</h1>
          <p className="mt-2 text-center text-sm text-gray-300">
            Enter your student number to access the reviewer
          </p>
        </div>

        <div className="space-y-4">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
              <User className="h-5 w-5 text-gray-500" />
            </div>
            <input
              type="text"
              value={studentNumber}
              onChange={(e) => setStudentNumber(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={status === "checking" || status === "success"}
              placeholder="Enter student number"
              className={cn(
                "w-full rounded-md bg-black/30 border border-white/20 px-10 py-3",
                "text-white placeholder:text-gray-500 focus:ring-2 focus:ring-primary/50",
                "transition-all duration-200",
                status === "error" && "border-red-500"
              )}
            />
          </div>

          {/* Status message */}
          {status === "error" && (
            <div className="flex items-center justify-center p-2 rounded-lg bg-red-500/10 text-red-400">
              <AlertCircle className="mr-2 h-5 w-5" />
              <span>{errorMessage}</span>
            </div>
          )}

          {status === "checking" && (
            <div className="flex items-center justify-center p-2 rounded-lg bg-blue-500/10 text-blue-400">
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
              <span>Verifying student number...</span>
            </div>
          )}

          {status === "success" && (
            <div className="flex items-center justify-center p-2 rounded-lg bg-green-500/10 text-green-400">
              <Check className="mr-2 h-5 w-5" />
              <span>Welcome, {currentStudent?.name}!</span>
            </div>
          )}

          <button
            onClick={handleLogin}
            disabled={status === "checking" || status === "success" || !studentNumber.trim()}
            className={cn(
              "w-full flex items-center justify-center gap-2 rounded-md py-3 px-4",
              "text-white font-medium transition-all duration-200",
              "focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary",
              status === "checking" || status === "success" || !studentNumber.trim()
                ? "bg-primary/50 cursor-not-allowed"
                : "bg-primary hover:bg-primary/90"
            )}
          >
            {status === "checking" ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : status === "success" ? (
              <UserCheck className="h-5 w-5" />
            ) : (
              <User className="h-5 w-5" />
            )}
            {status === "checking"
              ? "Verifying..."
              : status === "success"
              ? "Success!"
              : "Sign In"}
          </button>

          <p className="text-center text-xs text-white/50">
            Only valid IT1F student numbers are verified against the database
          </p>
        </div>
      </div>
    </div>
  );
};

export default StudentNumberInput;
