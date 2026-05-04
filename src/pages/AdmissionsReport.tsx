import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import AppHeader from "@/components/AppHeader";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AuthSessionStore, type ClientAuthSession } from "@/lib/auth-session";
import { supabase } from "@/integrations/supabase/client";

type RegistrationOption = {
  registration_id: number;
  name: string | null;
  year: number | null;
};

type AdmissionsReportRow = {
  id: string | null;
  registration_id: number | null;
  name: string | null;
  year: number | null;
  status_id: number | null;
  status: string | null;
  full_name: string | null;
  paystatus: boolean | null;
  dob: string | null;
  birthplace?: string | null;
  aadhar: string | null;
  apar: string | null;
  blood: string | null;
  gender: string | null;
  mobile: string | null;
  email: string | null;
  mothertongue: string | null;
  religion: string | null;
  caste: string | null;
  category: string | null;
  nss: string | null;
  diffabled: string | null;
  distype: string | null;
  casteurl: string | null;
  discerturl: string | null;
  submitdate: string | null;
};

type EduHistoryMarksheetRow = {
  application_id: string | null;
  course: string | null;
  marksheeturl: string | null;
};

type MarksheetLink = {
  courseLabel: string;
  marksheetUrl: string;
};

type AppStatusOption = {
  id: number;
  name: string;
};

function formatDate(value: string | null) {
  if (!value) {
    return "-";
  }

  const date = new Date(value);
  if (isNaN(date.getTime())) {
    return value;
  }

  return date
    .toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    })
    .replace(/ /g, "-");
}

function formatDiffabled(value: string | null, distype: string | null) {
  if (!value) {
    return "-";
  }

  const normalized = value.trim().toLowerCase();
  const isYes = normalized === "yes" || normalized === "y" || normalized === "true";

  if (isYes && distype?.trim()) {
    return `${value} (${distype.trim()})`;
  }

  return value;
}

function toCsvCell(value: string) {
  return `"${value.replace(/"/g, '""')}"`;
}

function formatEduCourseLabel(course: string | null) {
  if (!course) {
    return "Unknown";
  }

  const normalized = course.trim().toLowerCase();

  if (normalized === "hsc") return "HSC";
  if (normalized === "fy_bcom") return "F.Y. B.Com";
  if (normalized === "sy_bcom") return "S.Y. B.Com";
  if (normalized === "graduation") return "Graduation";
  if (normalized === "fy_mcom") return "F.Y. M.Com";

  return course
    .split("_")
    .map((word) => (word ? word[0].toUpperCase() + word.slice(1).toLowerCase() : ""))
    .join(" ");
}

const AdmissionsReport = () => {
  const navigate = useNavigate();

  const [authSession, setAuthSession] = useState<ClientAuthSession | null>(() => AuthSessionStore.get());
  const [isLoading, setIsLoading] = useState(false);
  const [rows, setRows] = useState<AdmissionsReportRow[]>([]);
  const [marksheetsByApplicationId, setMarksheetsByApplicationId] = useState<Record<string, MarksheetLink[]>>({});
  const [registrationOptions, setRegistrationOptions] = useState<RegistrationOption[]>([]);
  const [appStatusOptions, setAppStatusOptions] = useState<AppStatusOption[]>([]);

  const [registrationIdFilter, setRegistrationIdFilter] = useState("");
  const [fullNameFilter, setFullNameFilter] = useState("");
  const [payStatusFilter, setPayStatusFilter] = useState<"all" | "yes" | "no">("all");
  const [statusFilter, setStatusFilter] = useState("submitted");
  const [fromDate, setFromDate] = useState<string>('');
  const [toDate, setToDate] = useState<string>('');
  const [isStatusDialogOpen, setIsStatusDialogOpen] = useState(false);
  const [statusRow, setStatusRow] = useState<AdmissionsReportRow | null>(null);
  const [selectedStatusId, setSelectedStatusId] = useState("");
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  const userRole = useMemo(() => authSession?.user.role_name?.trim().toLowerCase() || "", [authSession?.user.role_name]);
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
      toast.error("Only admin users can access Admissions Report.");
      navigate("/dashboard", { replace: true });
    }
  }, [authSession, isAdmin, navigate]);

  useEffect(() => {
    const loadRegistrations = async () => {
      if (!isAdmin) {
        return;
      }

      const { data, error } = await supabase
        .from("vw_registration")
        .select("registration_id, name, year")
        .order("registration_id", { ascending: false });

      if (error) {
        toast.error("Failed to load registrations for filter.");
        return;
      }

      const options = (data ?? [])
        .filter((item) => item.registration_id !== null)
        .map((item) => ({
          registration_id: Number(item.registration_id),
          name: item.name ?? null,
          year: item.year ?? null,
        }));

      setRegistrationOptions(options);
    };

    loadRegistrations();
  }, [isAdmin]);

  useEffect(() => {
    const loadAppStatuses = async () => {
      if (!isAdmin) {
        return;
      }

      const { data: categoryData, error: categoryError } = await supabase
        .from("type_category")
        .select("id")
        .eq("category_name", "appstatus")
        .maybeSingle();

      if (categoryError) {
        toast.error("Failed to load application status options.");
        return;
      }

      if (!categoryData) {
        toast.error("Category appstatus is not configured.");
        return;
      }

      const { data: statusData, error: statusError } = await supabase
        .from("type_value")
        .select("id, name")
        .eq("category_id", categoryData.id)
        .order("name", { ascending: true });

      if (statusError) {
        toast.error("Failed to load application status options.");
        return;
      }

      const options = (statusData ?? [])
        .filter((item) => item.id !== null && item.name)
        .map((item) => ({
          id: Number(item.id),
          name: item.name,
        }));

      setAppStatusOptions(options);
    };

    loadAppStatuses();
  }, [isAdmin]);

  const loadReportRows = useCallback(async () => {
    if (!isAdmin) {
      return;
    }
    setIsLoading(true);

    try {
      let query = (supabase.from("vw_application") as any)
        .select(
          "id, registration_id, name, year, status_id, status, full_name, paystatus, dob, aadhar, apar, blood, gender, mobile, email, mothertongue, religion, caste, category, nss, diffabled, distype, casteurl, discerturl, submitdate",
        )
        .order("registration_id", { ascending: false })
        .order("full_name", { ascending: true });

      if (fromDate) {
        query = query.gte("submitdate", fromDate);
      }
      if (toDate) {
        query = query.lte("submitdate", toDate);
      }

      if (registrationIdFilter) {
        query = query.eq("registration_id", Number(registrationIdFilter));
      }

      const normalizedName = fullNameFilter.trim();
      if (normalizedName) {
        query = query.ilike("full_name", `%${normalizedName}%`);
      }

      if (payStatusFilter === "yes") {
        query = query.eq("paystatus", true);
      } else if (payStatusFilter === "no") {
        query = query.eq("paystatus", false);
      }

      if (statusFilter !== "all") {
        query = query.ilike("status", statusFilter);
      }

      const { data, error } = await query;

      if (error) {
        throw error;
      }

      const reportRows = (data ?? []) as AdmissionsReportRow[];
      setRows(reportRows);

      const applicationIds = Array.from(new Set(reportRows.map((row) => row.id).filter((id): id is string => !!id)));
      if (applicationIds.length === 0) {
        setMarksheetsByApplicationId({});
        return;
      }

      const { data: eduHistoryData, error: eduHistoryError } = await supabase
        .from("eduhistory")
        .select("application_id, course, marksheeturl")
        .in("application_id", applicationIds)
        .not("marksheeturl", "is", null);

      if (eduHistoryError) {
        console.error("Failed to load marksheet links", eduHistoryError);
        toast.error("Admissions loaded, but failed to load marksheet links.");
        setMarksheetsByApplicationId({});
        return;
      }

      const grouped: Record<string, MarksheetLink[]> = {};
      const dedupeKeysByAppId: Record<string, Set<string>> = {};

      ((eduHistoryData ?? []) as EduHistoryMarksheetRow[]).forEach((eduRow) => {
        if (!eduRow.application_id || !eduRow.marksheeturl) {
          return;
        }

        const appId = eduRow.application_id;
        const dedupeKey = `${eduRow.course ?? "unknown"}|${eduRow.marksheeturl}`;

        if (!dedupeKeysByAppId[appId]) {
          dedupeKeysByAppId[appId] = new Set<string>();
        }

        if (dedupeKeysByAppId[appId].has(dedupeKey)) {
          return;
        }

        dedupeKeysByAppId[appId].add(dedupeKey);

        if (!grouped[appId]) {
          grouped[appId] = [];
        }

        grouped[appId].push({
          courseLabel: formatEduCourseLabel(eduRow.course),
          marksheetUrl: eduRow.marksheeturl,
        });
      });

      setMarksheetsByApplicationId(grouped);
    } catch (error) {
      console.error("Failed to load admissions report", error);
      toast.error("Failed to load admissions report.");
      setMarksheetsByApplicationId({});
    } finally {
      setIsLoading(false);
    }
  }, [fromDate, fullNameFilter, isAdmin, payStatusFilter, registrationIdFilter, statusFilter, toDate]);

  // Remove auto-load on filter change; will be triggered by Refresh button

  const handleOpenStatusDialog = (row: AdmissionsReportRow) => {
    if (!row.id) {
      toast.error("Application id not found for this row.");
      return;
    }

    setStatusRow(row);

    const statusIdFromRow = row.status_id ? String(row.status_id) : "";
    if (statusIdFromRow) {
      setSelectedStatusId(statusIdFromRow);
    } else {
      const matchedStatus = appStatusOptions.find(
        (option) => option.name.toLowerCase() === (row.status ?? "").trim().toLowerCase(),
      );
      setSelectedStatusId(matchedStatus ? String(matchedStatus.id) : "");
    }

    setIsStatusDialogOpen(true);
  };

  const handleUpdateStatus = async () => {
    if (!statusRow?.id) {
      toast.error("Application id not found for this row.");
      return;
    }

    if (!selectedStatusId) {
      toast.error("Please select a status.");
      return;
    }

    setIsUpdatingStatus(true);

    try {
      const { error } = await supabase
        .from("application")
        .update({ status_id: Number(selectedStatusId) })
        .eq("id", statusRow.id);

      if (error) {
        throw error;
      }

      toast.success("Application status updated successfully.");
      setIsStatusDialogOpen(false);
      setStatusRow(null);
      setSelectedStatusId("");
      await loadReportRows();
    } catch (error) {
      console.error("Failed to update application status", error);
      toast.error("Failed to update application status.");
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const handleDownloadCsv = () => {
    if (rows.length === 0) {
      toast.error("No records available for CSV download.");
      return;
    }

    const headers = [
      "Registration",
      "Year",
      "Status",
      "Full Name",
      "Pay Status",
      "DOB",
      "Birth Place",
      "Aadhar",
      "APAR",
      "Blood",
      "Gender",
      "Mobile",
      "Email",
      "Mother Tongue",
      "Religion",
      "Caste",
      "Category",
      "NSS",
      "Differently Abled",
      "Submit Date",
    ];


    const dataLines = rows.map((row) => {
      const values = [
        row.name ?? "-",
        row.year === null ? "-" : String(row.year),
        row.status ?? "-",
        row.full_name ?? "-",
        row.paystatus === null ? "-" : row.paystatus ? "Yes" : "No",
        formatDate(row.dob),
        row.birthplace ?? "-",
        row.aadhar ? "'" + row.aadhar : "-",
        row.apar ? "'" + row.apar : "-",
        row.blood ?? "-",
        row.gender ?? "-",
        row.mobile ? "'" + row.mobile : "-",
        row.email ?? "-",
        row.mothertongue ?? "-",
        row.religion ?? "-",
        row.caste ?? "-",
        row.category ?? "-",
        row.nss ?? "-",
        formatDiffabled(row.diffabled, row.distype),
        formatDate(row.submitdate),
      ];
      return values.map((value) => toCsvCell(value)).join(",");
    });

    const csvContent = [headers.map((header) => toCsvCell(header)).join(","), ...dataLines].join("\n");
    const blob = new Blob([`\uFEFF${csvContent}`], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `admissions-report-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  if (!authSession || !isAdmin) {
    return null;
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <AppHeader />

      <div className="max-w-[95rem] mx-auto space-y-4 p-4 md:p-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">Admissions Report</h1>
          </div>
          <div className="flex gap-2">
            <Button type="button" onClick={handleDownloadCsv}>
              Download CSV
            </Button>
            <Button type="button" variant="outline" onClick={() => navigate("/dashboard")}>
              Back to Dashboard
            </Button>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-2 md:p-3">
          {/* Other filters row */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-2">
            <div>
              <label className="text-sm font-medium text-slate-700 block mb-1">Registration</label>
              <select
                value={registrationIdFilter}
                onChange={(event) => setRegistrationIdFilter(event.target.value)}
                className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
              >
                <option value="">All Registrations</option>
                {registrationOptions.map((option) => (
                  <option key={option.registration_id} value={option.registration_id}>
                    {option.name ?? "Unnamed Registration"}
                    {option.year ? ` (${option.year})` : ""}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700 block mb-1">Full Name</label>
              <input
                type="text"
                value={fullNameFilter}
                onChange={(event) => setFullNameFilter(event.target.value)}
                placeholder="Search by full name"
                className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700 block mb-1">Payment Status</label>
              <select
                value={payStatusFilter}
                onChange={(event) => setPayStatusFilter(event.target.value as "all" | "yes" | "no")}
                className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
              >
                <option value="all">All</option>
                <option value="yes">Yes</option>
                <option value="no">No</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700 block mb-1">Status</label>
              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
                className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
              >
                <option value="submitted">Submitted</option>
                <option value="all">All</option>
                <option value="draft">Draft</option>
                <option value="approved">Approved</option>
                <option value="payment pending">Payment Pending</option>
                <option value="under verification">Under Verification</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
          </div>
          {/* Date filters row */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-2 mb-2">
            <div />
            <div>
              <label className="text-sm font-medium text-slate-700 block mb-1">From Date (Submit Date)</label>
              <input
                type="date"
                value={fromDate}
                onChange={e => setFromDate(e.target.value)}
                className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700 block mb-1">To Date (Submit Date)</label>
              <input
                type="date"
                value={toDate}
                onChange={e => setToDate(e.target.value)}
                className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
              />
            </div>
            <div className="flex items-end h-full">
              <Button type="button" className="w-full" onClick={loadReportRows}>
                Refresh
              </Button>
            </div>
            <div />
            <div />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="px-4 py-3 font-semibold">Registration</th>
                <th className="px-4 py-3 font-semibold">Year</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Full Name</th>
                <th className="px-4 py-3 font-semibold">Pay Status</th>
                <th className="px-4 py-3 font-semibold">DOB</th>
                <th className="px-4 py-3 font-semibold">Birth Place</th>
                <th className="px-4 py-3 font-semibold">Aadhar</th>
                <th className="px-4 py-3 font-semibold">APAR</th>
                <th className="px-4 py-3 font-semibold">Blood</th>
                <th className="px-4 py-3 font-semibold">Gender</th>
                <th className="px-4 py-3 font-semibold">Mobile</th>
                <th className="px-4 py-3 font-semibold">Email</th>
                <th className="px-4 py-3 font-semibold">Mother Tongue</th>
                <th className="px-4 py-3 font-semibold">Religion</th>
                <th className="px-4 py-3 font-semibold">Caste</th>
                <th className="px-4 py-3 font-semibold">Category</th>
                <th className="px-4 py-3 font-semibold">NSS</th>
                <th className="px-4 py-3 font-semibold">Differently Abled</th>
                <th className="px-4 py-3 font-semibold">Submit Date</th>
                <th className="px-4 py-3 font-semibold">Caste Certificate</th>
                <th className="px-4 py-3 font-semibold">Disability Certificate</th>
                <th className="px-4 py-3 font-semibold">Marksheets</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr>
                  <td className="px-4 py-4 text-slate-500" colSpan={21}>
                    Loading admissions report...
                  </td>
                </tr>
              ) : rows.length === 0 ? (
                <tr>
                  <td className="px-4 py-4 text-slate-500" colSpan={21}>
                    No records found for selected filters.
                  </td>
                </tr>
              ) : (
                rows.map((row, index) => (
                  <tr key={`${row.registration_id ?? "reg"}-${row.full_name ?? "name"}-${index}`} className="hover:bg-slate-50 transition">
                    <td className="px-4 py-3 text-slate-700">{row.name ?? "-"}</td>
                    <td className="px-4 py-3 text-slate-700">{row.year ?? "-"}</td>
                    <td className="px-4 py-3 text-slate-700">
                      {row.id ? (
                        <button
                          type="button"
                          onClick={() => handleOpenStatusDialog(row)}
                          className="text-blue-700 hover:text-blue-900 hover:underline"
                        >
                          {row.status ?? "-"}
                        </button>
                      ) : (
                        row.status ?? "-"
                      )}
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      {row.id ? (
                        <button
                          type="button"
                          onClick={() => navigate(`/app/${row.id}`)}
                          className="text-blue-700 hover:text-blue-900 hover:underline"
                        >
                          {row.full_name ?? "-"}
                        </button>
                      ) : (
                        row.full_name ?? "-"
                      )}
                    </td>
                    <td className="px-4 py-3 text-slate-700">{row.paystatus === null ? "-" : row.paystatus ? "Yes" : "No"}</td>
                    <td className="px-4 py-3 text-slate-700">{formatDate(row.dob)}</td>
                    <td className="px-4 py-3 text-slate-700">{row.birthplace ?? "-"}</td>
                    <td className="px-4 py-3 text-slate-700">{row.aadhar ?? "-"}</td>
                    <td className="px-4 py-3 text-slate-700">{row.apar ?? "-"}</td>
                    <td className="px-4 py-3 text-slate-700">{row.blood ?? "-"}</td>
                    <td className="px-4 py-3 text-slate-700">{row.gender ?? "-"}</td>
                    <td className="px-4 py-3 text-slate-700">{row.mobile ?? "-"}</td>
                    <td className="px-4 py-3 text-slate-700">{row.email ?? "-"}</td>
                    <td className="px-4 py-3 text-slate-700">{row.mothertongue ?? "-"}</td>
                    <td className="px-4 py-3 text-slate-700">{row.religion ?? "-"}</td>
                    <td className="px-4 py-3 text-slate-700">{row.caste ?? "-"}</td>
                    <td className="px-4 py-3 text-slate-700">{row.category ?? "-"}</td>
                    <td className="px-4 py-3 text-slate-700">{row.nss ?? "-"}</td>
                    <td className="px-4 py-3 text-slate-700">{formatDiffabled(row.diffabled, row.distype)}</td>
                    <td className="px-4 py-3 text-slate-700">{formatDate(row.submitdate)}</td>
                    <td className="px-4 py-3 text-slate-700">
                      {row.casteurl ? (
                        <a href={row.casteurl} target="_blank" rel="noopener noreferrer" className="text-blue-700 hover:underline">View</a>
                      ) : "-"}
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      {row.discerturl ? (
                        <a href={row.discerturl} target="_blank" rel="noopener noreferrer" className="text-blue-700 hover:underline">View</a>
                      ) : "-"}
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      {row.id && (marksheetsByApplicationId[row.id] ?? []).length > 0
                        ? (marksheetsByApplicationId[row.id] ?? []).map((item, itemIndex) => (
                            <span key={`${row.id}-${item.courseLabel}-${itemIndex}`}>
                              {itemIndex > 0 ? ", " : ""}
                              <a
                                href={item.marksheetUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-blue-700 hover:underline"
                              >
                                {item.courseLabel}
                              </a>
                            </span>
                          ))
                        : "-"}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <Dialog open={isStatusDialogOpen} onOpenChange={setIsStatusDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Update Application Status</DialogTitle>
              <DialogDescription>
                {statusRow?.full_name ? `Update status for ${statusRow.full_name}.` : "Update status for selected application."}
              </DialogDescription>
            </DialogHeader>

            <div className="grid gap-2 py-2">
              <label className="text-sm font-medium text-slate-700" htmlFor="report-status-select">
                Status
              </label>
              <select
                id="report-status-select"
                value={selectedStatusId}
                onChange={(event) => setSelectedStatusId(event.target.value)}
                className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
              >
                <option value="">Select status</option>
                {appStatusOptions.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.name}
                  </option>
                ))}
              </select>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setIsStatusDialogOpen(false);
                  setStatusRow(null);
                  setSelectedStatusId("");
                }}
                disabled={isUpdatingStatus}
              >
                Cancel
              </Button>
              <Button type="button" onClick={handleUpdateStatus} disabled={isUpdatingStatus}>
                {isUpdatingStatus ? "Updating..." : "Update Status"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
};

export default AdmissionsReport;
