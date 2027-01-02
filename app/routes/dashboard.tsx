import { useEffect, useState, useMemo } from "react";
import { Link, useNavigate } from "react-router";
import {
  FileText,
  Send,
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  Download,
  Trash2,
  Search,
  Eye,
  RefreshCw,
  Plus,
  AlertCircle,
  Inbox,
  Share2,
  ChevronRight,
  ChevronDown,
  Layers,
  Sparkles,
  BarChart2,
  GripVertical,
  Settings,
  MoreVertical,
  Star,
  Pencil,
  PanelLeft,
  Home,
  LayoutDashboard,
  LayoutFreeform,
  Form,
  LifeBuoy,
  LogOut,
  UserCircle,
} from "lucide-react";
import makeFormLogo from "~/assests/makeForm_indigo_logo.png";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import toast, { Toaster } from "react-hot-toast";
import Header from "~/src/components/Headers";
import { Button } from "~/src/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "~/src/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "~/src/components/ui/dropdown-menu";
import {
  fetchDashboardStats,
  fetchFormResponses,
  deleteFormResponse,
  publishForm,
  closeForm,
  downloadAuthenticatedUpload,
  type DashboardStatsResponse,
  type FormStatsSummary,
  type FormResponseItem,
} from "~/src/services/forms";

export function meta() {
  return [
    { title: "Admin Dashboard | makeForm" },
    {
      name: "description",
      content:
        "Monitor form creations, submissions analytics, and explore response data.",
    },
  ];
}

export default function Dashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState<{
    id?: string;
    name: string;
    email: string;
  } | null>(null);
  const [stats, setStats] = useState<DashboardStatsResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [activeTab, setActiveTab] = useState<
    "overview" | "forms" | "submissions"
  >("overview");
  const [timeRange, setTimeRange] = useState<
    "12m" | "6m" | "3m" | "30d" | "7d"
  >("12m");

  // Selected form for viewing submission data
  const [selectedForm, setSelectedForm] = useState<FormStatsSummary | null>(
    null,
  );
  const [formResponses, setFormResponses] = useState<FormResponseItem[]>([]);
  const [isLoadingResponses, setIsLoadingResponses] = useState(false);
  const [expandedResponseId, setExpandedResponseId] = useState<string | null>(
    null,
  );
  const [isSidebarPinned, setIsSidebarPinned] = useState(false);
  const isSidebarExpanded = isSidebarPinned;
  const [starredFormIds, setStarredFormIds] = useState<string[]>([]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("makeform_starred_forms");
      if (saved) setStarredFormIds(JSON.parse(saved));
    } catch {
      // ignore storage errors
    }
  }, []);

  const handleToggleStar = (formId: string) => {
    setStarredFormIds((prev) => {
      const next = prev.includes(formId)
        ? prev.filter((id) => id !== formId)
        : [...prev, formId];
      try {
        localStorage.setItem("makeform_starred_forms", JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      toast.success(
        prev.includes(formId) ? "Removed from starred" : "Added to starred",
      );
      return next;
    });
  };

  // Check auth and load data
  useEffect(() => {
    const rawUser = localStorage.getItem("user");
    const token = localStorage.getItem("token");
    if (!token || !rawUser) {
      setUser(null);
      setIsLoading(false);
      return;
    }

    try {
      const parsed = JSON.parse(rawUser);
      setUser(parsed);
    } catch {
      setUser(null);
    }

    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    setIsRefreshing(true);
    setLoadError(null);
    try {
      const data = await fetchDashboardStats();
      setStats(data);
    } catch (err: any) {
      if (err?.statusCode === 401) {
        setUser(null);
        setStats(null);
        setLoadError("Your session has expired. Please sign in again.");
      } else {
        setLoadError(
          err?.message ||
          "Unable to load your forms and submissions from the server.",
        );
      }
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  // When a user selects a form to see its submission data
  const handleSelectForm = async (form: FormStatsSummary) => {
    setSelectedForm(form);
    setActiveTab("submissions");
    setIsLoadingResponses(true);
    setExpandedResponseId(null);
    try {
      const res = await fetchFormResponses(form.id);
      setFormResponses(res.responses);
    } catch (err: any) {
      toast.error(err?.message || "Failed to load submissions for this form");
      setFormResponses([]);
    } finally {
      setIsLoadingResponses(false);
    }
  };

  const getPublicUrl = (formItem: FormStatsSummary) => {
    const adminId = formItem.userId || user?.id;
    return adminId
      ? `${window.location.origin}/form/${adminId}/${formItem.slug}`
      : `${window.location.origin}/form/${formItem.slug}`;
  };

  const handleCopyLink = (formItem: FormStatsSummary) => {
    const publicUrl = getPublicUrl(formItem);
    navigator.clipboard.writeText(publicUrl);
    toast.success("Public link with your unique Admin ID copied to clipboard!");
  };

  const handleToggleStatus = async (form: FormStatsSummary) => {
    try {
      if (form.status === "PUBLISHED") {
        await closeForm(form.id);
        toast.success(`Form "${form.title}" is now closed.`);
      } else {
        await publishForm(form.id);
        toast.success(`Form "${form.title}" is now published.`);
      }
      loadDashboard();
      if (selectedForm?.id === form.id) {
        setSelectedForm((prev) =>
          prev
            ? {
              ...prev,
              status: prev.status === "PUBLISHED" ? "CLOSED" : "PUBLISHED",
            }
            : null,
        );
      }
    } catch (err: any) {
      toast.error(err?.message || "Failed to change form status");
    }
  };

  const handleDeleteResponse = async (responseId: string) => {
    if (!selectedForm) return;
    if (
      !confirm("Are you sure you want to permanently delete this submission?")
    )
      return;

    try {
      await deleteFormResponse(selectedForm.id, responseId);
      toast.success("Submission deleted successfully");
      setFormResponses((prev) => prev.filter((r) => r.id !== responseId));
      // Refresh stats counters
      loadDashboard();
    } catch (err: any) {
      toast.error(err?.message || "Failed to delete submission");
    }
  };

  const handleExportCSV = () => {
    if (!selectedForm || formResponses.length === 0) {
      toast.error("No submissions to export");
      return;
    }

    // Collect all unique field labels across submissions
    const fieldLabels = Array.from(
      new Set(
        formResponses.flatMap((r) =>
          r.answers.map((a) => a.field?.label || a.fieldId),
        ),
      ),
    );

    const headers = ["Submission ID", "Submitted At", ...fieldLabels];
    const rows = formResponses.map((r) => {
      const answerMap = new Map<string, string>();
      r.answers.forEach((a) => {
        const key = a.field?.label || a.fieldId;
        const val =
          typeof a.value === "object"
            ? JSON.stringify(a.value)
            : String(a.value ?? "");
        answerMap.set(key, `"${val.replace(/"/g, '""')}"`);
      });

      return [
        `"${r.id}"`,
        `"${new Date(r.submittedAt).toLocaleString()}"`,
        ...fieldLabels.map((lbl) => answerMap.get(lbl) || '""'),
      ].join(",");
    });

    const csvContent =
      "data:text/csv;charset=utf-8," + [headers.join(","), ...rows].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `${selectedForm.slug}-submissions.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Submissions exported as CSV!");
  };

  // Filtered forms based on search and status
  const filteredForms = useMemo(() => {
    if (!stats?.forms) return [];
    return stats.forms.filter((form) => {
      const matchesSearch =
        form.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        form.slug.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (form.description &&
          form.description.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesStatus =
        statusFilter === "ALL" || form.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [stats?.forms, searchQuery, statusFilter]);

  // Aggregate recentSubmissions into time-series buckets for the history AreaChart
  const submissionHistoryData = useMemo(() => {
    const submissions = stats?.recentSubmissions ?? [];
    const now = new Date();
    const buckets: Array<{
      key: string;
      label: string;
      fullLabel: string;
      submissions: number;
    }> = [];

    if (timeRange === "7d" || timeRange === "30d") {
      const daysCount = timeRange === "7d" ? 7 : 30;
      const start = new Date(now);
      start.setDate(now.getDate() - (daysCount - 1));
      for (let i = 0; i < daysCount; i++) {
        const d = new Date(start);
        d.setDate(start.getDate() + i);
        const key = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
        buckets.push({
          key,
          label: d.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
          }),
          fullLabel: d.toLocaleDateString("en-US", {
            month: "long",
            day: "numeric",
            year: "numeric",
          }),
          submissions: 0,
        });
      }
      submissions.forEach((sub) => {
        const d = new Date(sub.submittedAt);
        if (Number.isNaN(d.getTime())) return;
        const key = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
        const bucket = buckets.find((b) => b.key === key);
        if (bucket) bucket.submissions += 1;
      });
    } else {
      const monthsCount = timeRange === "3m" ? 3 : timeRange === "6m" ? 6 : 12;
      for (let i = monthsCount - 1; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const key = `${d.getFullYear()}-${d.getMonth()}`;
        const shortMonth = d.toLocaleDateString("en-US", { month: "short" });
        const shortYear = String(d.getFullYear()).slice(-2);
        buckets.push({
          key,
          label: `${shortMonth} ${shortYear}`,
          fullLabel: d.toLocaleDateString("en-US", {
            month: "long",
            year: "numeric",
          }),
          submissions: 0,
        });
      }
      submissions.forEach((sub) => {
        const d = new Date(sub.submittedAt);
        if (Number.isNaN(d.getTime())) return;
        const key = `${d.getFullYear()}-${d.getMonth()}`;
        const bucket = buckets.find((b) => b.key === key);
        if (bucket) bucket.submissions += 1;
      });
    }

    return buckets;
  }, [stats?.recentSubmissions, timeRange]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    setStats(null);
    navigate("/sign-in");
  };

  const formsCreatedThisMonth = useMemo(() => {
    const forms = stats?.forms ?? [];
    const now = new Date();
    return forms.filter((form) => {
      const created = new Date(form.createdAt);
      return (
        !Number.isNaN(created.getTime()) &&
        created.getFullYear() === now.getFullYear() &&
        created.getMonth() === now.getMonth()
      );
    }).length;
  }, [stats?.forms]);

  const userInitials = useMemo(() => {
    const name = user?.name?.trim();
    if (!name) return "U";
    return name
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("");
  }, [user?.name]);

  // If user is not signed in
  if (!user && !isLoading) {
    return (
      <div className="dashboard-page min-h-screen min-w-0 bg-surface">
        <Header viewPage="Dashboard" />
        <main className="dashboard-content mx-auto max-w-4xl px-4 py-16 text-center">
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-fixedixed text-on-primary-fixed shadow-[0_4px_12px_rgba(79,70,229,0.15)]">
            <BarChart2 className="size-8" />
          </div>
          <h1 className="text-3xl font-extrabold text-on-surface tracking-tight font-heading">
            Admin Submissions &amp; Analytics Dashboard
          </h1>
          <p className="mx-auto mt-3 max-w-md text-base text-on-surface-variant">
            Sign in to your makeForm administrator account to track form
            creation metrics, monitor live submission counts, and inspect
            respondent entries.
          </p>
          <div className="mx-auto mt-8 flex w-full max-w-xs flex-col items-stretch justify-center gap-3 sm:max-w-none sm:flex-row sm:items-center sm:gap-4">
            <Button
              asChild
              className="w-full bg-primary px-6 py-5 text-white shadow-[0_4px_14px_0_rgba(79,70,229,0.35)] hover:bg-primary-container sm:w-auto"
            >
              <Link to="/sign-in">Sign In to Dashboard</Link>
            </Button>
            <Button
              asChild
              variant="outline"
              className="w-full border-surface-container-highest px-6 py-5 hover:bg-surface-container-low sm:w-auto"
            >
              <Link to="/create-account">Create Account</Link>
            </Button>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="dashboard-page min-h-screen min-w-0 bg-surface text-on-surface">
      <Toaster position="top-right" />

      <div className="flex min-h-screen">
        {/* Full-Height Desktop Sidebar */}
        <aside
          aria-label="Dashboard navigation"
          className={`sticky top-0 z-30 hidden h-screen shrink-0 flex-col border-r border-surface-container-highest bg-background shadow-[4px_0_24px_rgba(25,28,29,0.04)] transition-[width] duration-300 ease-in-out md:flex overflow-hidden ${isSidebarExpanded ? "w-64" : "w-16"
            }`}
        >
          {/* Top Logo + Panel Toggle */}
          <div className="flex items-center justify-between h-16 shrink-0 gap-2 border-b border-surface-container-low px-3">

            {isSidebarExpanded && (
              <Link
                to="/"
                className="flex min-w-0 items-center gap-2.5 overflow-hidden"
                title="makeForm"
              >
                <img
                  src={makeFormLogo}
                  alt="makeForm"
                  className="h-28 w-28 shrink-0 rounded-lg object-contain"
                />
              </Link>
            )}
            <Button
              type="button"
              onClick={() => {
                setIsSidebarPinned((prev) => !prev);
              }}
              title={isSidebarPinned ? "Collapse sidebar" : "Pin sidebar open"}
              aria-label={
                isSidebarPinned ? "Collapse sidebar" : "Pin sidebar open"
              }
              className={`inline-flex size-8 shrink-0 items-center justify-center rounded-lg border transition-colors cursor-pointer ${isSidebarPinned
                ? "border-transparent hover:text-surface"
                : "border-primary/30 bg-surface-container text-primary hover:text-surface"
                }`}
            >
              <PanelLeft className="size-4" />
            </Button>
          </div>

          {/* Scrollable Navigation */}
          <div className="flex-1 px-2.5 py-4 space-y-5">
            {/* App Routes */}
            <nav className="flex flex-col gap-1" aria-label="Main routes">
              {isSidebarExpanded && (
                <p className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-wider text-outline">
                  Navigation
                </p>
              )}
              {(
                [
                  { label: "Home", to: "/", Icon: Home, active: false },
                  {
                    label: "Templates",
                    to: "/templates",
                    Icon: Form,
                    active: false,
                  },
                  // { label: "Dashboard", to: "/dashboard", Icon: LayoutDashboard, active: true },
                  {
                    label: "Form Builder",
                    to: "/form-builder",
                    Icon: LayoutFreeform,
                    active: false,
                  },
                ] as const
              ).map(({ label, to, Icon, active }) => (
                <Link
                  key={to}
                  to={to}
                  title={label}
                  className={`flex h-8 w-full items-center gap-3 rounded-lg px-3 text-sm font-medium whitespace-nowrap transition-colors ${active
                    ? "bg-primary-fixed/60 text-primary font-semibold border-l-4 border-primary-container"
                    : "border-l-4 border-transparent text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface"
                    }`}
                >
                  <Icon className="size-4 shrink-0" />
                  {isSidebarExpanded && (
                    <span className="truncate">{label}</span>
                  )}
                </Link>
              ))}
            </nav>

            <div className="border-t border-surface-container-low" />

            {/* Dashboard Views */}
            <nav className="flex flex-col gap-1" aria-label="Dashboard views">
              {isSidebarExpanded && (
                <p className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-wider text-outline">
                  Workspace
                </p>
              )}
              {(
                [
                  { id: "overview", label: "Overview", icon: BarChart2 },
                  { id: "forms", label: "View All Forms", icon: FileText },
                  { id: "submissions", label: "Submissions", icon: Inbox },
                ] as const
              ).map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  title={label}
                  className={`flex h-8 w-full items-center gap-3 rounded-xl px-3 text-left text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${activeTab === id
                    ? "bg-primary-fixed/60 text-primary font-semibold border-l-4 border-primary-container"
                    : "border-l-4 border-transparent text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface"
                    }`}
                >
                  <Icon className="size-4 shrink-0" />
                  {isSidebarExpanded && (
                    <span className="truncate">{label}</span>
                  )}
                </button>
              ))}
            </nav>
          </div>

          {/* Bottom Help, Monthly Usage & User Profile */}
          <div className="shrink-0 border-t border-surface-container-low p-2.5 space-y-2.5">
            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => toast("Help & Support coming soon")}
                title="Help & Support"
                className="flex h-10 w-full items-center justify-between gap-2.5 rounded-lg px-3 text-left text-xs font-medium text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface transition-colors cursor-pointer"
              >
                {/* <LifeBuoy className="size-4 shrink-0" /> */}

                {isSidebarExpanded && <span className="flex items-center gap-2">
                  <LifeBuoy className="size-4 shrink-0" />
                  Help &amp; Support
                  <ChevronRight className="size-4 shrink-0" />
                </span>}
              </button>

              {isSidebarExpanded && (
                <div className="rounded-xl border border-surface-container-highest bg-surface/50 px-3 py-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-on-surface-variant font-medium">
                      This month
                    </span>
                    <span className="font-semibold text-on-surface">
                      {formsCreatedThisMonth}
                      <span className="text-outline font-normal">/250</span>
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-surface-container-highest">
                    <div
                      className="h-full rounded-full bg-primary transition-[width] duration-300"
                      style={{
                        width: `${Math.min(100, Math.max(formsCreatedThisMonth > 0 ? 4 : 0, (formsCreatedThisMonth / 250) * 100))}%`,
                      }}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* User Profile Row + 3-dot Menu */}
            <div
              className={`flex items-center gap-2.5 rounded-xl px-1.5 py-1.5 ${isSidebarExpanded ? "justify-between" : "justify-center"}`}
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <div className="flex size-9 shrink-0 items-center justify-center max-w-40 truncate text-sm font-semibold capitalize rounded-full bg-black p-1.5 text-white dark:bg-primary">
                  {userInitials}
                </div>
                {isSidebarExpanded && (
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-on-surface capitalize">
                      {user?.name || "User"}
                    </p>
                    <p className="truncate text-[11px] text-on-surface-variant">
                      {user?.email || ""}
                    </p>
                  </div>
                )}
              </div>

              {isSidebarExpanded && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button
                      type="button"
                      aria-label="User account menu"
                      className="inline-flex size-7 shrink-0 items-center justify-center rounded-lg text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface transition-colors cursor-pointer"
                    >
                      <MoreVertical className="size-4" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent
                    side="top"
                    align="end"
                    className="w-56 rounded-xl border border-surface-container-highest bg-card p-1.5 shadow-lg"
                  >
                    <div className="flex items-center gap-2.5 px-2.5 py-2">
                      <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary-fixed text-xs font-bold text-primary">
                        {userInitials}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold text-on-surface capitalize">
                          {user?.name || "User"}
                        </p>
                        <p className="truncate text-[11px] text-on-surface-variant">
                          {user?.email || ""}
                        </p>
                      </div>
                    </div>
                    <DropdownMenuSeparator className="my-1 bg-surface-container-low" />
                    <DropdownMenuItem
                      onClick={() => toast("My Profile coming soon")}
                      className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium text-on-surface"
                    >
                      <UserCircle className="size-4 text-on-surface-variant" />
                      My Profile
                    </DropdownMenuItem>
                    <DropdownMenuSeparator className="my-1 bg-surface-container-low" />
                    <DropdownMenuItem
                      onClick={handleLogout}
                      className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium text-on-surface focus:bg-red-50 focus:text-red-600"
                    >
                      <LogOut className="size-4 text-on-surface-variant" />
                      Log out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </div>
          </div>
        </aside>

        <main className="dashboard-content min-w-0 flex-1 mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          {loadError && (
            <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
              <div className="flex items-center gap-2">
                <AlertCircle className="size-4 shrink-0 text-red-600" />
                <span>{loadError}</span>
              </div>
              <Button
                size="sm"
                variant="outline"
                onClick={loadDashboard}
                disabled={isRefreshing}
                className="border-error bg-error-container text-on-error-container hover:bg-error/20"
              >
                <RefreshCw
                  className={`mr-1.5 size-3.5 ${isRefreshing ? "animate-spin" : ""}`}
                />
                Retry
              </Button>
            </div>
          )}
          {/* Top Header & Actions */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-surface-container-highest pb-6">
            <div>
              {/* <div className="flex items-center gap-2">
                <span className="rounded-md bg-primary-fixed px-2.5 py-0.5 text-xs font-semibold text-on-primary-fixed border border-primary-fixed-dim">
                  Admin Console
                </span>
                <span className="text-xs text-on-surface-variant">
                  Live Data
                </span>
              </div> */}
              <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold text-on-surface tracking-tight font-heading">
                {activeTab === "overview"
                  ? "Submissions & Forms Dashboard"
                  : activeTab === "forms"
                    ? "Forms"
                    : "Submissions Explorer"}
              </h1>
              <p className="text-sm text-on-surface-variant">
                Welcome back,{" "}
                <span className="font-semibold capitalize text-on-surface">
                  {user?.name}
                </span>
                . Manage your forms and inspect incoming submissions.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={loadDashboard}
                disabled={isRefreshing}
                className="gap-1.5 border-surface-container-highest bg-card text-on-surface hover:bg-surface-container-low shadow-xs"
              >
                <RefreshCw
                  className={`size-3.5 ${isRefreshing ? "animate-spin" : ""}`}
                />
                Refresh
              </Button>

              <Button
                asChild
                size="sm"
                className="gap-1.5 bg-primary hover:bg-primary-container text-white shadow-[0_4px_14px_0_rgba(79,70,229,0.3)]"
              >
                <Link to="/form-builder">
                  <Plus className="size-4" />
                  Create New Form
                </Link>
              </Button>
            </div>
          </div>

          <div className="mt-6 space-y-6">
            <div className="grid grid-cols-3 gap-2 md:hidden">
              {(
                [
                  { id: "overview", label: "Overview", icon: BarChart2 },
                  { id: "forms", label: "Forms", icon: FileText },
                  { id: "submissions", label: "Submissions", icon: Inbox },
                ] as const
              ).map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  className={`flex min-h-11 items-center justify-center gap-1.5 rounded-lg border text-xs font-semibold transition-colors ${activeTab === id
                    ? "border-primary bg-primary text-white"
                    : "border-surface-container-highest bg-card text-on-surface-variant"
                    }`}
                >
                  <Icon className="size-3.5" />
                  {label}
                </button>
              ))}
            </div>

            {activeTab === "overview" && (
              <>
                {/* 4 Overview Metric Cards */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {/* Total Forms Created */}
                  <Card className="border-surface-container-highest bg-card shadow-DEFAULT hover:shadow-floating transition-all p-2 rounded-xl">
                    <CardHeader className="flex flex-row items-center justify-between">
                      <CardTitle className="text-base font-semibold text-on-surface">
                        Total Forms Created
                      </CardTitle>
                      <div className="rounded-lg bg-primary-fixed p-2 text-primary">
                        <FileText className="size-5" />
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="text-3xl font-extrabold text-on-surface font-heading">
                        {stats?.totalForms ?? 0}
                      </div>
                      <p className="my-1 text-xs text-on-surface-variant">
                        Created in your workspace
                      </p>
                    </CardContent>
                  </Card>

                  {/* Total Submissions Received */}
                  <Card className="border-surface-container-highest bg-card shadow-DEFAULT hover:shadow-floating transition-all p-2 rounded-xl">
                    <CardHeader className="flex flex-row items-center justify-between">
                      <CardTitle className="text-base font-semibold text-on-surface">
                        Total Submissions
                      </CardTitle>
                      <div className="rounded-lg bg-secondary-fixed p-2 text-secondary">
                        <Send className="size-5" />
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="text-3xl font-extrabold text-primary font-heading">
                        {stats?.totalSubmissions ?? 0}
                      </div>
                      <p className="my-1 text-xs text-on-surface-variant">
                        Responses recorded across all forms
                      </p>
                    </CardContent>
                  </Card>

                  {/* Active / Published Forms */}
                  <Card className="border-surface-container-highest bg-card shadow-DEFAULT hover:shadow-floating transition-all p-2 rounded-xl">
                    <CardHeader className="flex flex-row items-center justify-between">
                      <CardTitle className="text-base font-semibold text-on-surface">
                        Active Forms
                      </CardTitle>
                      <div className="rounded-lg bg-primary-fixed p-2 text-on-primary-fixed">
                        <CheckCircle2 className="size-5" />
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="text-3xl font-extrabold text-on-primary-fixed font-heading">
                        {stats?.formsByStatus.published ?? 0}
                      </div>
                      <p className="my-1 text-xs text-on-surface-variant">
                        {stats?.formsByStatus.draft ?? 0} draft &bull;{" "}
                        {stats?.formsByStatus.closed ?? 0} closed
                      </p>
                    </CardContent>
                  </Card>

                  {/* Submission Rate / Avg */}
                  <Card className="border-surface-container-highest bg-card shadow-DEFAULT hover:shadow-floating transition-all p-2 rounded-xl">
                    <CardHeader className="flex flex-row items-center justify-between">
                      <CardTitle className="text-base font-semibold text-on-surface">
                        Avg Submissions
                      </CardTitle>
                      <div className="rounded-lg bg-surface-container p-2 text-on-surface">
                        <Sparkles className="size-5" />
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="text-3xl font-extrabold text-on-surface font-heading">
                        {stats && stats.totalForms > 0
                          ? (stats.totalSubmissions / stats.totalForms).toFixed(
                            1,
                          )
                          : "0.0"}
                      </div>
                      <p className="mt-1 text-xs text-on-surface-variant">
                        Average engagement per form
                      </p>
                    </CardContent>
                  </Card>
                </div>

                <Card className="border-surface-container-highest bg-card shadow-DEFAULT rounded-xl overflow-hidden">
                  <CardHeader className="flex flex-row items-center justify-between gap-4 border-b border-surface-container-low pb-4">
                    <div>
                      <CardTitle className="text-base font-bold text-on-surface font-heading">
                        Form Submission History
                      </CardTitle>
                      <CardDescription className="text-xs text-on-surface-variant">
                        Showing submissions for the{" "}
                        {timeRange === "12m"
                          ? "last 12 months"
                          : timeRange === "6m"
                            ? "last 6 months"
                            : timeRange === "3m"
                              ? "last 3 months"
                              : timeRange === "30d"
                                ? "last 30 days"
                                : "last 7 days"}
                      </CardDescription>
                    </div>

                    <div className="relative shrink-0 hidden md:flex">
                      <select
                        aria-label="Select submission history time range"
                        value={timeRange}
                        onChange={(e) =>
                          setTimeRange(
                            e.target.value as
                            | "12m"
                            | "6m"
                            | "3m"
                            | "30d"
                            | "7d",
                          )
                        }
                        className="appearance-none rounded-lg border border-surface-container-highest bg-card py-1.5 pl-3 pr-8 text-xs font-medium text-on-surface shadow-xs focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 cursor-pointer"
                      >
                        <option value="12m">Last 12 months</option>
                        <option value="6m">Last 6 months</option>
                        <option value="3m">Last 3 months</option>
                        <option value="30d">Last 30 days</option>
                        <option value="7d">Last 7 days</option>
                      </select>
                      <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 size-3.5 -translate-y-1/2 text-outline" />
                    </div>
                  </CardHeader>
                  <CardContent className="px-4 pt-6 pb-5">
                    <div className="h-72 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart
                          data={submissionHistoryData}
                          margin={{ top: 16, right: 16, left: 16, bottom: 8 }}
                        >
                          <defs>
                            <linearGradient
                              id="submissionsAreaFill"
                              x1="0"
                              y1="0"
                              x2="0"
                              y2="1"
                            >
                              <stop
                                offset="0%"
                                stopColor="#3525cd"
                                stopOpacity={0.28}
                              />
                              <stop
                                offset="100%"
                                stopColor="#3525cd"
                                stopOpacity={0.0}
                              />
                            </linearGradient>
                          </defs>
                          <CartesianGrid vertical={false} stroke="#eceef2" />
                          <XAxis
                            dataKey="label"
                            tick={{ fontSize: 12, fill: "#6b7280" }}
                            axisLine={false}
                            tickLine={false}
                            dy={10}
                            minTickGap={timeRange === "30d" ? 28 : 12}
                          />
                          <YAxis
                            hide
                            allowDecimals={false}
                            domain={[0, (max: number) => Math.max(max, 1)]}
                          />
                          <Tooltip
                            cursor={{ stroke: "#e5e7eb", strokeWidth: 1 }}
                            content={({ active, payload }) => {
                              if (!active || !payload?.length) return null;
                              const item = payload[0].payload as {
                                fullLabel: string;
                                submissions: number;
                              };
                              return (
                                <div className="rounded-xl border border-surface-container-highest bg-card px-3.5 py-2.5 text-xs shadow-[0_8px_24px_rgba(25,28,29,0.12)]">
                                  <p className="font-bold text-on-surface">
                                    {item.fullLabel}
                                  </p>
                                  <div className="mt-1.5 flex items-center justify-between gap-4">
                                    <span className="flex items-center gap-1.5 text-on-surface-variant">
                                      <span className="inline-block size-2.5 rounded-[3px] bg-primary" />
                                      Submissions
                                    </span>
                                    <span className="font-bold text-on-surface">
                                      {item.submissions}
                                    </span>
                                  </div>
                                </div>
                              );
                            }}
                          />
                          <Area
                            type="monotone"
                            dataKey="submissions"
                            stroke="#3525cd"
                            strokeWidth={2}
                            fill="url(#submissionsAreaFill)"
                            dot={false}
                            activeDot={{
                              r: 5,
                              fill: "#3525cd",
                              stroke: "#ffffff",
                              strokeWidth: 2,
                            }}
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>
              </>
            )}

            {activeTab === "forms" && (
              <div className="space-y-4">
                <div className="space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-card p-4 rounded-xl border border-surface-container-highest shadow-[0_2px_4px_0_rgba(25,28,29,0.04)]">
                    <div className="relative flex-1">
                      <Search className="absolute left-3 top-2.5 size-4 text-outline" />
                      <input
                        type="text"
                        placeholder="Search forms by title, slug..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full rounded-lg border border-surface-container-highest bg-surface py-2 pl-9 pr-4 text-xs text-on-surface placeholder-outline focus:border-primary-container focus:outline-none focus:ring-2 focus:ring-primary-container/20"
                      />
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-xs font-medium text-on-surface-variant">
                        Status:
                      </span>
                      <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="rounded-lg border border-surface-container-highest bg-surface px-2.5 py-1.5 text-xs text-on-surface focus:border-primary-container focus:outline-none focus:ring-2 focus:ring-primary-container/20"
                      >
                        <option value="ALL">
                          All ({stats?.forms.length ?? 0})
                        </option>
                        <option value="PUBLISHED">
                          Published ({stats?.formsByStatus.published ?? 0})
                        </option>
                        <option value="DRAFT">
                          Draft ({stats?.formsByStatus.draft ?? 0})
                        </option>
                        <option value="CLOSED">
                          Closed ({stats?.formsByStatus.closed ?? 0})
                        </option>
                      </select>
                    </div>
                  </div>

                  {/* Forms Table matching design */}
                  {filteredForms.length === 0 ? (
                    <Card className="border-dashed border-surface-container-highest bg-card p-8 text-center rounded-xl shadow-xs">
                      <Inbox className="mx-auto size-10 text-outline mb-2" />
                      <h3 className="text-base font-semibold text-on-surface font-heading">
                        {stats?.forms.length === 0
                          ? "No forms created yet"
                          : "No matching forms found"}
                      </h3>
                      <p className="mt-1 text-xs text-on-surface-variant max-w-sm mx-auto">
                        {stats?.forms.length === 0
                          ? "Get started by creating your first interactive form in the visual form studio."
                          : "Try adjusting your search query or status filter."}
                      </p>
                      {stats?.forms.length === 0 && (
                        <Button
                          asChild
                          size="sm"
                          className="mt-4 bg-primary hover:bg-primary-container text-white shadow-xs"
                        >
                          <Link to="/form-builder">Create Form</Link>
                        </Button>
                      )}
                    </Card>
                  ) : (
                    <div className="overflow-x-auto rounded-2xl border border-surface-container-highest bg-card shadow-[0_2px_8px_rgba(25,28,29,0.03)]">
                      <table className="w-full min-w-195 border-collapse text-left">
                        <thead>
                          <tr className="border-b border-surface-container-highest bg-surface/60 text-xs font-medium text-on-surface-variant">
                            <th className="w-20 py-3.5 pl-4 pr-2" />
                            <th className="py-3.5 px-3 font-medium">
                              Form name
                            </th>
                            <th className="py-3.5 px-3 font-medium">
                              Form URL
                            </th>
                            <th className="py-3.5 px-3 font-medium">Created</th>
                            <th className="py-3.5 px-3 font-medium">
                              Submissions
                            </th>
                            <th className="py-3.5 px-3 font-medium">Status</th>
                            <th className="py-3.5 pl-3 pr-5 text-right font-medium">
                              Actions
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-surface-container-low">
                          {filteredForms.map((form) => {
                            const isStarred = starredFormIds.includes(form.id);
                            const shortUrl = `${form.userId || user?.id ? `${(form.userId || user?.id)?.slice(0, 8)}.../` : ""}${form.slug}`;
                            const statusLabel =
                              form.status === "PUBLISHED"
                                ? "Active"
                                : form.status === "CLOSED"
                                  ? "Closed"
                                  : "Draft";
                            const statusDotClass =
                              form.status === "PUBLISHED"
                                ? "bg-emerald-500"
                                : form.status === "CLOSED"
                                  ? "bg-red-500"
                                  : "bg-slate-400";
                            const statusTextClass =
                              form.status === "PUBLISHED"
                                ? "text-emerald-600"
                                : form.status === "CLOSED"
                                  ? "text-red-600"
                                  : "text-on-surface-variant";

                            return (
                              <tr
                                key={form.id}
                                className="group bg-card transition-colors hover:bg-surface/60"
                              >
                                <td className="py-4 pl-4 pr-2">
                                  <div className="flex items-center gap-2.5">
                                    <GripVertical className="size-4 shrink-0 text-outline-variant" />
                                    <div className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-surface-container-highest bg-surface/50 text-on-surface-variant">
                                      <FileText className="size-4" />
                                    </div>
                                  </div>
                                </td>
                                <td className="py-4 px-3">
                                  <button
                                    type="button"
                                    onClick={() => handleSelectForm(form)}
                                    className="flex items-center gap-1.5 text-left text-sm font-bold text-on-surface hover:text-primary transition-colors cursor-pointer"
                                  >
                                    <span className="truncate max-w-55">
                                      {form.title}
                                    </span>
                                    {isStarred && (
                                      <Star className="size-3.5 shrink-0 fill-amber-400 text-amber-400" />
                                    )}
                                  </button>
                                </td>
                                <td className="py-4 px-3">
                                  <div className="flex items-center gap-2">
                                    <span
                                      className="inline-block max-w-45 truncate rounded-md border border-surface-container-highest bg-surface/60 px-2.5 py-1 font-mono text-xs text-on-surface-variant"
                                      title={getPublicUrl(form)}
                                    >
                                      /{shortUrl}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => handleCopyLink(form)}
                                      title="Copy public form URL"
                                      className="rounded-md p-1 text-on-surface-variant transition-colors hover:bg-surface-container-low hover:text-on-surface cursor-pointer"
                                    >
                                      <Copy className="size-3.5" />
                                    </button>
                                  </div>
                                </td>
                                <td className="py-4 px-3 text-xs text-on-surface-variant whitespace-nowrap">
                                  {new Date(form.createdAt).toLocaleDateString(
                                    "en-US",
                                    {
                                      month: "short",
                                      day: "numeric",
                                      year: "numeric",
                                    },
                                  )}
                                </td>
                                <td className="py-4 px-3 text-sm font-bold text-on-surface">
                                  {form.submissionsCount}
                                </td>
                                <td className="py-4 px-3 whitespace-nowrap">
                                  <span
                                    className={`inline-flex items-center gap-1.5 text-xs font-medium ${statusTextClass}`}
                                  >
                                    <span
                                      className={`size-1.5 rounded-full ${statusDotClass}`}
                                    />
                                    {statusLabel}
                                  </span>
                                </td>
                                <td className="py-4 pl-3 pr-5">
                                  <div className="flex items-center justify-end gap-1.5">
                                    <Link
                                      to={`/form-builder?id=${form.id}`}
                                      className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-on-surface transition-colors hover:bg-surface-container-low"
                                    >
                                      <Settings className="size-3.5" />
                                      Manage
                                    </Link>

                                    <DropdownMenu>
                                      <DropdownMenuTrigger asChild>
                                        <button
                                          type="button"
                                          aria-label={`More actions for ${form.title}`}
                                          className="inline-flex size-8 items-center justify-center rounded-lg text-on-surface-variant transition-colors hover:bg-surface-container-low hover:text-on-surface cursor-pointer"
                                        >
                                          <MoreVertical className="size-4" />
                                        </button>
                                      </DropdownMenuTrigger>
                                      <DropdownMenuContent
                                        align="end"
                                        className="w-40 rounded-xl border border-surface-container-highest bg-card p-1 shadow-lg"
                                      >
                                        <DropdownMenuItem
                                          onClick={() =>
                                            handleToggleStar(form.id)
                                          }
                                          className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium text-on-surface"
                                        >
                                          <Star
                                            className={`size-3.5 ${isStarred ? "fill-amber-400 text-amber-400" : "text-on-surface-variant"}`}
                                          />
                                          {isStarred ? "Unstar" : "Star"}
                                        </DropdownMenuItem>
                                        <DropdownMenuSeparator className="my-1 bg-surface-container-low" />
                                        <DropdownMenuItem
                                          onClick={() =>
                                            toast("Rename form coming soon")
                                          }
                                          className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium text-on-surface"
                                        >
                                          <Pencil className="size-3.5 text-on-surface-variant" />
                                          Rename
                                        </DropdownMenuItem>
                                        <DropdownMenuItem
                                          onClick={() =>
                                            toast("Duplicate form coming soon")
                                          }
                                          className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium text-on-surface"
                                        >
                                          <Copy className="size-3.5 text-on-surface-variant" />
                                          Duplicate
                                        </DropdownMenuItem>
                                        <DropdownMenuItem
                                          onClick={() =>
                                            toast("Delete form coming soon")
                                          }
                                          className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium text-red-600 focus:bg-red-50 focus:text-red-600"
                                        >
                                          <Trash2 className="size-3.5 text-red-600" />
                                          Delete
                                        </DropdownMenuItem>
                                      </DropdownMenuContent>
                                    </DropdownMenu>
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Dedicated Submissions Explorer View */}
            {activeTab === "submissions" && (
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-card p-4 rounded-xl border border-surface-container-highest shadow-[0_2px_4px_0_rgba(25,28,29,0.04)]">
                  <div className="flex items-center gap-2 text-xs font-semibold text-on-surface-variant">
                    <FileText className="size-4 text-primary" />
                    <span>Select Form:</span>
                  </div>
                  <select
                    value={selectedForm?.id ?? ""}
                    onChange={(e) => {
                      const match = stats?.forms.find(
                        (f) => f.id === e.target.value,
                      );
                      if (match) handleSelectForm(match);
                    }}
                    className="flex-1 sm:max-w-md rounded-lg border border-surface-container-highest bg-surface px-3 py-2 text-xs font-medium text-on-surface focus:border-primary-container focus:outline-none focus:ring-2 focus:ring-primary-container/20"
                  >
                    <option value="" disabled>
                      Choose a form to inspect submissions...
                    </option>
                    {stats?.forms.map((form) => (
                      <option key={form.id} value={form.id}>
                        {form.title} ({form.submissionsCount})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-4">
                  <Card className="border-surface-container-highest bg-card shadow-[0_10px_25px_-5px_rgba(25,28,29,0.08),0_4px_10px_-3px_rgba(25,28,29,0.04)] overflow-hidden sticky top-20 rounded-xl">
                    <CardHeader className="bg-surface border-b border-surface-container-highest pb-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Inbox className="size-4 text-primary" />
                          <CardTitle className="text-base font-bold text-on-surface font-heading">
                            {selectedForm
                              ? `Submissions: ${selectedForm.title}`
                              : "Submission Data Explorer"}
                          </CardTitle>
                        </div>
                        {selectedForm && formResponses.length > 0 && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={handleExportCSV}
                            className="h-7 text-xs gap-1 border-surface-container-highest bg-card text-on-surface hover:bg-surface-container-low shadow-xs"
                          >
                            <Download className="size-3" />
                            Export CSV
                          </Button>
                        )}
                      </div>
                      <CardDescription className="text-xs text-on-surface-variant">
                        {selectedForm
                          ? `Showing ${formResponses.length} total entries recorded for this form.`
                          : "Select any form from the list to view its complete submission responses."}
                      </CardDescription>
                    </CardHeader>

                    <CardContent className="p-4 max-h-[calc(100vh-220px)] overflow-y-auto space-y-3">
                      {!selectedForm ? (
                        <div className="py-12 text-center">
                          <BarChart2 className="mx-auto size-12 text-outline-variant mb-3" />
                          <p className="text-sm font-semibold text-on-surface">
                            No form selected
                          </p>
                          <p className="mt-1 text-xs text-on-surface-variant max-w-xs mx-auto">
                            Click{" "}
                            <span className="font-semibold text-primary">
                              "View Submissions"
                            </span>{" "}
                            on any form to inspect submitted values, answers,
                            and timestamps.
                          </p>
                        </div>
                      ) : isLoadingResponses ? (
                        <div className="py-12 text-center space-y-2">
                          <RefreshCw className="mx-auto size-6 text-primary animate-spin" />
                          <p className="text-xs text-on-surface-variant">
                            Fetching submission answers...
                          </p>
                        </div>
                      ) : formResponses.length === 0 ? (
                        <div className="py-12 text-center">
                          <Inbox className="mx-auto size-10 text-outline-variant mb-2" />
                          <p className="text-sm font-semibold text-on-surface">
                            No submissions yet
                          </p>
                          <p className="mt-1 text-xs text-on-surface-variant max-w-xs mx-auto">
                            Share the public link of this form with respondents
                            to start capturing answers.
                          </p>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleCopyLink(selectedForm)}
                            className="mt-4 text-xs gap-1 border-surface-container-highest hover:bg-surface-container-low"
                          >
                            <Copy className="size-3" /> Copy Share Link
                          </Button>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {formResponses.map((response, index) => {
                            const isExpanded =
                              expandedResponseId === response.id;
                            return (
                              <div
                                key={response.id}
                                className="rounded-lg border border-surface-container-highest bg-surface p-3 text-xs transition-all hover:border-outline-variant shadow-sm"
                              >
                                <div
                                  className="flex items-center justify-between cursor-pointer"
                                  onClick={() =>
                                    setExpandedResponseId(
                                      isExpanded ? null : response.id,
                                    )
                                  }
                                >
                                  <div className="flex items-center gap-2">
                                    <span className="flex size-5 items-center justify-center rounded-full bg-primary-fixed text-[10px] font-bold text-on-primary-fixed">
                                      #{formResponses.length - index}
                                    </span>
                                    <div>
                                      <p className="font-semibold text-on-surface">
                                        {new Date(
                                          response.submittedAt,
                                        ).toLocaleDateString()}{" "}
                                        at{" "}
                                        {new Date(
                                          response.submittedAt,
                                        ).toLocaleTimeString([], {
                                          hour: "2-digit",
                                          minute: "2-digit",
                                        })}
                                      </p>
                                      <p className="text-[10px] text-outline">
                                        ID: {response.id.slice(0, 10)}... &bull;{" "}
                                        {response.answers.length} answers
                                      </p>
                                    </div>
                                  </div>

                                  <div className="flex items-center gap-1">
                                    <Button
                                      size="icon-sm"
                                      variant="ghost"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleDeleteResponse(response.id);
                                      }}
                                      title="Delete submission"
                                      className="text-outline hover:text-error hover:bg-error-container/40"
                                    >
                                      <Trash2 className="size-3.5" />
                                    </Button>
                                    <div className="text-outline">
                                      {isExpanded ? (
                                        <ChevronDown className="size-4" />
                                      ) : (
                                        <ChevronRight className="size-4" />
                                      )}
                                    </div>
                                  </div>
                                </div>

                                {/* Answers breakdown table */}
                                {isExpanded && (
                                  <div className="mt-3 pt-3 border-t border-surface-container-highest space-y-2">
                                    <p className="text-[11px] font-bold text-primary uppercase tracking-wider">
                                      Respondent Answers
                                    </p>
                                    {response.answers.length === 0 ? (
                                      <p className="text-outline italic">
                                        No answered fields
                                      </p>
                                    ) : (
                                      <div className="space-y-1.5 divide-y divide-surface-container">
                                        {response.answers.map((ans) => {
                                          const val = ans.value;
                                          const fileRefs = Array.isArray(val)
                                            ? val.filter(
                                              (v) =>
                                                v &&
                                                typeof v === "object" &&
                                                "fileId" in v,
                                            )
                                            : val &&
                                              typeof val === "object" &&
                                              "fileId" in val
                                              ? [val]
                                              : [];
                                          return (
                                            <div
                                              key={ans.id || ans.fieldId}
                                              className="pt-1.5 first:pt-0"
                                            >
                                              <p className="font-medium text-on-surface">
                                                {ans.field?.label ||
                                                  `Field (${ans.fieldId})`}
                                              </p>
                                              {fileRefs.length > 0 ? (
                                                <div className="mt-1 space-y-1">
                                                  {fileRefs.map((ref: any) => (
                                                    <div
                                                      key={ref.fileId}
                                                      className="flex items-center justify-between gap-2 rounded bg-card p-1.5 text-on-surface border border-surface-container-highest text-[11px]"
                                                    >
                                                      <span className="truncate font-mono">
                                                        {ref.name} (
                                                        {Math.max(
                                                          1,
                                                          Math.round(
                                                            (ref.size || 0) /
                                                            1024,
                                                          ),
                                                        )}{" "}
                                                        KB)
                                                      </span>
                                                      <button
                                                        type="button"
                                                        onClick={() =>
                                                          downloadAuthenticatedUpload(
                                                            selectedForm!.id,
                                                            ref.fileId,
                                                            ref.name,
                                                          ).catch((err) =>
                                                            toast.error(
                                                              err?.message ||
                                                              "Download failed",
                                                            ),
                                                          )
                                                        }
                                                        className="inline-flex items-center gap-1 rounded bg-primary-fixed px-2 py-0.5 text-[10px] font-semibold text-primary hover:bg-primary-fixed-dim cursor-pointer"
                                                      >
                                                        <Download className="size-3" />
                                                        Download
                                                      </button>
                                                    </div>
                                                  ))}
                                                </div>
                                              ) : (
                                                <p className="mt-0.5 rounded bg-card p-1.5 text-on-surface border border-surface-container-highest font-mono text-[11px] wrap-break-word shadow-xs">
                                                  {val === null ||
                                                    val === undefined ||
                                                    val === ""
                                                    ? "-"
                                                    : Array.isArray(val)
                                                      ? val.join(", ")
                                                      : typeof val === "object"
                                                        ? "start" in val &&
                                                          "end" in val
                                                          ? `${val.start} → ${val.end}`
                                                          : "street" in val ||
                                                            "city" in val ||
                                                            "country" in val
                                                            ? [
                                                              val.street,
                                                              val.city,
                                                              val.state,
                                                              val.postalCode,
                                                              val.country,
                                                            ]
                                                              .filter(Boolean)
                                                              .join(", ")
                                                            : JSON.stringify(
                                                              val,
                                                              null,
                                                              2,
                                                            )
                                                        : String(val)}
                                                </p>
                                              )}
                                            </div>
                                          );
                                        })}
                                      </div>
                                    )}
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </CardContent>
                  </Card>

                  {/* Recent Submissions Feed Across All Forms */}
                  {stats &&
                    stats.recentSubmissions &&
                    stats.recentSubmissions.length > 0 && (
                      <Card className="border-surface-container-highest bg-card shadow-DEFAULT rounded-xl">
                        <CardHeader className="pb-2">
                          <CardTitle className="text-sm font-bold text-on-surface flex items-center gap-1.5 font-heading">
                            <Clock className="size-4 text-primary" />
                            Recent Submissions Activity
                          </CardTitle>
                          <CardDescription className="text-xs text-on-surface-variant">
                            Latest submissions received across all your forms
                          </CardDescription>
                        </CardHeader>
                        <CardContent className="p-4 pt-1 space-y-2">
                          {stats.recentSubmissions.slice(0, 5).map((recent) => (
                            <div
                              key={recent.id}
                              className="flex items-center justify-between py-2 border-b border-surface-container-low last:border-0 text-xs"
                            >
                              <div className="space-y-0.5">
                                <p className="font-semibold text-on-surface">
                                  {recent.formTitle}
                                </p>
                                <p className="text-[10px] text-outline">
                                  {new Date(
                                    recent.submittedAt,
                                  ).toLocaleDateString()}{" "}
                                  &bull; {recent.answers.length} answers
                                </p>
                              </div>
                              <span className="rounded bg-primary-fixed px-2 py-0.5 text-[10px] font-medium text-on-primary-fixed border border-primary-fixed-dim">
                                Received
                              </span>
                            </div>
                          ))}
                        </CardContent>
                      </Card>
                    )}
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
