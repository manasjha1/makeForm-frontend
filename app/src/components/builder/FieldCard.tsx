import {
  ArrowUp,
  ArrowDown,
  Copy,
  Trash2,
  GripVertical,
  CheckCircle2,
  Upload,
  ChevronDown,
  CalendarDays,
  Check,
  Star,
  Heart,
  ThumbsUp,
  Clock,
  CalendarClock,
  CalendarRange,
  ImagePlus,
  PenTool,
  Pencil,
  SlidersHorizontal,
  Settings,
} from "lucide-react";
import type { FormField } from "../../lib/form-types";
import { useEffect, useRef, useState } from "react";
import { fieldIcon } from "./field-catalog";
import {
  getFieldMeta,
  normalizeFrontendType,
  PHONE_COUNTRIES,
} from "../../lib/field-registry";
import { getOptionLabel, getOptionValue } from "../../lib/field-options";

export function FieldSample({ field }: { field: FormField }) {
  const type = normalizeFrontendType(field.type);

  if (type === "radio" || type === "checkbox") {
    return (
      <div>
        {(field.options?.length ? field.options : [field.label]).map((option, index) => {
          const optLabel = getOptionLabel(option);
          const optValue = getOptionValue(option);
          const checked =
            type === "radio"
              ? field.defaultValue === optValue
              : !field.options?.length && field.defaultValue === "true";
          return (
            <div className="studio-mock-choice" key={index}>
              <span
                className={`studio-choice-dot ${type === "checkbox" ? "square" : ""} ${checked ? "checked" : ""}`}
              >
                {checked && (type === "checkbox" ? <Check size={10} /> : <span />)}
              </span>
              {optLabel || "Untitled option"}
            </div>
          );
        })}
      </div>
    );
  }

  if (type === "multi_select") {
    const opts = field.options ?? [];
    return (
      <div className="studio-control flex flex-wrap items-center justify-between gap-1 text-on-surface-variant">
        <span className="truncate">
          {opts.length
            ? `Multi-select (${opts.map(getOptionLabel).slice(0, 2).join(", ")}${opts.length > 2 ? "..." : ""})`
            : "Choose options..."}
        </span>
        <ChevronDown size={14} />
      </div>
    );
  }

  if (type === "yes_no") {
    return (
      <div className="grid grid-cols-2 gap-2">
        <div
          className={`rounded-lg border px-3 py-2 text-center text-xs font-medium ${field.defaultValue === "yes"
            ? "border-primary-container bg-primary-fixed/50 text-primary"
            : "border-surface-container-highest bg-surface text-on-surface-variant"
            }`}
        >
          {field.yesLabel || "Yes"}
        </div>
        <div
          className={`rounded-lg border px-3 py-2 text-center text-xs font-medium ${field.defaultValue === "no"
            ? "border-primary-container bg-primary-fixed/50 text-primary"
            : "border-surface-container-highest bg-surface text-on-surface-variant"
            }`}
        >
          {field.noLabel || "No"}
        </div>
      </div>
    );
  }

  if (type === "rating") {
    const maxRating = field.maxRating ?? 5;
    const activeVal = Number(field.defaultValue || 0);
    const RatingIcon =
      field.ratingStyle === "heart"
        ? Heart
        : field.ratingStyle === "thumb"
          ? ThumbsUp
          : Star;
    return (
      <div className="flex flex-wrap items-center gap-1.5 py-1">
        {Array.from({ length: maxRating }, (_, idx) => (
          <span
            key={idx}
            className={`inline-flex size-7 items-center justify-center rounded-md border ${idx + 1 <= activeVal
              ? "border-primary-container bg-primary-fixed/50 text-primary"
              : "border-surface-container-highest bg-surface text-outline"
              }`}
          >
            <RatingIcon size={14} />
          </span>
        ))}
      </div>
    );
  }

  if (type === "file" || type === "image_upload") {
    const Icon = type === "image_upload" ? ImagePlus : Upload;
    return (
      <div className="studio-upload">
        <Icon size={20} />
        <span>
          {type === "image_upload"
            ? "Drop images here or click to upload"
            : "Drop files here or click to upload"}
        </span>
        <small>
          {field.accept || "Any file type"}
          {field.maxFileSize ? ` · Up to ${field.maxFileSize}MB` : ""}
          {(field.maxFiles ?? 1) > 1 ? ` · Max ${field.maxFiles}` : ""}
        </small>
      </div>
    );
  }

  if (type === "signature") {
    return (
      <div className="studio-upload">
        <PenTool size={20} />
        <span>Signature capture box</span>
        <small>Draw or sign cleanly with mouse or touch</small>
      </div>
    );
  }

  if (type === "address") {
    return (
      <div className="grid grid-cols-2 gap-1.5 text-[11px] text-outline">
        {(field.addressFields?.street?.enabled ?? true) && (
          <div className="studio-control col-span-2">
            {field.addressFields?.street?.label || "Street Address"}
          </div>
        )}
        {(field.addressFields?.city?.enabled ?? true) && (
          <div className="studio-control">{field.addressFields?.city?.label || "City"}</div>
        )}
        {(field.addressFields?.state?.enabled ?? true) && (
          <div className="studio-control">
            {field.addressFields?.state?.label || "State / Province"}
          </div>
        )}
        {(field.addressFields?.postalCode?.enabled ?? true) && (
          <div className="studio-control">
            {field.addressFields?.postalCode?.label || "Postal Code"}
          </div>
        )}
        {(field.addressFields?.country?.enabled ?? true) && (
          <div className="studio-control">
            {field.addressFields?.country?.label || "Country"}
          </div>
        )}
      </div>
    );
  }

  if (type === "slider") {
    const min = field.min ?? 0;
    const max = field.max ?? 100;
    const val = Number(field.defaultValue ?? Math.round((min + max) / 2));
    return (
      <div className="space-y-1 py-1">
        <input
          type="range"
          min={min}
          max={max}
          step={field.step ?? 1}
          value={Number.isFinite(val) ? val : min}
          readOnly
          className="w-full accent-primary pointer-events-none"
        />
        <div className="flex justify-between text-[10px] text-outline">
          <span>{min}</span>
          <span className="font-semibold text-primary">Value: {Number.isFinite(val) ? val : min}</span>
          <span>{max}</span>
        </div>
      </div>
    );
  }

  if (type === "date_range") {
    return (
      <div className="grid grid-cols-2 gap-2 text-on-surface-variant">
        <div className="studio-control flex items-center justify-between">
          <span>Start date</span>
          <CalendarRange size={13} />
        </div>
        <div className="studio-control flex items-center justify-between">
          <span>End date</span>
          <CalendarRange size={13} />
        </div>
      </div>
    );
  }

  if (type === "phone") {
    const country =
      PHONE_COUNTRIES.find((c) => c.code === (field.defaultCountry || "US")) ||
      PHONE_COUNTRIES[0];
    return (
      <div className="studio-control flex items-center gap-2 text-on-surface-variant">
        <span className="rounded bg-surface-container px-1.5 py-0.5 text-[10px] font-semibold text-on-surface">
          {country.code} {country.dialCode}
        </span>
        <span>{field.defaultValue || field.placeholder || "(555) 123-4567"}</span>
      </div>
    );
  }

  if (type === "textarea") {
    return (
      <div className="studio-control min-h-20 whitespace-pre-wrap wrap-break-word text-on-surface-variant">
        {field.defaultValue || field.placeholder || "Enter your response..."}
      </div>
    );
  }

  return (
    <div className="studio-control flex items-center justify-between text-on-surface-variant">
      <span className="truncate">
        {field.defaultValue ||
          field.placeholder ||
          (type === "select"
            ? "Choose an option..."
            : type === "date"
              ? "YYYY-MM-DD"
              : type === "time"
                ? field.timeFormat === "24h"
                  ? "HH:MM (24h)"
                  : "hh:mm AM/PM"
                : type === "datetime"
                  ? "YYYY-MM-DD HH:MM"
                  : type === "url"
                    ? "https://example.com"
                    : "Enter a value...")}
      </span>
      {type === "select" && <ChevronDown size={14} />}
      {type === "date" && <CalendarDays size={14} />}
      {type === "time" && <Clock size={14} />}
      {type === "datetime" && <CalendarClock size={14} />}
    </div>
  );
}

type Props = {
  field: FormField;
  index: number;
  count: number;
  selected: boolean;
  dropTarget: boolean;
  onSelect: () => void;
  onOpenSettings: () => void;
  onUpdate: (patch: Partial<FormField>) => void;
  onMove: (target: number) => void;
  onDuplicate: () => void;
  onDelete: () => void;
  onDrop: (event: React.DragEvent) => void;
  onDragOver: (event: React.DragEvent) => void;
};

export default function FieldCard({
  field,
  index,
  count,
  selected,
  dropTarget,
  onSelect,
  onOpenSettings,
  onUpdate,
  onMove,
  onDuplicate,
  onDelete,
  onDrop,
  onDragOver,
}: Props) {
  const Icon = fieldIcon(field.type);
  const meta = getFieldMeta(field.type);
  const card = useRef<HTMLElement>(null);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<{
    label: string;
    helpText: string;
    placeholder: string;
  }>({ label: field.label, helpText: field.helpText ?? "", placeholder: field.placeholder ?? "" });

  const startEditing = () => {
    setDraft({
      label: field.label,
      helpText: field.helpText ?? "",
      placeholder: field.placeholder ?? "",
    });
    setEditing(true);
  };

  useEffect(() => {
    if (!selected || !card.current || !window.matchMedia("(min-width:1280px)").matches) return;
    const canvas = card.current.closest(".studio-canvas");
    if (!canvas) return;
    const bounds = card.current.getBoundingClientRect();
    const viewport = canvas.getBoundingClientRect();
    if (bounds.top < viewport.top || bounds.bottom > viewport.bottom)
      card.current.scrollIntoView({ block: "nearest" });
  }, [selected]);

  return (
    <article
      ref={card}
      aria-current={selected ? "true" : undefined}
      className={`studio-card ${selected ? "selected" : ""} ${dropTarget ? "drop-target" : ""}`}
      aria-label={`${field.label || meta.label}, element ${index + 1}`}
      tabIndex={0}
      onFocus={onSelect}
      onClick={onSelect}
      onKeyDown={(event) => {
        if (event.target === event.currentTarget && (event.key === "Enter" || event.key === " ")) {
          event.preventDefault();
          onSelect();
        }
      }}
      draggable
      onDragStart={(event) => {
        event.dataTransfer.setData("application/makeform-id", field.id);
        event.dataTransfer.effectAllowed = "move";
      }}
      onDragOver={onDragOver}
      onDrop={onDrop}
    >
      <div className="studio-card-top">
        <span className="studio-card-kind">
          <GripVertical size={14} />
          <Icon size={13} />
          {meta.label}
          <span className="opacity-60">#{index + 1}</span>
        </span>
        <div className="studio-card-actions flex" onClick={(event) => event.stopPropagation()}>
          <button
            type="button"
            className="studio-icon-button studio-card-edit-button"
            aria-label={`Edit ${field.label || meta.label}`}
            aria-expanded={editing}
            title="Edit field details"
            onClick={() => {
              if (editing) setEditing(false);
              else startEditing();
            }}
          >
            <Pencil size={14} />
          </button>
          <button
            type="button"
            className="studio-icon-button"
            aria-label={`Duplicate ${field.label}`}
            title="Duplicate Field"
            onClick={onDuplicate}
          >
            <Copy size={14} />
          </button>
          <button
            type="button"
            className="studio-icon-button danger"
            aria-label={`Delete ${field.label}`}
            title="Delete Field"
            onClick={onDelete}
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      {editing ? (
        <div
          className="studio-inline-field-editor"
          onClick={(event) => event.stopPropagation()}
        >
          <label className="studio-label">
            Field title
            <input
              className="studio-control"
              value={draft.label}
              onChange={(event) =>
                setDraft((current) => ({ ...current, label: event.target.value }))
              }
            />
          </label>
          <label className="studio-label">
            Description
            <textarea
              className="studio-control"
              rows={2}
              value={draft.helpText}
              onChange={(event) =>
                setDraft((current) => ({ ...current, helpText: event.target.value }))
              }
            />
          </label>
          <label className="studio-label">
            Placeholder
            <input
              className="studio-control"
              value={draft.placeholder}
              onChange={(event) =>
                setDraft((current) => ({ ...current, placeholder: event.target.value }))
              }
            />
          </label>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              className="studio-button"
              onClick={() => setEditing(false)}
            >
              Cancel
            </button>
            <button
              type="button"
              className="studio-button primary"
              onClick={() => {
                onUpdate(draft);
                setEditing(false);
              }}
            >
              Save changes
            </button>
          </div>
        </div>
      ) : (
        <>
          <span className="studio-card-label">
            {field.label || "Untitled field"}
            {field.required && <span className="studio-required">*</span>}
          </span>
          {field.helpText && <p className="studio-muted">{field.helpText}</p>}
        </>
      )}
      <FieldSample field={field} />
      {field.condition && (
        <p className="studio-muted mt-2">
          Conditional visibility ({field.condition.action ?? "show"})
        </p>
      )}
      {selected && (
        <div className="studio-card-footer">
          {/* <div className="flex items-center gap-1 text-xs text-primary-container">
            <CheckCircle2 size={12} />
            Selected Question
          </div> */}
          <div className="studio-card-footer-actions">
            {meta.supportsRequired && (
              <label
                className="studio-mobile-required-toggle"
                onClick={(event) => event.stopPropagation()}
              >
                <span>Required</span>
                <input
                  type="checkbox"
                  className="studio-toggle"
                  aria-label={`Required ${field.label || meta.label}`}
                  checked={field.required}
                  onChange={(event) =>
                    onUpdate({ required: event.target.checked })
                  }
                />
              </label>
            )}
            <button
              type="button"
              className="flex lg:hidden"
              aria-label={`Open rules and logic for ${field.label || meta.label}`}
              title="Rules and logic"
              onClick={(event) => {
                event.stopPropagation();
                onOpenSettings();
              }}
            >
              <Settings size={16} aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </article>
  );
}
