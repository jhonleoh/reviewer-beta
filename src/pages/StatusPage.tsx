import { useEffect, useState, useCallback } from "react";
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
  const [endpointStatus, setEndpointStatus] = useState<Record<string, "loading" | "success" | "error"> & { mongoDetails?: Record<string, boolean | number> }>({
    health: "loading",
    leaderboard: "loading",
    mongodb: "loading",  // Add MongoDB status separately
  });
  const [isRefreshing, setIsRefreshing] = useState(false);

  const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

  // Modified checkEndpoint to handle MongoDB status checking differently
  const checkEndpoint = useCallback(async (endpoint: string): Promise<{ isReachable: boolean; responseData?: Record<string, unknown> }> => {
    try {
      const response = await fetch(`${apiUrl}/${endpoint}`);
      console.log(`Endpoint ${endpoint} status:`, response.status);

      let responseData = null;
      if (response.ok) {
        try {
          responseData = await response.json();
        } catch (error) {
          console.error(`Error parsing response from ${endpoint}:`, error);
        }
      }

      return {
        isReachable: response.status >= 200 && response.status < 400,
        responseData
      };
    } catch (error) {
      console.error(`Error checking endpoint ${endpoint}:`, error);
      return { isReachable: false };
    }
  }, [apiUrl]);

  // Wrap checkApiStatus in useCallback to make it stable across renders
  const checkApiStatus = useCallback(async () => {
    setStatus("loading");
    setMessage("Checking API connection...");
    setIsRefreshing(true);

    try {
      // Check health endpoint
      const { isReachable: healthEndpointReachable, responseData: healthData } =
        await checkEndpoint("health");

      setEndpointStatus(prev => ({
        ...prev,
        health: healthEndpointReachable ? "success" : "error"
      }));

      // Explicitly check MongoDB status from health endpoint
      const mongoStatus =
        healthEndpointReachable &&
        healthData &&
        healthData.mongodb === 'connected' ? "success" : "error";

      // Store MongoDB details from the health endpoint response
      const mongoDetails = healthData?.mongodb_details || null;

      setEndpointStatus(prev => ({
        ...prev,
        mongodb: mongoStatus,
        mongoDetails: mongoDetails as Record<string, boolean | number> | undefined
      }));

      // Check leaderboard endpoint separately
      const { isReachable: leaderboardEndpointReachable } = await checkEndpoint("leaderboard");
      setEndpointStatus(prev => ({
        ...prev,
        leaderboard: leaderboardEndpointReachable ? "success" : "error"
      }));

      // Determine overall status
      // API is considered up only if health endpoint is reachable
      const apiUp = healthEndpointReachable;
      // MongoDB is considered up only if health endpoint reports it as 'connected'
      const dbUp = mongoStatus === "success";

      // Set appropriate overall status and message
      if (apiUp && dbUp) {
        setStatus("success");
        setMessage("API and database connection successful");
      } else if (apiUp && !dbUp) {
        setStatus("error");
        setMessage("API server is running but database connection failed");
      } else {
        setStatus("error");
        setMessage(`Failed to connect to API server at ${apiUrl}`);
      }
    } catch (error) {
      setStatus("error");
      setMessage(`Error connecting to API: ${error instanceof Error ? error.message : String(error)}`);
      setEndpointStatus(prev => ({
        ...prev,
        health: "error",
        leaderboard: "error",
        mongodb: "error"
      }));
    } finally {
      setIsRefreshing(false);
    }
  }, [apiUrl, checkEndpoint]);

  useEffect(() => {
    checkApiStatus();
  }, [checkApiStatus]);

  const handleRefresh = () => {
    checkApiStatus();
    toast({
      title: "Refreshing API status",
      description: "Checking connection to the API server",
    });
  };

  return (
    <div className="container mx-auto py-4 md:py-8">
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
          <h1 className="text-2xl font-bold">API Status</h1>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={handleRefresh}
          disabled={isRefreshing}
          className="flex items-center gap-1"
        >
          <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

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
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 rounded-md border p-4">
              <div className="font-medium">Configured API URL</div>
              <div className="md:col-span-2 font-mono text-sm break-all">{apiUrl}</div>
            </div>

            <h3 className="font-semibold mt-4">Endpoint Status</h3>

            <div className="space-y-2">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 rounded-md border p-4">
                <div className="font-medium">/health</div>
                <div className="md:col-span-2 flex items-center">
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

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 rounded-md border p-4">
                <div className="font-medium">MongoDB Connection</div>
                <div className="md:col-span-2 flex items-center">
                  {endpointStatus.mongodb === "loading" ? (
                    <RefreshCw className="h-4 w-4 animate-spin text-yellow-500 mr-2" />
                  ) : endpointStatus.mongodb === "success" ? (
                    <Check className="h-4 w-4 text-green-500 mr-2" />
                  ) : (
                    <AlertCircle className="h-4 w-4 text-red-500 mr-2" />
                  )}
                  {endpointStatus.mongodb === "loading" ? "Checking..." :
                   endpointStatus.mongodb === "success" ? "Connected" : "Disconnected"}

                  {/* Display MongoDB connection details if they're available */}
                  {status !== "loading" && (
                    <div className="ml-2 text-xs text-muted-foreground">
                      {endpointStatus.mongoDetails && (
                        <span className="inline-flex items-center space-x-1">
                          <span className="rounded-sm bg-muted px-1 py-0.5 font-mono">
                            {endpointStatus.mongoDetails?.readyState === 1 ? "readyState:1" : "readyState:0"}
                          </span>
                          <span className="rounded-sm bg-muted px-1 py-0.5 font-mono">
                            {endpointStatus.mongoDetails?.active_ping ? "ping:ok" : "ping:fail"}
                          </span>
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 rounded-md border p-4">
                <div className="font-medium">/leaderboard</div>
                <div className="md:col-span-2 flex items-center">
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
