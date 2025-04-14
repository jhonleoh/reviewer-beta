import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useArchive } from "@/context/ArchiveContext";
import SubjectCard from "@/components/SubjectCard";
import ArchiveToggle from "@/components/ArchiveToggle";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Trophy, ArrowRight, Loader2 } from "lucide-react";
import { useLeaderboard, type LeaderboardEntry } from "@/context/LeaderboardContext";
import { getSubjectById } from "@/data/subjects";

const Portal = () => {
  const navigate = useNavigate();
  const { visibleSubjects } = useArchive();
  const { state: leaderboardState, getTopEntries } = useLeaderboard();

  // State for top entries
  const [topEntries, setTopEntries] = useState<LeaderboardEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch top entries when leaderboard updates
  useEffect(() => {
    const fetchTopEntries = async () => {
      setIsLoading(true);
      try {
        const entries = await getTopEntries(5);
        setTopEntries(entries);
      } catch (error) {
        console.error("Error fetching top entries:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchTopEntries();
  }, [leaderboardState.lastUpdated, getTopEntries]);

  // Message when there are no subjects to display
  const renderEmptyState = () => {
    return (
      <Alert>
        <AlertTitle>No Subjects Found</AlertTitle>
        <AlertDescription>
          There are no active subjects available for review at this time.
        </AlertDescription>
      </Alert>
    );
  };

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Archive toggle */}
      <ArchiveToggle />

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-4">
        {/* Main subjects grid */}
        <div className="lg:col-span-3">
          <h2 className="mb-4 text-2xl font-bold">Subjects</h2>

          {visibleSubjects.length === 0 ? (
            renderEmptyState()
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {visibleSubjects.map((subject) => (
                <SubjectCard key={subject.id} subject={subject} />
              ))}
            </div>
          )}
        </div>

        {/* Leaderboard sidebar */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader className="bg-primary/5">
              <CardTitle className="flex items-center text-lg">
                <Trophy className="mr-2 h-5 w-5 text-yellow-500" />
                Leaderboard
              </CardTitle>
              <CardDescription>
                Top performers across all subjects
              </CardDescription>
            </CardHeader>
            <CardContent className="p-4">
              {isLoading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="h-8 w-8 animate-spin text-primary/70" />
                </div>
              ) : topEntries.length > 0 ? (
                <ul className="space-y-2">
                  {topEntries.map((entry, index) => {
                    const subject = getSubjectById(entry.subjectId);
                    return (
                      <li
                        key={entry._id || entry.id}
                        className="flex items-center justify-between rounded-md bg-secondary/10 p-2 text-sm"
                      >
                        <div>
                          <div className="flex items-center font-medium">
                            {index === 0 ? "🥇 " : index === 1 ? "🥈 " : index === 2 ? "🥉 " : `${index + 1}. `}
                            {entry.name}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {subject?.title || "Unknown Subject"}
                          </div>
                        </div>
                        <span className="font-semibold">
                          {entry.percentage}%
                        </span>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <div className="py-8 text-center text-muted-foreground">
                  <Trophy className="mx-auto mb-2 h-8 w-8 opacity-20" />
                  <p>No entries yet</p>
                  <p className="text-sm">
                    Complete practice quizzes to appear here
                  </p>
                </div>
              )}
            </CardContent>
            <CardFooter className="bg-secondary/5 p-4">
              <Button
                variant="outline"
                className="w-full"
                onClick={() => navigate("/leaderboard")}
              >
                <span>View Full Leaderboard</span>
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Portal;
