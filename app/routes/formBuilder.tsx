import { useEffect, useMemo, useState } from "react";
import { useSearchParams, useNavigate, useBlocker, Link } from "react-router";
import {
  CheckCircle2,
  LayoutGrid,
  ArrowLeft,
  Share2,
  Copy,
  ExternalLink,
  X,
  RefreshCw,
  BarChart2,
  Play,
  Save,
  AlertCircle,
  Home,
  LayoutDashboard,
  LayoutList,
  Undo,
  Redo,
  ArrowUpRight,
  MoreHorizontal,
} from "lucide-react";
import toast, { Toaster } from "react-hot-toast";
import FormPreview from "~/src/components/FormPreview";
import TemplateGallery from "~/src/components/TemplateGallery";
import FieldsPalette from "~/src/components/builder/FieldsPalette";
import MobileFieldSettingsDrawer from "~/src/components/builder/MobileFieldSettingsDrawer";
import FormCanvas from "~/src/components/builder/FormCanvas";
import FieldSettings from "~/src/components/builder/FieldSettings";
import MobileFieldPicker from "~/src/components/builder/MobileFieldPicker";
import StudioFooter from "~/src/components/builder/StudioFooter";
import StudioPanelNav from "~/src/components/builder/StudioPanelNav";
import { newField } from "~/src/components/builder/field-catalog";
import { findTemplate } from "~/src/data/form-templates";
import { studioForm, blankForm } from "~/src/data/studio-form";
import {
  createForm,
  type FieldType,
  type FormField,
  type FormTemplate,
} from "~/src/lib/form-types";
import { readDraft, saveDraft, clearDraft } from "~/src/lib/form-draft";
import { inspectFormLayout } from "~/src/lib/form-layout";
import {
  duplicateField,
  updateFormField,
  moveField,
  normalizeConditions,
  removeField,
} from "~/src/lib/studio-model";
import {
  fetchFormById,
  isUnsavedTemplateId,
  saveAndPublishForm,
  saveFormDraft,
  unpackBackendFormToTemplate,
} from "~/src/services/forms";
import makeFormLogo from "../assests/makeForm_lightLogo.png";
import "~/src/components/builder/builder.css";
import { Button } from "~/src/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "~/src/components/ui/tooltip";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "~/src/components/ui/navigation-menu";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "~/src/components/ui/dropdown-menu";

export function meta() {
  return [
    { title: "Form Studio | makeForm" },
    {
      name: "description",
      content: "Build and preview your form in the makeForm visual studio.",
    },
  ];
}

export default function FormBuilder() {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const templateId = params.get("template");
  const savedFormId = params.get("id");
  const galleryRequested = params.get("view") === "templates";

  const [form, setForm] = useState<FormTemplate | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [mobileSettingsOpen, setMobileSettingsOpen] = useState(false);
  const [preview, setPreview] = useState(false);
  const [gallery, setGallery] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isLoadingRemote, setIsLoadingRemote] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [history, setHistory] = useState<FormTemplate[]>([]);
  const [future, setFuture] = useState<FormTemplate[]>([]);
  const [message, setMessage] = useState("");

  const [isSavingDraft, setIsSavingDraft] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [publicShareUrl, setPublicShareUrl] = useState<string>("");

  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      hasUnsavedChanges && currentLocation.pathname !== nextLocation.pathname,
  );

  const previewLayout = useMemo(
    () => (form ? inspectFormLayout(form.fields) : null),
    [form],
  );

  useEffect(() => {
    let active = true;

    async function init() {
      setLoadError(null);

      if (savedFormId) {
        const token =
          typeof window !== "undefined" ? localStorage.getItem("token") : null;
        if (!token) {
          setLoadError("Please sign in to reopen and edit your saved forms.");
          setForm(null);
          return;
        }
        setIsLoadingRemote(true);
        try {
          const loaded = await fetchFormById(savedFormId);
          if (!active) return;
          setForm(loaded);
          setSelectedId(loaded.fields[0]?.id ?? null);
          setGallery(false);
          setPreview(false);
          setHistory([]);
          setFuture([]);
          setHasUnsavedChanges(false);
          setMessage(`Loaded saved form "${loaded.title}".`);
          setSaveError(!saveDraft(loaded));
        } catch (err: any) {
          if (!active) return;
          setLoadError(
            err?.message ||
            "Unable to load the requested form. Verify ownership or sign in again.",
          );
          setForm(null);
        } finally {
          if (active) setIsLoadingRemote(false);
        }
        return;
      }

      const draft = readDraft();
      const template =
        templateId === studioForm.id
          ? studioForm
          : templateId === blankForm.id
            ? blankForm
            : findTemplate(templateId);
      const next =
        !templateId || templateId === blankForm.id
          ? createForm(blankForm)
          : template
            ? draft?.id === template.id
              ? draft
              : createForm(template)
            : null;

      if (!active) return;
      setForm(next);
      setSelectedId(next?.fields[0]?.id ?? null);
      setGallery(!next || galleryRequested);
      setPreview(false);
      setHistory([]);
      setFuture([]);
      setHasUnsavedChanges(false);
      setMessage(
        templateId && !next
          ? "That template is unavailable. Choose one below."
          : "",
      );
      if (next) setSaveError(!saveDraft(next));
    }

    init();
    return () => {
      active = false;
    };
  }, [templateId, savedFormId]);

  useEffect(() => {
    if (galleryRequested) setGallery(true);
  }, [galleryRequested]);

  useEffect(() => {
    if (!hasUnsavedChanges) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [hasUnsavedChanges]);

  // Debounced auto-save to backend when signed in and the user has edited the form
  useEffect(() => {
    if (!form || !hasUnsavedChanges || isSavingDraft || isPublishing || isLoadingRemote) {
      return;
    }
    const token =
      typeof window !== "undefined" ? localStorage.getItem("token") : null;
    if (!token) return;

    const timer = window.setTimeout(async () => {
      setIsSavingDraft(true);
      try {
        const savedBackend = await saveFormDraft(form);
        const updated = unpackBackendFormToTemplate(savedBackend);
        setForm(updated);
        setSelectedId((curr) =>
          updated.fields.some((f) => f.id === curr)
            ? curr
            : (updated.fields[0]?.id ?? null),
        );
        setHasUnsavedChanges(false);
        setSaveError(!saveDraft(updated));
        if (savedFormId !== updated.id) {
          setParams({ id: updated.id }, { replace: true });
        }
        setMessage("Draft auto-saved to your account.");
      } catch {
        setSaveError(true);
      } finally {
        setIsSavingDraft(false);
      }
    }, 2000);

    return () => window.clearTimeout(timer);
  }, [form, hasUnsavedChanges, isSavingDraft, isPublishing, isLoadingRemote, savedFormId, setParams]);

  const change = (next: FormTemplate) => {
    if (form) setHistory((current) => [...current.slice(-29), form]);
    setFuture([]);
    const normalized = normalizeConditions(next);
    setForm(normalized);
    setHasUnsavedChanges(true);
    setSaveError(!saveDraft(normalized));
    setMessage("");
  };

  const add = (type: FieldType, index = form?.fields.length ?? 0) => {
    if (!form) return;
    const field = newField(type);
    const fields = [...form.fields];
    fields.splice(index, 0, field);
    change({ ...form, fields });
    setSelectedId(field.id);
    setMessage(`Added ${field.label} element.`);
  };

  const updateField = (patch: Partial<FormField>) => {
    if (form && selectedId) change(updateFormField(form, selectedId, patch));
  };

  const showPreview = () => {
    if (form) {
      setSaveError(!saveDraft(form));
      setGallery(false);
      setPreview(true);
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  };

  const undo = () => {
    const previous = history.at(-1);
    if (!previous) return;
    if (form) setFuture((current) => [...current.slice(-29), form]);
    setForm(previous);
    setHistory((current) => current.slice(0, -1));
    setSelectedId((current) =>
      previous.fields.some((field) => field.id === current)
        ? current
        : (previous.fields[0]?.id ?? null),
    );
    setHasUnsavedChanges(true);
    setSaveError(!saveDraft(previous));
    setMessage("Last edit undone.");
  };

  const redo = () => {
    const next = future.at(-1);
    if (!next || !form) return;
    setHistory((current) => [...current.slice(-29), form]);
    setFuture((current) => current.slice(0, -1));
    setForm(next);
    setSelectedId((current) =>
      next.fields.some((field) => field.id === current)
        ? current
        : (next.fields[0]?.id ?? null),
    );
    setHasUnsavedChanges(true);
    setSaveError(!saveDraft(next));
    setMessage("Edit reapplied.");
  };

  const resetToDefault = () => {
    if (!form) return;
    change({
      ...createForm(studioForm),
      id: form.id,
      userId: form.userId,
      slug: form.slug,
      status: form.status,
    });
    setSelectedId(studioForm.fields[0]?.id ?? null);
    setGallery(false);
    setPreview(false);
    setMessage("Form reset to the default.");
  };

  const handleSaveDraft = async () => {
    if (!form) return;
    const token = localStorage.getItem("token");
    if (!token) {
      toast.error("Please sign in to save your draft to your account!");
      setTimeout(() => navigate("/sign-in"), 1100);
      return;
    }

    setIsSavingDraft(true);
    try {
      const savedBackend = await saveFormDraft(form);
      const updated = unpackBackendFormToTemplate(savedBackend);
      setForm(updated);
      setSelectedId((curr) =>
        updated.fields.some((f) => f.id === curr)
          ? curr
          : (updated.fields[0]?.id ?? null),
      );
      setHasUnsavedChanges(false);
      clearDraft();
      setSaveError(false);
      setParams({ id: updated.id }, { replace: true });
      setMessage("Draft saved to your account.");
      toast.success("Form draft saved!");
    } catch (err: any) {
      toast.error(err?.message || "Failed to save draft.");
    } finally {
      setIsSavingDraft(false);
    }
  };

  const handlePublishAndShare = async () => {
    if (!form) return;
    const token = localStorage.getItem("token");
    if (!token) {
      toast.error(
        "Please sign in to publish and generate a permanent public link!",
      );
      setTimeout(() => navigate("/sign-in"), 1200);
      return;
    }

    if (form.fields.length === 0) {
      toast.error(
        "Please add at least one element before generating a public link.",
      );
      return;
    }

    setIsPublishing(true);
    try {
      const result = await saveAndPublishForm(form);
      const updated = unpackBackendFormToTemplate(result);
      setForm(updated);
      setSelectedId((curr) =>
        updated.fields.some((f) => f.id === curr)
          ? curr
          : (updated.fields[0]?.id ?? null),
      );
      setHasUnsavedChanges(false);
      clearDraft();
      setParams({ id: updated.id }, { replace: true });

      const slug =
        result?.slug ||
        (form.id ? form.id.replace(/[^a-z0-9]+/g, "-") : "form");

      let adminId = result?.userId;
      if (!adminId) {
        try {
          const raw = localStorage.getItem("user");
          if (raw) adminId = JSON.parse(raw).id;
        } catch {
          // ignore
        }
      }

      const url = adminId
        ? `${window.location.origin}/form/${adminId}/${slug}`
        : `${window.location.origin}/form/${slug}`;

      setPublicShareUrl(url);
      setShareModalOpen(true);
      setMessage("Form published.");
      toast.success(
        "Form published with your Admin ID! Public share link generated.",
      );
    } catch (err: any) {
      toast.error(
        err?.message ||
        "Failed to publish form. Please check your backend connection.",
      );
    } finally {
      setIsPublishing(false);
    }
  };

  const copyShareLink = () => {
    if (!publicShareUrl) return;
    navigator.clipboard.writeText(publicShareUrl);
    toast.success("Public link copied to clipboard!");
  };

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      const target = event.target;
      if (
        preview ||
        gallery ||
        !(event.ctrlKey || event.metaKey) ||
        event.altKey ||
        (target instanceof HTMLElement &&
          (target.isContentEditable ||
            target.closest("input, textarea, select")))
      )
        return;
      const key = event.key.toLowerCase();
      if (key === "z") {
        event.preventDefault();
        if (event.shiftKey) redo();
        else undo();
      } else if (key === "y" && event.ctrlKey) {
        event.preventDefault();
        redo();
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [form, history, future, preview, gallery]);

  const isPersisted = form ? !isUnsavedTemplateId(form.id) : false;

  return (
    <div className="studio">
      <Toaster position="top-right" />
      <div className="studio-status border-b border-border">
        <div className="studio-desktop-header">
          {/* <span role="status" className="flex items-center gap-2 text-sm">
          {hasUnsavedChanges ? (
            <AlertCircle size={16} className="text-amber-600" />
          ) : (
            <CheckCircle2 size={16} className="text-secondary" />
          )}
          {message ||
            (hasUnsavedChanges
              ? "Unsaved edits (click Save Draft to persist)"
              : isPersisted
                ? `Synced (${form?.status || "DRAFT"})`
                : saveError
                  ? "Draft not saved"
                  : "Local starter draft")}
        </span> */}
          <div className="flex items-center gap-3">
            <NavigationMenu className="studio-route-menu">
              <NavigationMenuList>
                <NavigationMenuItem>
                  <NavigationMenuTrigger className="bg-white border border-border rounded-lg shadow-sm w-26">
                    <img
                      className="h-6 w-auto"
                      src="https://i.pinimg.com/736x/7a/14/b4/7a14b431ac5b09afa3f241a784a0893e.jpg"
                      alt="makeForm"
                    />{" "}
                    Canvas
                  </NavigationMenuTrigger>
                  <NavigationMenuContent className="">
                    <Link to="/">
                      <NavigationMenuLink className="w-70 flex items-center justify-between group text-xs font-medium cursor-pointer">
                        <div className="flex items-center justify-start gap-2">
                          <Home className="text-gray-500 group-hover:text-black" />
                          Home{" "}
                        </div>
                        <span className="hidden group-hover:flex">
                          <ArrowUpRight />
                        </span>
                      </NavigationMenuLink>
                    </Link>
                    <Link to="/dashboard">
                      <NavigationMenuLink className="w-70 flex items-center justify-between group text-xs font-medium cursor-pointer">
                        <div className="flex items-center justify-start gap-2">
                          <LayoutDashboard className="text-gray-500 group-hover:text-black" />
                          Dashboard{" "}
                        </div>
                        <span className="hidden group-hover:flex">
                          <ArrowUpRight />
                        </span>
                      </NavigationMenuLink>
                    </Link>
                    <Link to="/templates">
                      <NavigationMenuLink className="w-70 flex items-center justify-between group text-xs font-medium cursor-pointer">
                        <div className="flex items-center justify-start gap-2">
                          <LayoutList className="text-gray-500 group-hover:text-black" />
                          Templates{" "}
                        </div>
                        <span className="hidden group-hover:flex">
                          <ArrowUpRight />
                        </span>
                      </NavigationMenuLink>
                    </Link>

                  </NavigationMenuContent>
                </NavigationMenuItem>
              </NavigationMenuList>
            </NavigationMenu>
            <div className="flex items-center gap-2">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="outline"
                      className="studio-button border-border bg-transparent text-foreground hover:bg-white/10 hover:text-foreground"
                      aria-label="Undo Form"
                      disabled={!history.length}
                      onClick={undo}
                    >
                      <Undo size={16} />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="bottom">Undo</TooltipContent>
                </Tooltip>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="outline"
                      className="studio-button border-border bg-transparent text-foreground hover:bg-white/10 hover:text-foreground"
                      aria-label="Redo form"
                      disabled={!future.length}
                      onClick={redo}
                    >
                      <Redo size={16} />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="bottom">Redo</TooltipContent>
                </Tooltip>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="outline"
                      className="studio-button border-border bg-transparent text-foreground hover:bg-white/10 hover:text-foreground"
                      aria-label="Reset form to default"
                      disabled={!form}
                      onClick={resetToDefault}
                    >
                      <RefreshCw size={16} />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="bottom">
                    Reset to default form
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
          </div>
          <span className="flex items-center gap-2 text-sm text-gray-900 font-medium">
            {form?.title} {form?.category ? `(${form.category})` : ""}
          </span>
          <div className="studio-actions">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    className="studio-button"
                    aria-label="Choose a template"
                    onClick={() => {
                      setGallery(true);
                      setPreview(false);
                    }}
                  >
                    <LayoutList size={16} />
                  </button>
                </TooltipTrigger>
                <TooltipContent side="bottom">Choose a template</TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    className="studio-button"
                    aria-label="Preview form"
                    disabled={!form}
                    onClick={showPreview}
                  >
                    <Play size={16} />
                  </button>
                </TooltipTrigger>
                <TooltipContent side="bottom">Preview form</TooltipContent>
              </Tooltip>
            </TooltipProvider>

            <Button
              type="button"
              variant="outline"
              className="studio-button border-outline-variant bg-white text-on-surface hover:bg-surface-container-low text-sm inline-flex font-semibold gap-1.5"
              disabled={!form || isSavingDraft || isPublishing}
              onClick={handleSaveDraft}
            >
              {isSavingDraft ? (
                <RefreshCw size={13} className="animate-spin" />
              ) : (
                <Save size={13} />
              )}
              Save Draft
            </Button>

            <Button
              className="studio-button bg-[#000000] hover:bg-primary text-sm text-white inline-flex font-medium align-middle gap-1.5"
              disabled={!form || isPublishing || isSavingDraft}
              onClick={handlePublishAndShare}
            >
              {isPublishing ? (
                <RefreshCw size={12} className="animate-spin" />
              ) : (
                <Share2 size={12} />
              )}
              Publish &amp; Share
            </Button>
          </div>
        </div>
        <div className="studio-mobile-header">
          <div className="studio-mobile-nav">
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="studio-mobile-icon-button"
              aria-label="Go back"
              title="Go back"
              onClick={() => navigate(-1)}
            >
              <ArrowLeft size={18} />
            </Button>
            <span className="studio-mobile-form-title" title={form?.title}>
              {form?.title || "Untitled form"}
            </span>
            <div className="studio-mobile-history">
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="studio-mobile-icon-button"
                aria-label="Undo"
                title="Undo"
                disabled={!history.length}
                onClick={undo}
              >
                <Undo size={17} />
              </Button>
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="studio-mobile-icon-button"
                aria-label="Redo"
                title="Redo"
                disabled={!future.length}
                onClick={redo}
              >
                <Redo size={17} />
              </Button>
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="studio-mobile-icon-button"
                aria-label="Preview form"
                title="Preview form"
                disabled={!form}
                onClick={showPreview}
              >
                <Play size={17} />
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    className="studio-mobile-icon-button"
                    aria-label="More options"
                    title="More options"
                  >
                    <MoreHorizontal size={18} />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="min-w-56">

                  <DropdownMenuItem disabled={!form} onSelect={resetToDefault}>
                    <RefreshCw />
                    Reset form
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    aria-label="Save draft"
                    disabled={!form || isSavingDraft || isPublishing}
                    onClick={handleSaveDraft}
                  >
                    <Save />
                    Save draft
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    aria-label="Publish and share"
                    disabled={!form || isPublishing || isSavingDraft}
                    onClick={handlePublishAndShare}
                  >
                    <Share2 />
                    Publish & Share
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link to="/">
                      <Home />
                      Home
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link to="/dashboard">
                      <LayoutDashboard />
                      Dashboard
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link to="/templates">
                      <LayoutList />
                      Templates
                    </Link>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
          <div className="hidden lg:flex">
            <Button
              type="button"
              variant="outline"
              className="studio-mobile-save"
              aria-label="Save draft"
              disabled={!form || isSavingDraft || isPublishing}
              onClick={handleSaveDraft}
            >
              {isSavingDraft ? (
                <RefreshCw size={16} className="animate-spin" />
              ) : (
                <Save size={16} />
              )}
              <span>{isSavingDraft ? "Saving…" : "Save Draft"}</span>
            </Button>
            <Button
              type="button"
              className="studio-mobile-publish"
              aria-label="Publish and share"
              disabled={!form || isPublishing || isSavingDraft}
              onClick={handlePublishAndShare}
            >
              {isPublishing ? (
                <RefreshCw size={16} className="animate-spin" />
              ) : (
                <Share2 size={16} />
              )}
              <span>{isPublishing ? "Publishing…" : "Publish & Share"}</span>
            </Button>
          </div>
        </div>
      </div>

      {saveError && (
        <p role="alert" className="bg-red-50 px-6 py-3 text-sm text-red-800">
          Your browser could not save this local recovery draft. Use Save Draft
          to persist to your account.
        </p>
      )}

      {isLoadingRemote ? (
        <main
          className="studio-page-loading"
          role="status"
          aria-label="Loading form"
        >
          <div className="studio-page-progress" aria-hidden="true">
            <span />
          </div>
          <span className="sr-only">Loading saved form configuration…</span>
        </main>
      ) : loadError ? (
        <main className="mx-auto max-w-lg px-6 py-16 text-center">
          <AlertCircle size={36} className="mx-auto mb-3 text-error" />
          <h2 className="text-lg font-bold text-on-surface">
            Could not open form
          </h2>
          <p className="mt-2 text-sm text-on-surface-variant">{loadError}</p>
          <div className="mt-6 flex justify-center gap-3">
            <Button asChild variant="outline">
              <Link to="/dashboard">Back to Dashboard</Link>
            </Button>
            <Button asChild className="bg-primary text-white">
              <Link to="/form-builder">Start New Form</Link>
            </Button>
          </div>
        </main>
      ) : gallery ? (
        <main className="mx-auto max-w-6xl px-5 py-8">
          {form && (
            <button
              className="studio-button mb-6 bg-[#000000] hover:bg-primary text-sm text-white inline-flex font-medium align-middle gap-1.5"
              onClick={() => setGallery(false)}
            >
              <ArrowLeft size={14} />
              Back to editor
            </button>
          )}
          {message && (
            <p role="status" className="mb-4">
              {message}
            </p>
          )}
          <TemplateGallery
            onSelect={(template) => {
              if (templateId === template.id) {
                const next = createForm(template);
                change(next);
                setSelectedId(next.fields[0]?.id ?? null);
              } else setParams({ template: template.id });
              setGallery(false);
              setPreview(false);
            }}
          />
          <section className="studio-quick-add mt-8">
            <h2 className="text-lg font-semibold">Prefer a blank canvas?</h2>
            <p className="studio-muted my-3">
              Start from scratch and add only the questions you need.
            </p>
            <button
              className="studio-button primary"
              onClick={() => {
                change(createForm(blankForm));
                setSelectedId(null);
                setParams({ template: blankForm.id });
                setGallery(false);
                setPreview(false);
              }}
            >
              Start a blank form
            </button>
          </section>
        </main>
      ) : !form ? (
        <main
          className="studio-page-loading"
          role="status"
          aria-label="Loading form"
        >
          <div className="studio-page-progress" aria-hidden="true">
            <span />
          </div>
          <span className="sr-only">Loading your form studio…</span>
        </main>
      ) : preview ? (
        <main className="studio-preview">
          <div
            className={`${previewLayout?.brandBarClass || "mx-auto max-w-4xl"} mb-5`}
          >
            <div className="flex w-full flex-wrap items-center justify-between gap-3">
              <button
                className="studio-button bg-[#000000] hover:bg-primary text-sm text-white inline-flex font-medium align-middle gap-1.5"
                onClick={() => setPreview(false)}
              >
                <ArrowLeft size={14} />
                Back to editor
              </button>
              <div className="flex items-center gap-2">
                {previewLayout && (
                  <span className="studio-badge">
                    {previewLayout.badgeLabel} &bull;{" "}
                    {previewLayout.fieldsCount}{" "}
                    {previewLayout.fieldsCount === 1 ? "field" : "fields"}
                  </span>
                )}
                <span className="studio-muted text-xs">
                  Test your form before sharing
                </span>
              </div>
            </div>
          </div>
          <FormPreview key={JSON.stringify(form)} form={form} />
        </main>
      ) : (
        <div className="studio-workspace">
          <StudioPanelNav />
          <FieldsPalette
            onAdd={add}
            formFields={form.fields}
            selectedId={selectedId}
            onSelect={setSelectedId}
            onMove={(id, index) => {
              const next = moveField(form, id, index);
              if (next !== form) change(next);
            }}
          />
          <FormCanvas
            form={form}
            selectedId={selectedId}
            onSelect={setSelectedId}
            onOpenSettings={(id) => {
              setSelectedId(id);
              setMobileSettingsOpen(true);
            }}
            onChange={change}
            onAdd={add}
            onMove={(id, index) => {
              const next = moveField(form, id, index);
              if (next !== form) change(next);
            }}
            onDuplicate={(id) => {
              const index = form.fields.findIndex((field) => field.id === id);
              if (index < 0) return;
              const field = duplicateField(form.fields[index]);
              const fields = [...form.fields];
              fields.splice(index + 1, 0, field);
              change({ ...form, fields });
              setSelectedId(field.id);
            }}
            onDelete={(id) => {
              const index = form.fields.findIndex((field) => field.id === id);
              if (index < 0) return;
              const next = removeField(form, id);
              change(next);
              if (selectedId === id)
                setSelectedId(
                  next.fields[Math.min(index, next.fields.length - 1)]?.id ??
                  null,
                );
              setMessage("Element removed. Use Undo to restore it.");
            }}
          />
          <FieldSettings
            key={selectedId}
            field={form.fields.find((field) => field.id === selectedId)}
            fields={form.fields}
            onChange={updateField}
          />
          <MobileFieldSettingsDrawer
            open={mobileSettingsOpen}
            onOpenChange={setMobileSettingsOpen}
            field={form.fields.find((field) => field.id === selectedId)}
            fields={form.fields}
            onChange={updateField}
          />
          <MobileFieldPicker onAdd={add} />
        </div>
      )}

      {blocker.state === "blocked" && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4"
        >
          <div className="w-full max-w-md rounded-2xl border border-surface-container-highest bg-white p-6 shadow-xl">
            <h3 className="text-lg font-bold text-on-surface">
              Unsaved Form Changes
            </h3>
            <p className="mt-2 text-sm text-on-surface-variant">
              You have unsaved edits in Form Studio. Are you sure you want to
              leave without saving?
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <Button variant="outline" onClick={() => blocker.reset?.()}>
                Stay in Studio
              </Button>
              <Button
                className="bg-error text-white hover:bg-on-error-container"
                onClick={() => blocker.proceed?.()}
              >
                Leave Without Saving
              </Button>
            </div>
          </div>
        </div>
      )}

      {shareModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in duration-200">
          <div className="relative w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl border border-surface-container-highest">
            <button
              onClick={() => setShareModalOpen(false)}
              className="absolute right-4 top-4 text-outline hover:text-on-surface"
              aria-label="Close"
            >
              <X size={20} />
            </button>

            <div className="flex items-center gap-2 mb-2">
              <span className="rounded-full bg-primary-fixed px-2.5 py-0.5 text-xs font-bold text-on-primary-fixed border border-primary-fixed-dim">
                LIVE &amp; PUBLISHED
              </span>
              <span className="rounded-full bg-secondary-fixed px-2.5 py-0.5 text-xs font-semibold text-on-secondary-fixed-variant border border-secondary-fixed-dim">
                Admin Protected Link
              </span>
            </div>

            <h3 className="text-xl font-black text-on-surface font-heading">
              Your Form is Live &amp; Ready to Share!
            </h3>
            <p className="mt-1 text-xs text-on-surface-variant">
              Published with your unique Admin ID. Anyone with this link will
              navigate exclusively to your form, preventing any other admin or
              candidate overlap.
            </p>

            <div className="mt-5 space-y-3">
              <label className="text-xs font-semibold text-on-surface block">
                Public Form Link:
              </label>
              <div className="flex items-center gap-2 rounded-lg border border-surface-container-highest bg-surface p-1.5 pl-3 shadow-xs">
                <input
                  type="text"
                  readOnly
                  value={publicShareUrl}
                  className="w-full bg-transparent text-xs text-on-surface font-mono focus:outline-none"
                />
                <button
                  onClick={copyShareLink}
                  className="shrink-0 flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-xs font-semibold text-white hover:bg-primary-container shadow-xs transition-colors"
                >
                  <Copy size={13} />
                  Copy Link
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-surface-container-low">
                <Link
                  to={publicShareUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1.5 text-xs font-semibold text-primary hover:text-primary-container"
                >
                  <ExternalLink size={14} />
                  Open Form in New Tab
                </Link>

                <Link
                  to="/dashboard"
                  className="flex items-center gap-1.5 text-xs font-semibold text-on-surface-variant hover:text-on-surface"
                >
                  <BarChart2 size={14} />
                  View in Admin Dashboard
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
