import { useEffect, useId, useMemo, useRef, useState } from "react";
import { useParams, useSearchParams, Link } from "react-router";
import {
  CheckCircle2,
  AlertCircle,
  Mail,
  Send,
  RefreshCw,
  Trash2,
  RotateCcw,
} from "lucide-react";
import toast, { Toaster } from "react-hot-toast";
import { Button } from "~/src/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "~/src/components/ui/card";
import {
  fetchPublicForm,
  submitPublicFormResponse,
  unpackBackendFieldToFrontend,
  uploadPublicFormFile,
  type PublicFormDetail,
} from "~/src/services/forms";
import makeFormLogo from "~/assests/makeForm_indigo_logo.png";
import { inspectFormLayout } from "~/src/lib/form-layout";
import type { FormField } from "~/src/lib/form-types";
import { isContentType, normalizeFrontendType } from "~/src/lib/field-registry";
import { initialAnswers, visibleFields, type Answers } from "~/src/lib/studio-model";
import { validateAnswers, type UploadInfo } from "~/src/lib/form-validation";
import FormFieldRenderer from "~/src/components/FormFieldRenderer";

export function meta() {
  return [
    { title: "Fill Form | makeForm" },
    { name: "description", content: "Submit your response to this makeForm form." },
  ];
}

function formatSummaryAnswer(value: any): string {
  if (value === null || value === undefined || value === "") return "-";
  if (Array.isArray(value)) {
    return value
      .map((item) =>
        item && typeof item === "object" && "name" in item
          ? String(item.name)
          : String(item)
      )
      .join(", ");
  }
  if (typeof value === "object") {
    if ("start" in value && "end" in value) {
      return `${value.start} to ${value.end}`;
    }
    if ("name" in value && "fileId" in value) {
      return String(value.name);
    }
    if ("street" in value || "city" in value || "country" in value) {
      return [value.street, value.city, value.state, value.postalCode, value.country]
        .filter(Boolean)
        .join(", ");
    }
    return JSON.stringify(value);
  }
  return String(value);
}

export default function PublicForm() {
  const { adminId, slug } = useParams<{ adminId?: string; slug?: string }>();
  const [searchParams] = useSearchParams();
  const idPrefix = useId();
  const [form, setForm] = useState<PublicFormDetail | null>(null);
  const [fields, setFields] = useState<FormField[]>([]);
  const layout = useMemo(() => inspectFormLayout(fields), [fields]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [answers, setAnswers] = useState<Answers>({});
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submittedAnswers, setSubmittedAnswers] = useState<Array<{ label: string; value: any }>>([]);
  const [submittedEmail, setSubmittedEmail] = useState<string | null>(null);
  const [uploadingFields, setUploadingFields] = useState<Record<string, boolean>>({});
  const [draftInitializedFor, setDraftInitializedFor] = useState<string | null>(null);
  const [draftStorageError, setDraftStorageError] = useState<string | null>(null);
  const formElementRef = useRef<HTMLFormElement>(null);
  const draftKey = form ? `makeform-public-draft:${form.id}` : null;
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [resetCounter, setResetCounter] = useState(0);

  const visible = useMemo(() => visibleFields(fields, answers), [fields, answers]);

  const isFormDirty = useMemo(() => {
    const init = initialAnswers(fields, searchParams);
    return Object.entries(answers).some(([key, val]) => {
      const def = init[key];
      if (val === null || val === undefined || val === "" || val === false) return false;
      if (Array.isArray(val)) return val.length > 0;
      if (typeof val === "object") return JSON.stringify(val) !== JSON.stringify(def);
      return val !== def && String(val).trim().length > 0;
    });
  }, [answers, fields, searchParams]);

  useEffect(() => {
    if (!slug) {
      setError("No form link specified.");
      setIsLoading(false);
      return;
    }
    loadForm(slug, adminId);
  }, [slug, adminId]);

  const loadForm = async (formSlug: string, formAdminId?: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchPublicForm(formSlug, formAdminId);
      const unpackedFields = data.fields.map(unpackBackendFieldToFrontend);
      setForm(data);
      setFields(unpackedFields);

      const defaults = initialAnswers(unpackedFields, searchParams);
      try {
        const savedDraft = sessionStorage.getItem(`makeform-public-draft:${data.id}`);
        if (savedDraft) {
          const parsedDraft = JSON.parse(savedDraft);
          if (parsedDraft && typeof parsedDraft === "object" && !Array.isArray(parsedDraft)) {
            for (const field of unpackedFields) {
              const type = normalizeFrontendType(field.type);
              if (type === "hidden" || isContentType(type)) continue;
              const savedVal = (parsedDraft as Record<string, any>)[field.id];
              if (savedVal !== undefined && savedVal !== null) {
                defaults[field.id] = savedVal;
              }
            }
          }
        }
      } catch {
        setDraftStorageError(
          "This browser could not restore your saved form answers. Avoid refreshing while completing this form."
        );
      }
      setAnswers(defaults);
      setDraftInitializedFor(data.id);
    } catch (err: any) {
      setError(
        err?.message || "This form could not be found or is no longer accepting responses."
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!form || !draftKey || draftInitializedFor !== form.id || isSubmitted) return;
    try {
      sessionStorage.setItem(draftKey, JSON.stringify(answers));
      setDraftStorageError(null);
    } catch {
      setDraftStorageError(
        "This browser could not save your form answers. Avoid refreshing while completing this form."
      );
    }
  }, [answers, draftInitializedFor, draftKey, form, isSubmitted]);

  const hasActiveUpload = Object.values(uploadingFields).some(Boolean);

  useEffect(() => {
    if ((!isFormDirty && !hasActiveUpload) || isSubmitted) return;
    const warnBeforeLeaving = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", warnBeforeLeaving);
    return () => window.removeEventListener("beforeunload", warnBeforeLeaving);
  }, [hasActiveUpload, isFormDirty, isSubmitted]);

  const handleInputChange = (fieldId: string, value: any) => {
    setAnswers((prev) => ({ ...prev, [fieldId]: value }));
    if (fieldErrors[fieldId]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[fieldId];
        return next;
      });
    }
  };

  const getUploadListForField = (field: FormField): UploadInfo[] => {
    const val = answers[field.id];
    if (!val) return [];
    const items = Array.isArray(val) ? val : [val];
    return items
      .filter((item) => item && typeof item === "object" && "name" in item)
      .map((item) => ({
        name: String(item.name),
        size: Number(item.size || 0),
        type: String(item.mimeType || item.type || ""),
        fileId: item.fileId,
        url: item.url,
        mimeType: item.mimeType,
      }));
  };

  const handleUploadSelectedFiles = async (field: FormField, rawFiles: File[]) => {
    if (!form || !slug || rawFiles.length === 0) return;

    const maxFiles =
      normalizeFrontendType(field.type) === "signature"
        ? 1
        : Math.max(1, Math.min(20, field.maxFiles ?? 1));
    const currentList = maxFiles > 1 ? getUploadListForField(field) : [];

    if (currentList.length + rawFiles.length > maxFiles) {
      setFieldErrors((prev) => ({
        ...prev,
        [field.id]: `Maximum ${maxFiles} uploaded file(s) allowed.`,
      }));
      return;
    }

    setFieldErrors((prev) => {
      const next = { ...prev };
      delete next[field.id];
      return next;
    });
    setUploadingFields((prev) => ({ ...prev, [field.id]: true }));

    try {
      const uploadedItems: UploadInfo[] = [];
      for (const rawFile of rawFiles) {
        if (field.maxFileSize && rawFile.size > field.maxFileSize * 1024 * 1024) {
          throw new Error(`"${rawFile.name}" exceeds the ${field.maxFileSize} MB limit.`);
        }
        const uploaded = await uploadPublicFormFile(
          slug,
          field.id,
          rawFile,
          adminId || form.userId
        );
        uploadedItems.push({
          fileId: uploaded.fileId,
          url: uploaded.url,
          name: uploaded.name,
          size: uploaded.size,
          mimeType: uploaded.mimeType,
          type: uploaded.mimeType,
        });
      }

      if (maxFiles === 1) {
        handleInputChange(field.id, uploadedItems[0]);
      } else {
        handleInputChange(field.id, [...currentList, ...uploadedItems]);
      }
    } catch (err: any) {
      toast.error(err?.message || "Upload failed. Please try again.");
      setFieldErrors((prev) => ({
        ...prev,
        [field.id]: err?.message || "Upload failed",
      }));
    } finally {
      setUploadingFields((prev) => ({ ...prev, [field.id]: false }));
    }
  };

  const buildFilesMapForValidation = (): Record<string, UploadInfo | UploadInfo[] | undefined> => {
    const map: Record<string, UploadInfo | UploadInfo[] | undefined> = {};
    for (const f of visible) {
      const t = normalizeFrontendType(f.type);
      if (t === "file" || t === "image_upload" || t === "signature") {
        const list = getUploadListForField(f);
        map[f.id] = (f.maxFiles ?? 1) > 1 ? list : list[0];
      }
    }
    return map;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form || !slug) return;

    const filesMap = buildFilesMapForValidation();
    const nextErrors = validateAnswers(visible, answers, filesMap);
    setFieldErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      toast.error("Please check all required fields and fix highlighted errors.");
      return;
    }

    if (hasActiveUpload) {
      toast.error("Please wait for uploads to finish.");
      return;
    }

    setIsSubmitting(true);
    try {
      const payloadAnswers = visible
        .filter((f) => !isContentType(f.type))
        .map((field) => {
          const val = answers[field.id];
          return {
            fieldId: field.id,
            value: val === undefined ? null : val,
          };
        });

      let userEmail: string | null = null;
      visible.forEach((f) => {
        const t = normalizeFrontendType(f.type);
        if (t === "email" || f.label.toLowerCase().includes("email")) {
          const val = answers[f.id];
          if (typeof val === "string" && val.includes("@")) {
            userEmail = val.trim();
          }
        }
      });
      setSubmittedEmail(userEmail);

      const effectiveAdminId = adminId || form?.userId;
      await submitPublicFormResponse(slug, payloadAnswers, effectiveAdminId);

      setSubmittedAnswers(
        visible
          .filter((f) => {
            const t = normalizeFrontendType(f.type);
            return !isContentType(t) && t !== "hidden";
          })
          .map((f) => ({
            label: f.label,
            value: answers[f.id],
          }))
      );

      if (draftKey) {
        try {
          sessionStorage.removeItem(draftKey);
        } catch {
          setDraftStorageError(
            "Your response was submitted, but this browser could not clear its saved draft."
          );
        }
      }
      setIsSubmitted(true);
      toast.success("Response recorded successfully!");
    } catch (err: any) {
      toast.error(err?.message || "Failed to submit response. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetForm = () => {
    if (!form) return;
    if (draftKey) {
      try {
        sessionStorage.removeItem(draftKey);
      } catch {
        setDraftStorageError("This browser could not clear the saved draft.");
      }
    }
    formElementRef.current?.reset();
    setAnswers(initialAnswers(fields, searchParams));
    setFieldErrors({});
    setIsSubmitted(false);
    setResetCounter((c) => c + 1);
    setDraftInitializedFor(form.id);
  };

  return (
    <div className="relative flex min-h-screen flex-col justify-between overflow-hidden bg-[#f5f7f5] text-on-surface">
      <div className="pointer-events-none absolute -right-40 -top-48 size-130 rounded-full bg-[#e6f3eb]/70 blur-3xl" aria-hidden="true" />
      <div className="pointer-events-none absolute -bottom-48 -left-40 size-130 rounded-full bg-primary-fixed/35 blur-3xl" aria-hidden="true" />

      <Toaster position="top-right" />

      <header className="relative z-10 w-full border-b border-[#e4e9e5] bg-white/90 px-4 py-3 backdrop-blur-xs">
        <div className={layout.brandBarClass}>
          <Link to="/" className="flex items-center gap-2" aria-label="makeForm home">
            <img className="h-10 w-28 object-contain" src={makeFormLogo} alt="makeForm" />
          </Link>
          <div className="flex items-center gap-2">
            {form?.user?.name && (
              <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-surface-container-low px-2.5 py-0.5 text-xs text-on-surface-variant border border-surface-container-highest">
                Admin: <strong className="font-semibold text-on-surface">{form.user.name}</strong>
              </span>
            )}
            <span className="rounded-full bg-primary-fixed px-2.5 py-0.5 text-xs font-semibold text-on-primary-fixed border border-primary-fixed-dim">
              Verified Form
            </span>
            {form && (
              <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-surface-container-high px-2 py-0.5 text-[11px] font-medium text-on-surface-variant border border-surface-container-highest">
                {layout.badgeLabel}
              </span>
            )}
          </div>
        </div>
      </header>

      <main className={`relative z-10 ${layout.containerClass} flex-1 px-4 py-8 sm:py-12`}>
        {isLoading ? (
          <Card className="mx-auto max-w-2xl border-surface-container-highest bg-white p-12 text-center shadow-DEFAULT rounded-xl">
            <RefreshCw className="mx-auto size-8 text-primary animate-spin mb-3" />
            <h2 className="text-lg font-bold text-on-surface font-heading">Loading form...</h2>
            <p className="text-xs text-on-surface-variant mt-1">Please wait while the form is loaded.</p>
          </Card>
        ) : error ? (
          <Card className="mx-auto max-w-2xl border-surface-container-highest bg-white p-8 text-center shadow-DEFAULT rounded-xl">
            <AlertCircle className="mx-auto size-12 text-error mb-3" />
            <h2 className="text-xl font-bold text-on-surface font-heading">Form Unavailable</h2>
            <p className="mt-2 text-sm text-on-surface-variant max-w-md mx-auto">{error}</p>
            <div className="mt-6">
              <Button asChild variant="outline" className="border-surface-container-highest hover:bg-surface-container-low">
                <Link to="/">Back to makeForm</Link>
              </Button>
            </div>
          </Card>
        ) : isSubmitted ? (
          <Card className="mx-auto w-full max-w-3xl overflow-hidden rounded-[28px] border border-[#e1e8e3] bg-white shadow-[0_24px_70px_-35px_rgba(27,54,39,0.28)] animate-in fade-in zoom-in-95 duration-300">
            <div className="h-1.5 bg-linear-to-r from-primary via-primary-container to-[#0f766e]" />
            <CardHeader className="px-6 pt-9 pb-5 text-center sm:px-10">
              <div className="mx-auto mb-4 flex size-16 items-center justify-center rounded-full border border-[#d9e8dd] bg-[#edf7f0] text-[#356649] ring-8 ring-[#edf7f0]/70">
                <CheckCircle2 className="size-10" />
              </div>
              <CardTitle className="font-heading text-2xl font-bold text-on-surface sm:text-3xl">
                Response Submitted!
              </CardTitle>
              <CardDescription className="mx-auto mt-2 max-w-md text-sm leading-6 text-on-surface-variant">
                Thank you! Your submission for <strong className="text-on-surface">{form?.title}</strong> has been successfully received and recorded.
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-5 px-5 pb-8 sm:px-9">
              <div className="flex items-start gap-3 rounded-xl border border-[#dce9df] bg-[#f5faf6] p-4 text-xs text-[#355141]">
                <Mail className="mt-0.5 size-5 shrink-0 text-[#4c7659]" />
                <div className="space-y-1">
                  <p className="font-semibold text-[#294a34]">Email Confirmation Sent</p>
                  <p className="leading-relaxed">
                    {submittedEmail
                      ? `A copy of your submission has been emailed to ${submittedEmail}. The form organizer has also been notified.`
                      : "A confirmation notification has been dispatched to the registered form organizer."}
                  </p>
                </div>
              </div>

              <div className="space-y-2.5 rounded-xl border border-[#e4eae6] bg-[#fafcfb] p-4 text-xs">
                <p className="font-bold uppercase tracking-wider text-on-surface-variant text-[11px]">
                  Submitted Answers Summary
                </p>
                <div className="divide-y divide-surface-container-highest">
                  {submittedAnswers.map((item, idx) => (
                    <div key={idx} className="py-2 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:justify-between sm:items-start gap-1">
                      <span className="font-semibold text-on-surface sm:w-1/2">{item.label}</span>
                      <span className="text-on-surface-variant font-mono sm:w-1/2 sm:text-right wrap-break-word">
                        {formatSummaryAnswer(item.value)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-col items-center justify-center gap-3 pt-1 sm:flex-row">
                <Button
                  onClick={handleResetForm}
                  variant="outline"
                  className="w-full border-[#dfe6e1] text-on-surface hover:bg-[#f5f8f6] sm:w-auto"
                >
                  Submit another response
                </Button>
                <Button
                  asChild
                  className="w-full bg-primary text-white shadow-sm hover:bg-primary-container sm:w-auto"
                >
                  <Link to="/">Create your own form on makeForm</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card className={`mx-auto w-full overflow-hidden rounded-[28px] border border-[#e1e8e3] bg-white shadow-[0_24px_70px_-35px_rgba(27,54,39,0.28)] ${layout.cardClass}`}>
            <div className="h-1.5 bg-linear-to-r from-primary via-primary-container to-[#0f766e]" />
            <div className="border-b border-[#e8ede9] bg-[#fcfdfc] px-6 py-7 sm:px-9 sm:py-9">
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-primary">
                Form response
              </p>
              <div className="mt-3 flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0 flex-1">
                  <h1 className="wrap-break-word font-heading text-2xl font-bold tracking-tight text-on-surface sm:text-3xl">
                    {form?.title}
                  </h1>
                  {form?.description && (
                    <p className="mt-3 max-w-3xl text-sm leading-6 text-on-surface-variant sm:text-base">
                      {form.description}
                    </p>
                  )}
                  {form?.user?.name && (
                    <p className="mt-4 text-xs text-on-surface-variant">
                      Prepared by <strong className="font-semibold text-on-surface">{form.user.name}</strong>
                    </p>
                  )}
                </div>
                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  <span className="rounded-full border border-primary-fixed-dim bg-primary-fixed/45 px-3 py-1.5 text-xs font-semibold text-primary">
                    {layout.fieldsCount} {layout.fieldsCount === 1 ? "question" : "questions"}
                  </span>
                  <span className="rounded-full border border-[#cce4d4] bg-[#edf7f0] px-3 py-1.5 text-xs font-semibold text-[#22623a]">
                    Verified form
                  </span>
                </div>
              </div>
              <p className="mt-6 border-t border-[#e8ede9] pt-4 text-xs text-on-surface-variant">
                Fields marked <span className="font-bold text-error">*</span> are required.
              </p>
            </div>

            <div className="mx-5 mt-5 flex items-start gap-3 rounded-xl border border-[#dce9df] bg-[#f5faf6] px-4 py-3.5 text-xs leading-relaxed text-[#355141] sm:mx-9">
              <AlertCircle className="mt-0.5 size-4 shrink-0 text-[#4c7659]" />
              <div>
                <p className="font-semibold text-[#294a34]">Your progress is saved in this browser tab.</p>
                <p className="mt-0.5">
                  Answers and uploaded files are restored if you reload this page.
                </p>
                {draftStorageError && <p className="mt-1 font-medium text-error">{draftStorageError}</p>}
              </div>
            </div>

            <CardContent className="px-5 py-7 sm:px-9 sm:py-9">
              <form ref={formElementRef} noValidate onSubmit={handleSubmit} className={`form-response ${layout.gridClass}`}>
                {Object.keys(fieldErrors).length > 0 && (
                  <div role="alert" className="col-span-full rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
                    Please review the highlighted fields before submitting.
                  </div>
                )}
                {visible.map((field) => {
                  const id = `${idPrefix}-${field.id}`;
                  return (
                    <div
                      key={`${field.id}-${resetCounter}`}
                      className={`min-w-0 space-y-2 ${layout.getFieldSpanClass(field)}`}
                    >
                      <FormFieldRenderer
                        field={field}
                        id={id}
                        value={answers[field.id]}
                        error={fieldErrors[field.id]}
                        uploadFiles={getUploadListForField(field)}
                        uploading={Boolean(uploadingFields[field.id])}
                        onChange={(nextVal) => handleInputChange(field.id, nextVal)}
                        onUploadFilesChange={(nextFiles) => {
                          const maxFiles = field.maxFiles ?? 1;
                          handleInputChange(
                            field.id,
                            maxFiles > 1 ? nextFiles : nextFiles[0] ?? ""
                          );
                        }}
                        onLocalUploadSelected={(rawFiles) => handleUploadSelectedFiles(field, rawFiles)}
                        onSignatureFile={(file) => handleUploadSelectedFiles(field, [file])}
                      />
                    </div>
                  );
                })}

                <div className="col-span-full mt-2 flex flex-col gap-3 border-t border-[#e8ede9] pt-6 sm:flex-row sm:items-center sm:gap-4">
                  <Button
                    type="submit"
                    disabled={isSubmitting || hasActiveUpload}
                    className="min-h-12 rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-container disabled:cursor-not-allowed disabled:opacity-60 sm:text-base"
                  >
                    {isSubmitting ? (
                      <>
                        <RefreshCw className="size-4 animate-spin" />
                        Submitting...
                      </>
                    ) : (
                      <>
                        <Send className="size-4" />
                        Submit Form
                      </>
                    )}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    disabled={isSubmitting || !isFormDirty || hasActiveUpload}
                    onClick={() => setIsResetModalOpen(true)}
                    className="min-h-12 rounded-lg border border-[#dfe6e1] bg-white px-5 py-3 text-sm font-medium text-on-surface-variant transition hover:border-red-200 hover:bg-red-50/50 hover:text-error disabled:cursor-not-allowed disabled:opacity-40 sm:text-base"
                  >
                    <Trash2 className="size-4" />
                    Clear form
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        {isResetModalOpen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="reset-modal-title"
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-150"
          >
            <div className="w-full max-w-md rounded-2xl border border-surface-container-highest bg-white p-6 shadow-[0_20px_50px_rgba(25,28,29,0.15)] animate-in zoom-in-95 duration-150">
              <div className="flex items-start gap-3.5">
                <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-red-50 text-error border border-red-100">
                  <RotateCcw className="size-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 id="reset-modal-title" className="text-lg font-bold text-on-surface font-heading">
                    Reset Form?
                  </h3>
                  <p className="mt-1.5 text-sm text-on-surface-variant leading-relaxed">
                    Are you sure you want to clear all filled inputs? Any responses and uploaded files will be removed.
                  </p>
                </div>
              </div>
              <div className="mt-6 flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsResetModalOpen(false)}
                  className="w-full sm:w-auto border-surface-container-highest text-on-surface hover:bg-surface-container-low font-medium"
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  onClick={() => {
                    handleResetForm();
                    setIsResetModalOpen(false);
                    toast.success("All filled inputs have been reset.");
                  }}
                  className="w-full sm:w-auto bg-error text-white hover:bg-error/90 shadow-xs font-semibold"
                >
                  Yes, Reset Form
                </Button>
              </div>
            </div>
          </div>
        )}
      </main>

      <footer className="w-full border-t border-surface-container-highest bg-white px-3 py-4 text-center text-[11px] leading-relaxed text-on-surface-variant sm:px-4 sm:text-xs lg:text-sm">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-center gap-x-2 gap-y-1">
          <span>Powered by</span>
          <Link to="/" className="font-semibold text-primary hover:underline">
            makeForm
          </Link>
          <span>&bull; Intelligent Drag &amp; Drop Form Builder</span>
        </div>
      </footer>
    </div>
  );
}
