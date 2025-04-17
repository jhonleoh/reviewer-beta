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
import { Trophy, Medal, Users, User, RefreshCw, ArrowLeft, Star, History, Calendar } from "lucide-react";
import { useLeaderboard, type LeaderboardEntry, type UserWithTotalPoints } from "@/context/LeaderboardContext";
import { subjects } from "@/data/subjects";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

const Leaderboard = () => {
  const navigate = useNavigate();
  const { state, getTopEntries, getEntriesBySubject, getUserEntries, getUsersWithTotalPoints, refreshLeaderboard } = useLeaderboard();
  const [selectedSubject, setSelectedSubject] = useState<string | "all">("all");
  const [displayEntries, setDisplayEntries] = useState<LeaderboardEntry[]>([]);
  const [usersWithTotal, setUsersWithTotal] = useState<UserWithTotalPoints[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<"entries" | "accumulated">("entries");
  const [selectedUser, setSelectedUser] = useState<string | null>(null);
  const [userEntries, setUserEntries] = useState<LeaderboardEntry[]>([]);

  // Fetch and update displayed entries when selected subject changes
  useEffect(() => {
    const fetchEntries = async () => {
      setIsLoading(true);
      try {
        if (selectedSubject === "all") {
          // For "all" view, use both regular entries and accumulated points
          const entries = await getTopEntries(100);
          setDisplayEntries(entries);

          // Get users with accumulated points
          const users = getUsersWithTotalPoints();
          setUsersWithTotal(users);
        } else {
          // Get entries by subject
          const entries = await getEntriesBySubject(selectedSubject);

          // Filter to only include the best score per user
          const bestScoreByUser: Record<string, LeaderboardEntry> = {};

          entries.forEach(entry => {
            const normalizedName = entry.name.toLowerCase();
            if (!bestScoreByUser[normalizedName] ||
                entry.percentage > bestScoreByUser[normalizedName].percentage) {
              bestScoreByUser[normalizedName] = entry;
            }
          });

          // Convert record to array and sort by percentage
          const bestScoresOnly = Object.values(bestScoreByUser)
            .sort((a, b) => b.percentage - a.percentage);

          setDisplayEntries(bestScoresOnly);
        }
      } catch (error) {
        console.error("Error fetching leaderboard entries:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchEntries();
  }, [selectedSubject, state.lastUpdated, getTopEntries, getEntriesBySubject, getUsersWithTotalPoints]);

  // Fetch user entries when a user is selected
  useEffect(() => {
    if (selectedUser) {
      const entries = getUserEntries(selectedUser);
      setUserEntries(entries);
    } else {
      setUserEntries([]);
    }
  }, [selectedUser, getUserEntries]);

  // Format timestamp
  const formatDate = (timestamp: number | Date) => {
    const date = new Date(timestamp);
    // For mobile, use a shorter format
    if (window.innerWidth < 768) {
      return date.toLocaleDateString();
    }
    return date.toLocaleString();
  };

  // Get medal icon based on rank
  const getMedalIcon = (rank: number) => {
    const size = window.innerWidth < 768 ? "h-4 w-4" : "h-5 w-5";

    switch(rank) {
      case 1:
        return <Trophy className={`${size} text-yellow-400`} />;
      case 2:
        return <Medal className={`${size} text-gray-400`} />;
      case 3:
        return <Medal className={`${size} text-amber-700`} />;
      default:
        return <User className={`${size} text-muted-foreground`} />;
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

  // Handler for tab change
  const handleTabChange = (tab: "entries" | "accumulated") => {
    setActiveTab(tab);
  };

  // View user history
  const viewUserHistory = (username: string) => {
    setSelectedUser(username);
  };

  // Close user history dialog
  const closeUserHistoryDialog = () => {
    setSelectedUser(null);
  };

  // Calculate user stats from entries
  const calculateUserStats = (entries: LeaderboardEntry[]) => {
    if (!entries.length) return { totalPoints: 0, totalQuestions: 0, averagePercentage: 0, uniqueSubjects: 0 };

    // Group by subject for best score calculation (for average percentage)
    const bestScoreBySubject: Record<string, LeaderboardEntry> = {};
    entries.forEach(entry => {
      if (!bestScoreBySubject[entry.subjectId] ||
          entry.percentage > bestScoreBySubject[entry.subjectId].percentage) {
        bestScoreBySubject[entry.subjectId] = entry;
      }
    });

    // Calculate total accumulated points from ALL entries
    let totalPoints = 0;
    let totalQuestions = 0;

    // Sum up points from ALL entries for total accumulated points
    entries.forEach(entry => {
      totalPoints += entry.score;
    });

    // Use best score per subject for average percentage calculation
    Object.values(bestScoreBySubject).forEach(entry => {
      totalQuestions += entry.totalQuestions;
    });

    const averagePercentage = totalQuestions > 0 ?
      (Object.values(bestScoreBySubject).reduce((sum, entry) => sum + entry.score, 0) / totalQuestions) * 100 : 0;

    return {
      totalPoints,
      totalQuestions,
      averagePercentage: Number(averagePercentage.toFixed(1)),
      uniqueSubjects: Object.keys(bestScoreBySubject).length
    };
  };

  // Group entries by subject for "all" view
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
            const allEntries = await getEntriesBySubject(subject.id);

            // Filter to only include best score per user
            const bestScoreByUser: Record<string, LeaderboardEntry> = {};

            allEntries.forEach(entry => {
              const normalizedName = entry.name.toLowerCase();
              if (!bestScoreByUser[normalizedName] ||
                  entry.percentage > bestScoreByUser[normalizedName].percentage) {
                bestScoreByUser[normalizedName] = entry;
              }
            });

            // Convert to array and sort by percentage
            const bestScoresOnly = Object.values(bestScoreByUser)
              .sort((a, b) => b.percentage - a.percentage);

            return {
              subject,
              entries: bestScoresOnly.slice(0, 3), // Only show top 3
              totalEntries: bestScoresOnly.length
            };
          })
        );
        setEntriesBySubject(subjectEntries.filter(group => group.entries.length > 0));
      };

      fetchEntriesBySubject();
    }
  }, [selectedSubject, state.lastUpdated, getEntriesBySubject]);

  return (
    <div className="container mx-auto px-3 py-4 md:px-4 md:py-6">
      <div className="mb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between md:mb-6">
        <div className="flex items-center mb-3 sm:mb-0">
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate("/")}
            className="mr-3 h-8 w-8 p-0 md:mr-4 md:h-9 md:w-auto md:px-3"
          >
            <ArrowLeft className="h-4 w-4" />
            <span className="sr-only md:not-sr-only md:ml-2">Back</span>
          </Button>
          <h1 className="text-lg font-bold md:text-2xl">Leaderboard</h1>
        </div>
        <div className="flex flex-wrap items-center gap-2 md:gap-4">
          <Button
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            disabled={refreshing}
            className="flex h-8 items-center gap-1 text-xs md:text-sm"
          >
            <RefreshCw className={`h-3 w-3 md:h-4 md:w-4 ${refreshing ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </Button>
          <div className="flex items-center text-xs md:text-sm">
            <Users className="mr-1 h-4 w-4 md:mr-2 md:h-5 md:w-5 text-muted-foreground" />
            <span>{state.entries.length} Entries</span>
          </div>
        </div>
      </div>

      {/* Tabs for All and Subject Views */}
      <Tabs value={activeTab} onValueChange={handleTabChange} className="mb-4">
        <TabsList className="w-full mb-4">
          <TabsTrigger value="entries" className="flex-1">Individual Entries</TabsTrigger>
          <TabsTrigger value="accumulated" className="flex-1">Accumulated Points</TabsTrigger>
        </TabsList>

        {/* Subject Filter - Scrollable on mobile */}
        {activeTab === "entries" && (
          <div className="mb-4 -mx-3 px-3 md:mx-0 md:px-0 md:mb-6">
            <div className="flex overflow-x-auto pb-2 md:flex-wrap gap-1.5 md:gap-2 no-scrollbar">
              <Button
                variant={selectedSubject === "all" ? "secondary" : "outline"}
                size="sm"
                onClick={() => setSelectedSubject("all")}
                disabled={isLoading}
                className="text-xs whitespace-nowrap md:text-sm"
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
                  className="text-xs whitespace-nowrap md:text-sm"
                >
                  {subject.title}
                </Button>
              ))}
            </div>
          </div>
        )}

        {/* Loading indicator */}
        {isLoading && (
          <div className="flex justify-center py-6 md:py-8">
            <div className="flex flex-col items-center">
              <RefreshCw className="mb-2 h-6 w-6 md:h-8 md:w-8 animate-spin text-primary" />
              <p className="text-xs md:text-base">Loading leaderboard data...</p>
            </div>
          </div>
        )}

        <TabsContent value="entries">
          {/* All Subjects View */}
          {!isLoading && selectedSubject === "all" && entriesBySubject.length > 0 && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 md:gap-6">
              {entriesBySubject.map(group => (
                <Card key={group.subject.id} className="overflow-hidden">
                  <CardHeader className="bg-primary/5 p-3 pb-2 md:p-4 md:pb-3">
                    <CardTitle className="flex items-center text-base md:text-lg">
                      {group.subject.title}
                    </CardTitle>
                    <CardDescription className="text-xs md:text-sm">
                      Top {group.entries.length} of {group.totalEntries} entries
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="p-3 pt-3 md:p-4 md:pt-4">
                    <ul className="space-y-1.5 md:space-y-2">
                      {group.entries.length > 0 ? (
                        group.entries.map((entry, index) => (
                          <li
                            key={entry._id || entry.id}
                            className="flex items-center justify-between rounded-md bg-secondary/20 p-2 text-xs md:text-sm"
                          >
                            <div className="flex items-center">
                              <span className="mr-1.5 md:mr-2">{getMedalIcon(index + 1)}</span>
                              <span className="font-medium truncate max-w-[100px] md:max-w-[120px]">{entry.name}</span>
                            </div>
                            <span className={getScoreColorClass(entry.percentage)}>
                              {entry.percentage}%
                            </span>
                          </li>
                        ))
                      ) : (
                        <li className="text-center text-xs text-muted-foreground md:text-sm">No entries yet</li>
                      )}
                    </ul>
                    <Button
                      variant="link"
                      size="sm"
                      className="mt-2 h-8 w-full text-xs md:mt-3 md:text-sm"
                      onClick={() => setSelectedSubject(group.subject.id)}
                    >
                      View Complete Rankings
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {/* Single Subject View - Mobile optimized table */}
          {!isLoading && selectedSubject !== "all" && (
            <Card>
              <CardHeader className="p-3 md:p-6">
                <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                  <CardTitle className="text-base md:text-xl">
                    Top Performers
                  </CardTitle>
                  <Badge variant="outline" className="self-start text-xs sm:self-auto md:text-sm">
                    {displayEntries.length} {displayEntries.length === 1 ? "Entry" : "Entries"}
                  </Badge>
                </div>
                <CardDescription className="text-xs md:text-sm">
                  Complete leaderboard ranking for this subject
                </CardDescription>
              </CardHeader>
              <CardContent className="p-0 md:p-6">
                {displayEntries.length > 0 ? (
                  <div className="overflow-x-auto">
                    {/* Mobile Card-based layout (visible on small screens) */}
                    <div className="block md:hidden">
                      <div className="divide-y">
                        {displayEntries.map((entry, index) => (
                          <div
                            key={entry._id || entry.id}
                            className="flex flex-col p-3 hover:bg-secondary/10"
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-1.5">
                                {getMedalIcon(index + 1)}
                                <span className="font-medium text-sm">
                                  {index + 1}. {entry.name}
                                </span>
                              </div>
                              <span className={`text-sm ${getScoreColorClass(entry.percentage)}`}>
                                {entry.percentage}%
                              </span>
                            </div>
                            <div className="mt-1 flex justify-between text-xs text-muted-foreground">
                              <span>Score: {entry.score}/{entry.totalQuestions}</span>
                              <span>{formatDate(entry.timestamp)}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Desktop table layout (hidden on small screens) */}
                    <table className="hidden w-full table-auto border-collapse md:table">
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
                  <div className="py-8 text-center text-muted-foreground md:py-10">
                    <Users className="mx-auto mb-2 h-8 w-8 opacity-20 md:mb-3 md:h-10 md:w-10" />
                    <p className="text-sm md:text-base">No entries yet for this subject</p>
                    <p className="mt-1 text-xs md:text-sm">
                      Complete practice quizzes to see rankings appear here
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="accumulated">
          {/* Accumulated Points View */}
          {!isLoading && (
            <Card>
              <CardHeader className="p-3 md:p-6">
                <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                  <CardTitle className="text-base md:text-xl">
                    Top Performers (All Subjects)
                  </CardTitle>
                  <Badge variant="outline" className="self-start text-xs sm:self-auto md:text-sm">
                    {usersWithTotal.length} {usersWithTotal.length === 1 ? "User" : "Users"}
                  </Badge>
                </div>
                <CardDescription className="text-xs md:text-sm">
                  Showing best score per subject for each user
                </CardDescription>
              </CardHeader>
              <CardContent className="p-0 md:p-6">
                {usersWithTotal.length > 0 ? (
                  <div className="overflow-x-auto">
                    {/* Mobile Card-based layout (visible on small screens) */}
                    <div className="block md:hidden">
                      <div className="divide-y">
                        {usersWithTotal.map((user, index) => (
                          <div
                            key={user.name}
                            className="flex flex-col p-3 hover:bg-secondary/10"
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-1.5">
                                {getMedalIcon(index + 1)}
                                <span className="font-medium text-sm truncate max-w-[150px]">
                                  {index + 1}. {user.name}
                                </span>
                              </div>
                              <div className="flex flex-col items-end">
                                <span className="text-sm font-semibold flex items-center">
                                  <Star className="h-3 w-3 text-yellow-500 mr-1" />
                                  {user.totalPoints} pts
                                </span>
                                <span className="text-xs text-muted-foreground">
                                  {user.subjectCount} subjects
                                </span>
                              </div>
                            </div>
                            <div className="mt-2 flex justify-between text-xs">
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-7 px-2 text-xs"
                                onClick={() => viewUserHistory(user.name)}
                              >
                                <History className="h-3 w-3 mr-1" />
                                History
                              </Button>
                              <span className={`${getScoreColorClass(user.averagePercentage)}`}>
                                Avg: {user.averagePercentage.toFixed(1)}%
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Desktop table layout (hidden on small screens) */}
                    <table className="hidden w-full table-auto border-collapse md:table">
                      <thead>
                        <tr className="border-b text-left">
                          <th className="pb-2 pl-2 pr-4">Rank</th>
                          <th className="pb-2 px-4">Name</th>
                          <th className="pb-2 px-4">Total Points</th>
                          <th className="pb-2 px-4">Subjects</th>
                          <th className="pb-2 px-4">Avg. Score</th>
                          <th className="pb-2 px-4">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {usersWithTotal.map((user, index) => (
                          <tr
                            key={user.name}
                            className="border-b hover:bg-secondary/10"
                          >
                            <td className="py-3 pl-2 pr-4">
                              <div className="flex items-center">
                                {getMedalIcon(index + 1)}
                                <span className="ml-1">{index + 1}</span>
                              </div>
                            </td>
                            <td className="px-4 py-3 font-medium truncate max-w-[150px]">{user.name}</td>
                            <td className="px-4 py-3 font-semibold">
                              <div className="flex items-center">
                                <Star className="h-4 w-4 text-yellow-500 mr-1" />
                                {user.totalPoints}
                              </div>
                            </td>
                            <td className="px-4 py-3">{user.subjectCount}</td>
                            <td className={`px-4 py-3 ${getScoreColorClass(user.averagePercentage)}`}>
                              {user.averagePercentage.toFixed(1)}%
                            </td>
                            <td className="px-4 py-3">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => viewUserHistory(user.name)}
                              >
                                <History className="h-4 w-4 mr-1" />
                                History
                              </Button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="py-8 text-center text-muted-foreground md:py-10">
                    <Users className="mx-auto mb-2 h-8 w-8 opacity-20 md:mb-3 md:h-10 md:w-10" />
                    <p className="text-sm md:text-base">No entries yet</p>
                    <p className="mt-1 text-xs md:text-sm">
                      Complete practice quizzes to see rankings appear here
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>

      {/* User History Dialog */}
      <Dialog open={!!selectedUser} onOpenChange={closeUserHistoryDialog}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl flex items-center gap-2">
              <History className="h-5 w-5" />
              User History: {selectedUser}
            </DialogTitle>
          </DialogHeader>

          {userEntries.length > 0 && (
            <div className="space-y-4">
              {/* User Stats */}
              <Card className="bg-primary/5">
                <CardContent className="p-4">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="text-center p-2">
                      <Star className="h-5 w-5 text-yellow-500 mx-auto mb-1" />
                      <div className="text-lg font-bold">{calculateUserStats(userEntries).totalPoints}</div>
                      <div className="text-xs text-muted-foreground">Total Points</div>
                    </div>
                    <div className="text-center p-2">
                      <Trophy className="h-5 w-5 text-blue-500 mx-auto mb-1" />
                      <div className="text-lg font-bold">{calculateUserStats(userEntries).averagePercentage}%</div>
                      <div className="text-xs text-muted-foreground">Average Score</div>
                    </div>
                    <div className="text-center p-2">
                      <Users className="h-5 w-5 text-green-500 mx-auto mb-1" />
                      <div className="text-lg font-bold">{calculateUserStats(userEntries).uniqueSubjects}</div>
                      <div className="text-xs text-muted-foreground">Subjects</div>
                    </div>
                    <div className="text-center p-2">
                      <Medal className="h-5 w-5 text-amber-500 mx-auto mb-1" />
                      <div className="text-lg font-bold">{userEntries.length}</div>
                      <div className="text-xs text-muted-foreground">Entries</div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Entry List */}
              <div className="rounded-lg border overflow-hidden">
                <div className="bg-muted p-2 font-medium text-sm">Entry History</div>
                <div className="divide-y">
                  {userEntries.map((entry, index) => {
                    const subjectName = subjects.find(s => s.id === entry.subjectId)?.title || entry.subjectId;
                    return (
                      <div key={entry._id || entry.id || index} className="p-3 hover:bg-secondary/10">
                        <div className="flex justify-between items-center">
                          <div className="font-medium">{subjectName}</div>
                          <div className={getScoreColorClass(entry.percentage)}>
                            {entry.percentage}%
                          </div>
                        </div>
                        <div className="flex justify-between mt-1 text-xs text-muted-foreground">
                          <div>Score: {entry.score}/{entry.totalQuestions}</div>
                          <div className="flex items-center">
                            <Calendar className="h-3 w-3 mr-1" />
                            {formatDate(entry.timestamp)}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {userEntries.length === 0 && (
            <div className="py-8 text-center text-muted-foreground">
              <Users className="mx-auto mb-2 h-8 w-8 opacity-20" />
              <p className="text-sm">No entries found for this user</p>
            </div>
          )}

          <div className="flex justify-end mt-4">
            <Button onClick={closeUserHistoryDialog} variant="secondary">Close</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Leaderboard;
