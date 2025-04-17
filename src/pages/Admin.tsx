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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import {
  ArrowLeft,
  Shield,
  LogOut,
  Award,
  Users,
} from "lucide-react";
import LeaderboardManagement from "./admin/LeaderboardManagement";
import { useToast } from "@/components/ui/use-toast";

const Admin = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<"leaderboard" | "users">("leaderboard");

  // Handle admin logout
  const handleLogout = () => {
    localStorage.removeItem("admin_authenticated");
    localStorage.removeItem("admin_token");
    navigate("/");
  };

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
        <TabsList className="mb-6 grid w-full grid-cols-2">
          <TabsTrigger value="leaderboard" className="flex items-center gap-1">
            <Award className="h-4 w-4" />
            <span className="hidden sm:inline">Leaderboard</span>
            <span className="sm:hidden">Scores</span>
          </TabsTrigger>
          <TabsTrigger value="users" className="flex items-center gap-1">
            <Users className="h-4 w-4" />
            <span>Users</span>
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
      </Tabs>
    </div>
  );
};

export default Admin;
