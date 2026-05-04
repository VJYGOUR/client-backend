import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Edit2, Plus } from "lucide-react";
import { toast } from "sonner";
import AppHeader from "@/components/AppHeader";
import { AuthSessionStore, type ClientAuthSession } from "@/lib/auth-session";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

type Course = {
  id: number;
  name: string;
  created_at: string;
};

const Courses = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [authSession, setAuthSession] = useState<ClientAuthSession | null>(() => AuthSessionStore.get());

  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [newCourseName, setNewCourseName] = useState("");

  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [editCourseName, setEditCourseName] = useState("");

  const userRole = authSession?.user.role_name?.trim().toLowerCase() || "";
  const isAdmin = userRole === "admin";

  useEffect(() => {
    const syncSession = () => {
      setAuthSession(AuthSessionStore.get());
    };

    syncSession();
    window.addEventListener("auth-session-updated", syncSession);

    return () => {
      window.removeEventListener("auth-session-updated", syncSession);
    };
  }, []);

  useEffect(() => {
    if (!authSession) {
      navigate("/", { replace: true });
      return;
    }

    if (!isAdmin) {
      toast.error("Only admin users can access Courses.");
      navigate("/dashboard", { replace: true });
    }
  }, [authSession, isAdmin, navigate]);

  const { data: courses = [], isLoading } = useQuery({
    queryKey: ["courses"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("course")
        .select("id, name, created_at")
        .order("id", { ascending: true });

      if (error) {
        throw error;
      }

      return (data ?? []) as Course[];
    },
    enabled: isAdmin,
  });

  const normalizedCourseNames = useMemo(
    () => new Set(courses.map((course) => course.name.trim().toLowerCase())),
    [courses],
  );

  const createCourseMutation = useMutation({
    mutationFn: async () => {
      const normalized = newCourseName.trim();
      if (!normalized) {
        throw new Error("Course name is required.");
      }

      if (normalizedCourseNames.has(normalized.toLowerCase())) {
        throw new Error("A course with this name already exists.");
      }

      const { error } = await supabase
        .from("course")
        .insert({ name: normalized } as never);

      if (error) {
        throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["courses"] });
      setIsCreateDialogOpen(false);
      setNewCourseName("");
      toast.success("Course added successfully.");
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to add course.");
    },
  });

  const updateCourseMutation = useMutation({
    mutationFn: async () => {
      if (!editingCourse) {
        throw new Error("No course selected for editing.");
      }

      const normalized = editCourseName.trim();
      if (!normalized) {
        throw new Error("Course name is required.");
      }

      const isDuplicate = courses.some(
        (course) =>
          course.id !== editingCourse.id &&
          course.name.trim().toLowerCase() === normalized.toLowerCase(),
      );

      if (isDuplicate) {
        throw new Error("A course with this name already exists.");
      }

      const { error } = await supabase
        .from("course")
        .update({ name: normalized } as never)
        .eq("id", editingCourse.id);

      if (error) {
        throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["courses"] });
      setIsEditDialogOpen(false);
      setEditingCourse(null);
      setEditCourseName("");
      toast.success("Course updated successfully.");
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to update course.");
    },
  });

  const handleEditCourse = (course: Course) => {
    setEditingCourse(course);
    setEditCourseName(course.name);
    setIsEditDialogOpen(true);
  };

  if (!authSession || !isAdmin) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      <AppHeader />

      <main className="w-5/6 mx-auto px-4 py-8 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Courses</h1>
            <p className="text-sm text-muted-foreground mt-1">Add new courses and update existing course names.</p>
          </div>
          <Button variant="outline" onClick={() => navigate("/dashboard")}>Back to Dashboard</Button>
        </div>

        <Card>
          <CardHeader className="space-y-4">
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <CardTitle>Course List</CardTitle>
              <Button onClick={() => setIsCreateDialogOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Add Course
              </Button>
            </div>
          </CardHeader>

          <CardContent>
            {isLoading ? (
              <p className="text-muted-foreground">Loading courses...</p>
            ) : courses.length === 0 ? (
              <p className="text-muted-foreground">No courses found.</p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-24">ID</TableHead>
                    <TableHead>Course Name</TableHead>
                    <TableHead className="w-44">Created At</TableHead>
                    <TableHead className="w-24">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {courses.map((course) => (
                    <TableRow key={course.id}>
                      <TableCell className="font-mono">{course.id}</TableCell>
                      <TableCell>{course.name}</TableCell>
                      <TableCell>{new Date(course.created_at).toLocaleDateString("en-GB")}</TableCell>
                      <TableCell>
                        <Button size="sm" variant="outline" onClick={() => handleEditCourse(course)}>
                          <Edit2 className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </main>

      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Course</DialogTitle>
            <DialogDescription>Create a new course for registrations.</DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-2">
            <div className="grid gap-2">
              <Label htmlFor="course-name">Course Name</Label>
              <Input
                id="course-name"
                value={newCourseName}
                onChange={(event) => setNewCourseName(event.target.value)}
                placeholder="Enter course name"
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)} disabled={createCourseMutation.isPending}>
              Cancel
            </Button>
            <Button onClick={() => createCourseMutation.mutate()} disabled={createCourseMutation.isPending}>
              {createCourseMutation.isPending ? "Saving..." : "Save"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Course</DialogTitle>
            <DialogDescription>Update the selected course name.</DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-2">
            <div className="grid gap-2">
              <Label htmlFor="edit-course-name">Course Name</Label>
              <Input
                id="edit-course-name"
                value={editCourseName}
                onChange={(event) => setEditCourseName(event.target.value)}
                placeholder="Enter course name"
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)} disabled={updateCourseMutation.isPending}>
              Cancel
            </Button>
            <Button onClick={() => updateCourseMutation.mutate()} disabled={updateCourseMutation.isPending}>
              {updateCourseMutation.isPending ? "Saving..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Courses;
