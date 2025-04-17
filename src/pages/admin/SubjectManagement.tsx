import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  RefreshCw,
  LockIcon,
  UnlockIcon,
  KeyIcon,
  Trash2Icon,
  PencilIcon,
  AlertCircle,
  EyeIcon,
  EyeOffIcon
} from "lucide-react";
import { subjects, type Subject } from "@/data/subjects";
import { API_ENDPOINTS, apiFetch } from "@/config/apiConfig";

interface SubjectPassword {
  _id?: string;
  subjectId: string;
  passwordHash: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const SubjectManagement = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [subjectPasswords, setSubjectPasswords] = useState<SubjectPassword[]>([]);
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // Load subject passwords
  const loadSubjectPasswords = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiFetch<SubjectPassword[]>(API_ENDPOINTS.SUBJECTS.GET_ALL_PASSWORDS);
      setSubjectPasswords(data);
      setSuccess("Subject passwords loaded successfully");
      setTimeout(() => setSuccess(null), 3000);
    } catch (error) {
      console.error("Error loading subject passwords:", error);
      setError("Failed to load subject passwords. Make sure you're logged in as admin.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSubjectPasswords();
  }, []);

  // Handle saving subject password
  const handleSavePassword = async () => {
    if (!selectedSubject) return;

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await apiFetch(API_ENDPOINTS.SUBJECTS.UPDATE_PASSWORD, {
        method: 'POST',
        body: JSON.stringify({
          subjectId: selectedSubject.id,
          password
        })
      });

      setSuccess(`Password for ${selectedSubject.title} updated successfully`);
      setIsEditDialogOpen(false);
      setPassword("");
      setConfirmPassword("");

      // Refresh the list
      await loadSubjectPasswords();

      setTimeout(() => setSuccess(null), 3000);
    } catch (error) {
      console.error("Error updating subject password:", error);
      setError("Failed to update subject password");
    } finally {
      setLoading(false);
    }
  };

  // Handle deleting subject password
  const handleDeletePassword = async () => {
    if (!selectedSubject) return;

    setLoading(true);
    setError(null);

    try {
      await apiFetch(API_ENDPOINTS.SUBJECTS.DELETE_PASSWORD(selectedSubject.id), {
        method: 'DELETE'
      });

      setSuccess(`Password for ${selectedSubject.title} deleted successfully`);
      setIsDeleteDialogOpen(false);

      // Refresh the list
      await loadSubjectPasswords();

      setTimeout(() => setSuccess(null), 3000);
    } catch (error) {
      console.error("Error deleting subject password:", error);
      setError("Failed to delete subject password");
    } finally {
      setLoading(false);
    }
  };

  // Check if a subject has a password in the database
  const hasPasswordInDB = (subjectId: string) => {
    return subjectPasswords.some(p => p.subjectId === subjectId);
  };

  // Format date for display
  const formatDate = (date: Date | string | undefined) => {
    if (!date) return "N/A";
    return new Date(date).toLocaleString();
  };

  // Open edit dialog for a subject
  const openEditDialog = (subject: Subject) => {
    setSelectedSubject(subject);
    setPassword("");
    setConfirmPassword("");
    setIsEditDialogOpen(true);
  };

  // Open delete dialog for a subject
  const openDeleteDialog = (subject: Subject) => {
    setSelectedSubject(subject);
    setIsDeleteDialogOpen(true);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>Subject Password Management</span>
          <Button
            variant="outline"
            size="sm"
            onClick={loadSubjectPasswords}
            disabled={loading}
          >
            <RefreshCw className={`mr-1 h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </CardTitle>
        <CardDescription>
          Manage password protection for private subjects. Passwords are securely stored on the server.
        </CardDescription>
      </CardHeader>

      <CardContent>
        {/* Status messages */}
        {error && (
          <Alert variant="destructive" className="mb-4">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {success && (
          <Alert className="mb-4">
            <AlertDescription>{success}</AlertDescription>
          </Alert>
        )}

        {/* Subjects table */}
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Subject</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Last Updated</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {subjects.map((subject) => (
                <TableRow key={subject.id}>
                  <TableCell className="font-medium">
                    {subject.title}
                    {subject.hidden && (
                      <Badge variant="outline" className="ml-2">
                        Hidden
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    {subject.isPrivate ? (
                      <Badge className="bg-yellow-500 hover:bg-yellow-600">
                        <LockIcon className="mr-1 h-3 w-3" />
                        Private
                      </Badge>
                    ) : (
                      <Badge variant="outline">
                        <UnlockIcon className="mr-1 h-3 w-3" />
                        Public
                      </Badge>
                    )}
                    {hasPasswordInDB(subject.id) && (
                      <Badge variant="secondary" className="ml-1">
                        <KeyIcon className="mr-1 h-3 w-3" />
                        Server
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    {hasPasswordInDB(subject.id)
                      ? formatDate(subjectPasswords.find(p => p.subjectId === subject.id)?.updatedAt)
                      : "N/A"}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => openEditDialog(subject)}
                      >
                        <PencilIcon className="h-4 w-4" />
                        <span className="sr-only">Edit</span>
                      </Button>

                      {hasPasswordInDB(subject.id) && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => openDeleteDialog(subject)}
                        >
                          <Trash2Icon className="h-4 w-4 text-destructive" />
                          <span className="sr-only">Delete</span>
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>

      <CardFooter className="flex justify-between border-t p-4">
        <div className="text-sm text-muted-foreground">
          Total subjects: {subjects.length} | Private subjects: {subjects.filter(s => s.isPrivate).length}
        </div>
      </CardFooter>

      {/* Edit Password Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {selectedSubject?.isPrivate
                ? `Update Password for ${selectedSubject?.title}`
                : `Set Password for ${selectedSubject?.title}`}
            </DialogTitle>
            <DialogDescription>
              {selectedSubject?.isPrivate
                ? "Update the server-side password for this subject."
                : "Add server-side password protection to this subject."}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">New Password</label>
              <div className="relative">
                <Input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter new password"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="absolute right-0 top-0 h-full px-3"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? (
                    <EyeOffIcon className="h-4 w-4" />
                  ) : (
                    <EyeIcon className="h-4 w-4" />
                  )}
                </Button>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Confirm Password</label>
              <Input
                type={showPassword ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm new password"
              />
            </div>

            {password && confirmPassword && password !== confirmPassword && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>Passwords do not match</AlertDescription>
              </Alert>
            )}

            {selectedSubject?.isPrivate && hasPasswordInDB(selectedSubject.id) && (
              <Alert>
                <AlertDescription>
                  This subject already has a server-side password. Updating will replace the existing password.
                </AlertDescription>
              </Alert>
            )}

            {!selectedSubject?.isPrivate && (
              <Alert variant="warning">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  Note: This subject is currently marked as public in the client-side data.
                  Setting a server-side password won't affect how the subject appears in the UI.
                </AlertDescription>
              </Alert>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleSavePassword}
              disabled={loading || !password || !confirmPassword || password !== confirmPassword}
            >
              {loading ? "Saving..." : "Save Password"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Password</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete the server-side password for {selectedSubject?.title}?
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>

          {selectedSubject?.isPrivate && (
            <Alert>
              <AlertDescription>
                Note: This subject is still marked as private in the client-side data.
                Users may still see it as password-protected until you update the subject data.
              </AlertDescription>
            </Alert>
          )}

          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeletePassword}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              disabled={loading}
            >
              {loading ? "Deleting..." : "Delete Password"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
};

export default SubjectManagement;
