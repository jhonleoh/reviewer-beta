import React, { useEffect, useState } from 'react';
import { Star, Crown, User, Users, Trophy } from 'lucide-react';
import { UserWithBadge } from '../components/UserWithBadge';
import { Skeleton } from '../components/ui/skeleton';
import {
  useLeaderboard,
  type RankingResponse,
  type UserPoints,
  type LeaderboardEntry
} from '../context/LeaderboardContext';

interface LeaderboardRankingDisplayProps {
  studentName: string;
  subjectId?: string;
  className?: string;
}

export const LeaderboardRankingDisplay = ({
  studentName,
  subjectId,
  className,
}: LeaderboardRankingDisplayProps) => {
  const { state, getUserRanking, getUserPoints } = useLeaderboard();
  const [isLoading, setIsLoading] = useState(true);
  const [ranking, setRanking] = useState<RankingResponse>({
    rank: 0,
    total: 0,
    totalPoints: 0,
  });
  const [userPoints, setUserPoints] = useState<UserPoints | null>(null);

  // Fetch ranking when component mounts
  useEffect(() => {
    const fetchRanking = async () => {
      setIsLoading(true);
      try {
        // Get user ranking
        const rankingData = await getUserRanking(studentName, subjectId);
        setRanking(rankingData);

        // Get user total accumulated points separately
        const pointsData = await getUserPoints(studentName);
        setUserPoints(pointsData);
      } catch (error) {
        console.error("Error fetching user ranking:", error);
        // Calculate directly from state if API fails
        // Find all entries for this student and calculate points
        let totalPoints = 0;
        let totalQuestions = 0;
        const bestScoreBySubject: Record<string, LeaderboardEntry> = {};

        // Find all entries for this student
        const userEntries = state.entries.filter(
          entry => entry.name.toLowerCase() === studentName.toLowerCase()
        );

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
        const allEntries = subjectId
          ? state.entries.filter(entry => entry.subjectId === subjectId)
          : state.entries;

        const uniqueNames = new Set();
        const uniqueEntries = allEntries.filter(entry => {
          if (uniqueNames.has(entry.name.toLowerCase())) return false;
          uniqueNames.add(entry.name.toLowerCase());
          return true;
        });

        const sortedEntries = [...uniqueEntries].sort((a, b) => b.percentage - a.percentage);
        const userIndex = sortedEntries.findIndex(
          entry => entry.name.toLowerCase() === studentName.toLowerCase()
        );

        setRanking({
          rank: userIndex + 1,
          total: sortedEntries.length,
          totalPoints,
        });

        setUserPoints({
          name: studentName,
          totalPoints,
          totalQuestions
        });
      } finally {
        setIsLoading(false);
      }
    };

    // Only fetch if studentName is provided
    if (studentName) {
      fetchRanking();
    } else {
      setIsLoading(false);
    }
  }, [studentName, subjectId, getUserRanking, getUserPoints, state.entries]);

  // Badge display based on ranking
  const getBadge = () => {
    if (isLoading) return <Skeleton className="h-6 w-6 rounded-full" />;

    if (!ranking.rank || ranking.rank === 0) {
      return <User className="h-5 w-5 text-gray-500" />;
    }

    switch (ranking.rank) {
      case 1:
        return <Crown className="h-5 w-5 text-yellow-500" />;
      case 2:
        return <Trophy className="h-5 w-5 text-zinc-400" />;
      case 3:
        return <Trophy className="h-5 w-5 text-amber-700" />;
      default:
        return ranking.rank <= 10
          ? <Trophy className="h-5 w-5 text-blue-500" />
          : <Users className="h-5 w-5 text-zinc-500" />;
    }
  };

  // Format ranking text
  const getRankingText = () => {
    if (isLoading) return <Skeleton className="h-4 w-24" />;

    if (!ranking.rank || ranking.rank === 0) {
      return 'Not ranked yet';
    }

    return `Rank ${ranking.rank} of ${ranking.total}`;
  };

  return (
    <div className={`flex flex-col items-center rounded-lg bg-card p-3 shadow-sm ${className}`}>
      {/* User badge and name */}
      <UserWithBadge name={studentName} badge={getBadge()} size="md" />

      {/* Ranking Display */}
      <div className="mt-2 text-sm font-medium">
        {getRankingText()}
      </div>

      {/* Total Points Display */}
      {!isLoading && (userPoints || ranking.totalPoints !== undefined) && (
        <div className="mt-3 flex flex-col items-center justify-center gap-2">
          <div className="rounded-md bg-secondary/20 p-1.5 text-center text-xs font-medium md:text-sm">
            <span className="block text-[0.7rem] text-muted-foreground">Total Accumulated Points</span>
            <div className="flex items-center justify-center gap-1">
              <Star className="h-3.5 w-3.5 text-yellow-500 md:h-4 md:w-4" />
              <span className="font-bold">
                {userPoints ? userPoints.totalPoints : ranking.totalPoints}
              </span>
            </div>
          </div>

          {/* Show accumulation message if they've played before */}
          {(userPoints?.totalPoints > 0 || ranking.totalPoints > 0) && (
            <p className="text-center text-[0.65rem] italic text-muted-foreground">
              Points accumulate each time you play
            </p>
          )}
        </div>
      )}
    </div>
  );
};
