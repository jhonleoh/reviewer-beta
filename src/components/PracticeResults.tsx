import type React from 'react';
import { Button } from '../components/ui/button';
import { useNavigate } from 'react-router-dom';
import {
  CheckCircle,
  XCircle,
  BarChart3,
  Home,
  BookOpen,
  Trophy,
  RefreshCw,
} from 'lucide-react';
import { LeaderboardRankingDisplay } from '../components/LeaderboardRankingDisplay';
import { Card, CardContent } from '../components/ui/card';

interface PracticeResultsProps {
  studentName: string;
  subjectId: string;
  score: number;
  total: number;
  percentage: number;
  onRestartQuiz: () => void;
}

export const PracticeResults: React.FC<PracticeResultsProps> = ({
  studentName,
  subjectId,
  score,
  total,
  percentage,
  onRestartQuiz,
}) => {
  const navigate = useNavigate();

  const getScoreMessage = () => {
    if (percentage >= 90) return 'Excellent!';
    if (percentage >= 80) return 'Great job!';
    if (percentage >= 70) return 'Good work!';
    if (percentage >= 60) return 'Not bad!';
    return 'Keep practicing!';
  };

  const getScoreColor = () => {
    if (percentage >= 90) return 'text-green-500';
    if (percentage >= 75) return 'text-green-400';
    if (percentage >= 60) return 'text-yellow-500';
    if (percentage >= 40) return 'text-amber-500';
    return 'text-rose-500';
  };

  return (
    <div className="mt-4 space-y-4">
      <Card className="overflow-hidden border">
        <CardContent className="p-0">
          <div className="bg-primary/10 p-4">
            <h2 className="text-lg font-bold md:text-xl">Your Score: {getScoreMessage()}</h2>
            <div className="mt-2 flex flex-wrap items-center justify-center gap-2 md:justify-start">
              <span className={`flex items-center text-2xl font-bold ${getScoreColor()}`}>
                {score} / {total} ({percentage}%)
              </span>

              {percentage >= 75 ? (
                <CheckCircle className="h-6 w-6 text-green-500" />
              ) : (
                <XCircle className="h-6 w-6 text-rose-500" />
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Leaderboard Ranking Display - now with accumulated points */}
      <div className="my-6">
        <LeaderboardRankingDisplay
          studentName={studentName}
          subjectId={subjectId}
          className="bg-card/80"
        />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:gap-4">
        <Button
          className="flex items-center justify-center gap-2"
          onClick={onRestartQuiz}
        >
          <RefreshCw className="h-4 w-4" />
          <span>Try Again</span>
        </Button>

        <Button
          variant="outline"
          className="flex items-center justify-center gap-2"
          onClick={() => navigate('/leaderboard')}
        >
          <Trophy className="h-4 w-4" />
          <span>Leaderboard</span>
        </Button>

        <Button
          variant="outline"
          className="flex items-center justify-center gap-2"
          onClick={() => navigate(`/subjects/${subjectId}`)}
        >
          <BookOpen className="h-4 w-4" />
          <span>Subject Overview</span>
        </Button>

        <Button
          variant="outline"
          className="flex items-center justify-center gap-2"
          onClick={() => navigate('/')}
        >
          <Home className="h-4 w-4" />
          <span>Back to Portal</span>
        </Button>
      </div>
    </div>
  );
};
