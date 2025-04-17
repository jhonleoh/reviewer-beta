import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Loader2, CheckCircle, XCircle, AlertTriangle, RefreshCw } from "lucide-react";
import { API_ENDPOINTS, apiFetch } from "@/config/apiConfig";
import { useLeaderboard } from "@/context/LeaderboardContext";

const StatusPage = () => {
  const navigate = useNavigate();
  const { state: leaderboardState, refreshLeaderboard } = useLeaderboard();
  const [apiStatus, setApiStatus] = useState<'loading' | 'online' | 'offline' | 'error'>('loading');
  const [message, setMessage] = useState<string>('');
  const [refreshing, setRefreshing] = useState(false);
  const [lastChecked, setLastChecked] = useState<Date | null>(null);

  // Check API status on mount
  useEffect(() => {
    checkApiStatus();
  }, []);

  // Function to check API status
  const checkApiStatus = async () => {
    setApiStatus('loading');
    setRefreshing(true);

    try {
      const response = await apiFetch<{ status: string; message: string }>(
        API_ENDPOINTS.HEALTH
      );

      if (response.status === 'ok') {
        setApiStatus('online');
        setMessage(response.message);
      } else {
        setApiStatus('error');
        setMessage('API returned unexpected status');
      }
    } catch (error) {
      console.error('API health check error:', error);
      setApiStatus('offline');
      setMessage('Unable to connect to the API');
    } finally {
      setRefreshing(false);
      setLastChecked(new Date());
    }
  };

  // Function to refresh all data
  const handleRefresh = async () => {
    setRefreshing(true);

    try {
      // First check API status
      await checkApiStatus();

      // Then refresh leaderboard data if API is online
      if (apiStatus === 'online') {
        await refreshLeaderboard();
      }
    } catch (error) {
      console.error('Error refreshing data:', error);
    } finally {
      setRefreshing(false);
    }
  };

  // Get status icon based on state
  const getStatusIcon = () => {
    switch (apiStatus) {
      case 'online':
        return <CheckCircle className="h-8 w-8 text-green-500" />;
      case 'offline':
        return <XCircle className="h-8 w-8 text-red-500" />;
      case 'error':
        return <AlertTriangle className="h-8 w-8 text-amber-500" />;
      case 'loading':
      default:
        return <Loader2 className="h-8 w-8 animate-spin text-blue-500" />;
    }
  };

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
          <h1 className="text-2xl font-bold">System Status</h1>
        </div>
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
      </div>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center">
            <span className="mr-2">API Connection Status</span>
            {getStatusIcon()}
          </CardTitle>
          <CardDescription>
            Status of the connection to the MongoDB leaderboard API
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div>
              <strong>Status:</strong>{' '}
              <span className={
                apiStatus === 'online' ? 'text-green-600' :
                apiStatus === 'offline' ? 'text-red-600' :
                apiStatus === 'error' ? 'text-amber-600' :
                'text-blue-600'
              }>
                {apiStatus.toUpperCase()}
              </span>
            </div>
            <div>
              <strong>Message:</strong> {message}
            </div>
            <div>
              <strong>Last checked:</strong>{' '}
              {lastChecked ? lastChecked.toLocaleString() : 'Never'}
            </div>
            <div>
              <strong>Leaderboard entries:</strong>{' '}
              {leaderboardState.entries.length}
            </div>
            <div>
              <strong>Last updated:</strong>{' '}
              {leaderboardState.lastUpdated ? new Date(leaderboardState.lastUpdated).toLocaleString() : 'Never'}
            </div>
          </div>
        </CardContent>
        <CardFooter>
          {apiStatus !== 'online' && (
            <Alert className="w-full">
              <AlertTriangle className="h-4 w-4" />
              <AlertTitle>API Connection Issue</AlertTitle>
              <AlertDescription>
                {apiStatus === 'offline'
                  ? "The API server appears to be offline. The app will use local storage for leaderboard data until the connection is restored."
                  : "There's an issue with the API connection. Please try again later."}
              </AlertDescription>
            </Alert>
          )}
        </CardFooter>
      </Card>

      <div className="text-sm text-muted-foreground">
        <p>
          The IT1F Reviewer app uses MongoDB to store leaderboard data. When the API is offline,
          the app will fall back to using your browser's local storage to save scores.
        </p>
        <p className="mt-2">
          Local storage data is only available on your current device and will not sync with other users.
        </p>
      </div>
    </div>
  );
};

export default StatusPage;
