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
} from "lucide-react";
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
      content: "Monitor form creations, submissions analytics, and explore response data.",
    },
  ];
}

export default function Dashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState<{ id?: string; name: string; email: string } | null>(null);
  const [stats, setStats] = useState<DashboardStatsResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [activeTab, setActiveTab] = useState<"overview" | "forms" | "submissions">("overview");

  // Selected form for viewing submission data
  const [selectedForm, setSelectedForm] = useState<FormStatsSummary | null>(null);
  const [formResponses, setFormResponses] = useState<FormResponseItem[]>([]);
  const [isLoadingResponses, setIsLoadingResponses] = useState(false);
  const [expandedResponseId, setExpandedResponseId] = useState<string | null>(null);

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
          err?.message || "Unable to load your forms and submissions from the server."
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
          prev ? { ...prev, status: prev.status === "PUBLISHED" ? "CLOSED" : "PUBLISHED" } : null
        );
      }
    } catch (err: any) {
      toast.error(err?.message || "Failed to change form status");
    }
  };

  const handleDeleteResponse = async (responseId: string) => {
    if (!selectedForm) return;
    if (!confirm("Are you sure you want to permanently delete this submission?")) return;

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
          r.answers.map((a) => a.field?.label || a.fieldId)
        )
      )
    );

    const headers = ["Submission ID", "Submitted At", ...fieldLabels];
    const rows = formResponses.map((r) => {
      const answerMap = new Map<string, string>();
      r.answers.forEach((a) => {
        const key = a.field?.label || a.fieldId;
        const val = typeof a.value === "object" ? JSON.stringify(a.value) : String(a.value ?? "");
        answerMap.set(key, `"${val.replace(/"/g, '""')}"`);
      });

      return [
        `"${r.id}"`,
        `"${new Date(r.submittedAt).toLocaleString()}"`,
        ...fieldLabels.map((lbl) => answerMap.get(lbl) || '""'),
      ].join(",");
    });

    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows].join("\n");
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
        (form.description && form.description.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesStatus =
        statusFilter === "ALL" || form.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [stats?.forms, searchQuery, statusFilter]);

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
            Sign in to your makeForm administrator account to track form creation metrics, monitor live submission counts, and inspect respondent entries.
          </p>
          <div className="mt-8 flex items-center justify-center gap-4">
            <Button asChild className="bg-black hover:bg-primary text-white px-6 py-5 shadow-[0_4px_14px_0_rgba(79,70,229,0.35)]">
              <Link to="/sign-in">Sign In to Dashboard</Link>
            </Button>
            <Button asChild variant="outline" className="border-surface-container-highest hover:bg-surface-container-low px-6 py-5">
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
      <Header viewPage="Dashboard" />

      <main className="dashboard-content mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {loadError && (
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            <div className="flex items-center gap-2">
              <AlertCircle className="size-4 shrink-0 text-red-600" />
              <span>{loadError}</span>
            </div>
            <Button
              size="sm"
              variant="outline"
              onClick={loadDashboard}
              disabled={isRefreshing}
              className="border-red-300 bg-white text-red-700 hover:bg-red-100"
            >
              <RefreshCw className={`mr-1.5 size-3.5 ${isRefreshing ? "animate-spin" : ""}`} />
              Retry
            </Button>
          </div>
        )}
        {/* Top Header & Actions */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-surface-container-highest pb-6">
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded-md bg-primary-fixed px-2.5 py-0.5 text-xs font-semibold text-on-primary-fixed border border-primary-fixed-dim">
                Admin Console
              </span>
              <span className="text-xs text-on-surface-variant">Live Data</span>
            </div>
            <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold text-on-surface tracking-tight font-heading">
              Submissions &amp; Forms Dashboard
            </h1>
            <p className="text-sm text-on-surface-variant">
              Welcome back, <span className="font-semibold capitalize text-on-surface">{user?.name}</span>. Manage your forms and inspect incoming submissions.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={loadDashboard}
              disabled={isRefreshing}
              className="gap-1.5 border-surface-container-highest bg-white text-on-surface hover:bg-surface-container-low shadow-xs"
            >
              <RefreshCw className={`size-3.5 ${isRefreshing ? "animate-spin" : ""}`} />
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

        <div className="mt-8 flex items-start gap-6">
          <aside className="dashboard-sidebar sticky top-24 hidden w-52 shrink-0 rounded-xl border border-surface-container-highest bg-white p-2 shadow-[0_8px_24px_rgba(25,28,29,0.06)] md:block">
            {([
              { id: "overview", label: "Overview", icon: BarChart2 },
              { id: "forms", label: "Forms", icon: FileText },
              { id: "submissions", label: "Submissions", icon: Inbox },
            ] as const).map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`group flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-semibold transition-all ${
                  activeTab === id
                    ? "bg-primary text-white shadow-sm"
                    : "text-on-surface-variant hover:translate-x-1 hover:bg-primary-fixed hover:text-primary"
                }`}
              >
                <Icon className="size-4 shrink-0 transition-transform duration-200 group-hover:scale-110" />
                <span>{label}</span>
              </button>
            ))}
          </aside>

          <div className="min-w-0 flex-1 space-y-6">
            <div className="grid grid-cols-3 gap-2 md:hidden">
              {([
                { id: "overview", label: "Overview", icon: BarChart2 },
                { id: "forms", label: "Forms", icon: FileText },
                { id: "submissions", label: "Submissions", icon: Inbox },
              ] as const).map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  className={`flex min-h-11 items-center justify-center gap-1.5 rounded-lg border text-xs font-semibold transition-colors ${
                    activeTab === id
                      ? "border-primary bg-primary text-white"
                      : "border-surface-container-highest bg-white text-on-surface-variant"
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
          <Card className="border-surface-container-highest bg-white shadow-DEFAULT hover:shadow-floating transition-all p-2 rounded-xl">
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
          <Card className="border-surface-container-highest bg-white shadow-DEFAULT hover:shadow-floating transition-all p-2 rounded-xl">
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
          <Card className="border-surface-container-highest bg-white shadow-DEFAULT hover:shadow-floating transition-all p-2 rounded-xl">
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
                {stats?.formsByStatus.draft ?? 0} draft &bull; {stats?.formsByStatus.closed ?? 0} closed
              </p>
            </CardContent>
          </Card>

          {/* Submission Rate / Avg */}
          <Card className="border-surface-container-highest bg-white shadow-DEFAULT hover:shadow-floating transition-all p-2 rounded-xl">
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
                  ? (stats.totalSubmissions / stats.totalForms).toFixed(1) : "0.0"}
              </div>
              <p className="mt-1 text-xs text-on-surface-variant">
                Average engagement per form
              </p>
            </CardContent>
          </Card>
        </div>

        <Card className="border-surface-container-highest bg-white shadow-DEFAULT rounded-xl">
          <CardHeader className="pb-2">
            <div>
              <CardTitle className="text-base font-bold text-on-surface font-heading">
                Form Submission Overview
              </CardTitle>
              <CardDescription className="text-xs text-on-surface-variant">
                Submission count for every form
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="px-4 pb-5">
            {!stats?.forms?.length ? (
              <div className="py-10 text-center text-sm text-on-surface-variant">
                No form submission data available yet.
              </div>
            ) : (
              <div className="space-y-4">
                {stats.forms.map((form) => {
                  const maxCount = Math.max(...stats.forms.map((item) => item.submissionsCount), 1);
                  const width = Math.max(form.submissionsCount > 0 ? 8 : 0, (form.submissionsCount / maxCount) * 100);
                  return (
                    <div key={form.id} className="grid grid-cols-[minmax(120px,2fr)_minmax(160px,4fr)_44px] items-center gap-3">
                      <p className="truncate text-xs font-semibold text-on-surface" title={form.title}>
                        {form.title}
                      </p>
                      <div className="h-3 overflow-hidden rounded-full bg-surface-container">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-primary-container to-primary transition-[width] duration-500"
                          style={{ width: `${width}%` }}
                        />
                      </div>
                      <span className="text-right text-xs font-bold text-primary">
                        {form.submissionsCount}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
        </>
        )}

        {activeTab !== "overview" && (
        <>
        {/* Main Content Layout: Forms List & Submission Inspector */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Form by Form Breakdown */}
          <div className={`${activeTab === "forms" ? "lg:col-span-12" : "lg:col-span-7"} space-y-4`}>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-xl border border-surface-container-highest shadow-[0_2px_4px_0_rgba(25,28,29,0.04)]">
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
                <span className="text-xs font-medium text-on-surface-variant">Status:</span>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="rounded-lg border border-surface-container-highest bg-surface px-2.5 py-1.5 text-xs text-on-surface focus:border-primary-container focus:outline-none focus:ring-2 focus:ring-primary-container/20"
                >
                  <option value="ALL">All ({stats?.forms.length ?? 0})</option>
                  <option value="PUBLISHED">Published ({stats?.formsByStatus.published ?? 0})</option>
                  <option value="DRAFT">Draft ({stats?.formsByStatus.draft ?? 0})</option>
                  <option value="CLOSED">Closed ({stats?.formsByStatus.closed ?? 0})</option>
                </select>
              </div>
            </div>

            {/* List of Forms and Submissions Breakdown */}
            <div className="space-y-3">
              {filteredForms.length === 0 ? (
                <Card className="border-dashed border-surface-container-highest bg-white p-8 text-center rounded-xl shadow-xs">
                  <Inbox className="mx-auto size-10 text-outline mb-2" />
                  <h3 className="text-base font-semibold text-on-surface font-heading">
                    {stats?.forms.length === 0 ? "No forms created yet" : "No matching forms found"}
                  </h3>
                  <p className="mt-1 text-xs text-on-surface-variant max-w-sm mx-auto">
                    {stats?.forms.length === 0
                      ? "Get started by creating your first interactive form in the visual form studio."
                      : "Try adjusting your search query or status filter."}
                  </p>
                  {stats?.forms.length === 0 && (
                    <Button asChild size="sm" className="mt-4 bg-primary hover:bg-primary-container text-white shadow-xs">
                      <Link to="/form-builder">Create Form</Link>
                    </Button>
                  )}
                </Card>
              ) : (
                filteredForms.map((form) => {
                  const isSelected = selectedForm?.id === form.id;
                  const submissionPercent =
                    stats && stats.totalSubmissions > 0
                      ? Math.round((form.submissionsCount / stats.totalSubmissions) * 100)
                      : 0;

                  return (
                    <div
                      key={form.id}
                      className={`dashboard-form-card group relative min-w-0 w-full rounded-xl border p-4 bg-white transition-all ${isSelected
                        ? "border-primary-container ring-2 ring-primary-container/25 shadow-[0_10px_15px_-3px_rgba(79,70,229,0.15)]"
                        : "border-surface-container-highest shadow-DEFAULT hover:border-outline-variant hover:shadow-floating"
                        }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                        <div className="space-y-1 flex-1">
                          <div className="dashboard-form-title-row flex min-w-0 items-center gap-2">
                            <h2 className="dashboard-form-title min-w-0 font-bold text-base text-on-surface leading-tight group-hover:text-primary transition-colors font-heading">
                              {form.title}
                            </h2>
                            <span
                              className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${form.status === "PUBLISHED"
                                ? "bg-primary-fixed text-on-primary-fixed border border-primary-fixed-dim"
                                : form.status === "CLOSED"
                                  ? "bg-error-container text-on-error-container border border-[#ffb4ab]"
                                  : "bg-surface-container text-on-surface-variant border border-surface-container-highest"
                                }`}
                            >
                              {form.status}
                            </span>
                          </div>

                          {form.description && (
                            <p className="text-xs text-on-surface-variant line-clamp-1">
                              {form.description}
                            </p>
                          )}

                          <div className="flex flex-wrap items-center gap-3 pt-2 text-xs text-on-surface-variant">
                            <span
                              className="dashboard-form-slug flex min-w-0 max-w-full items-center gap-1 font-mono text-[11px] bg-surface-container-low px-2 py-0.5 rounded border border-surface-container-highest text-on-surface"
                              title="Unique Admin-Scoped Path"
                            >
                              /{(form.userId || user?.id) ? `${(form.userId || user?.id)?.slice(0, 8)}.../` : ""}{form.slug}
                            </span>
                            <span className="flex items-center gap-1">
                              <Layers className="size-3 text-outline" />
                              {form.fieldsCount} {form.fieldsCount === 1 ? "field" : "fields"}
                            </span>
                            <span className="flex items-center gap-1">
                              <Clock className="size-3 text-outline" />
                              {new Date(form.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                        </div>

                        {/* Submissions Counter Badge */}
                        <div className="sm:text-right shrink-0 bg-surface sm:bg-transparent p-2 sm:p-0 rounded-lg">
                          <div className="flex sm:flex-col items-baseline sm:items-end justify-between gap-2">
                            <span className="text-xs text-on-surface-variant font-medium sm:hidden">Submissions:</span>
                            <div className="text-xl sm:text-2xl font-black text-primary font-heading">
                              {form.submissionsCount}
                            </div>
                            <span className="text-[11px] text-on-surface-variant">
                              {form.submissionsCount === 1 ? "submission" : "submissions"}
                            </span>
                          </div>
                          {stats && stats.totalSubmissions > 0 && (
                            <div className="mt-1 hidden sm:block w-24 ml-auto">
                              <div className="h-1.5 w-full bg-surface-container-highest rounded-full overflow-hidden">
                                <div
                                  className="h-full bg-linear-to-r from-primary-container to-[#06b6d4] rounded-full"
                                  style={{ width: `${submissionPercent}%` }}
                                />
                              </div>
                              <span className="text-[9px] text-outline">
                                {submissionPercent}% of total
                              </span>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Card Footer Actions */}
                      <div className="dashboard-form-footer mt-4 pt-3 border-t border-surface-container-low flex flex-wrap items-center justify-between gap-2">
                        <div className="dashboard-form-actions flex min-w-0 items-center gap-1">
                          <Button
                            size="sm"
                            variant={isSelected ? "default" : "outline"}
                            onClick={() => handleSelectForm(form)}
                            className={`h-7 px-2.5 text-xs font-semibold ${isSelected
                              ? "bg-primary hover:bg-primary-container text-white shadow-xs"
                              : "border-primary text-primary hover:bg-primary-fixed/40"
                              }`}
                          >
                            <Eye className="size-3 mr-1" />
                            {isSelected ? "Inspecting Submissions" : "View Submissions"}
                          </Button>

                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleCopyLink(form)}
                            title="Copy public link"
                            className="h-7 px-2 text-xs text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low"
                          >
                            <Copy className="size-3 mr-1" />
                            Share Link
                          </Button>

                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleToggleStatus(form)}
                            className="h-7 px-2 text-xs text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low"
                          >
                            {form.status === "PUBLISHED" ? "Close Submissions" : "Publish"}
                          </Button>
                        </div>

                        <div className="flex items-center gap-2">
                          <Link
                            to={`/form-builder?id=${form.id}`}
                            className="text-xs font-medium text-on-surface-variant hover:text-primary flex items-center gap-0.5"
                          >
                            Edit Form
                            <ChevronRight className="size-3" />
                          </Link>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Right Column: Submission Data Inspector */}
          {activeTab === "submissions" && (
          <div className="lg:col-span-5 space-y-4">
            <Card className="border-surface-container-highest bg-white shadow-[0_10px_25px_-5px_rgba(25,28,29,0.08),0_4px_10px_-3px_rgba(25,28,29,0.04)] overflow-hidden sticky top-20 rounded-xl">
              <CardHeader className="bg-surface border-b border-surface-container-highest pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Inbox className="size-4 text-primary" />
                    <CardTitle className="text-base font-bold text-on-surface font-heading">
                      {selectedForm ? `Submissions: ${selectedForm.title}` : "Submission Data Explorer"}
                    </CardTitle>
                  </div>
                  {selectedForm && formResponses.length > 0 && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={handleExportCSV}
                      className="h-7 text-xs gap-1 border-surface-container-highest bg-white text-on-surface hover:bg-surface-container-low shadow-xs"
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
                    <p className="text-sm font-semibold text-on-surface">No form selected</p>
                    <p className="mt-1 text-xs text-on-surface-variant max-w-xs mx-auto">
                      Click <span className="font-semibold text-primary">"View Submissions"</span> on any form to inspect submitted values, answers, and timestamps.
                    </p>
                  </div>
                ) : isLoadingResponses ? (
                  <div className="py-12 text-center space-y-2">
                    <RefreshCw className="mx-auto size-6 text-primary animate-spin" />
                    <p className="text-xs text-on-surface-variant">Fetching submission answers...</p>
                  </div>
                ) : formResponses.length === 0 ? (
                  <div className="py-12 text-center">
                    <Inbox className="mx-auto size-10 text-outline-variant mb-2" />
                    <p className="text-sm font-semibold text-on-surface">No submissions yet</p>
                    <p className="mt-1 text-xs text-on-surface-variant max-w-xs mx-auto">
                      Share the public link of this form with respondents to start capturing answers.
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
                      const isExpanded = expandedResponseId === response.id;
                      return (
                        <div
                          key={response.id}
                          className="rounded-lg border border-surface-container-highest bg-surface p-3 text-xs transition-all hover:border-outline-variant shadow-sm"
                        >
                          <div
                            className="flex items-center justify-between cursor-pointer"
                            onClick={() =>
                              setExpandedResponseId(isExpanded ? null : response.id)
                            }
                          >
                            <div className="flex items-center gap-2">
                              <span className="flex size-5 items-center justify-center rounded-full bg-primary-fixed text-[10px] font-bold text-on-primary-fixed">
                                #{formResponses.length - index}
                              </span>
                              <div>
                                <p className="font-semibold text-on-surface">
                                  {new Date(response.submittedAt).toLocaleDateString()} at{" "}
                                  {new Date(response.submittedAt).toLocaleTimeString([], {
                                    hour: "2-digit",
                                    minute: "2-digit",
                                  })}
                                </p>
                                <p className="text-[10px] text-outline">
                                  ID: {response.id.slice(0, 10)}... &bull; {response.answers.length} answers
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
                                <p className="text-outline italic">No answered fields</p>
                              ) : (
                                <div className="space-y-1.5 divide-y divide-surface-container">
                                  {response.answers.map((ans) => {
                                    const val = ans.value;
                                    const fileRefs = Array.isArray(val)
                                      ? val.filter((v) => v && typeof v === "object" && "fileId" in v)
                                      : val && typeof val === "object" && "fileId" in val
                                        ? [val]
                                        : [];
                                    return (
                                      <div
                                        key={ans.id || ans.fieldId}
                                        className="pt-1.5 first:pt-0"
                                      >
                                        <p className="font-medium text-on-surface">
                                          {ans.field?.label || `Field (${ans.fieldId})`}
                                        </p>
                                        {fileRefs.length > 0 ? (
                                          <div className="mt-1 space-y-1">
                                            {fileRefs.map((ref: any) => (
                                              <div
                                                key={ref.fileId}
                                                className="flex items-center justify-between gap-2 rounded bg-white p-1.5 text-on-surface border border-surface-container-highest text-[11px]"
                                              >
                                                <span className="truncate font-mono">
                                                  {ref.name} ({Math.max(1, Math.round((ref.size || 0) / 1024))} KB)
                                                </span>
                                                <button
                                                  type="button"
                                                  onClick={() =>
                                                    downloadAuthenticatedUpload(
                                                      selectedForm!.id,
                                                      ref.fileId,
                                                      ref.name
                                                    ).catch((err) =>
                                                      toast.error(err?.message || "Download failed")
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
                                          <p className="mt-0.5 rounded bg-white p-1.5 text-on-surface border border-surface-container-highest font-mono text-[11px] wrap-break-word shadow-xs">
                                            {val === null || val === undefined || val === ""
                                              ? "-"
                                              : Array.isArray(val)
                                                ? val.join(", ")
                                                : typeof val === "object"
                                                  ? "start" in val && "end" in val
                                                    ? `${val.start} → ${val.end}`
                                                    : "street" in val || "city" in val || "country" in val
                                                      ? [val.street, val.city, val.state, val.postalCode, val.country]
                                                        .filter(Boolean)
                                                        .join(", ")
                                                      : JSON.stringify(val, null, 2)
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
            {stats && stats.recentSubmissions && stats.recentSubmissions.length > 0 && (
              <Card className="border-surface-container-highest bg-white shadow-DEFAULT rounded-xl">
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
                        <p className="font-semibold text-on-surface">{recent.formTitle}</p>
                        <p className="text-[10px] text-outline">
                          {new Date(recent.submittedAt).toLocaleDateString()} &bull;{" "}
                          {recent.answers.length} answers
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
          )}
        </div>
        </>
        )}
          </div>
        </div>
      </main>
    </div>
  );
}
