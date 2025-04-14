import { useEffect, useState } from "react";
import { Trophy, Award, ArrowUpRight, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { useLeaderboard, type LeaderboardEntry } from "@/context/LeaderboardContext";

interface LeaderboardRankingDisplayProps {
  studentName: string;
  subjectId: string;
  score: number;
  total: number;
  percentage: number;
}

const LeaderboardRankingDisplay = ({
  studentName,
  subjectId,
  score,
  total,
  percentage
}: LeaderboardRankingDisplayProps) => {
  const navigate = useNavigate();
  const { getUserRanking, getEntriesBySubject } = useLeaderboard();
  const [ranking, setRanking] = useState({ rank: 0, total: 0 });
  const [topScorers, setTopScorers] = useState<LeaderboardEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    let retryCount = 0;
    const maxRetries = 2;

    // Get ranking information and top scorers after render
    const fetchData = async () => {
      if (!isMounted) return;

      setIsLoading(true);
      try {
        // Get user ranking
        const rankInfo = await getUserRanking(studentName, subjectId);
        if (isMounted) setRanking(rankInfo);

        // Get top scorers for this subject
        const entries = await getEntriesBySubject(subjectId);
        if (isMounted) setTopScorers(entries.slice(0, 3));
      } catch (error) {
        console.error("Error fetching leaderboard data:", error);
        // Only retry a limited number of times to prevent infinite loops
        if (retryCount < maxRetries) {
          retryCount++;
          // Wait a moment before retrying
          setTimeout(fetchData, 2000);
        }
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    if (studentName) {
      fetchData();
    }

    // Cleanup function to prevent state updates after unmount
    return () => {
      isMounted = false;
    };
  }, [studentName, subjectId, getUserRanking, getEntriesBySubject]);

  const getRankEmoji = () => {
    if (ranking.rank === 1) return "🏆";
    if (ranking.rank === 2) return "🥈";
    if (ranking.rank === 3) return "🥉";
    if (ranking.rank <= 10) return "🌟";
    return "👏";
  };

  const getRankMessage = () => {
    if (ranking.rank === 1) return "Amazing! You're at the top of the leaderboard!";
    if (ranking.rank <= 3) return "Excellent! You're in the top 3!";
    if (ranking.rank <= 10) return "Great job! You're in the top 10!";
    if (ranking.rank <= ranking.total * 0.25) return "Nice work! You're in the top 25%!";
    return "Keep practicing to improve your ranking!";
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-6 text-center">
        <div className="flex flex-col items-center">
          <Loader2 className="mb-2 h-8 w-8 animate-spin text-primary" />
          <p>Loading ranking data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 pt-4 text-center">
      <div className="rounded-lg bg-primary/10 p-4">
        <div className="flex justify-center">
          <Trophy className="h-8 w-8 text-yellow-500" />
        </div>
        <h3 className="mt-2 text-xl font-bold">
          {getRankEmoji()} Your Ranking: {ranking.rank > 0 ? ranking.rank : "N/A"}
          {ranking.total > 0 ? ` of ${ranking.total}` : ""}
        </h3>
        <p className="mt-1 text-sm text-muted-foreground">
          {ranking.rank > 0 ? getRankMessage() : "Your score has been recorded!"}
        </p>
      </div>

      {topScorers.length > 0 && (
        <div className="space-y-2 rounded-lg border p-4">
          <h4 className="flex items-center justify-center gap-1 text-sm font-semibold">
            <Award className="h-4 w-4" />
            Top Performers in this Subject
          </h4>
          <ul className="space-y-2">
            {topScorers.map((entry, idx) => (
              <li
                key={entry._id || entry.id}
                className={`flex items-center justify-between rounded-md p-2 text-sm
                  ${entry.name === studentName ? "bg-primary/20 font-bold" : "bg-secondary/10"}`}
              >
                <div className="flex items-center">
                  <span className="mr-2">
                    {idx === 0 ? "🥇" : idx === 1 ? "🥈" : idx === 2 ? "🥉" : `${idx + 1}.`}
                  </span>
                  <span>
                    {entry.name}
                    {entry.name === studentName &&
                      <span className="ml-1 text-xs text-muted-foreground">(You)</span>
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
        className="mt-4 w-full"
        onClick={() => navigate("/leaderboard")}
      >
        <span>View Full Leaderboard</span>
        <ArrowUpRight className="ml-2 h-4 w-4" />
      </Button>
    </div>
  );
};

export default LeaderboardRankingDisplay;
