import { useRef, useState } from "react";
import { Upload, ImagePlus, FileCheck2, X, Loader2 } from "lucide-react";
import type { FormField } from "../../lib/form-types";
import type { UploadInfo } from "../../lib/form-validation";
import { DEFAULT_IMAGE_EXTENSIONS, normalizeFrontendType } from "../../lib/field-registry";

export default function PreviewUpload({
  field,
  id,
  invalid,
  files,
  uploading = false,
  onFilesChange,
  onLocalFilesSelected,
}: {
  files: UploadInfo[];
  field: FormField;
  id: string;
  invalid: boolean;
  uploading?: boolean;
  onFilesChange: (next: UploadInfo[]) => void;
  onLocalFilesSelected?: (rawFiles: File[]) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const type = normalizeFrontendType(field.type);
  const isImage = type === "image_upload";
  const maxFiles = Math.max(1, Math.min(20, field.maxFiles ?? 1));
  const accept = field.accept || (isImage ? DEFAULT_IMAGE_EXTENSIONS : undefined);

  const handleSelected = (fileList: FileList | null) => {
    if (!fileList || !fileList.length) return;
    const raw = Array.from(fileList).slice(0, maxFiles);
    if (onLocalFilesSelected) {
      onLocalFilesSelected(raw);
      return;
    }
    const infos: UploadInfo[] = raw.map((f) => ({
      name: f.name,
      size: f.size,
      type: f.type,
    }));
    const merged = maxFiles > 1 ? [...files, ...infos].slice(0, maxFiles) : infos.slice(0, 1);
    onFilesChange(merged);
  };

  return (
    <div
      className={`preview-upload min-w-0 rounded-xl border border-dashed p-4 sm:p-5 text-center transition-all ${
        invalid
          ? "border-error bg-red-50/70"
          : dragging
            ? "border-primary-container bg-primary-fixed/25 ring-2 ring-primary-container/20"
            : "border-outline-variant bg-surface hover:border-primary/50 hover:bg-primary-fixed/10"
      }`}
      onDragOver={(event) => {
        if (event.dataTransfer.types.includes("Files")) {
          event.preventDefault();
          setDragging(true);
        }
      }}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null))
          setDragging(false);
      }}
      onDrop={(event) => {
        event.preventDefault();
        setDragging(false);
        if (event.dataTransfer.files.length) {
          if (input.current) input.current.value = "";
          handleSelected(event.dataTransfer.files);
        }
      }}
    >
      {uploading ? (
        <Loader2 size={24} className="mx-auto mb-2 text-primary animate-spin" />
      ) : files.length > 0 ? (
        <FileCheck2 size={24} className="mx-auto mb-2 text-primary" />
      ) : isImage ? (
        <ImagePlus size={24} className="mx-auto mb-2 text-primary" />
      ) : (
        <Upload size={24} className="mx-auto mb-2 text-primary" />
      )}

      <label
        htmlFor={id}
        className="block cursor-pointer text-sm font-semibold text-on-surface"
      >
        {uploading
          ? "Uploading securely..."
          : files.length > 0
            ? maxFiles > 1
              ? `Add or replace ${isImage ? "images" : "files"} (${files.length}/${maxFiles})`
              : `Replace selected ${isImage ? "image" : "file"}`
            : `Drop ${isImage ? "images" : "files"} here or click to upload`}
      </label>

      <p className="mt-1 text-xs text-on-surface-variant">
        {accept || "Any supported file type"}
        {field.maxFileSize ? ` · Up to ${field.maxFileSize} MB` : ""}
        {maxFiles > 1 ? ` · Max ${maxFiles} ${isImage ? "images" : "files"}` : ""}
      </p>

      <input
        ref={input}
        id={id}
        name={field.id}
        aria-label={field.label}
        aria-invalid={invalid}
        aria-describedby={`${id}-help ${id}-error`}
        type="file"
        multiple={maxFiles > 1}
        disabled={uploading}
        required={field.required && files.length === 0}
        accept={accept}
        className="mt-3 w-full min-w-0 text-xs file:mr-3 file:rounded-lg file:border-0 file:bg-primary-fixed file:px-3 file:py-1.5 file:font-semibold file:text-on-primary-fixed hover:file:bg-primary-fixed-dim cursor-pointer"
        onChange={(event) => {
          handleSelected(event.target.files);
          if (event.target) event.target.value = "";
        }}
      />

      {files.length > 0 && (
        <div className="mt-4 space-y-2 text-left">
          {files.map((file, idx) => (
            <div
              key={`${file.name}-${idx}`}
              className="flex items-center justify-between gap-3 rounded-xl border border-surface-container-highest bg-surface p-2.5 shadow-2xs"
            >
              <div className="flex items-center gap-3 min-w-0">
                {isImage && file.url && (
                  <img
                    src={file.url}
                    alt={file.name}
                    className="size-10 shrink-0 rounded-lg border border-surface-container-highest object-cover"
                  />
                )}
                <div className="min-w-0">
                  <span className="block break-all text-xs font-semibold text-on-surface">
                    {file.name}
                  </span>
                  <span className="text-[11px] text-on-surface-variant">
                    {(file.size / 1024).toFixed(1)} KB
                    {file.fileId ? " · Verified Upload" : " · Local preview"}
                  </span>
                </div>
              </div>
              <button
                type="button"
                className="size-8 shrink-0 rounded-lg p-1 text-on-surface-variant hover:bg-red-50 hover:text-error transition-colors flex items-center justify-center cursor-pointer"
                aria-label={`Remove ${file.name}`}
                onClick={() => {
                  if (input.current) input.current.value = "";
                  onFilesChange(files.filter((_, position) => position !== idx));
                }}
              >
                <X size={16} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
