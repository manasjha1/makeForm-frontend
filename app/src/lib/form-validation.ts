import type { FormField } from "./form-types";
import type { Answers } from "./studio-model";
import {
  DEFAULT_IMAGE_EXTENSIONS,
  isContentType,
  normalizeFrontendType,
  PHONE_COUNTRIES,
} from "./field-registry";
import { getOptionValues } from "./field-options";

export type UploadInfo = {
  name: string;
  size: number;
  type: string;
  fileId?: string;
  url?: string;
  mimeType?: string;
};

export type UploadValue = UploadInfo | UploadInfo[] | undefined;

export function isValidCalendarDate(text: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
  if (!match) return false;
  const date = new Date(`${text}T00:00:00Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === text;
}

export function isValidTime24(text: string): boolean {
  return /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(text);
}

export function isValidDateTimeLocal(text: string): boolean {
  const match = /^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})(?::\d{2})?$/.exec(text);
  if (!match) return false;
  return isValidCalendarDate(match[1]) && isValidTime24(match[2]);
}

function validateUploadItems(
  field: FormField,
  items: UploadInfo[],
  isImageOnly: boolean
): string {
  const maxFiles =
    normalizeFrontendType(field.type) === "signature"
      ? 1
      : Math.max(1, Math.min(20, field.maxFiles ?? 1));
  if (items.length > maxFiles) {
    return `Upload at most ${maxFiles} file(s).`;
  }

  const acceptList = (
    field.accept || (isImageOnly ? DEFAULT_IMAGE_EXTENSIONS : "")
  )
    .split(",")
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);

  for (const file of items) {
    if (!Number.isFinite(file.size) || file.size < 0) {
      return "Choose a file with a valid size.";
    }
    if (field.maxFileSize && file.size > field.maxFileSize * 1024 * 1024) {
      return `Choose a file smaller than ${field.maxFileSize} MB.`;
    }
    if (isImageOnly) {
      const allowedImgExts = DEFAULT_IMAGE_EXTENSIONS.split(",");
      const matchesImgExt = allowedImgExts.some((ext) =>
        file.name.toLowerCase().endsWith(ext)
      );
      const mime = (file.type || file.mimeType || "").toLowerCase();
      if (!matchesImgExt && !mime.startsWith("image/")) {
        return "Choose an accepted image file (.png, .jpg, .jpeg, .webp, .gif).";
      }
    }
    if (acceptList.length > 0) {
      const mime = (file.type || file.mimeType || "").toLowerCase();
      const matched = acceptList.some((item) =>
        item.startsWith(".")
          ? file.name.toLowerCase().endsWith(item)
          : item.endsWith("/*")
            ? mime.startsWith(item.slice(0, -1))
            : mime === item
      );
      if (!matched) {
        return isImageOnly
          ? "Choose an accepted image format."
          : "Choose an accepted file type.";
      }
    }
  }
  return "";
}

export function validateAnswers(
  fields: FormField[],
  answers: Answers,
  files: Record<string, UploadValue> = {}
): Record<string, string> {
  const errors: Record<string, string> = {};

  for (const field of fields) {
    const type = normalizeFrontendType(field.type);
    if (isContentType(type) || type === "hidden") continue;

    const value = answers[field.id];
    const text = typeof value === "string" ? value : "";

    const uploadEntry = files[field.id];
    const uploadItems: UploadInfo[] = Array.isArray(uploadEntry)
      ? uploadEntry
      : uploadEntry
        ? [uploadEntry]
        : Array.isArray(value) && value.length > 0 && typeof value[0] === "object"
          ? (value as UploadInfo[])
          : value && typeof value === "object" && "fileId" in value
            ? [value as UploadInfo]
            : [];

    const isUploadType = type === "file" || type === "image_upload" || type === "signature";

    const empty = isUploadType
      ? uploadItems.length === 0
      : type === "date_range"
        ? !value || typeof value !== "object" || !value.start || !value.end
        : type === "address"
          ? !value ||
            typeof value !== "object" ||
            Object.values(value).every((v) => !v || !String(v).trim())
          : Array.isArray(value)
            ? value.length === 0
            : typeof value === "number"
              ? !Number.isFinite(value)
              : !value || !String(value).trim();

    let error = field.required && empty ? "This field is required." : "";

    if (!empty) {
      if (type === "text") {
        if (field.minLength !== undefined && text.length < field.minLength) {
          error = `Use at least ${field.minLength} characters.`;
        } else if (field.maxLength !== undefined && text.length > field.maxLength) {
          error = `Use at most ${field.maxLength} characters.`;
        } else if (
          field.characterRestriction === "letters_only" &&
          !/^[A-Za-z\s'-]+$/.test(text)
        ) {
          error = "Only letters and spaces are allowed.";
        } else if (
          field.characterRestriction === "numbers_only" &&
          !/^\d+$/.test(text)
        ) {
          error = "Only digits (0–9) are allowed.";
        } else if (
          field.characterRestriction === "alphanumeric" &&
          !/^[A-Za-z0-9\s_-]+$/.test(text)
        ) {
          error = "Only letters and numbers are allowed.";
        }
      } else if (type === "textarea") {
        if (field.minLength !== undefined && text.length < field.minLength) {
          error = `Use at least ${field.minLength} characters.`;
        } else if (field.maxLength !== undefined && text.length > field.maxLength) {
          error = `Use at most ${field.maxLength} characters.`;
        }
      } else if (type === "email") {
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text.trim())) {
          error = "Enter a valid email address.";
        } else if (field.minLength !== undefined && text.length < field.minLength) {
          error = `Use at least ${field.minLength} characters.`;
        } else if (field.maxLength !== undefined && text.length > field.maxLength) {
          error = `Use at most ${field.maxLength} characters.`;
        }
      } else if (type === "phone") {
        const cleaned = text.trim().replace(/[\s\-().]/g, "");
        if (!/^\+[1-9]\d{6,14}$/.test(cleaned)) {
          error = "Enter a valid phone number with country code (e.g. +14155552671).";
        } else if (field.allowedCountries && field.allowedCountries.length > 0) {
          const allowedDial = PHONE_COUNTRIES.filter((c) =>
            field.allowedCountries!.includes(c.code)
          ).map((c) => c.dialCode);
          if (allowedDial.length > 0 && !allowedDial.some((d) => cleaned.startsWith(d))) {
            error = `Allowed country codes: ${field.allowedCountries.join(", ")}.`;
          }
        }
      } else if (type === "url") {
        try {
          const parsed = new URL(text.trim());
          if (!["http:", "https:"].includes(parsed.protocol)) {
            error = "URL must start with http:// or https://.";
          }
        } catch {
          error = "Enter a valid URL (e.g. https://example.com).";
        }
      } else if (type === "number" || type === "slider") {
        const raw = typeof value === "number" ? String(value) : text;
        const number = Number(raw);
        const min = type === "slider" ? (field.min ?? 0) : field.min;
        const max = type === "slider" ? (field.max ?? 100) : field.max;

        if (
          !/^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$/.test(raw.trim()) ||
          !Number.isFinite(number)
        ) {
          error = "Enter a valid number.";
        } else if (min !== undefined && number < min) {
          error = `Enter a value of at least ${min}.`;
        } else if (max !== undefined && number > max) {
          error = `Enter a value of at most ${max}.`;
        } else if (field.step && field.step > 0) {
          const steps = (number - (min ?? 0)) / field.step;
          if (!Number.isFinite(steps) || Math.abs(steps - Math.round(steps)) > 1e-7) {
            error = `Use increments of ${field.step} starting at ${min ?? 0}.`;
          }
        }
      } else if (type === "select" || type === "radio") {
        const validOpts = getOptionValues(field.options);
        if (validOpts.length > 0 && !validOpts.includes(text)) {
          error = "Choose an available option.";
        }
      } else if (type === "multi_select") {
        const validOpts = getOptionValues(field.options);
        const arr = Array.isArray(value) ? value.map(String) : [];
        if (arr.some((item) => !validOpts.includes(item))) {
          error = "Choose available options.";
        } else if (field.minSelections !== undefined && arr.length < field.minSelections) {
          error = `Select at least ${field.minSelections} option(s).`;
        } else if (field.maxSelections !== undefined && arr.length > field.maxSelections) {
          error = `Select at most ${field.maxSelections} option(s).`;
        }
      } else if (type === "checkbox") {
        const validOpts = getOptionValues(field.options);
        if (validOpts.length > 0 && Array.isArray(value)) {
          if (value.some((item) => !validOpts.includes(String(item)))) {
            error = "Choose available options.";
          } else if (field.minSelections !== undefined && value.length < field.minSelections) {
            error = `Select at least ${field.minSelections} option(s).`;
          } else if (field.maxSelections !== undefined && value.length > field.maxSelections) {
            error = `Select at most ${field.maxSelections} option(s).`;
          }
        }
      } else if (type === "yes_no") {
        const normalized = text.trim().toLowerCase();
        if (normalized !== "yes" && normalized !== "no") {
          error = "Choose Yes or No.";
        }
      } else if (type === "rating") {
        const maxRating = field.maxRating && field.maxRating >= 3 ? field.maxRating : 5;
        const num = Number(value);
        if (!Number.isInteger(num) || num < 1 || num > maxRating) {
          error = `Select a rating from 1 to ${maxRating}.`;
        }
      } else if (type === "date") {
        if (!isValidCalendarDate(text)) {
          error = "Enter a valid date.";
        } else if (field.minDate && text < field.minDate) {
          error = `Date must be on or after ${field.minDate}.`;
        } else if (field.maxDate && text > field.maxDate) {
          error = `Date must be on or before ${field.maxDate}.`;
        }
      } else if (type === "time") {
        if (!isValidTime24(text)) {
          error = "Enter a valid time.";
        } else if (field.minTime && text < field.minTime) {
          error = `Time must be at or after ${field.minTime}.`;
        } else if (field.maxTime && text > field.maxTime) {
          error = `Time must be at or before ${field.maxTime}.`;
        }
      } else if (type === "datetime") {
        if (!isValidDateTimeLocal(text)) {
          error = "Enter a valid date and time.";
        } else {
          const comparable = text.slice(0, 16);
          if (field.minDateTime && comparable < field.minDateTime.slice(0, 16)) {
            error = `Must be on or after ${field.minDateTime.replace("T", " ")}.`;
          } else if (field.maxDateTime && comparable > field.maxDateTime.slice(0, 16)) {
            error = `Must be on or before ${field.maxDateTime.replace("T", " ")}.`;
          }
        }
      } else if (type === "date_range") {
        const start = typeof value?.start === "string" ? value.start : "";
        const end = typeof value?.end === "string" ? value.end : "";
        if (!isValidCalendarDate(start) || !isValidCalendarDate(end)) {
          error = "Enter both a valid start and end date.";
        } else if (start > end) {
          error = "End date must be on or after start date.";
        } else if (field.minDate && start < field.minDate) {
          error = `Start date must be on or after ${field.minDate}.`;
        } else if (field.maxDate && end > field.maxDate) {
          error = `End date must be on or before ${field.maxDate}.`;
        }
      } else if (type === "address") {
        const defaults = {
          street: { enabled: true, required: true, label: "Street Address" },
          city: { enabled: true, required: true, label: "City" },
          state: { enabled: true, required: true, label: "State / Province" },
          postalCode: { enabled: true, required: true, label: "Postal Code" },
          country: { enabled: true, required: true, label: "Country" },
        };
        const sub = field.addressFields || {};
        for (const key of ["street", "city", "state", "postalCode", "country"] as const) {
          const cfg = { ...defaults[key], ...(sub[key] || {}) };
          if (!cfg.enabled) continue;
          const part = typeof value?.[key] === "string" ? value[key].trim() : "";
          if (field.required && cfg.required && !part) {
            error = `Enter ${cfg.label || key}.`;
            break;
          }
        }
      } else if (isUploadType) {
        error = validateUploadItems(field, uploadItems, type === "image_upload");
      }
    }

    if (error) errors[field.id] = field.errorMessage || error;
  }

  return errors;
}
