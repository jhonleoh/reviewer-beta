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
import { Trophy, ArrowRight, Loader2, Star } from "lucide-react";
import { useLeaderboard, type LeaderboardEntry, type UserWithTotalPoints } from "@/context/LeaderboardContext";
import { getSubjectById } from "@/data/subjects";

const Portal = () => {
  const navigate = useNavigate();
  const { visibleSubjects } = useArchive();
  const { state: leaderboardState, getUsersWithTotalPoints } = useLeaderboard();

  // State for top users by accumulated points
  const [topUsers, setTopUsers] = useState<UserWithTotalPoints[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch top users by accumulated points when leaderboard updates
  useEffect(() => {
    const fetchTopUsers = async () => {
      setIsLoading(true);
      try {
        // Get users ranked by total points
        const users = getUsersWithTotalPoints();
        // Take the top 5 users
        setTopUsers(users.slice(0, 5));
      } catch (error) {
        console.error("Error fetching top users:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchTopUsers();
  }, [leaderboardState.lastUpdated, getUsersWithTotalPoints]);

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
    <div className="container mx-auto px-3 py-4 md:px-4 md:py-6">
      {/* Archive toggle - admin button removed for security */}
      <div className="mb-4">
        <ArchiveToggle />
      </div>

      <div className="grid grid-cols-1 gap-4 md:gap-6 lg:grid-cols-4">
        {/* Main subjects grid */}
        <div className="lg:col-span-3">
          <h2 className="mb-3 text-xl font-bold md:mb-4 md:text-2xl">Subjects</h2>

          {visibleSubjects.length === 0 ? (
            renderEmptyState()
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:gap-4 lg:grid-cols-3">
              {visibleSubjects.map((subject) => (
                <SubjectCard key={subject.id} subject={subject} />
              ))}
            </div>
          )}
        </div>

        {/* Leaderboard sidebar - shown at bottom on mobile, side on desktop */}
        <div className="mt-6 lg:mt-0">
          <Card>
            <CardHeader className="bg-primary/5 pb-3">
              <CardTitle className="flex items-center text-base md:text-lg">
                <Trophy className="mr-1.5 h-4 w-4 text-yellow-500 md:mr-2 md:h-5 md:w-5" />
                Leaderboard
              </CardTitle>
              <CardDescription className="text-xs md:text-sm">
                Top Performers (All Subjects - Accumulated Points)
              </CardDescription>
            </CardHeader>
            <CardContent className="p-3 md:p-4">
              {isLoading ? (
                <div className="flex items-center justify-center py-6">
                  <Loader2 className="h-6 w-6 animate-spin text-primary/70 md:h-8 md:w-8" />
                </div>
              ) : topUsers.length > 0 ? (
                <ul className="space-y-1.5 md:space-y-2">
                  {topUsers.map((user, index) => (
                    <li
                      key={user.name}
                      className="flex items-center justify-between rounded-md bg-secondary/10 p-2 text-xs md:text-sm"
                    >
                      <div>
                        <div className="flex items-center font-medium">
                          {index === 0 ? "🥇 " : index === 1 ? "🥈 " : index === 2 ? "🥉 " : `${index + 1}. `}
                          <span className="truncate max-w-[120px] md:max-w-[160px]">{user.name}</span>
                        </div>
                        <div className="text-[10px] text-muted-foreground md:text-xs">
                          {user.subjectCount} subject{user.subjectCount !== 1 ? 's' : ''}
                        </div>
                      </div>
                      <div className="flex items-center font-semibold">
                        <Star className="mr-1 h-3 w-3 text-yellow-500" />
                        <span>{user.totalPoints} pts</span>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="py-6 text-center text-muted-foreground">
                  <Trophy className="mx-auto mb-2 h-6 w-6 opacity-20 md:h-8 md:w-8" />
                  <p className="text-sm md:text-base">No entries yet</p>
                  <p className="text-xs md:text-sm">
                    Complete practice quizzes to appear here
                  </p>
                </div>
              )}
            </CardContent>
            <CardFooter className="bg-secondary/5 p-3 md:p-4">
              <Button
                variant="outline"
                size="sm"
                className="w-full text-xs md:text-sm"
                onClick={() => navigate("/leaderboard")}
              >
                <span>View Full Leaderboard</span>
                <ArrowRight className="ml-1 h-3 w-3 md:ml-2 md:h-4 md:w-4" />
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Portal;
