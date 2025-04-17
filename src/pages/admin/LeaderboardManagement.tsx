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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Search,
  Trash2,
  Edit,
  RefreshCw,
  Plus,
  Filter,
  AlertCircle
} from "lucide-react";
import { useLeaderboard, type LeaderboardEntry } from "@/context/LeaderboardContext";
import { subjects } from "@/data/subjects";
import { API_ENDPOINTS, apiFetch } from "@/config/apiConfig";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";

const LeaderboardManagement = () => {
  const { state, dispatch, refreshLeaderboard } = useLeaderboard();
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSubject, setSelectedSubject] = useState<string>("all");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [entryToDelete, setEntryToDelete] = useState<LeaderboardEntry | null>(null);
  const [entryToEdit, setEntryToEdit] = useState<LeaderboardEntry | null>(null);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editForm, setEditForm] = useState({
    name: "",
    subjectId: "",
    score: 0,
    totalQuestions: 0,
    percentage: 0,
    timestamp: new Date()
  });
  const [newEntryForm, setNewEntryForm] = useState({
    name: "",
    subjectId: "",
    score: 0,
    totalQuestions: 0,
    percentage: 0,
    timestamp: new Date()
  });

  // Load entries only on mount or manual refresh
  useEffect(() => {
    // Initial load of entries
    loadEntries();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Filter entries based on search query and selected subject
  useEffect(() => {
    let filtered = [...state.entries];

    // Filter by subject
    if (selectedSubject !== "all") {
      filtered = filtered.filter(entry => entry.subjectId === selectedSubject);
    }

    // Filter by search query (case insensitive)
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(entry =>
        entry.name.toLowerCase().includes(query)
      );
    }

    // Sort by newest first
    filtered.sort((a, b) => {
      const timestampA = new Date(a.timestamp).getTime();
      const timestampB = new Date(b.timestamp).getTime();
      return timestampB - timestampA;
    });

    setEntries(filtered);
  }, [state.entries, searchQuery, selectedSubject]);

  // Load all entries
  const loadEntries = async () => {
    setLoading(true);
    setError(null);
    try {
      await refreshLeaderboard();
      setSuccess("Leaderboard entries loaded successfully");
      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(null), 3000);
    } catch (error) {
      console.error("Error loading leaderboard entries:", error);
      setError("Failed to load leaderboard entries");
    } finally {
      setLoading(false);
    }
  };

  // Delete an entry
  const deleteEntry = async () => {
    if (!entryToDelete?._id) return;

    setLoading(true);
    setError(null);

    try {
      // Call the API to delete the entry
      await apiFetch(
        API_ENDPOINTS.LEADERBOARD.DELETE_ENTRY(entryToDelete._id),
        { method: 'DELETE' }
      );

      // Update local state for immediate feedback
      setEntries(entries.filter(entry => entry._id !== entryToDelete._id));

      // Update the main state in LeaderboardContext
      const updatedEntries = state.entries.filter(
        entry => entry._id !== entryToDelete._id
      );
      dispatch({ type: "SET_ENTRIES", payload: updatedEntries });

      setSuccess("Entry deleted successfully");
      setEntryToDelete(null);

      // Refresh leaderboard data to ensure consistency
      setTimeout(() => {
        refreshLeaderboard().catch(console.error);
      }, 1000);

      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(null), 3000);
    } catch (error) {
      console.error("Error deleting entry:", error);
      setError("Failed to delete entry. There might be an issue with the server connection.");
    } finally {
      setLoading(false);
    }
  };

  // Add new entry
  const addEntry = async () => {
    setLoading(true);
    setError(null);

    try {
      // Format the date before sending
      const formattedEntry = {
        ...newEntryForm,
        timestamp: new Date(newEntryForm.timestamp).toISOString()
      };

      // Call the API to create a new entry
      const createdEntry = await apiFetch<LeaderboardEntry>(
        API_ENDPOINTS.LEADERBOARD.ADD_ENTRY,
        {
          method: 'POST',
          body: JSON.stringify(formattedEntry)
        }
      );

      // Update local state for immediate feedback
      setEntries([createdEntry, ...entries]);

      // Update the main state in LeaderboardContext
      dispatch({ type: "ADD_ENTRY", payload: createdEntry });

      setSuccess("New entry added successfully");
      setIsAddDialogOpen(false);

      // Reset the form for next time
      setNewEntryForm({
        name: "",
        subjectId: "",
        score: 0,
        totalQuestions: 0,
        percentage: 0,
        timestamp: new Date()
      });

      // Refresh leaderboard data to ensure consistency
      setTimeout(() => {
        refreshLeaderboard().catch(console.error);
      }, 1000);

      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(null), 3000);
    } catch (error) {
      console.error("Error adding new entry:", error);
      setError("Failed to add new entry. There might be an issue with the server connection.");
    } finally {
      setLoading(false);
    }
  };

  // Update entry
  const updateEntry = async () => {
    if (!entryToEdit?._id) return;

    setLoading(true);
    setError(null);

    try {
      // Format the date before sending
      const formattedEditForm = {
        ...editForm,
        timestamp: new Date(editForm.timestamp).toISOString()
      };

      // Call the API to update the entry
      const updatedEntry = await apiFetch<LeaderboardEntry>(
        API_ENDPOINTS.LEADERBOARD.UPDATE_ENTRY(entryToEdit._id),
        {
          method: 'PUT',
          body: JSON.stringify(formattedEditForm)
        }
      );

      // Update local state for immediate feedback
      setEntries(entries.map(entry =>
        entry._id === entryToEdit._id ? updatedEntry : entry
      ));

      // Update the main state in LeaderboardContext
      const updatedEntries = state.entries.map(entry =>
        entry._id === entryToEdit._id ? updatedEntry : entry
      );
      dispatch({ type: "SET_ENTRIES", payload: updatedEntries });

      setSuccess("Entry updated successfully");
      setEntryToEdit(null);

      // Refresh leaderboard data to ensure consistency
      setTimeout(() => {
        refreshLeaderboard().catch(console.error);
      }, 1000);

      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(null), 3000);
    } catch (error) {
      console.error("Error updating entry:", error);
      setError("Failed to update entry. There might be an issue with the server connection.");
    } finally {
      setLoading(false);
    }
  };

  // Format timestamp for display
  const formatDate = (timestamp: Date | number) => {
    return new Date(timestamp).toLocaleString();
  };

  // Format timestamp for date input
  const formatDateForInput = (timestamp: Date | number) => {
    const date = new Date(timestamp);
    return date.toISOString().slice(0, 16); // Format: "YYYY-MM-DDThh:mm"
  };

  // Setup edit form when an entry is selected
  useEffect(() => {
    if (entryToEdit) {
      setEditForm({
        name: entryToEdit.name,
        subjectId: entryToEdit.subjectId,
        score: entryToEdit.score,
        totalQuestions: entryToEdit.totalQuestions,
        percentage: entryToEdit.percentage,
        timestamp: new Date(entryToEdit.timestamp)
      });
    }
  }, [entryToEdit]);

  // Handle score change
  const handleScoreChange = (score: number, isNewEntry = false) => {
    const form = isNewEntry ? newEntryForm : editForm;
    const setForm = isNewEntry ? setNewEntryForm : setEditForm;

    const percentage = (score / form.totalQuestions) * 100;
    setForm({
      ...form,
      score,
      percentage: Number.isNaN(percentage) ? 0 : percentage
    });
  };

  // Handle total questions change
  const handleTotalQuestionsChange = (totalQuestions: number, isNewEntry = false) => {
    const form = isNewEntry ? newEntryForm : editForm;
    const setForm = isNewEntry ? setNewEntryForm : setEditForm;

    const percentage = (form.score / totalQuestions) * 100;
    setForm({
      ...form,
      totalQuestions,
      percentage: Number.isNaN(percentage) ? 0 : percentage
    });
  };

  // Get subject name by ID
  const getSubjectName = (subjectId: string) => {
    const subject = subjects.find(s => s.id === subjectId);
    return subject?.title || subjectId;
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>Leaderboard Management</span>
          <div className="flex space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={loadEntries}
              disabled={loading}
            >
              <RefreshCw className={`mr-1 h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
            <Button
              variant="default"
              size="sm"
              onClick={() => setIsAddDialogOpen(true)}
            >
              <Plus className="mr-1 h-4 w-4" />
              Add Entry
            </Button>
          </div>
        </CardTitle>
        <CardDescription>
          View, edit, and manage leaderboard entries.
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

        {/* Search and filter controls */}
        <div className="flex flex-col gap-4 md:flex-row mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search entries by name..."
              className="pl-8"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="w-full md:w-1/3">
            <Select
              value={selectedSubject}
              onValueChange={setSelectedSubject}
            >
              <SelectTrigger>
                <SelectValue placeholder="Filter by subject" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Subjects</SelectItem>
                {subjects.map(subject => (
                  <SelectItem key={subject.id} value={subject.id}>
                    {subject.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Entries table */}
        <div className="rounded-md border">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-secondary/20">
                  <th className="px-4 py-3 text-left text-sm font-medium">Name</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">Subject</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">Score</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">Date</th>
                  <th className="px-4 py-3 text-right text-sm font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {entries.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-6 text-center text-muted-foreground">
                      {loading ? "Loading entries..." : "No entries found"}
                    </td>
                  </tr>
                ) : (
                  entries.map(entry => (
                    <tr key={entry._id || entry.id} className="hover:bg-secondary/10">
                      <td className="px-4 py-3 text-sm">{entry.name}</td>
                      <td className="px-4 py-3 text-sm">
                        <Badge variant="outline" className="px-2 py-0.5">
                          {getSubjectName(entry.subjectId)}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-sm">
                        {entry.score}/{entry.totalQuestions} ({entry.percentage.toFixed(1)}%)
                      </td>
                      <td className="px-4 py-3 text-sm text-muted-foreground">
                        {formatDate(entry.timestamp)}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setEntryToEdit(entry)}
                          >
                            <Edit className="h-4 w-4" />
                            <span className="sr-only">Edit</span>
                          </Button>

                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setEntryToDelete(entry)}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                            <span className="sr-only">Delete</span>
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </CardContent>

      <CardFooter className="flex justify-between border-t p-4">
        <div className="text-sm text-muted-foreground">
          Showing {entries.length} of {state.entries.length} entries
        </div>
      </CardFooter>

      {/* Add Entry Dialog */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add New Leaderboard Entry</DialogTitle>
            <DialogDescription>
              Create a new entry in the leaderboard.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Name</label>
              <Input
                value={newEntryForm.name}
                onChange={(e) => setNewEntryForm({...newEntryForm, name: e.target.value})}
                placeholder="Student name"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Subject</label>
              <Select
                value={newEntryForm.subjectId}
                onValueChange={(value) => setNewEntryForm({...newEntryForm, subjectId: value})}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a subject" />
                </SelectTrigger>
                <SelectContent>
                  {subjects.map(subject => (
                    <SelectItem key={subject.id} value={subject.id}>
                      {subject.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Score</label>
                <Input
                  type="number"
                  value={newEntryForm.score}
                  onChange={(e) => handleScoreChange(Number.parseInt(e.target.value), true)}
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Total Questions</label>
                <Input
                  type="number"
                  value={newEntryForm.totalQuestions}
                  onChange={(e) => handleTotalQuestionsChange(Number.parseInt(e.target.value), true)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Percentage</label>
              <Input
                type="number"
                value={newEntryForm.percentage.toFixed(1)}
                disabled
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Date & Time</label>
              <Input
                type="datetime-local"
                value={formatDateForInput(newEntryForm.timestamp)}
                onChange={(e) => setNewEntryForm({...newEntryForm, timestamp: new Date(e.target.value)})}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={addEntry}
              disabled={loading || !newEntryForm.name || !newEntryForm.subjectId}
            >
              {loading ? "Creating..." : "Create Entry"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Entry Dialog */}
      {entryToEdit && (
        <Dialog open={!!entryToEdit} onOpenChange={(open) => !open && setEntryToEdit(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit Leaderboard Entry</DialogTitle>
              <DialogDescription>
                Update the details of this leaderboard entry.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Name</label>
                <Input
                  value={editForm.name}
                  onChange={(e) => setEditForm({...editForm, name: e.target.value})}
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Subject</label>
                <Select
                  value={editForm.subjectId}
                  onValueChange={(value) => setEditForm({...editForm, subjectId: value})}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select a subject" />
                  </SelectTrigger>
                  <SelectContent>
                    {subjects.map(subject => (
                      <SelectItem key={subject.id} value={subject.id}>
                        {subject.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Score</label>
                  <Input
                    type="number"
                    value={editForm.score}
                    onChange={(e) => handleScoreChange(Number.parseInt(e.target.value))}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Total Questions</label>
                  <Input
                    type="number"
                    value={editForm.totalQuestions}
                    onChange={(e) => handleTotalQuestionsChange(Number.parseInt(e.target.value))}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Percentage</label>
                <Input
                  type="number"
                  value={editForm.percentage.toFixed(1)}
                  disabled
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Date & Time</label>
                <Input
                  type="datetime-local"
                  value={formatDateForInput(editForm.timestamp)}
                  onChange={(e) => setEditForm({...editForm, timestamp: new Date(e.target.value)})}
                />
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => setEntryToEdit(null)}>
                Cancel
              </Button>
              <Button onClick={updateEntry} disabled={loading}>
                {loading ? "Saving..." : "Save Changes"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!entryToDelete} onOpenChange={(open) => !open && setEntryToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Leaderboard Entry</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this entry? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          {entryToDelete && (
            <div className="border rounded-md p-3 my-4 bg-secondary/10">
              <div className="space-y-1">
                <div className="text-sm"><span className="font-semibold">Name:</span> {entryToDelete.name}</div>
                <div className="text-sm"><span className="font-semibold">Subject:</span> {getSubjectName(entryToDelete.subjectId)}</div>
                <div className="text-sm"><span className="font-semibold">Score:</span> {entryToDelete.score}/{entryToDelete.totalQuestions} ({entryToDelete.percentage.toFixed(1)}%)</div>
                <div className="text-sm"><span className="font-semibold">Date:</span> {formatDate(entryToDelete.timestamp)}</div>
              </div>
            </div>
          )}
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={deleteEntry}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              disabled={loading}
            >
              {loading ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
};

export default LeaderboardManagement;
