import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { AuthSessionStore, type ClientAuthSession } from "@/lib/auth-session";
import { User, LogOut, Bell, Settings, ChevronRight, Database, ClipboardList, FileText, BookOpen } from "lucide-react";
import { toast } from "sonner";
import type { Session } from "@supabase/supabase-js";
import AppHeader from "@/components/AppHeader";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

// Helper to format date as dd-MMM-yyyy
function formatDate(dateString: string) {
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return "-";
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  }).replace(/ /g, "-");
}

type ActiveRegistration = {
  registration_id: number;
  name: string | null;
  year: number | null;
  start_date: string | null;
  end_date: string | null;
};

type StudentApplication = {
  id: string;
  created_at: string;
  registration_id: number;
  status_id: number;
  registration_name: string;
  registration_year: number | null;
  status_name: string;
  full_name?: string;
};

const Dashboard = () => {
  const navigate = useNavigate();
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [clientSession, setClientSession] = useState<ClientAuthSession | null>(() => AuthSessionStore.get());
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [profileName, setProfileName] = useState("");
  const [profileEmail, setProfileEmail] = useState("");
  const [activeRegistrations, setActiveRegistrations] = useState<ActiveRegistration[]>([]);
  const [selectedRegistrationId, setSelectedRegistrationId] = useState("");
  const [studentApplications, setStudentApplications] = useState<StudentApplication[]>([]);
  const [isLoadingStudentRegistrations, setIsLoadingStudentRegistrations] = useState(false);
  const [isCreatingApplication, setIsCreatingApplication] = useState(false);
  const [showRegistrationSection, setShowRegistrationSection] = useState(false);

  useEffect(() => {
    setClientSession(AuthSessionStore.get());
  }, []);

  useEffect(() => {
    if (!clientSession) {
      return;
    }

    const missingName = !clientSession.user.full_name?.trim();
    const missingEmail = !clientSession.user.email?.trim();

    if (missingName || missingEmail) {
      setProfileName(clientSession.user.full_name ?? "");
      setProfileEmail(clientSession.user.email ?? "");
      setIsProfileOpen(true);
    }
  }, [clientSession]);

  useEffect(() => {
    // Set up auth state listener FIRST
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        setSession(session);
        setLoading(false);
        
        /*if (!session) {
          navigate("/");
        }*/
      }
    );

    // THEN check for existing session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
      
      /*if (!session) {
        navigate("/");
      }*/
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) {
      toast.error("Failed to logout");
      return;
    }

    AuthSessionStore.clear();
    toast.success("Logged out successfully");
    navigate("/");
  };

  const openProfilePopup = () => {
    const latestSession = AuthSessionStore.get();
    if (!latestSession) {
      toast.error("Session not found. Please login again.");
      navigate("/");
      return;
    }

    setClientSession(latestSession);
    setProfileName(latestSession.user.full_name ?? "");
    setProfileEmail(latestSession.user.email ?? "");
    setIsProfileOpen(true);
  };

  const handleSaveProfile = async () => {
    if (!clientSession?.user.id) {
      toast.error("Unable to resolve your profile. Please login again.");
      navigate("/");
      return;
    }

    const normalizedName = profileName.trim();
    const normalizedEmail = profileEmail.trim();

    if (!normalizedName) {
      toast.error("Full name is required.");
      return;
    }

    if (!normalizedEmail) {
      toast.error("Email is required.");
      return;
    }

    const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail);
    if (!isValidEmail) {
      toast.error("Please enter a valid email address.");
      return;
    }

    setIsSavingProfile(true);

    try {
      const updatePayload: Record<string, string> = {
        email: normalizedEmail,
        full_name: normalizedName,
      };

      const {data : data, error: updateError } = await (supabase.from("user") as any)
        .update(updatePayload)
        .eq("id", clientSession.user.id);

      console.log("Update result:", { data, updateError });
      if (updateError) {
        const isMissingFullNameColumn =
          updateError.message?.toLowerCase().includes("full_name") ?? false;

        if (!isMissingFullNameColumn) {
          throw updateError;
        }

        const { error: emailOnlyError } = await supabase
          .from("user")
          .update({ email: normalizedEmail })
          .eq("id", clientSession.user.id);

        if (emailOnlyError) {
          throw emailOnlyError;
        }
      }

      const updatedSession: ClientAuthSession = {
        ...clientSession,
        user: {
          ...clientSession.user,
          full_name: normalizedName,
          email: normalizedEmail,
        },
      };

      AuthSessionStore.save(updatedSession);
      setClientSession(updatedSession);
      setIsProfileOpen(false);
      toast.success("Profile updated successfully.");
    } catch (error) {
      console.error("Failed to update profile", error);
      toast.error("Failed to update profile.");
    } finally {
      setIsSavingProfile(false);
    }
  };

  const userRole = clientSession?.user.role_name || "N/A";
  const isAdmin = userRole.toLowerCase() === "admin";
  const isStudent = userRole.toLowerCase() === "student";

  const loadStudentRegistrationData = useCallback(async () => {
    if ( !clientSession?.user.id) {
      setActiveRegistrations([]);
      setStudentApplications([]);
      setSelectedRegistrationId("");
      return;
    }

    setIsLoadingStudentRegistrations(true);

    try {
      const { data: activeRegistrationData, error: activeRegistrationError } = await supabase
        .from("vw_registration")
        .select("registration_id, name, year, start_date, end_date")
        .eq("active", true)
        .order("registration_id", { ascending: false });

        console.log("Active registration query result:", { activeRegistrationData, activeRegistrationError });
      if (activeRegistrationError) {
        throw activeRegistrationError;
      }

      const normalizedActiveRegistrations: ActiveRegistration[] = (activeRegistrationData ?? [])
        .filter((row) => row.registration_id !== null)
        .map((row) => ({
          registration_id: Number(row.registration_id),
          name: row.name ?? null,
          year: row.year ?? null,
          start_date: row.start_date ?? null,
          end_date: row.end_date ?? null,
        }));

      setActiveRegistrations(normalizedActiveRegistrations);

      const { data: applicationData, error: applicationError } = await supabase
        .from("application")
        .select("id, created_at, registration_id, status_id")
        .eq("created_by", clientSession.user.id)
        .order("created_at", { ascending: false });

      if (applicationError) {
        throw applicationError;
      }

      const applications = applicationData ?? [];
      if (applications.length === 0) {
        setStudentApplications([]);
        return;
      }

      const registrationIds = Array.from(new Set(applications.map((application) => application.registration_id)));
      const statusIds = Array.from(new Set(applications.map((application) => application.status_id)));

      const { data: registrationDetailsData, error: registrationDetailsError } = await supabase
        .from("vw_registration")
        .select("registration_id, name, year")
        .in("registration_id", registrationIds);

      if (registrationDetailsError) {
        throw registrationDetailsError;
      }

      const { data: statusData, error: statusError } = await supabase
        .from("type_value")
        .select("id, name")
        .in("id", statusIds);

      if (statusError) {
        throw statusError;
      }

      const registrationDetailsMap = new Map<number, { name: string; year: number | null }>();
      (registrationDetailsData ?? []).forEach((row) => {
        if (row.registration_id === null) {
          return;
        }

        registrationDetailsMap.set(Number(row.registration_id), {
          name: row.name ?? "Unnamed Course",
          year: row.year ?? null,
        });
      });

      const statusMap = new Map<number, string>();
      (statusData ?? []).forEach((status) => {
        statusMap.set(status.id, status.name);
      });

      // Fetch full_name for each application
      const applicationIds = applications.map((a) => a.id);
      const { data: applicationDetailsData, error: applicationDetailsError } = await supabase
        .from("application")
        .select("id, full_name")
        .in("id", applicationIds);
      if (applicationDetailsError) {
        throw applicationDetailsError;
      }
      const applicationFullNameMap = new Map();
      (applicationDetailsData ?? []).forEach((row) => {
        applicationFullNameMap.set(row.id, row.full_name ?? "");
      });

      const normalizedApplications: StudentApplication[] = applications.map((application) => {
        const registrationDetails = registrationDetailsMap.get(application.registration_id);
        const full_name = applicationFullNameMap.get(application.id) ?? "";
        return {
          id: application.id,
          created_at: application.created_at,
          registration_id: application.registration_id,
          status_id: application.status_id,
          registration_name: registrationDetails?.name ?? `Registration #${application.registration_id}`,
          registration_year: registrationDetails?.year ?? null,
          status_name: statusMap.get(application.status_id) ?? `Status #${application.status_id}`,
          full_name,
        };
      });

      setStudentApplications(normalizedApplications);
    } catch (error) {
      console.error("Failed to load student registration data", error);
      toast.error("Failed to load student registrations.");
    } finally {
      setIsLoadingStudentRegistrations(false);
    }
  }, [clientSession?.user.id, isStudent]);

  useEffect(() => {
    loadStudentRegistrationData();
  }, [loadStudentRegistrationData]);

  useEffect(() => {
    if (!isStudent || selectedRegistrationId || activeRegistrations.length === 0) {
      return;
    }

    setSelectedRegistrationId(String(activeRegistrations[0].registration_id));
  }, [activeRegistrations, isStudent, selectedRegistrationId]);

  const handleCreateNewRegistration = async () => {
    if (!clientSession?.user.id) {
      toast.error("Unable to resolve logged in user.");
      navigate("/");
      return;
    }

    if (!selectedRegistrationId) {
      toast.error("Please select an active registration.");
      return;
    }

    // Check if there is already a draft registration
    const hasDraftRegistration = studentApplications.some(app => app.status_name.toLowerCase() === 'draft');
    if (hasDraftRegistration) {
      toast.error("You already have a draft registration. Please complete or delete it before creating a new one.");
      return;
    }

    setIsCreatingApplication(true);

    try {
      const { data: appStatusCategory, error: appStatusCategoryError } = await supabase
        .from("type_category")
        .select("id")
        .eq("category_name", "appstatus")
        .maybeSingle();

      if (appStatusCategoryError) {
        throw appStatusCategoryError;
      }

      if (!appStatusCategory) {
        throw new Error("Category appstatus is not configured.");
      }

      const { data: draftStatus, error: draftStatusError } = await supabase
        .from("type_value")
        .select("id")
        .eq("category_id", appStatusCategory.id)
        .ilike("name", "draft")
        .maybeSingle();

      if (draftStatusError) {
        throw draftStatusError;
      }

      if (!draftStatus) {
        throw new Error("Status draft is not configured for appstatus.");
      }

      const { data: newApplication, error: insertError } = await supabase
        .from("application")
        .insert({
          created_by: clientSession.user.id,
          registration_id: Number(selectedRegistrationId),
          status_id: draftStatus.id,
        })
        .select("id")
        .single();

      if (insertError) {
        throw insertError;
      }

      if (newApplication) {
        navigate(`/app/${newApplication.id}`);
      } else {
        throw new Error("Failed to retrieve new application ID.");
      }
    } catch (error) {
      console.error("Failed to create registration", error);
      toast.error(error instanceof Error ? error.message : "Failed to create registration.");
    } finally {
      setIsCreatingApplication(false);
    }
  };

  const menuItems = [
    ...(isAdmin
      ? [
          { icon: FileText, label: "Admissions Report", description: "View admissions report by filters", path: "/admissions-report" },
          { icon: BookOpen, label: "Courses", description: "Add or edit available courses", path: "/courses" },
          { icon: ClipboardList, label: "Course Registrations", description: "Manage admission registrations", path: "/registrations" },
          { icon: Database, label: "Master Types", description: "Manage master data types", path: "/category-type-values" },
        ]
      : []),
    { icon: User, label: "My Profile", description: "View or update your account details", action: openProfilePopup },
  ];

  const userPhone =
    clientSession?.login.phone ||
    sessionStorage.getItem("loggedInPhone") ||
    session?.user?.phone?.replace("+91", "") ||
    "";
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "var(--gradient-subtle)" }}>
        <div className="w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  // Helper to format date as dd-MMM-yyyy
  function formatDate(dateString: string) {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return "-";
    return date.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    }).replace(/ /g, "-");
  }

  const handleCancelApplication = async (applicationId: string) => {
    if (!confirm("Are you sure you want to cancel this draft application?")) {
      return;
    }

    try {
      const { data: appStatusCategory, error: appStatusCategoryError } = await supabase
        .from("type_category")
        .select("id")
        .eq("category_name", "appstatus")
        .maybeSingle();

      if (appStatusCategoryError) {
        throw appStatusCategoryError;
      }

      if (!appStatusCategory) {
        throw new Error("Category appstatus is not configured.");
      }

      const { data: cancelledStatus, error: cancelledStatusError } = await supabase
        .from("type_value")
        .select("id")
        .eq("category_id", appStatusCategory.id)
        .ilike("name", "cancelled")
        .maybeSingle();

      if (cancelledStatusError) {
        throw cancelledStatusError;
      }

      if (!cancelledStatus) {
        throw new Error("Status cancelled is not configured for appstatus.");
      }

      const { error } = await supabase
        .from("application")
        .update({ status_id: cancelledStatus.id })
        .eq("id", applicationId);

      if (error) {
        throw error;
      }

      toast.success("Application cancelled successfully.");
      await loadStudentRegistrationData();
    } catch (error) {
      console.error("Failed to cancel application", error);
      toast.error(error instanceof Error ? error.message : "Failed to cancel application.");
    }
  };


  return (
    <div className="min-h-screen" style={{ background: "var(--gradient-subtle)" }}>
      <AppHeader />

      {/* Main Content */}
      <main className="w-5/6 mx-auto px-4 py-4 animate-fade-in">

        <div className="bg-card rounded-xl p-6 border border-border shadow-card mb-6">
          <h2 className="text-lg font-bold text-foreground mb-2">Student Registration</h2>

          <div className="mt-2">
            <h3 className="text-sm font-semibold text-foreground mb-2">Your Registrations</h3>
            {isLoadingStudentRegistrations ? (
              <p className="text-sm text-muted-foreground">Loading your registrations...</p>
            ) : studentApplications.length === 0 ? (
              <p className="text-md bg-blue-50  p-4 rounded">
                There are no registrations for any course. Click on "Create a New Registration".
              </p>
            ) : (
              <div className="space-y-2">
                {studentApplications.map((application) => {
                  const statusVisualMap: Record<string, { cardClass: string; badgeClass: string }> = {
                    draft: {
                      cardClass: "bg-amber-200 border-amber-400",
                      badgeClass: "bg-amber-600 text-white",
                    },
                    submitted: {
                      cardClass: "bg-blue-200 border-blue-500",
                      badgeClass: "bg-blue-700 text-white",
                    },
                    "under verification": {
                      cardClass: "bg-orange-200 border-orange-500",
                      badgeClass: "bg-orange-700 text-white",
                    },
                    approved: {
                      cardClass: "bg-emerald-200 border-emerald-500",
                      badgeClass: "bg-emerald-700 text-white",
                    },
                    rejected: {
                      cardClass: "bg-rose-200 border-rose-500",
                      badgeClass: "bg-rose-700 text-white",
                    },
                    "payment pending": {
                      cardClass: "bg-yellow-300 border-yellow-600",
                      badgeClass: "bg-yellow-700 text-white",
                    },
                  };

                  const statusKey = application.status_name?.trim().toLowerCase() ?? "";
                  const statusVisual = statusVisualMap[statusKey] ?? {
                    cardClass: "bg-slate-50 border-slate-200",
                    badgeClass: "bg-slate-100 text-slate-700",
                  };
                  return (
                    <div
                      key={application.id}
                      className={`w-full rounded-lg border p-3 ${statusVisual.cardClass}`}
                    >
                      <div className="flex items-center justify-between flex-wrap gap-2">
                        <div>
                          <p className="text-sm font-medium text-foreground">
                            {application.registration_name}
                            {application.registration_year ? ` (${application.registration_year})` : ""}
                            {application.full_name ? (
                              <span
                                className="ml-2 text-base font-semibold text-blue-700 drop-shadow-sm"
                                style={{ letterSpacing: '0.5px' }}
                              >
                                {application.full_name}
                              </span>
                            ) : null}
                          </p>
                          <p className="text-xs text-muted-foreground mt-1">
                            Applied on: {formatDate(application.created_at)}
                          </p>

                        </div>
                        <span className={`px-3 py-1 rounded-full text-base font-semibold min-w-[90px] text-center ${statusVisual.badgeClass}`}>
                          The application status is '{application.status_name}'.
                        </span>
                      </div>
                      <div className="mt-3 flex flex-row flex-wrap gap-2">
                        <Button
                          type="button"
                          size="sm"
                          onClick={() => navigate(`/app/${application.id}`)}
                        >
                          Open Application
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => navigate(`/app/${application.id}/pdf`)}
                          className="ml-2 bg-red-600 text-white hover:bg-red-700"
                        >
                          Download PDF
                        </Button>
                        {application.status_name.toLowerCase() === 'draft' && (
                          <Button
                            type="button"
                            size="sm"
                            variant="destructive"
                            onClick={() => handleCancelApplication(application.id)}
                          >
                            Cancel
                          </Button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {!showRegistrationSection && (
            <div className="mt-4">
              <Button
                onClick={() => setShowRegistrationSection(true)}
                className="bg-primary text-primary-foreground hover:bg-primary/90"
              >
                Create a New Registration.
              </Button>
            </div>
          )}

          {showRegistrationSection && (
            <>
              <p className="py-4"></p>

              <p className="text-sm text-muted-foreground mb-4">
                Select the Course registration and create a new registration to apply.
              </p>

              <div className="flex flex-col md:flex-row gap-3">
                <select
                  value={selectedRegistrationId}
                  onChange={(event) => setSelectedRegistrationId(event.target.value)}
                  className="h-10 rounded-md border border-input bg-background px-3 text-sm flex-1"
                  disabled={isLoadingStudentRegistrations || activeRegistrations.length === 0 || isCreatingApplication}
                >
                  {activeRegistrations.length === 0 ? (
                    <option value="">No active registrations available</option>
                  ) : (
                    activeRegistrations.map((registration) => (
                      <option key={registration.registration_id} value={registration.registration_id}>
                        {(registration.name ?? "Unnamed Course")}
                        {registration.year ? ` (${registration.year})` : ""}
                      </option>
                    ))
                  )}
                </select>

                <Button
                  type="button"
                  onClick={handleCreateNewRegistration}
                  disabled={isLoadingStudentRegistrations || activeRegistrations.length === 0 || isCreatingApplication}
                >
                  {isCreatingApplication ? "Submitting..." : "Create"}
                </Button>
              </div>
            </>
          )}

        </div>

        {/* Menu Items */}
        <div className="auth-card p-0 overflow-hidden">
          {menuItems.map((item, index) => (
            <button
              key={index}
              onClick={() => {
                if (item.action) {
                  item.action();
                  return;
                }
                if (item.path) {
                  navigate(item.path);
                }
              }}
              className="w-full flex items-center gap-4 p-4 hover:bg-secondary/50 transition-colors border-b border-border last:border-0"
            >
              <div className="w-10 h-10 rounded-lg bg-accent flex items-center justify-center">
                <item.icon className="w-5 h-5 text-accent-foreground" />
              </div>
              <div className="flex-1 text-left">
                <p className="font-medium text-foreground">{item.label}</p>
                <p className="text-sm text-muted-foreground">{item.description}</p>
              </div>
              <ChevronRight className="w-5 h-5 text-muted-foreground" />
            </button>

          ))}
          {/* Logout Button */}
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-4 p-4 hover:bg-red-50 transition-colors border-b border-border last:border-0"
          >
            <div className="w-10 h-10 rounded-lg bg-red-100 flex items-center justify-center">
              <LogOut className="w-5 h-5 text-red-600" />
            </div>
            <div className="flex-1 text-left">
              <p className="font-medium text-red-700">Logout</p>
              <p className="text-sm text-red-400">Sign out of your account</p>
            </div>
          </button>
        </div>
      </main>

      <Dialog open={isProfileOpen} onOpenChange={setIsProfileOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>My Profile</DialogTitle>
            <DialogDescription>Update your full name and email. Role and phone number are read-only.</DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-2">
            <div className="grid gap-2">
              <Label htmlFor="profile-full-name">Full Name</Label>
              <Input
                id="profile-full-name"
                value={profileName}
                onChange={(event) => setProfileName(event.target.value)}
                placeholder="Enter your full name"
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="profile-email">Email</Label>
              <Input
                id="profile-email"
                type="email"
                value={profileEmail}
                onChange={(event) => setProfileEmail(event.target.value)}
                placeholder="Enter your email"
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="profile-phone">Phone Number</Label>
              <Input id="profile-phone" value={userPhone ? `+91 ${userPhone}` : ""} readOnly disabled />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="profile-role">Role</Label>
              <Input id="profile-role" value={userRole} readOnly disabled />
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setIsProfileOpen(false)} disabled={isSavingProfile}>
              Cancel
            </Button>
            <Button type="button" onClick={handleSaveProfile} disabled={isSavingProfile}>
              {isSavingProfile ? "Saving..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Dashboard;
