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
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import {
  ArrowLeft,
  Shield,
  LogOut,
  Search,
  Trash2,
  Edit,
  RefreshCw,
  Plus,
  Filter,
  Award,
  Users,
  Power,
  AlertTriangle,
  Loader2
} from "lucide-react";
import { useLeaderboard, type LeaderboardEntry } from "@/context/LeaderboardContext";
import { subjects } from "@/data/subjects";
import LeaderboardManagement from "./admin/LeaderboardManagement";
import { useAppStatus } from "@/context/AppStatusContext";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/components/ui/use-toast";

const Admin = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<"leaderboard" | "users" | "settings">("leaderboard");
  const { state, setAppStatus, refreshAppStatus } = useAppStatus();
  const { isOpen, closeMessage, isLoading } = state;
  const [customMessage, setCustomMessage] = useState(closeMessage);
  const [isAppStatusDialogOpen, setIsAppStatusDialogOpen] = useState(false);
  const [dialogMode, setDialogMode] = useState<"open" | "close">("close");
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  // Handle admin logout
  const handleLogout = () => {
    localStorage.removeItem("admin_authenticated");
    localStorage.removeItem("admin_token");
    navigate("/");
  };

  // Update custom message whenever closeMessage changes
  useEffect(() => {
    setCustomMessage(closeMessage);
  }, [closeMessage]);

  // Open dialog to confirm app status change
  const openStatusDialog = (mode: "open" | "close") => {
    setDialogMode(mode);
    setIsAppStatusDialogOpen(true);
  };

  // Handle app status change
  const handleAppStatusChange = async () => {
    setIsUpdatingStatus(true);

    // Verify admin token exists
    const adminToken = localStorage.getItem('admin_token');
    if (!adminToken) {
      toast({
        title: "Authentication Error",
        description: "Admin token not found. Please log out and log in again.",
        variant: "destructive",
      });
      setIsUpdatingStatus(false);
      setIsAppStatusDialogOpen(false);
      return;
    }

    try {
      console.log(`Attempting to change app status to: ${dialogMode === "close" ? "closed" : "open"}`);

      // Always close the dialog after attempting to update, regardless of result
      const result = await (dialogMode === "close"
        ? setAppStatus(false, customMessage)
        : setAppStatus(true));

      // Show toast notification based on the result
      if (result) {
        toast({
          title: dialogMode === "close" ? "Application Closed" : "Application Opened",
          description: dialogMode === "close"
            ? "The app is now closed to users. Only admins can access it."
            : "The app is now open to all users.",
          variant: "default",
        });
      } else {
        toast({
          title: "Status Update Failed",
          description: "There was an error updating the application status. Please check the console for details.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Error updating app status:", error);
      toast({
        title: "Status Update Failed",
        description: "There was an error updating the application status. Please check the console for details.",
        variant: "destructive",
      });
    } finally {
      // Always close the dialog and reset loading state
      setIsAppStatusDialogOpen(false);
      setIsUpdatingStatus(false);
    }
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-3 py-4 flex flex-col items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-primary mb-4" />
        <p className="text-center text-muted-foreground">Loading application status...</p>
      </div>
    );
  }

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
          <h1 className="flex items-center gap-2 text-lg font-bold md:text-2xl">
            <Shield className="h-5 w-5 text-primary" />
            Admin Dashboard
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="px-2 py-1">
            <Users className="mr-1 h-3.5 w-3.5" />
            Admin
          </Badge>
          <Button
            variant="outline"
            size="sm"
            onClick={handleLogout}
            className="h-8 text-xs md:text-sm"
          >
            <LogOut className="mr-1 h-3.5 w-3.5" />
            Logout
          </Button>
        </div>
      </div>

      {/* Dashboard Tabs */}
      <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as typeof activeTab)}>
        <TabsList className="mb-6 grid w-full grid-cols-3">
          <TabsTrigger value="leaderboard" className="flex items-center gap-1">
            <Award className="h-4 w-4" />
            <span className="hidden sm:inline">Leaderboard</span>
            <span className="sm:hidden">Scores</span>
          </TabsTrigger>
          <TabsTrigger value="users" className="flex items-center gap-1">
            <Users className="h-4 w-4" />
            <span>Users</span>
          </TabsTrigger>
          <TabsTrigger value="settings" className="flex items-center gap-1">
            <Filter className="h-4 w-4" />
            <span>Settings</span>
          </TabsTrigger>
        </TabsList>

        {/* Leaderboard Management Tab */}
        <TabsContent value="leaderboard">
          <LeaderboardManagement />
        </TabsContent>

        {/* Users Management Tab - Placeholder */}
        <TabsContent value="users">
          <Card>
            <CardHeader>
              <CardTitle>User Management</CardTitle>
              <CardDescription>
                Manage user accounts and permissions.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex justify-center items-center p-6">
                <p className="text-muted-foreground">User management functionality coming soon.</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Settings Tab with App Status */}
        <TabsContent value="settings">
          <Card>
            <CardHeader>
              <CardTitle>Admin Settings</CardTitle>
              <CardDescription>
                Configure admin preferences and system settings.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* App Status Control */}
              <div className="rounded-lg border p-4">
                <h3 className="text-lg font-medium mb-4">Application Status</h3>

                <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <div className={`h-3 w-3 rounded-full ${isOpen ? 'bg-green-500' : 'bg-red-500'} animate-pulse`} />
                    <span className="font-medium">{isOpen ? 'Open' : 'Closed'}</span>
                  </div>

                  <div className="space-x-2">
                    {isOpen ? (
                      <Button
                        onClick={() => openStatusDialog("close")}
                        variant="destructive"
                        size="sm"
                        className="gap-1.5"
                      >
                        <Power className="h-4 w-4" />
                        Close App
                      </Button>
                    ) : (
                      <Button
                        onClick={() => openStatusDialog("open")}
                        variant="default"
                        size="sm"
                        className="gap-1.5"
                      >
                        <Power className="h-4 w-4" />
                        Open App
                      </Button>
                    )}
                  </div>
                </div>

                {!isOpen && (
                  <Alert variant="warning" className="mb-3">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertDescription>
                      The application is currently closed to users. Only administrators can access it.
                    </AlertDescription>
                  </Alert>
                )}

                <div>
                  <h4 className="text-sm font-medium mb-2">Closed Mode Message</h4>
                  <Textarea
                    placeholder="Enter message to display when app is closed..."
                    value={customMessage}
                    onChange={(e) => setCustomMessage(e.target.value)}
                    rows={3}
                    className="w-full"
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    This message will be shown to users when the application is closed.
                  </p>
                </div>
              </div>

              {/* Additional settings can be added here */}
              <div className="rounded-lg border p-4">
                <h3 className="text-lg font-medium mb-2">Other Settings</h3>
                <p className="text-muted-foreground">
                  Additional settings and configuration options will be available in future updates.
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* App Status Change Confirmation Dialog */}
      <Dialog open={isAppStatusDialogOpen} onOpenChange={setIsAppStatusDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{dialogMode === "close" ? "Close Application?" : "Open Application?"}</DialogTitle>
            <DialogDescription>
              {dialogMode === "close"
                ? "This will prevent all users from accessing the application until you reopen it."
                : "This will make the application accessible to all users again."}
            </DialogDescription>
          </DialogHeader>

          {dialogMode === "close" && (
            <div className="py-4">
              <h4 className="text-sm font-medium mb-2">Message for Users</h4>
              <Textarea
                placeholder="Enter message to display when app is closed..."
                value={customMessage}
                onChange={(e) => setCustomMessage(e.target.value)}
                rows={3}
                className="w-full"
              />
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAppStatusDialogOpen(false)} disabled={isUpdatingStatus}>
              Cancel
            </Button>
            <Button
              onClick={handleAppStatusChange}
              variant={dialogMode === "close" ? "destructive" : "default"}
              disabled={isUpdatingStatus}
            >
              {isUpdatingStatus ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Updating...
                </>
              ) : (
                dialogMode === "close" ? "Close Application" : "Open Application"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Admin;
