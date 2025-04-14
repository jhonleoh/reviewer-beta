import { useEffect, useState } from "react";
import { Check, AlertCircle, RefreshCw } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/components/ui/use-toast";

export const StatusPage = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [message, setMessage] = useState("Checking API connection...");
  const [endpointStatus, setEndpointStatus] = useState<Record<string, "loading" | "success" | "error">>({
    health: "loading",
    leaderboard: "loading",
  });
  const [isRefreshing, setIsRefreshing] = useState(false);

  const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

  const checkEndpoint = async (endpoint: string): Promise<boolean> => {
    try {
      const response = await fetch(`${apiUrl}/${endpoint}`);
      console.log(`Endpoint ${endpoint} status:`, response.status);
      return response.status >= 200 && response.status < 400;
    } catch (error) {
      console.error(`Error checking endpoint ${endpoint}:`, error);
      return false;
    }
  };

  const checkApiStatus = async () => {
    setStatus("loading");
    setMessage("Checking API connection...");
    setIsRefreshing(true);

    try {
      // Check health endpoint
      const healthStatus = await checkEndpoint("health");
      setEndpointStatus(prev => ({ ...prev, health: healthStatus ? "success" : "error" }));

      // Check leaderboard endpoint
      const leaderboardStatus = await checkEndpoint("leaderboard");
      setEndpointStatus(prev => ({ ...prev, leaderboard: leaderboardStatus ? "success" : "error" }));

      // Determine overall status
      if (healthStatus || leaderboardStatus) {
        setStatus("success");
        setMessage(`API connection successful at ${apiUrl}`);
      } else {
        setStatus("error");
        setMessage(`Failed to connect to API at ${apiUrl}`);
      }
    } catch (error) {
      setStatus("error");
      setMessage(`Error connecting to API: ${error instanceof Error ? error.message : String(error)}`);
    } finally {
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    checkApiStatus();
  }, []);

  const handleRefresh = () => {
    checkApiStatus();
    toast({
      title: "Refreshing API status",
      description: "Checking connection to the API server",
    });
  };

  return (
    <div className="container mx-auto py-8">
      <h1 className="text-3xl font-bold mb-6">API Status</h1>

      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {status === "loading" ? (
              <RefreshCw className="h-5 w-5 animate-spin text-yellow-500" />
            ) : status === "success" ? (
              <Check className="h-5 w-5 text-green-500" />
            ) : (
              <AlertCircle className="h-5 w-5 text-red-500" />
            )}
            API Connection Status
          </CardTitle>
          <CardDescription>
            {message}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-4 rounded-md border p-4">
              <div className="font-medium">Configured API URL</div>
              <div className="col-span-2 font-mono text-sm">{apiUrl}</div>
            </div>

            <h3 className="font-semibold mt-4">Endpoint Status</h3>

            <div className="space-y-2">
              <div className="grid grid-cols-3 gap-4 rounded-md border p-4">
                <div className="font-medium">/health</div>
                <div className="col-span-2 flex items-center">
                  {endpointStatus.health === "loading" ? (
                    <RefreshCw className="h-4 w-4 animate-spin text-yellow-500 mr-2" />
                  ) : endpointStatus.health === "success" ? (
                    <Check className="h-4 w-4 text-green-500 mr-2" />
                  ) : (
                    <AlertCircle className="h-4 w-4 text-red-500 mr-2" />
                  )}
                  {endpointStatus.health === "loading" ? "Checking..." :
                   endpointStatus.health === "success" ? "Available" : "Unavailable"}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4 rounded-md border p-4">
                <div className="font-medium">/leaderboard</div>
                <div className="col-span-2 flex items-center">
                  {endpointStatus.leaderboard === "loading" ? (
                    <RefreshCw className="h-4 w-4 animate-spin text-yellow-500 mr-2" />
                  ) : endpointStatus.leaderboard === "success" ? (
                    <Check className="h-4 w-4 text-green-500 mr-2" />
                  ) : (
                    <AlertCircle className="h-4 w-4 text-red-500 mr-2" />
                  )}
                  {endpointStatus.leaderboard === "loading" ? "Checking..." :
                   endpointStatus.leaderboard === "success" ? "Available" : "Unavailable"}
                </div>
              </div>
            </div>
          </div>
        </CardContent>
        <CardFooter className="flex justify-between">
          <Button variant="outline" onClick={() => navigate(-1)}>
            Back
          </Button>
          <Button
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="flex items-center gap-2"
          >
            {isRefreshing && <RefreshCw className="h-4 w-4 animate-spin" />}
            Refresh Status
          </Button>
        </CardFooter>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>API Troubleshooting</CardTitle>
          <CardDescription>
            If you're experiencing issues with the API connection, try the following:
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="list-disc pl-5 space-y-2">
            <li>Check if the API server is running</li>
            <li>Verify that the API URL is correctly configured in the environment variables</li>
            <li>Check for CORS issues if the API is hosted on a different domain</li>
            <li>Ensure that MongoDB connection is properly configured on the server</li>
            <li>Check server logs for any errors</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
};

export default StatusPage;
