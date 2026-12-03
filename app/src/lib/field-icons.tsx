import React from "react";
import {
  User,
  Star,
  Trophy,
  Lightbulb,
  Hash,
  Type,
  CircleDot,
  CheckSquare,
  ListFilter,
  Mail,
  Phone,
  Calendar,
  CalendarClock,
  CalendarRange,
  Clock,
  Paperclip,
  Image as ImageIcon,
  ImagePlus,
  Link as LinkIcon,
  ListChecks,
  ToggleLeft,
  PenTool,
  MapPin,
  SlidersHorizontal,
  Heading,
  AlignLeft,
  Minus,
  EyeOff,
  type LucideIcon,
} from "lucide-react";
import { normalizeFrontendType } from "./field-registry";

export interface FieldIconLookup {
  type?: string;
  label?: string;
}

export function getFieldIcon(field: FieldIconLookup): LucideIcon {
  const t = normalizeFrontendType(field.type);
  const label = (field.label || "").toLowerCase();

  if (t === "heading") return Heading;
  if (t === "paragraph") return AlignLeft;
  if (t === "divider") return Minus;
  if (t === "image") return ImageIcon;
  if (t === "hidden") return EyeOff;
  if (t === "signature") return PenTool;
  if (t === "address") return MapPin;
  if (t === "slider") return SlidersHorizontal;
  if (t === "image_upload") return ImagePlus;
  if (t === "time") return Clock;
  if (t === "datetime") return CalendarClock;
  if (t === "date_range") return CalendarRange;
  if (t === "rating") return Star;
  if (t === "yes_no") return ToggleLeft;
  if (t === "multi_select") return ListChecks;
  if (t === "url") return LinkIcon;

  if (
    t === "text" &&
    (label.includes("name") ||
      label.includes("user") ||
      label.includes("author") ||
      label.includes("person") ||
      label.includes("contact"))
  ) {
    return User;
  }

  if (
    t === "number" &&
    (label.includes("recommend") ||
      label.includes("rating") ||
      label.includes("rate") ||
      label.includes("score") ||
      label.includes("star") ||
      label.includes("0-10") ||
      label.includes("nps"))
  ) {
    return Star;
  }

  if (
    label.includes("satisfaction") ||
    label.includes("overall") ||
    label.includes("experience") ||
    label.includes("feeling") ||
    label.includes("quality")
  ) {
    return Trophy;
  }

  if (
    t === "textarea" &&
    (label.includes("improve") ||
      label.includes("suggest") ||
      label.includes("feedback") ||
      label.includes("idea") ||
      label.includes("thought") ||
      label.includes("what could"))
  ) {
    return Lightbulb;
  }

  if (t === "email" || label.includes("email") || label.includes("e-mail")) return Mail;
  if (t === "phone") return Phone;
  if (t === "number") return Hash;
  if (t === "date") return Calendar;
  if (t === "file") return Paperclip;
  if (t === "radio") return CircleDot;
  if (t === "checkbox") return CheckSquare;
  if (t === "select") return ListFilter;
  if (t === "textarea") return AlignLeft;

  return Type;
}

export function FieldControlIcon({
  field,
  className = "",
}: {
  field: FieldIconLookup;
  className?: string;
}) {
  const Icon = getFieldIcon(field);
  return <Icon className={`size-4 shrink-0 text-primary ${className}`} aria-hidden="true" />;
}

export function FieldLabelHeader({
  field,
  htmlFor,
}: {
  field: { label: string; type?: string; required?: boolean };
  htmlFor?: string;
}) {
  return (
    <div className="flex flex-wrap items-center gap-1.5 mb-2">
      <label
        htmlFor={htmlFor}
        className="inline-flex items-center text-sm font-semibold tracking-tight text-on-surface sm:text-[15px]"
      >
        <span className="min-w-0 wrap-break-word">{field.label}</span>
      </label>

      {field.required ? (
        <span className="text-xs font-semibold text-error select-none">*</span>
      ) : (
        <span className="text-xs font-medium text-outline select-none">(Optional)</span>
      )}
    </div>
  );
}
