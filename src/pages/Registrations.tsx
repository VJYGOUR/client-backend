import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Edit2 } from "lucide-react";
import { toast } from "sonner";
import AppHeader from "@/components/AppHeader";
import { AuthSessionStore, type ClientAuthSession } from "@/lib/auth-session";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

type ActiveFilter = "active" | "inactive" | "all";

type Course = {
  id: number;
  name: string;
};

type RegistrationListItem = {
  registration_id: number;
  name: string | null;
  year: string;
  start_date: string;
  end_date: string;
  active: boolean;
  created_by: string | null;
  full_name: string | null;
};

const Registrations = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [authSession, setAuthSession] = useState<ClientAuthSession | null>(() => AuthSessionStore.get());
  const [activeFilter, setActiveFilter] = useState<ActiveFilter>("active");

  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [courseId, setCourseId] = useState("");
  const [year, setYear] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [isActive, setIsActive] = useState(true);

  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingRegistration, setEditingRegistration] = useState<RegistrationListItem | null>(null);
  const [editCourseId, setEditCourseId] = useState("");
  const [editYear, setEditYear] = useState("");
  const [editStartDate, setEditStartDate] = useState("");
  const [editEndDate, setEditEndDate] = useState("");
  const [editIsActive, setEditIsActive] = useState(true);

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
      toast.error("Only admin users can access Registrations.");
      navigate("/dashboard", { replace: true });
    }
  }, [authSession, isAdmin, navigate]);

  const { data: courses = [] } = useQuery({
    queryKey: ["registration-courses"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("course")
        .select("id, name")
        .order("name", { ascending: true });

      if (error) {
        throw error;
      }

      return (data ?? []) as Course[];
    },
    enabled: isAdmin,
  });

  const { data: registrations = [], isLoading } = useQuery({
    queryKey: ["registrations", activeFilter],
    queryFn: async () => {
      let query = supabase
        .from("vw_registration")
        .select("registration_id, name, year, start_date, end_date, active, created_by, full_name")
        .order("registration_id", { ascending: false });

      if (activeFilter === "active") {
        query = query.eq("active", true);
      } else if (activeFilter === "inactive") {
        query = query.eq("active", false);
      }

      const { data, error } = await query;

      if (error) {
        throw error;
      }

      // Convert year to string for compatibility
      return (data ?? []).map((item) => ({
        ...item,
        year: (item.year as unknown as string) ?? ""
      })) as RegistrationListItem[];
    },
    enabled: isAdmin,
  });

  const createRegistrationMutation = useMutation({
    mutationFn: async () => {
      if (!courseId) {
        throw new Error("Please select a course.");
      }
      if (!year.trim()) {
        throw new Error("Please enter a year.");
      }
      if (!startDate || !endDate) {
        throw new Error("Start and end dates are required.");
      }
      if (new Date(endDate) < new Date(startDate)) {
        throw new Error("End date cannot be before start date.");
      }
      if (!authSession?.user.id) {
        throw new Error("Unable to resolve logged in user.");
      }
      const { error } = await supabase.from("registration").insert({
        course_id: Number(courseId),
        year: year.trim(),
        start_date: startDate,
        end_date: endDate,
        created_by: authSession.user.id,
        active: isActive,
      } as any);

      if (error) {
        throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["registrations"] });
      toast.success("Registration created successfully.");
      setIsCreateDialogOpen(false);
      setCourseId("");
      setYear("");
      setStartDate("");
      setEndDate("");
      setIsActive(true);
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to create registration.");
    },
  });

  const updateRegistrationMutation = useMutation({
    mutationFn: async () => {
      if (!editingRegistration) {
        throw new Error("No registration selected for editing.");
      }

      if (!editCourseId) {
        throw new Error("Please select a course.");
      }
      if (!editYear.trim()) {
        throw new Error("Please enter a year.");
      }
      if (!editStartDate || !editEndDate) {
        throw new Error("Start and end dates are required.");
      }
      if (new Date(editEndDate) < new Date(editStartDate)) {
        throw new Error("End date cannot be before start date.");
      }
      const { error } = await supabase
        .from("registration")
        .update({
          course_id: Number(editCourseId),
          year: editYear.trim(),
          start_date: editStartDate,
          end_date: editEndDate,
          active: editIsActive,
        } as any)
        .eq("id", editingRegistration.registration_id);

      if (error) {
        throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["registrations"] });
      toast.success("Registration updated successfully.");
      setIsEditDialogOpen(false);
      setEditingRegistration(null);
      setEditCourseId("");
      setEditYear("");
      setEditStartDate("");
      setEditEndDate("");
      setEditIsActive(true);
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to update registration.");
    },
  });

  const registrationCountLabel = useMemo(() => {
    if (activeFilter === "active") {
      return "Showing active registrations";
    }

    if (activeFilter === "inactive") {
      return "Showing inactive registrations";
    }

    return "Showing all registrations";
  }, [activeFilter]);

  const handleEditRegistration = (registration: RegistrationListItem) => {
    setEditingRegistration(registration);
    setEditCourseId(registration.name ? courses.find(c => c.name === registration.name)?.id.toString() || "" : "");
    setEditYear(registration.year || "");
    setEditStartDate(registration.start_date);
    setEditEndDate(registration.end_date);
    setEditIsActive(registration.active);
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
            <h1 className="text-3xl font-bold text-foreground">Registrations</h1>
            <p className="text-sm text-muted-foreground mt-1">Review and manage registration windows.</p>
          </div>
          <Button variant="outline" onClick={() => navigate("/dashboard")}>Back to Dashboard</Button>
        </div>

        <Card>
          <CardHeader className="space-y-4">
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <CardTitle>Registrations List</CardTitle>
              <Button onClick={() => setIsCreateDialogOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Add Registration
              </Button>
            </div>

            <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
              <div className="flex items-center gap-3">
                <Label htmlFor="active-filter">Active Filter</Label>
                <select
                  id="active-filter"
                  value={activeFilter}
                  onChange={(event) => setActiveFilter(event.target.value as ActiveFilter)}
                  className="h-10 rounded-md border border-input bg-background px-3 text-sm"
                >
                  <option value="active">True</option>
                  <option value="inactive">False</option>
                  <option value="all">All</option>
                </select>
              </div>
              <p className="text-sm text-muted-foreground">{registrationCountLabel}</p>
            </div>
          </CardHeader>

          <CardContent>
            {isLoading ? (
              <p className="text-muted-foreground">Loading registrations...</p>
            ) : registrations.length === 0 ? (
              <p className="text-muted-foreground">No registrations found.</p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-24">ID</TableHead>
                    <TableHead>Course</TableHead>
                    <TableHead className="w-24">Year</TableHead>
                    <TableHead className="w-36">Start Date</TableHead>
                    <TableHead className="w-36">End Date</TableHead>
                    <TableHead className="w-24">Active</TableHead>
                    <TableHead>Created By</TableHead>
                    <TableHead className="w-24">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {registrations.map((registration) => (
                    <TableRow key={registration.registration_id}>
                      <TableCell className="font-mono">{registration.registration_id}</TableCell>
                      <TableCell>{registration.name || "-"}</TableCell>
                      <TableCell>{registration.year}</TableCell>
                      <TableCell>{registration.start_date}</TableCell>
                      <TableCell>{registration.end_date}</TableCell>
                      <TableCell>
                        <span
                          className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-semibold ${
                            registration.active
                              ? "bg-emerald-100 text-emerald-700"
                              : "bg-red-100 text-red-700"
                          }`}
                        >
                          {registration.active ? "True" : "False"}
                        </span>
                      </TableCell>
                      <TableCell>{registration.full_name || registration.created_by || "-"}</TableCell>
                      <TableCell>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleEditRegistration(registration)}
                        >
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
            <DialogTitle>Add Registration</DialogTitle>
            <DialogDescription>Create a new registration window for admissions.</DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-2">
            <div className="grid gap-2">
              <Label htmlFor="reg-course">Course</Label>
              <select
                id="reg-course"
                value={courseId}
                onChange={(event) => setCourseId(event.target.value)}
                className="h-10 rounded-md border border-input bg-background px-3 text-sm"
              >
                <option value="">Select course</option>
                {courses.map((course) => (
                  <option key={course.id} value={course.id}>
                    {course.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="reg-year">Year</Label>
              <Input
                id="reg-year"
                type="text"
                value={year}
                onChange={(event) => setYear(event.target.value)}
                placeholder="Enter year (e.g. 2026-27)"
                maxLength={20}
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="reg-start-date">Start Date</Label>
              <Input
                id="reg-start-date"
                type="date"
                value={startDate}
                onChange={(event) => setStartDate(event.target.value)}
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="reg-end-date">End Date</Label>
              <Input
                id="reg-end-date"
                type="date"
                value={endDate}
                onChange={(event) => setEndDate(event.target.value)}
              />
            </div>

            <div className="flex items-center justify-between rounded-md border border-input px-3 py-2">
              <Label htmlFor="reg-active" className="text-sm font-medium">Active</Label>
              <Switch id="reg-active" checked={isActive} onCheckedChange={setIsActive} />
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsCreateDialogOpen(false)}
              disabled={createRegistrationMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={() => createRegistrationMutation.mutate()}
              disabled={createRegistrationMutation.isPending}
            >
              {createRegistrationMutation.isPending ? "Saving..." : "Create"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Registration</DialogTitle>
            <DialogDescription>Update the registration details.</DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-2">
            <div className="grid gap-2">
              <Label htmlFor="edit-reg-course">Course</Label>
              <select
                id="edit-reg-course"
                value={editCourseId}
                onChange={(event) => setEditCourseId(event.target.value)}
                className="h-10 rounded-md border border-input bg-background px-3 text-sm"
              >
                <option value="">Select course</option>
                {courses.map((course) => (
                  <option key={course.id} value={course.id}>
                    {course.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="edit-reg-year">Year</Label>
              <Input
                id="edit-reg-year"
                type="text"
                value={editYear}
                onChange={(event) => setEditYear(event.target.value)}
                placeholder="Enter year (e.g. 2026-27)"
                maxLength={20}
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="edit-reg-start-date">Start Date</Label>
              <Input
                id="edit-reg-start-date"
                type="date"
                value={editStartDate}
                onChange={(event) => setEditStartDate(event.target.value)}
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="edit-reg-end-date">End Date</Label>
              <Input
                id="edit-reg-end-date"
                type="date"
                value={editEndDate}
                onChange={(event) => setEditEndDate(event.target.value)}
              />
            </div>

            <div className="flex items-center justify-between rounded-md border border-input px-3 py-2">
              <Label htmlFor="edit-reg-active" className="text-sm font-medium">Active</Label>
              <Switch id="edit-reg-active" checked={editIsActive} onCheckedChange={setEditIsActive} />
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsEditDialogOpen(false)}
              disabled={updateRegistrationMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={() => updateRegistrationMutation.mutate()}
              disabled={updateRegistrationMutation.isPending}
            >
              {updateRegistrationMutation.isPending ? "Saving..." : "Update"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Registrations;
