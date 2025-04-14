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
  const { getUserRanking, getEntriesBySubject, state } = useLeaderboard();
  const [ranking, setRanking] = useState({ rank: 0, total: 0 });
  const [topScorers, setTopScorers] = useState<LeaderboardEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [fetchFailed, setFetchFailed] = useState(false);
  const [fetchAttempted, setFetchAttempted] = useState(false);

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

    return () => {
      isMounted = false;
      clearTimeout(timeoutId);
    };
  }, [isLoading]);

  // Find ranking locally when needed
  const findRankLocally = () => {
    // Only use this if we have some entries and the fetching failed
    if (state.entries.length > 0 && (fetchFailed || !fetchAttempted)) {
      console.log('Using local ranking calculation');

      // Filter entries by subject
      const subjectEntries = state.entries.filter(entry => entry.subjectId === subjectId);

      // Sort by percentage descending
      const sortedEntries = [...subjectEntries].sort(
        (a, b) => Number(b.percentage) - Number(a.percentage)
      );

      // Find student's position
      const userEntryIndex = sortedEntries.findIndex(
        entry => entry.name.toLowerCase() === studentName.toLowerCase()
      );

      // Set ranking data
      setRanking({
        rank: userEntryIndex === -1 ? 0 : userEntryIndex + 1,
        total: sortedEntries.length
      });

      // Set top scorers
      setTopScorers(sortedEntries.slice(0, 3));
    }
  };

  // Fetch data effect
  useEffect(() => {
    let isMounted = true;

    const fetchData = async () => {
      if (!isMounted || !studentName || fetchAttempted) return;

      setIsLoading(true);
      setFetchFailed(false);
      setFetchAttempted(true);

      try {
        // Try to get user ranking first
        const rankInfo = await getUserRanking(studentName, subjectId);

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
            findRankLocally();
          }
        }
      } catch (error) {
        console.error("Error fetching user ranking:", error);
        setFetchFailed(true);
        findRankLocally();
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    if (studentName && subjectId && !fetchAttempted) {
      // Add a small delay to allow the leaderboard context to update first
      setTimeout(fetchData, 500);
    }

    return () => {
      isMounted = false;
    };
  }, [studentName, subjectId, getUserRanking, getEntriesBySubject, state.entries, fetchFailed, fetchAttempted]);

  // Update DOM elements with ranking information when available
  useEffect(() => {
    // Only run this effect when we have ranking data and we're not loading
    if (!isLoading && ranking.rank > 0) {
      const rankValueElement = document.getElementById('student-rank-value');
      const rankTotalElement = document.getElementById('student-rank-total');

      if (rankValueElement) {
        rankValueElement.textContent = ranking.rank.toString();
      }

      if (rankTotalElement) {
        rankTotalElement.textContent = ranking.total.toString();
      }
    }
  }, [isLoading, ranking.rank, ranking.total]);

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

  // Immediately show an interim message while loading
  if (isLoading) {
    // Update loading state in DOM
    const rankValueElement = document.getElementById('student-rank-value');
    const rankTotalElement = document.getElementById('student-rank-total');

    if (rankValueElement) {
      rankValueElement.textContent = "...";
    }

    if (rankTotalElement) {
      rankTotalElement.textContent = "...";
    }

    return (
      <div className="space-y-4 pt-4 text-center">
        <div className="rounded-lg bg-primary/10 p-4">
          <div className="flex items-center justify-center">
            <Trophy className="h-8 w-8 text-yellow-500 mr-2" />
            <Loader2 className="h-5 w-5 animate-spin text-primary" />
          </div>
          <h3 className="mt-2 text-xl font-bold">
            Your Score: {score} / {total} ({percentage}%)
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Your score has been recorded! Getting your ranking...
          </p>
        </div>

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
  }

  // Simple display if we couldn't get the ranking
  if (fetchFailed && ranking.rank === 0) {
    // Update failed state in DOM
    const rankValueElement = document.getElementById('student-rank-value');
    const rankTotalElement = document.getElementById('student-rank-total');

    if (rankValueElement) {
      rankValueElement.textContent = "N/A";
    }

    if (rankTotalElement) {
      rankTotalElement.textContent = "-";
    }

    return (
      <div className="space-y-4 pt-4 text-center">
        <div className="rounded-lg bg-primary/10 p-4">
          <div className="flex justify-center">
            <Trophy className="h-8 w-8 text-yellow-500" />
          </div>
          <h3 className="mt-2 text-xl font-bold">
            Your Score: {score} / {total} ({percentage}%)
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Your score has been recorded! Check the leaderboard to see how you rank.
          </p>
        </div>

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
  }

  return (
    <div className="space-y-4 pt-4 text-center">
      <div className="rounded-lg bg-primary/10 p-4">
        <div className="flex justify-center">
          <Trophy className="h-8 w-8 text-yellow-500" />
        </div>
        <h3 className="mt-2 text-xl font-bold">
          {getRankEmoji()} Your Ranking: {ranking.rank > 0 ? (
            <>
              <span id="student-rank-value">{ranking.rank}</span>
              {ranking.total > 0 && (
                <> of <span id="student-rank-total">{ranking.total}</span></>
              )}
            </>
          ) : "N/A"}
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
                key={entry._id || entry.id || idx}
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
