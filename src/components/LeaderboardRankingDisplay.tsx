import { useEffect, useState } from "react";
import { Trophy, Award, ArrowUpRight, Loader2, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { useLeaderboard, type LeaderboardEntry } from "@/context/LeaderboardContext";

interface LeaderboardRankingDisplayProps {
  studentName: string;
  studentId?: string; // Added optional studentId parameter
  subjectId: string;
  score: number;
  total: number;
  percentage: number;
}

// Extended ranking interface to include total points
interface RankingInfo {
  rank: number;
  total: number;
  totalPoints?: number;
  totalQuestions?: number;
}

const LeaderboardRankingDisplay = ({
  studentName,
  studentId,
  subjectId,
  score,
  total,
  percentage
}: LeaderboardRankingDisplayProps) => {
  const navigate = useNavigate();
  const { getUserRanking, getEntriesBySubject, state } = useLeaderboard();
  const [ranking, setRanking] = useState<RankingInfo>({ rank: 0, total: 0 });
  const [topScorers, setTopScorers] = useState<LeaderboardEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [fetchFailed, setFetchFailed] = useState(false);

  // Immediately estimate ranking based on local state upon mounting
  useEffect(() => {
    // Get immediate ranking estimation from cached state
    const estimateLocalRanking = () => {
      console.log('Calculating local ranking estimation');

      // Filter entries by subject
      const subjectEntries = state.entries.filter(entry => entry.subjectId === subjectId);

      // Sort by percentage descending
      const sortedEntries = [...subjectEntries].sort(
        (a, b) => Number(b.percentage) - Number(a.percentage)
      );

      // Find student's position - use studentId if available
      const userEntryIndex = sortedEntries.findIndex(entry => {
        if (studentId && entry.userId) {
          return entry.userId === studentId;
        }
        return entry.name.toLowerCase() === studentName.toLowerCase();
      });

      // Calculate total points for this student
      let totalPoints = 0;
      let totalQuestions = 0;

      // Find all entries for this student and calculate best score per subject
      // Use studentId for more accurate identification if available
      const userEntries = state.entries.filter(entry => {
        if (studentId && entry.userId) {
          return entry.userId === studentId;
        }
        return entry.name.toLowerCase() === studentName.toLowerCase();
      });

      // For calculating best scores per subject (used for ranking)
      const bestScoreBySubject: Record<string, LeaderboardEntry> = {};

      // Add ALL points from all entries to totalPoints
      userEntries.forEach(entry => {
        // Add to total points (accumulated from all entries)
        totalPoints += entry.score;

        // Track best score per subject for ranking purposes
        if (!bestScoreBySubject[entry.subjectId] ||
            entry.percentage > bestScoreBySubject[entry.subjectId].percentage) {
          bestScoreBySubject[entry.subjectId] = entry;
        }
      });

      // Sum up best scores (for ranking display)
      let rankingPoints = 0;
      Object.values(bestScoreBySubject).forEach(entry => {
        rankingPoints += entry.score;
        totalQuestions += entry.totalQuestions;
      });

      // Get the top scorers immediately
      setTopScorers(sortedEntries.slice(0, 3));

      // Set initial ranking data
      setRanking({
        rank: userEntryIndex === -1 ? 0 : userEntryIndex + 1,
        total: sortedEntries.length,
        totalPoints,
        totalQuestions
      });
    };

    // Run this immediately
    estimateLocalRanking();

    // Even if we have no entries, show the component right away
    if (state.entries.length === 0) {
      setIsLoading(false);
    }
  }, [studentName, studentId, subjectId, state.entries]);

  // Use a more direct approach to avoid infinite loading
  useEffect(() => {
    let isMounted = true;

    // Set a timeout to prevent the loading state from lasting too long
    const timeoutId = setTimeout(() => {
      if (isMounted && isLoading) {
        console.log('Ranking fetch timed out - using fallback data');
        setFetchFailed(true);
        setIsLoading(false);
      }
    }, 3000); // 3 second timeout (reduced from 5)

    const fetchRankingData = async () => {
      if (!isMounted || !studentName) return;

      try {
        // Try to get user ranking first - pass userId if available
        const rankInfo = await getUserRanking(studentName, subjectId, studentId);

        if (isMounted) {
          setRanking(rankInfo);

          // Then get top scorers
          try {
            const entries = await getEntriesBySubject(subjectId);
            if (isMounted) {
              setTopScorers(entries.slice(0, 3));
            }
          } catch (error) {
            console.error("Error fetching top scorers:", error);
          }
        }
      } catch (error) {
        console.error("Error fetching user ranking:", error);
        setFetchFailed(true);
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    if (studentName && subjectId) {
      // Shorter delay to make it more responsive
      setTimeout(fetchRankingData, 300);
    }

    return () => {
      isMounted = false;
      clearTimeout(timeoutId);
    };
  }, [studentName, studentId, subjectId, getUserRanking, getEntriesBySubject, isLoading]);

  const getRankEmoji = () => {
    if (ranking.rank === 1) return "🏆";
    if (ranking.rank === 2) return "🥈";
    if (ranking.rank === 3) return "🥉";
    if (ranking.rank <= 10) return "🌟";
    return "👏";
  };

  const getRankMessage = () => {
    if (ranking.rank === 1) return "Amazing! You're at the top!";
    if (ranking.rank <= 3) return "Excellent! You're in the top 3!";
    if (ranking.rank <= 10) return "Great job! You're in the top 10!";
    if (ranking.rank <= ranking.total * 0.25) return "Nice work! Top 25%!";
    return "Keep practicing to improve!";
  };

  // Check if an entry belongs to the current user - using userId if available
  const isCurrentUser = (entry: LeaderboardEntry) => {
    if (studentId && entry.userId) {
      return entry.userId === studentId;
    }
    return entry.name.toLowerCase() === studentName.toLowerCase();
  };

  // Always show a meaningful display with more compact spacing
  return (
    <div className="space-y-3 pt-2">
      <div className="rounded-lg bg-primary/10 p-3">
        <div className="flex justify-center">
          <Trophy className="h-6 w-6 text-yellow-500 md:h-8 md:w-8" />
        </div>
        <h3 className="mt-2 text-base font-bold md:text-lg">
          {isLoading ? (
            <span className="flex items-center justify-center gap-1 text-sm md:gap-2">
              Calculating Rank
              <Loader2 className="h-3 w-3 animate-spin text-primary md:h-4 md:w-4" />
            </span>
          ) : (
            <>
              {getRankEmoji()} Your Ranking: {ranking.rank > 0 ? ranking.rank : "N/A"}
              {ranking.total > 0 ? ` of ${ranking.total}` : ""}
            </>
          )}
        </h3>
        <p className="mt-1 text-xs text-muted-foreground md:text-sm">
          {isLoading
            ? "Your score has been recorded!"
            : ranking.rank > 0
              ? getRankMessage()
              : "Your score has been recorded!"}
        </p>

        {/* Total Points Display */}
        {!isLoading && ranking.totalPoints !== undefined && (
          <div className="mt-3 flex items-center justify-center gap-2 rounded-md bg-secondary/20 p-1.5 text-xs font-medium md:text-sm">
            <Star className="h-3.5 w-3.5 text-yellow-500 md:h-4 md:w-4" />
            <span>Total Points: {ranking.totalPoints}</span>
          </div>
        )}
      </div>

      {topScorers.length > 0 && (
        <div className="space-y-1 rounded-lg border p-2 md:p-3">
          <h4 className="flex items-center justify-center gap-1 text-xs font-semibold md:text-sm">
            <Award className="h-3 w-3 md:h-4 md:w-4" />
            Top Performers
          </h4>
          <ul className="space-y-1">
            {topScorers.map((entry, idx) => (
              <li
                key={entry._id || entry.id || idx}
                className={`flex items-center justify-between rounded-md p-1 text-xs md:p-2 md:text-sm
                  ${isCurrentUser(entry) ? "bg-primary/20 font-bold" : "bg-secondary/10"}`}
              >
                <div className="flex items-center overflow-hidden">
                  <span className="mr-1 md:mr-2">
                    {idx === 0 ? "🥇" : idx === 1 ? "🥈" : idx === 2 ? "🥉" : `${idx + 1}.`}
                  </span>
                  <span className="truncate">
                    {entry.name}
                    {isCurrentUser(entry) &&
                      <span className="ml-1 hidden text-[10px] text-muted-foreground md:inline md:text-xs">(You)</span>
                    }
                  </span>
                </div>
                <span className="font-medium">{entry.percentage}%</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <Button
        variant="outline"
        size="sm"
        className="mt-2 w-full text-xs md:text-sm"
        onClick={() => navigate("/leaderboard")}
      >
        <span>View Full Leaderboard</span>
        <ArrowUpRight className="ml-1 h-3 w-3 md:ml-2 md:h-4 md:w-4" />
      </Button>
    </div>
  );
};

export default LeaderboardRankingDisplay;
