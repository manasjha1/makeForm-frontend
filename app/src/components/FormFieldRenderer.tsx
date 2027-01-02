import type { FormField } from "../lib/form-types";
import { FieldControlIcon, FieldLabelHeader } from "../lib/field-icons";
import {
  normalizeFrontendType,
  PHONE_COUNTRIES,
} from "../lib/field-registry";
import { getOptionLabel, getOptionValue } from "../lib/field-options";
import type { UploadInfo } from "../lib/form-validation";
import CustomSelect from "./ui/custom-select";
import PreviewUpload from "./builder/PreviewUpload";
import SignaturePad from "./builder/SignaturePad";
import {
  Star,
  Heart,
  ThumbsUp,
  Check,
  ChevronDown,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";

export const formControlClass =
  "w-full min-h-12 rounded-xl border border-surface-container-highest bg-surface px-4 py-3 text-sm sm:text-base text-on-surface placeholder:text-[#8d8ba0] outline-none transition-all duration-150 hover:border-outline-variant focus:border-primary-container focus:bg-surface-container-high focus:ring-3 focus:ring-primary-container/15 aria-invalid:border-error";

export function MultiSelectControl({
  id,
  field,
  options,
  value,
  placeholder,
  invalid,
  describedBy,
  onChange,
}: {
  id: string;
  field: FormField;
  options: NonNullable<FormField["options"]>;
  value: string[];
  placeholder?: string;
  invalid?: boolean;
  describedBy?: string;
  onChange: (next: string[]) => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const outside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", outside);
    return () => document.removeEventListener("mousedown", outside);
  }, []);

  const toggle = (optVal: string) => {
    const next = value.includes(optVal)
      ? value.filter((item) => item !== optVal)
      : [...value, optVal];
    onChange(next);
  };

  return (
    <div ref={ref} className="relative w-full">
      <button
        type="button"
        id={id}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-invalid={invalid}
        aria-describedby={describedBy}
        onClick={() => setOpen((p) => !p)}
        className={`flex min-h-12 w-full items-center justify-between gap-2 rounded-xl border bg-surface px-3.5 py-2.5 text-left text-sm transition-all ${
          invalid
            ? "border-error"
            : open
              ? "border-primary-container bg-card ring-3 ring-primary-container/15"
              : "border-surface-container-highest hover:border-outline-variant"
        }`}
      >
        <FieldControlIcon field={field} />
        <div className="flex flex-wrap gap-1.5 min-w-0 flex-1">
          {value.length > 0 ? (
            value.map((val) => {
              const matched = options.find((o) => getOptionValue(o) === val);
              return (
                <span
                  key={val}
                  className="inline-flex items-center gap-1 rounded-md bg-primary-fixed px-2 py-0.5 text-xs font-semibold text-on-primary-fixed"
                >
                  {matched ? getOptionLabel(matched) : val}
                </span>
              );
            })
          ) : (
            <span className="text-[#8d8ba0]">{placeholder || "Select one or more options..."}</span>
          )}
        </div>
        <ChevronDown
          size={16}
          className={`shrink-0 text-gray-500 transition-transform ${open ? "rotate-180 text-primary" : ""}`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-multiselectable="true"
          className="absolute left-0 top-full z-40 mt-1.5 max-h-60 w-full overflow-y-auto rounded-xl border border-surface-container-highest bg-card p-1.5 shadow-lg"
        >
          {options.map((opt, idx) => {
            const optVal = getOptionValue(opt);
            const optLbl = getOptionLabel(opt);
            const checked = value.includes(optVal);
            return (
              <button
                key={idx}
                type="button"
                role="option"
                aria-selected={checked}
                onClick={() => toggle(optVal)}
                className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-colors ${
                  checked
                    ? "bg-primary-fixed/50 font-semibold text-on-primary-fixed"
                    : "text-on-surface hover:bg-primary-fixed/20"
                }`}
              >
                <span
                  className={`flex size-4 shrink-0 items-center justify-center rounded border ${
                    checked
                      ? "border-primary bg-primary text-white"
                      : "border-outline-variant bg-card"
                  }`}
                >
                  {checked && <Check size={11} />}
                </span>
                <span className="truncate">{optLbl}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

function PhoneControl({
  id,
  field,
  value,
  invalid,
  describedBy,
  onChange,
}: {
  id: string;
  field: FormField;
  value: string;
  invalid: boolean;
  describedBy?: string;
  onChange: (next: string) => void;
}) {
  const allowedList =
    field.allowedCountries && field.allowedCountries.length > 0
      ? PHONE_COUNTRIES.filter((c) => field.allowedCountries!.includes(c.code))
      : PHONE_COUNTRIES;
  const fallbackCountry =
    allowedList.find((c) => c.code === field.defaultCountry) || allowedList[0] || PHONE_COUNTRIES[0];

  const detectFromValue = () => {
    const trimmed = value.trim();
    if (!trimmed.startsWith("+")) return { country: fallbackCountry, local: trimmed };
    const sorted = [...allowedList].sort((a, b) => b.dialCode.length - a.dialCode.length);
    const matched = sorted.find((c) => trimmed.startsWith(c.dialCode));
    if (matched) {
      return { country: matched, local: trimmed.slice(matched.dialCode.length) };
    }
    return { country: fallbackCountry, local: trimmed.replace(/^\+\d+/, "") };
  };

  const { country, local } = detectFromValue();

  return (
    <div className="flex gap-2">
      <select
        aria-label={`${field.label} country code`}
        value={country.code}
        onChange={(e) => {
          const nextCountry =
            allowedList.find((c) => c.code === e.target.value) || fallbackCountry;
          const digits = local.replace(/\D/g, "");
          onChange(digits ? `${nextCountry.dialCode}${digits}` : "");
        }}
        className="min-h-12 shrink-0 rounded-xl border border-surface-container-highest bg-surface px-2.5 py-3 text-sm font-medium text-on-surface outline-none hover:border-outline-variant focus:border-primary-container focus:bg-surface-container-high"
      >
        {allowedList.map((c) => (
          <option key={c.code} value={c.code}>
            {c.code} ({c.dialCode})
          </option>
        ))}
      </select>
      <div className="relative min-w-0 flex-1">
        <FieldControlIcon
          field={field}
          className="absolute left-4 top-1/2 -translate-y-1/2"
        />
        <input
          id={id}
          name={field.id}
          type="tel"
          autoComplete="tel"
          required={field.required}
          aria-invalid={invalid}
          aria-describedby={describedBy}
          value={local}
          placeholder={field.placeholder || "(555) 123-4567"}
          onChange={(e) => {
            const digits = e.target.value.replace(/[^\d]/g, "");
            onChange(digits ? `${country.dialCode}${digits}` : "");
          }}
          className={`flex-1 ${formControlClass} pl-11`}
        />
      </div>
    </div>
  );
}

function format12HourTime(time24: string): string {
  const [hStr, mStr] = time24.split(":");
  const h = Number(hStr);
  if (!Number.isFinite(h) || !mStr) return time24;
  const suffix = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 || 12;
  return `${h12}:${mStr} ${suffix}`;
}

export default function FormFieldRenderer({
  field,
  id,
  value,
  error,
  uploadFiles,
  uploading = false,
  onChange,
  onUploadFilesChange,
  onLocalUploadSelected,
  onSignatureFile,
}: {
  field: FormField;
  id: string;
  value: any;
  error?: string;
  uploadFiles: UploadInfo[];
  uploading?: boolean;
  onChange: (next: any) => void;
  onUploadFilesChange: (next: UploadInfo[]) => void;
  onLocalUploadSelected?: (rawFiles: File[]) => void;
  onSignatureFile: (file: File, previewUrl: string) => void;
}) {
  const type = normalizeFrontendType(field.type);

  const invalid = Boolean(error);
  const describedBy =
    [field.helpText ? `${id}-help` : null, error ? `${id}-error` : null]
      .filter(Boolean)
      .join(" ") || undefined;

  const strValue = typeof value === "string" ? value : "";
  const isChoicesGroup =
    type === "radio" || (type === "checkbox" && Boolean(field.options?.length));

  if (isChoicesGroup) {
    return (
      <>
        <div className="min-w-0">
          <FieldLabelHeader field={field} />
          <div className="grid gap-1">
            {field.options?.map((option, index) => {
              const optLabel = getOptionLabel(option);
              const optVal = getOptionValue(option);
              const isChecked =
                type === "radio"
                  ? strValue === optVal
                  : Array.isArray(value) && value.includes(optVal);
              return (
                <label
                  key={index}
                  className={`flex cursor-pointer items-center gap-2 bg-card text-sm sm:text-base text-on-surface ${
                    isChecked ? "font-medium" : ""
                  }`}
                >
                  <input
                    type={type}
                    name={field.id}
                    value={optVal}
                    className="size-4 shrink-0 cursor-pointer accent-primary"
                    aria-invalid={invalid}
                    aria-describedby={describedBy}
                    checked={isChecked}
                    onChange={(event) => {
                      const current = Array.isArray(value) ? (value as string[]) : [];
                      onChange(
                        type === "radio"
                          ? optVal
                          : event.target.checked
                            ? [...current, optVal]
                            : current.filter((item) => item !== optVal)
                      );
                    }}
                  />
                  <span className="min-w-0 flex-1 whitespace-normal wrap-break-word">
                    {optLabel}
                  </span>
                </label>
              );
            })}
          </div>
        </div>
        {field.helpText && (
          <p id={`${id}-help`} className="text-xs leading-relaxed text-on-surface-variant">
            {field.helpText}
          </p>
        )}
        <p id={`${id}-error`} role={error ? "alert" : undefined} className="text-sm leading-5 text-error font-semibold">
          {error}
        </p>
      </>
    );
  }

  if (type === "checkbox") {
    return (
      <>
        <div className="min-w-0">
          <FieldLabelHeader field={field} htmlFor={id} />
          <label className="flex cursor-pointer items-center gap-2 bg-card text-sm sm:text-base font-medium text-on-surface">
            <input
              id={id}
              name={field.id}
              type="checkbox"
              aria-invalid={invalid}
              aria-describedby={describedBy}
              className="size-4.5 rounded-md border-outline-variant text-primary accent-primary cursor-pointer"
              checked={value === true}
              onChange={(event) => onChange(event.target.checked)}
            />
            <span className="text-on-surface">{field.placeholder || field.label}</span>
          </label>
        </div>
        {field.helpText && (
          <p id={`${id}-help`} className="text-xs leading-relaxed text-on-surface-variant">
            {field.helpText}
          </p>
        )}
        <p id={`${id}-error`} role={error ? "alert" : undefined} className="text-sm leading-5 text-error font-semibold">
          {error}
        </p>
      </>
    );
  }

  return (
    <>
      <FieldLabelHeader field={field} htmlFor={id} />
      {field.helpText && (
        <p id={`${id}-help`} className="text-xs leading-relaxed text-on-surface-variant mb-1.5">
          {field.helpText}
        </p>
      )}

      {type === "textarea" ? (
        <div className="relative">
          <FieldControlIcon field={field} className="absolute left-4 top-4" />
          <textarea
            id={id}
            name={field.id}
            required={field.required}
            rows={field.rows ?? 4}
            value={strValue}
            aria-invalid={invalid}
            aria-describedby={describedBy}
            placeholder={field.placeholder || "Share your response..."}
            onChange={(e) => onChange(e.target.value)}
            className="w-full min-h-24 rounded-xl border border-surface-container-highest bg-surface py-4 pl-11 pr-4 text-sm sm:text-base text-on-surface placeholder:text-[#8d8ba0] outline-none transition-all duration-150 hover:border-outline-variant focus:border-primary-container focus:bg-surface-container-high focus:ring-3 focus:ring-primary-container/15 resize-y aria-invalid:border-error"
          />
        </div>
      ) : type === "select" ? (
        <CustomSelect
          id={id}
          name={field.id}
          value={strValue}
          onChange={(val) => onChange(val)}
          options={field.options || []}
          placeholder={field.placeholder || "Choose an option"}
          error={invalid}
          required={field.required}
          describedBy={describedBy}
          leadingIcon={<FieldControlIcon field={field} />}
        />
      ) : type === "multi_select" ? (
        <MultiSelectControl
          id={id}
          field={field}
          options={field.options || []}
          value={Array.isArray(value) ? value : []}
          placeholder={field.placeholder}
          invalid={invalid}
          describedBy={describedBy}
          onChange={onChange}
        />
      ) : type === "yes_no" ? (
        <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label={field.label}>
          {(
            [
              { val: "yes", label: field.yesLabel || "Yes" },
              { val: "no", label: field.noLabel || "No" },
            ] as const
          ).map((item) => {
            const active = strValue.toLowerCase() === item.val;
            return (
              <button
                key={item.val}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => onChange(item.val)}
                className={`flex min-h-12 items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold transition-all cursor-pointer ${
                  active
                    ? "border-primary-container bg-primary-fixed/40 text-primary ring-2 ring-primary-container/25 shadow-xs"
                    : "border-surface-container-highest bg-surface text-on-surface hover:border-outline-variant hover:bg-card"
                }`}
              >
                {item.val === "yes" && <FieldControlIcon field={field} />}
                {item.label}
              </button>
            );
          })}
        </div>
      ) : type === "rating" ? (
        <div className="flex flex-wrap items-center gap-2 py-1" role="radiogroup" aria-label={field.label}>
          {Array.from({ length: field.maxRating ?? 5 }, (_, idx) => {
            const ratingNum = idx + 1;
            const currentRating = Number(value || 0);
            const active = ratingNum <= currentRating;
            const RatingIcon =
              field.ratingStyle === "heart"
                ? Heart
                : field.ratingStyle === "thumb"
                  ? ThumbsUp
                  : Star;
            return (
              <button
                key={ratingNum}
                type="button"
                role="radio"
                aria-checked={currentRating === ratingNum}
                aria-label={`Rate ${ratingNum} out of ${field.maxRating ?? 5}`}
                onClick={() => onChange(String(ratingNum))}
                className={`flex size-11 items-center justify-center rounded-xl border transition-all cursor-pointer ${
                  active
                    ? "border-primary-container bg-primary-fixed/50 text-primary shadow-xs"
                    : "border-surface-container-highest bg-surface text-outline hover:border-primary/40 hover:text-primary"
                }`}
              >
                <RatingIcon size={18} className={active ? "fill-current" : ""} />
              </button>
            );
          })}
          {Number(value) > 0 && (
            <span className="ml-1 text-xs font-semibold text-primary">
              {value} / {field.maxRating ?? 5}
            </span>
          )}
        </div>
      ) : type === "phone" ? (
        <PhoneControl
          id={id}
          field={field}
          value={strValue}
          invalid={invalid}
          describedBy={describedBy}
          onChange={onChange}
        />
      ) : type === "time" ? (
        <div className="space-y-1">
          <div className="relative">
            <FieldControlIcon field={field} className="absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              id={id}
              name={field.id}
              type="time"
              required={field.required}
              min={field.minTime}
              max={field.maxTime}
              value={strValue}
              aria-invalid={invalid}
              aria-describedby={describedBy}
              onChange={(e) => onChange(e.target.value)}
              className={`${formControlClass} pl-11`}
            />
          </div>
          {strValue && (field.timeFormat ?? "12h") === "12h" && (
            <p className="text-[11px] font-medium text-on-surface-variant">
              Selected: {format12HourTime(strValue)}
            </p>
          )}
        </div>
      ) : type === "datetime" ? (
        <div className="relative">
          <FieldControlIcon field={field} className="absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            id={id}
            name={field.id}
            type="datetime-local"
            required={field.required}
            min={field.minDateTime}
            max={field.maxDateTime}
            value={strValue}
            aria-invalid={invalid}
            aria-describedby={describedBy}
            onChange={(e) => onChange(e.target.value)}
            className={`${formControlClass} pl-11`}
          />
        </div>
      ) : type === "date_range" ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="relative">
            <span className="mb-1 block text-[11px] font-medium text-on-surface-variant">Start Date</span>
            <FieldControlIcon field={field} className="absolute left-4 top-8" />
            <input
              id={`${id}-start`}
              type="date"
              min={field.minDate}
              max={field.maxDate}
              value={value?.start || ""}
              aria-invalid={invalid}
              onChange={(e) => onChange({ ...(value || {}), start: e.target.value })}
              className={`${formControlClass} pl-11`}
            />
          </div>
          <div>
            <span className="mb-1 block text-[11px] font-medium text-on-surface-variant">End Date</span>
            <input
              id={`${id}-end`}
              type="date"
              min={value?.start || field.minDate}
              max={field.maxDate}
              value={value?.end || ""}
              aria-invalid={invalid}
              onChange={(e) => onChange({ ...(value || {}), end: e.target.value })}
              className={formControlClass}
            />
          </div>
        </div>
      ) : type === "slider" ? (
        <div className="rounded-xl border border-surface-container-highest bg-surface px-4 py-3.5 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="flex items-center gap-2 text-on-surface-variant font-medium">
              <FieldControlIcon field={field} />
              Adjust value
            </span>
            <span className="rounded-md bg-primary-fixed px-2.5 py-0.5 font-bold text-primary">
              {strValue !== "" ? strValue : field.min ?? 0}
            </span>
          </div>
          <input
            id={id}
            name={field.id}
            type="range"
            min={field.min ?? 0}
            max={field.max ?? 100}
            step={field.step ?? 1}
            value={strValue !== "" ? strValue : String(field.min ?? 0)}
            aria-invalid={invalid}
            aria-describedby={describedBy}
            onChange={(e) => onChange(e.target.value)}
            className="w-full accent-primary cursor-pointer"
          />
          <div className="flex justify-between text-[11px] text-outline">
            <span>{field.min ?? 0}</span>
            <span>{field.max ?? 100}</span>
          </div>
        </div>
      ) : type === "address" ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-xl border border-surface-container-highest bg-surface p-4">
          {(field.addressFields?.street?.enabled ?? true) && (
            <div className="sm:col-span-2">
              <label htmlFor={`${id}-street`} className="mb-1 block text-xs font-medium text-on-surface-variant">
                {field.addressFields?.street?.label || "Street Address"}
                {field.required && (field.addressFields?.street?.required ?? true) && (
                  <span className="text-error ml-0.5">*</span>
                )}
              </label>
              <div className="relative">
                <FieldControlIcon
                  field={field}
                  className="absolute left-3 top-1/2 -translate-y-1/2"
                />
                <input
                  id={`${id}-street`}
                  name={`${field.id}-street`}
                  type="text"
                  autoComplete="street-address"
                  required={Boolean(
                    field.required && (field.addressFields?.street?.required ?? true),
                  )}
                  aria-invalid={invalid}
                  aria-describedby={describedBy}
                  placeholder="123 Main St"
                  value={value?.street || ""}
                  onChange={(e) => onChange({ ...(value || {}), street: e.target.value })}
                  className="w-full rounded-lg border border-surface-container-highest bg-card py-2 pl-9 pr-3 text-sm text-on-surface outline-none focus:border-primary-container"
                />
              </div>
            </div>
          )}
          {(field.addressFields?.city?.enabled ?? true) && (
            <div>
              <label htmlFor={`${id}-city`} className="mb-1 block text-xs font-medium text-on-surface-variant">
                {field.addressFields?.city?.label || "City"}
                {field.required && (field.addressFields?.city?.required ?? true) && (
                  <span className="text-error ml-0.5">*</span>
                )}
              </label>
              <input
                id={`${id}-city`}
                name={`${field.id}-city`}
                type="text"
                autoComplete="address-level2"
                required={Boolean(
                  field.required && (field.addressFields?.city?.required ?? true),
                )}
                aria-invalid={invalid}
                aria-describedby={describedBy}
                placeholder="San Francisco"
                value={value?.city || ""}
                onChange={(e) => onChange({ ...(value || {}), city: e.target.value })}
                className="w-full rounded-lg border border-surface-container-highest bg-card px-3 py-2 text-sm text-on-surface outline-none focus:border-primary-container"
              />
            </div>
          )}
          {(field.addressFields?.state?.enabled ?? true) && (
            <div>
              <label htmlFor={`${id}-state`} className="mb-1 block text-xs font-medium text-on-surface-variant">
                {field.addressFields?.state?.label || "State / Province"}
                {field.required && (field.addressFields?.state?.required ?? true) && (
                  <span className="text-error ml-0.5">*</span>
                )}
              </label>
              <input
                id={`${id}-state`}
                name={`${field.id}-state`}
                type="text"
                autoComplete="address-level1"
                required={Boolean(
                  field.required && (field.addressFields?.state?.required ?? true),
                )}
                aria-invalid={invalid}
                aria-describedby={describedBy}
                placeholder="CA"
                value={value?.state || ""}
                onChange={(e) => onChange({ ...(value || {}), state: e.target.value })}
                className="w-full rounded-lg border border-surface-container-highest bg-card px-3 py-2 text-sm text-on-surface outline-none focus:border-primary-container"
              />
            </div>
          )}
          {(field.addressFields?.postalCode?.enabled ?? true) && (
            <div>
              <label htmlFor={`${id}-postal-code`} className="mb-1 block text-xs font-medium text-on-surface-variant">
                {field.addressFields?.postalCode?.label || "Postal Code"}
                {field.required && (field.addressFields?.postalCode?.required ?? true) && (
                  <span className="text-error ml-0.5">*</span>
                )}
              </label>
              <input
                id={`${id}-postal-code`}
                name={`${field.id}-postal-code`}
                type="text"
                autoComplete="postal-code"
                required={Boolean(
                  field.required &&
                    (field.addressFields?.postalCode?.required ?? true),
                )}
                aria-invalid={invalid}
                aria-describedby={describedBy}
                placeholder="94107"
                value={value?.postalCode || ""}
                onChange={(e) => onChange({ ...(value || {}), postalCode: e.target.value })}
                className="w-full rounded-lg border border-surface-container-highest bg-card px-3 py-2 text-sm text-on-surface outline-none focus:border-primary-container"
              />
            </div>
          )}
          {(field.addressFields?.country?.enabled ?? true) && (
            <div>
              <label htmlFor={`${id}-country`} className="mb-1 block text-xs font-medium text-on-surface-variant">
                {field.addressFields?.country?.label || "Country"}
                {field.required && (field.addressFields?.country?.required ?? true) && (
                  <span className="text-error ml-0.5">*</span>
                )}
              </label>
              <input
                id={`${id}-country`}
                name={`${field.id}-country`}
                type="text"
                autoComplete="country-name"
                required={Boolean(
                  field.required && (field.addressFields?.country?.required ?? true),
                )}
                aria-invalid={invalid}
                aria-describedby={describedBy}
                placeholder="United States"
                value={value?.country || ""}
                onChange={(e) => onChange({ ...(value || {}), country: e.target.value })}
                className="w-full rounded-lg border border-surface-container-highest bg-card px-3 py-2 text-sm text-on-surface outline-none focus:border-primary-container"
              />
            </div>
          )}
        </div>
      ) : type === "file" || type === "image_upload" ? (
        <PreviewUpload
          field={field}
          id={id}
          invalid={invalid}
          files={uploadFiles}
          uploading={uploading}
          onFilesChange={onUploadFilesChange}
          onLocalFilesSelected={onLocalUploadSelected}
        />
      ) : type === "signature" ? (
        <SignaturePad
          id={id}
          invalid={invalid}
          uploading={uploading}
          capturedUrl={uploadFiles[0]?.url}
          onCaptureFile={onSignatureFile}
          onClear={() => {
            onUploadFilesChange([]);
            onChange("");
          }}
        />
      ) : (
        <div className="relative">
          <FieldControlIcon field={field} className="absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            id={id}
            name={field.id}
            required={field.required}
            type={
              type === "email"
                ? "email"
                : type === "number"
                  ? "number"
                  : type === "date"
                    ? "date"
                    : type === "url"
                      ? "url"
                      : "text"
            }
            autoComplete={
              type === "email"
                ? "email"
                : type === "url"
                  ? "url"
                  : type === "text"
                    ? "on"
                    : "off"
            }
            value={strValue}
            step={type === "number" ? (field.step ?? "any") : undefined}
            min={type === "date" ? field.minDate : field.min}
            max={type === "date" ? field.maxDate : field.max}
            minLength={field.minLength}
            maxLength={field.maxLength}
            aria-invalid={invalid}
            aria-describedby={describedBy}
            placeholder={
              field.placeholder ||
              (type === "number"
                ? "Enter number"
                : type === "email"
                  ? "Enter your email"
                  : type === "url"
                    ? "https://example.com"
                    : "Enter text")
            }
            onChange={(e) => onChange(e.target.value)}
            className={`${formControlClass} pl-11`}
          />
        </div>
      )}

      <p id={`${id}-error`} role={error ? "alert" : undefined} className="text-sm leading-5 text-error font-semibold">
        {error}
      </p>
    </>
  );
}
