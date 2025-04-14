import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Trophy, Medal, Users, User, RefreshCw } from "lucide-react";
import { useLeaderboard, type LeaderboardEntry } from "@/context/LeaderboardContext";
import { subjects } from "@/data/subjects";

const Leaderboard = () => {
  const navigate = useNavigate();
  const { state, getTopEntries, getEntriesBySubject, refreshLeaderboard } = useLeaderboard();
  const [selectedSubject, setSelectedSubject] = useState<string | "all">("all");
  const [displayEntries, setDisplayEntries] = useState<LeaderboardEntry[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  // Fetch and update displayed entries when selected subject changes
  useEffect(() => {
    const fetchEntries = async () => {
      setIsLoading(true);
      try {
        if (selectedSubject === "all") {
          const entries = await getTopEntries(100);
          setDisplayEntries(entries);
        } else {
          const entries = await getEntriesBySubject(selectedSubject);
          setDisplayEntries(entries);
        }
      } catch (error) {
        console.error("Error fetching leaderboard entries:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchEntries();
  }, [selectedSubject, state.lastUpdated, getTopEntries, getEntriesBySubject]);

  // Format timestamp
  const formatDate = (timestamp: number | Date) => {
    return new Date(timestamp).toLocaleString();
  };

  // Get medal icon based on rank
  const getMedalIcon = (rank: number) => {
    switch(rank) {
      case 1:
        return <Trophy className="h-5 w-5 text-yellow-400" />;
      case 2:
        return <Medal className="h-5 w-5 text-gray-400" />;
      case 3:
        return <Medal className="h-5 w-5 text-amber-700" />;
      default:
        return <User className="h-5 w-5 text-muted-foreground" />;
    }
  };

  // Get color class based on percentage
  const getScoreColorClass = (percentage: number) => {
    if (percentage >= 90) return "text-green-600 font-bold";
    if (percentage >= 75) return "text-blue-600 font-semibold";
    if (percentage >= 60) return "text-amber-600";
    return "text-red-600";
  };

  // Handler for manual refresh
  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await refreshLeaderboard();
    } catch (error) {
      console.error("Error refreshing leaderboard:", error);
    } finally {
      setRefreshing(false);
    }
  };

  // Group entries by subject for "all" view
  // This is only calculated when needed for the "all" view
  const [entriesBySubject, setEntriesBySubject] = useState<Array<{
    subject: typeof subjects[0];
    entries: LeaderboardEntry[];
    totalEntries: number;
  }>>([]);

  // Calculate entries by subject for the "all" view
  useEffect(() => {
    if (selectedSubject === "all") {
      const fetchEntriesBySubject = async () => {
        const subjectEntries = await Promise.all(
          subjects.map(async (subject) => {
            const entries = await getEntriesBySubject(subject.id);
            return {
              subject,
              entries: entries.slice(0, 3), // Only show top 3
              totalEntries: entries.length
            };
          })
        );
        setEntriesBySubject(subjectEntries.filter(group => group.entries.length > 0));
      };

      fetchEntriesBySubject();
    }
  }, [selectedSubject, state.lastUpdated, getEntriesBySubject]);

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center">
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate("/")}
            className="mr-4"
          >
            ← Back to Portal
          </Button>
          <h1 className="text-2xl font-bold">Leaderboard</h1>
        </div>
        <div className="flex items-center gap-4">
          <Button
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            disabled={refreshing}
            className="flex items-center gap-1"
          >
            <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <div className="flex items-center">
            <Users className="mr-2 h-5 w-5 text-muted-foreground" />
            <span>{state.entries.length} Total Entries</span>
          </div>
        </div>
      </div>

      {/* Subject Filter */}
      <div className="mb-6 flex flex-wrap gap-2">
        <Button
          variant={selectedSubject === "all" ? "secondary" : "outline"}
          size="sm"
          onClick={() => setSelectedSubject("all")}
          disabled={isLoading}
        >
          All Subjects
        </Button>
        {subjects.map(subject => (
          <Button
            key={subject.id}
            variant={selectedSubject === subject.id ? "secondary" : "outline"}
            size="sm"
            onClick={() => setSelectedSubject(subject.id)}
            disabled={isLoading || !state.entries.some(entry => entry.subjectId === subject.id)}
          >
            {subject.title}
          </Button>
        ))}
      </div>

      {/* Loading indicator */}
      {isLoading && (
        <div className="flex justify-center py-8">
          <div className="flex flex-col items-center">
            <RefreshCw className="mb-2 h-8 w-8 animate-spin text-primary" />
            <p>Loading leaderboard data...</p>
          </div>
        </div>
      )}

      {/* All Subjects View */}
      {!isLoading && selectedSubject === "all" && entriesBySubject.length > 0 && (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {entriesBySubject.map(group => (
            <Card key={group.subject.id} className="overflow-hidden">
              <CardHeader className="bg-primary/5 pb-3">
                <CardTitle className="flex items-center text-lg">
                  {group.subject.title}
                </CardTitle>
                <CardDescription>
                  Top {group.entries.length} of {group.totalEntries} entries
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-4">
                <ul className="space-y-2">
                  {group.entries.length > 0 ? (
                    group.entries.map((entry, index) => (
                      <li
                        key={entry._id || entry.id}
                        className="flex items-center justify-between rounded-md bg-secondary/20 p-2"
                      >
                        <div className="flex items-center">
                          <span className="mr-2">{getMedalIcon(index + 1)}</span>
                          <span className="font-medium">{entry.name}</span>
                        </div>
                        <span className={getScoreColorClass(entry.percentage)}>
                          {entry.percentage}%
                        </span>
                      </li>
                    ))
                  ) : (
                    <li className="text-center text-muted-foreground">No entries yet</li>
                  )}
                </ul>
                <Button
                  variant="link"
                  className="mt-4 w-full"
                  onClick={() => setSelectedSubject(group.subject.id)}
                >
                  View Complete Rankings
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Single Subject View */}
      {!isLoading && selectedSubject !== "all" && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>
                {subjects.find(s => s.id === selectedSubject)?.title || "Subject"} Rankings
              </span>
              <Badge variant="outline">
                {displayEntries.length} {displayEntries.length === 1 ? "Entry" : "Entries"}
              </Badge>
            </CardTitle>
            <CardDescription>
              Complete leaderboard ranking for this subject
            </CardDescription>
          </CardHeader>
          <CardContent>
            {displayEntries.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full table-auto border-collapse">
                  <thead>
                    <tr className="border-b text-left">
                      <th className="pb-2 pl-2 pr-4">Rank</th>
                      <th className="pb-2 px-4">Name</th>
                      <th className="pb-2 px-4">Score</th>
                      <th className="pb-2 px-4">Percentage</th>
                      <th className="pb-2 px-4">Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {displayEntries.map((entry, index) => (
                      <tr
                        key={entry._id || entry.id}
                        className="border-b hover:bg-secondary/10"
                      >
                        <td className="py-3 pl-2 pr-4">
                          <div className="flex items-center">
                            {getMedalIcon(index + 1)}
                            <span className="ml-1">{index + 1}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3 font-medium">{entry.name}</td>
                        <td className="px-4 py-3">
                          {entry.score}/{entry.totalQuestions}
                        </td>
                        <td className={`px-4 py-3 ${getScoreColorClass(entry.percentage)}`}>
                          {entry.percentage}%
                        </td>
                        <td className="px-4 py-3 text-sm text-muted-foreground">
                          {formatDate(entry.timestamp)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="py-10 text-center text-muted-foreground">
                <Users className="mx-auto mb-3 h-10 w-10 opacity-20" />
                <p>No entries yet for this subject</p>
                <p className="mt-1 text-sm">
                  Complete practice quizzes to see rankings appear here
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default Leaderboard;
