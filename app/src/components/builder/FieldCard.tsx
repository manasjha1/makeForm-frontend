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
  EyeOff,
  Image as ImageIcon,
} from "lucide-react";
import type { FormField } from "../../lib/form-types";
import { useEffect, useRef } from "react";
import { fieldIcon } from "./field-catalog";
import {
  getFieldMeta,
  normalizeFrontendType,
  PHONE_COUNTRIES,
} from "../../lib/field-registry";
import { getOptionLabel, getOptionValue } from "../../lib/field-options";

export function FieldSample({ field }: { field: FormField }) {
  const type = normalizeFrontendType(field.type);

  if (type === "heading") {
    const alignClass =
      field.textAlign === "center"
        ? "text-center"
        : field.textAlign === "right"
          ? "text-right"
          : "text-left";
    const sizeClass =
      field.headingLevel === "h4"
        ? "text-base font-semibold"
        : field.headingLevel === "h3"
          ? "text-lg font-bold"
          : "text-xl font-extrabold";
    return (
      <div className={`py-1 ${alignClass}`}>
        <p className={`font-heading text-on-surface ${sizeClass}`}>
          {field.content || field.label || "Section Heading"}
        </p>
        {field.helpText && (
          <p className="mt-1 text-xs text-on-surface-variant">{field.helpText}</p>
        )}
      </div>
    );
  }

  if (type === "paragraph") {
    const alignClass =
      field.textAlign === "center"
        ? "text-center"
        : field.textAlign === "right"
          ? "text-right"
          : "text-left";
    const sizeClass =
      field.fontSize === "lg"
        ? "text-sm"
        : field.fontSize === "base"
          ? "text-xs"
          : "text-[11px]";
    return (
      <p className={`leading-relaxed text-on-surface-variant whitespace-pre-wrap ${alignClass} ${sizeClass}`}>
        {field.content || "Add explanatory instructions or paragraph text."}
      </p>
    );
  }

  if (type === "divider") {
    return (
      <div className="py-2">
        <hr
          style={{
            borderTopStyle: field.dividerStyle ?? "solid",
            borderTopWidth: `${field.dividerThickness ?? 1}px`,
          }}
          className="border-outline-variant"
        />
      </div>
    );
  }

  if (type === "image") {
    const justifyClass =
      field.imageAlign === "left"
        ? "justify-start"
        : field.imageAlign === "right"
          ? "justify-end"
          : "justify-center";
    return field.imageUrl ? (
      <div className={`flex ${justifyClass}`}>
        <img
          src={field.imageUrl}
          alt={field.altText || field.label || "Form image"}
          className="max-h-36 rounded-lg border border-surface-container-highest object-contain"
        />
      </div>
    ) : (
      <div className="studio-upload">
        <ImageIcon size={20} />
        <span>Image Element — set a URL or upload in settings</span>
      </div>
    );
  }

  if (type === "hidden") {
    return (
      <div className="flex items-center justify-between gap-2 rounded-lg border border-dashed border-outline-variant bg-surface px-3 py-2 text-[11px] text-on-surface-variant">
        <span className="flex items-center gap-1.5 font-mono">
          <EyeOff size={13} className="text-primary" />
          key: <strong>{field.fieldKey || field.id}</strong>
        </span>
        <span className="truncate font-mono text-outline">
          value: {field.defaultValue ? `"${field.defaultValue}"` : "(empty)"}
        </span>
      </div>
    );
  }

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
      <div className="studio-control flex flex-wrap items-center justify-between gap-1 text-[#6b7872]">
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
          className={`rounded-lg border px-3 py-2 text-center text-xs font-medium ${
            field.defaultValue === "yes"
              ? "border-primary-container bg-primary-fixed/50 text-primary"
              : "border-surface-container-highest bg-surface text-on-surface-variant"
          }`}
        >
          {field.yesLabel || "Yes"}
        </div>
        <div
          className={`rounded-lg border px-3 py-2 text-center text-xs font-medium ${
            field.defaultValue === "no"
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
            className={`inline-flex size-7 items-center justify-center rounded-md border ${
              idx + 1 <= activeVal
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
      <div className="grid grid-cols-2 gap-2 text-[#6b7872]">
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
      <div className="studio-control flex items-center gap-2 text-[#6b7872]">
        <span className="rounded bg-surface-container px-1.5 py-0.5 text-[10px] font-semibold text-on-surface">
          {country.code} {country.dialCode}
        </span>
        <span>{field.defaultValue || field.placeholder || "(555) 123-4567"}</span>
      </div>
    );
  }

  if (type === "textarea") {
    return (
      <div className="studio-control min-h-20 whitespace-pre-wrap wrap-break-word text-[#6b7872]">
        {field.defaultValue || field.placeholder || "Enter your response..."}
      </div>
    );
  }

  return (
    <div className="studio-control flex items-center justify-between text-[#6b7872]">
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
  onMove,
  onDuplicate,
  onDelete,
  onDrop,
  onDragOver,
}: Props) {
  const Icon = fieldIcon(field.type);
  const meta = getFieldMeta(field.type);
  const card = useRef<HTMLElement>(null);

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
          {meta.isContent && (
            <span className="ml-1 rounded bg-surface-container px-1.5 py-0.5 text-[9px] font-semibold text-on-surface-variant normal-case">
              Content
            </span>
          )}
          {meta.isSystem && (
            <span className="ml-1 rounded bg-amber-100 px-1.5 py-0.5 text-[9px] font-semibold text-amber-900 normal-case">
              System Hidden
            </span>
          )}
        </span>
        <div className="studio-card-actions flex" onClick={(event) => event.stopPropagation()}>
          <button
            className="studio-icon-button"
            aria-label={`Move ${field.label} up`}
            title="Move Up"
            disabled={index === 0}
            onClick={() => onMove(index - 1)}
          >
            <ArrowUp size={14} />
          </button>
          <button
            className="studio-icon-button"
            aria-label={`Move ${field.label} down`}
            title="Move Down"
            disabled={index === count - 1}
            onClick={() => onMove(index + 1)}
          >
            <ArrowDown size={14} />
          </button>
          <button
            className="studio-icon-button"
            aria-label={`Duplicate ${field.label}`}
            title="Duplicate Field"
            onClick={onDuplicate}
          >
            <Copy size={14} />
          </button>
          <button
            className="studio-icon-button danger"
            aria-label={`Delete ${field.label}`}
            title="Delete Field"
            onClick={onDelete}
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      {!meta.isContent && (
        <span className="studio-card-label">
          {field.label || "Untitled field"}
          {field.required && <span className="studio-required">*</span>}
        </span>
      )}
      {!meta.isContent && field.helpText && <p className="studio-muted">{field.helpText}</p>}
      <FieldSample field={field} />
      {field.condition && (
        <p className="studio-muted mt-2">
          Conditional visibility ({field.condition.action ?? "show"})
        </p>
      )}
      {selected && (
        <div className="studio-selected-note">
          <CheckCircle2 size={12} />
          Selected Element
        </div>
      )}
    </article>
  );
}
