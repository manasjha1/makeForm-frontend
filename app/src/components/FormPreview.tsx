import { useEffect, useId, useMemo, useRef, useState } from "react";
import type { FormTemplate } from "../lib/form-types";
import { inspectFormLayout } from "../lib/form-layout";
import { initialAnswers, visibleFields, type Answers } from "../lib/studio-model";
import {
  validateAnswers,
  type UploadInfo,
  type UploadValue,
} from "../lib/form-validation";
import { isContentType, normalizeFrontendType } from "../lib/field-registry";
import { Button } from "./ui/button";
import PreviewSuccess from "./builder/PreviewSuccess";
import FormFieldRenderer from "./FormFieldRenderer";
import { Send, Trash2, SlidersHorizontal, Sparkles } from "lucide-react";
import toast from "react-hot-toast";

export { formControlClass } from "./FormFieldRenderer";

export default function FormPreview({ form }: { form: FormTemplate }) {
  const prefix = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const restartFocus = useRef(false);
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [answers, setAnswers] = useState<Answers>(() => initialAnswers(form.fields));
  const [files, setFiles] = useState<Record<string, UploadValue>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState<Record<string, unknown> | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [validationStarted, setValidationStarted] = useState(false);
  const [demoErrors, setDemoErrors] = useState(false);

  const visible = visibleFields(form.fields, answers);

  useEffect(() => {
    if (validationStarted) {
      setErrors(validateAnswers(visibleFields(form.fields, answers), answers, files));
    }
  }, [answers, files, form.fields, validationStarted]);

  const inputVisible = visible.filter((f) => {
    const t = normalizeFrontendType(f.type);
    return !isContentType(t) && t !== "hidden";
  });

  const displayedErrors: Record<string, string> = demoErrors
    ? Object.fromEntries(
        inputVisible.map((field) => [
          field.id,
          field.errorMessage || "Example validation error.",
        ])
      )
    : errors;

  const visibleErrors = inputVisible.filter((field) => displayedErrors[field.id]);

  const focusField = (id: string) => {
    const target = formRef.current?.elements.namedItem(id);
    if (target instanceof HTMLElement) target.focus();
    else if (target instanceof RadioNodeList) (target[0] as HTMLElement)?.focus();
  };

  useEffect(() => {
    if (!restartFocus.current) return;
    restartFocus.current = false;
    const first = visibleFields(form.fields, initialAnswers(form.fields)).find((f) => {
      const t = normalizeFrontendType(f.type);
      return !isContentType(t) && t !== "hidden";
    });
    if (first) focusField(first.id);
    else formRef.current?.focus();
  }, [attempt]);

  const update = (id: string, value: Answers[string]) => {
    setAnswers((current) => ({ ...current, [id]: value }));
    setSubmitted(null);
  };

  const layout = useMemo(() => inspectFormLayout(form.fields), [form.fields]);

  const isFormDirty = useMemo(() => {
    const init = initialAnswers(form.fields);
    const hasAnswerChanged = Object.entries(answers).some(([key, val]) => {
      const defaultVal = init[key];
      if (Array.isArray(val)) return val.length > 0;
      if (val && typeof val === "object") {
        return JSON.stringify(val) !== JSON.stringify(defaultVal);
      }
      return val !== defaultVal && val !== "" && val !== false;
    });
    const hasFiles = Object.values(files).some((entry) =>
      Array.isArray(entry) ? entry.length > 0 : Boolean(entry)
    );
    return hasAnswerChanged || hasFiles;
  }, [answers, files, form.fields]);

  const handleResetForm = () => {
    restartFocus.current = true;
    setDemoErrors(false);
    setAnswers(initialAnswers(form.fields));
    setFiles({});
    setErrors({});
    setValidationStarted(false);
    setSubmitted(null);
    setAttempt((value) => value + 1);
    formRef.current?.reset();
  };

  return (
    <form
      ref={formRef}
      tabIndex={-1}
      noValidate
      className={`form-preview form-response ${layout.cardClass} min-w-0 overflow-hidden rounded-[28px] border border-[#e1e8e3] bg-white shadow-[0_24px_70px_-35px_rgba(27,54,39,0.28)] transition-all duration-300`}
      onSubmit={(event) => {
        event.preventDefault();
        setDemoErrors(false);
        setValidationStarted(true);
        const next = validateAnswers(visible, answers, files);
        setErrors(next);
        setSubmitted(null);
        if (Object.keys(next).length) {
          focusField(Object.keys(next)[0]);
          return;
        }
        setSubmitted(
          Object.fromEntries(
            visible
              .filter((field) => !isContentType(field.type))
              .map((field) => {
                const t = normalizeFrontendType(field.type);
                const isUpload = t === "file" || t === "image_upload" || t === "signature";
                return [
                  field.id,
                  isUpload ? (files[field.id] ?? null) : (answers[field.id] ?? ""),
                ];
              })
          )
        );
      }}
    >
      <div className="h-1.5 bg-linear-to-r from-primary via-primary-container to-[#0f766e]" />
      <div className="border-b border-[#e8ede9] bg-[#fcfdfc] px-6 py-6 sm:px-9 sm:py-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl border border-[#d9e8dd] bg-[#edf7f0] text-[#356649] shadow-2xs">
              <SlidersHorizontal className="size-6" />
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-primary">
                Form preview
              </p>
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="mt-1 font-heading text-xl font-bold tracking-tight text-on-surface sm:text-2xl">
                  {form.title || "Inspect Form States"}
                </h2>
              </div>
              <p className="mt-2 text-sm leading-6 text-on-surface-variant">
                {form.description || "Preview and manage how your form looks and behaves."}
              </p>
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            aria-pressed={demoErrors}
            onClick={() => {
              setDemoErrors(!demoErrors);
              setSubmitted(null);
            }}
            className="self-start sm:self-auto gap-2 rounded-xl border-primary-fixed-dim bg-white px-4 py-2.5 text-xs font-semibold text-primary hover:bg-primary-fixed/30 hover:border-primary shadow-2xs transition-all cursor-pointer"
          >
            <Sparkles className="size-3.5 text-primary" />
            {demoErrors ? "Hide Example Errors" : "Show Example Errors"}
          </Button>
        </div>
      </div>

      <div className="space-y-7 px-5 py-7 sm:px-9 sm:py-9">
        {visibleErrors.length > 0 && (
          <section
            aria-label="Validation summary"
            className="rounded-2xl border border-red-200 bg-red-50 p-4 text-red-800"
          >
            <h3 className="text-sm font-semibold">
              {demoErrors
                ? "Example error styling — your answers are unchanged"
                : `Check ${visibleErrors.length} ${visibleErrors.length === 1 ? "field" : "fields"} before continuing`}
            </h3>
            <ul className="mt-2 space-y-1">
              {visibleErrors.map((field) => (
                <li key={field.id}>
                  <button
                    type="button"
                    className="text-left text-xs underline underline-offset-2 hover:text-red-900 cursor-pointer"
                    onClick={() => focusField(field.id)}
                  >
                    {field.label}: {displayedErrors[field.id]}
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}

        <div className={layout.gridClass}>
          {visible.map((field) => {
            const id = `${prefix}-${field.id}`;
            const rawUpload = files[field.id];
            const uploadList: UploadInfo[] = Array.isArray(rawUpload)
              ? rawUpload
              : rawUpload
                ? [rawUpload]
                : [];

            return (
              <div
                key={`${field.id}-${attempt}`}
                className={`min-w-0 space-y-2 ${layout.getFieldSpanClass(field)}`}
              >
                <FormFieldRenderer
                  field={field}
                  id={id}
                  value={answers[field.id]}
                  error={displayedErrors[field.id]}
                  uploadFiles={uploadList}
                  onChange={(nextVal) => update(field.id, nextVal)}
                  onUploadFilesChange={(nextFiles) => {
                    const maxFiles = field.maxFiles ?? 1;
                    setFiles((curr) => ({
                      ...curr,
                      [field.id]: maxFiles > 1 ? nextFiles : nextFiles[0],
                    }));
                    update(
                      field.id,
                      maxFiles > 1 ? nextFiles.map((f) => f.name) : nextFiles[0]?.name ?? ""
                    );
                  }}
                  onSignatureFile={(file, previewUrl) => {
                    const info: UploadInfo = {
                      name: file.name,
                      size: file.size,
                      type: file.type,
                      url: previewUrl,
                    };
                    setFiles((curr) => ({ ...curr, [field.id]: info }));
                    update(field.id, file.name);
                  }}
                />
              </div>
            );
          })}

          <div className="col-span-full mt-2 flex flex-col gap-3 border-t border-[#e8ede9] pt-6 sm:flex-row sm:items-center sm:gap-4">
            <Button
              type="submit"
              className="rounded-xl bg-linear-to-r from-primary to-primary-container px-7 py-3 text-sm sm:text-base font-semibold text-white shadow-[0_8px_20px_-4px_rgba(53,37,205,0.35)] hover:shadow-[0_10px_24px_-4px_rgba(53,37,205,0.45)] hover:opacity-95 transition-all flex items-center gap-2 cursor-pointer min-h-11.5"
            >
              <Send className="size-4" />
              Submit Form
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={!isFormDirty}
              onClick={() => setIsResetModalOpen(true)}
              className="rounded-xl border border-surface-container-highest bg-white px-5 py-3 text-sm sm:text-base font-medium text-on-surface-variant hover:border-red-200 hover:bg-red-50/50 hover:text-error shadow-2xs transition-all flex items-center gap-2 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed min-h-11.5"
            >
              <Trash2 className="size-4" />
              Clear form
            </Button>
          </div>

          {submitted && (
            <div className="col-span-full">
              <PreviewSuccess
                response={submitted}
                onRestart={() => {
                  restartFocus.current = true;
                  setDemoErrors(false);
                  setAnswers(initialAnswers(form.fields));
                  setFiles({});
                  setErrors({});
                  setValidationStarted(false);
                  setSubmitted(null);
                  setAttempt((value) => value + 1);
                }}
              />
            </div>
          )}
        </div>
      </div>

      {isResetModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="preview-reset-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-150"
        >
          <div className="w-full max-w-md rounded-2xl border border-surface-container-highest bg-white p-6 shadow-[0_20px_50px_rgba(25,28,29,0.15)] animate-in zoom-in-95 duration-150">
            <div className="flex items-start gap-3.5">
              <div className="flex-1 min-w-0">
                <h3
                  id="preview-reset-modal-title"
                  className="text-lg font-bold text-on-surface font-heading"
                >
                  Are you sure you want to clear all inputs?
                </h3>
                <p className="mt-1.5 text-sm text-on-surface-variant leading-relaxed">
                  Your form information and attached files will be lost if you continue.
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
    </form>
  );
}
