import { useRef, useState } from "react";
import { Upload, ShieldAlert, Loader2 } from "lucide-react";
import type { AddressFieldsConfig, FormField } from "../../lib/form-types";
import {
  DEFAULT_IMAGE_EXTENSIONS,
  getFieldMeta,
  normalizeFrontendType,
  PHONE_COUNTRIES,
} from "../../lib/field-registry";
import { getOptionLabel, getOptionValue } from "../../lib/field-options";
import { uploadFormAsset } from "../../services/forms";
import toast from "react-hot-toast";

export type SettingsProps = {
  field: FormField;
  formId?: string;
  onChange: (patch: Partial<FormField>) => void;
};

const ADDRESS_KEYS: Array<{
  key: keyof AddressFieldsConfig;
  defaultLabel: string;
}> = [
  { key: "street", defaultLabel: "Street Address" },
  { key: "city", defaultLabel: "City" },
  { key: "state", defaultLabel: "State / Province" },
  { key: "postalCode", defaultLabel: "Postal Code" },
  { key: "country", defaultLabel: "Country" },
];

export default function GeneralSettings({ field, formId, onChange }: SettingsProps) {
  const type = normalizeFrontendType(field.type);
  const meta = getFieldMeta(type);
  const assetInputRef = useRef<HTMLInputElement>(null);
  const [uploadingAsset, setUploadingAsset] = useState(false);

  const handleImageUpload = async (file?: File) => {
    if (!file) return;
    const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
    if (!token) {
      toast.error("Please sign in to upload image assets, or paste an image URL.");
      return;
    }
    setUploadingAsset(true);
    try {
      const uploaded = await uploadFormAsset(file, formId);
      onChange({
        imageUrl: uploaded.url,
        imageAssetId: uploaded.fileId,
        altText: field.altText || file.name,
      });
      toast.success("Image asset uploaded!");
    } catch (err: any) {
      toast.error(err?.message || "Image asset upload failed");
    } finally {
      setUploadingAsset(false);
    }
  };

  // Layout & Content Elements
  if (type === "heading") {
    return (
      <>
        <label className="studio-label">
          Heading Text <span className="studio-required">*</span>
          <input
            className="studio-control"
            value={field.content ?? field.label}
            onChange={(e) => onChange({ content: e.target.value, label: e.target.value })}
          />
        </label>
        <label className="studio-label">
          Heading Size
          <select
            className="studio-control"
            value={field.headingLevel ?? "h2"}
            onChange={(e) => onChange({ headingLevel: e.target.value as "h2" | "h3" | "h4" })}
          >
            <option value="h2">Large Section Heading (H2)</option>
            <option value="h3">Medium Subsection (H3)</option>
            <option value="h4">Small Subheading (H4)</option>
          </select>
        </label>
        <label className="studio-label">
          Alignment
          <select
            className="studio-control"
            value={field.textAlign ?? "left"}
            onChange={(e) => onChange({ textAlign: e.target.value as "left" | "center" | "right" })}
          >
            <option value="left">Left</option>
            <option value="center">Center</option>
            <option value="right">Right</option>
          </select>
        </label>
        <label className="studio-label">
          Subtext / Subtitle
          <textarea
            className="studio-control"
            rows={2}
            placeholder="Optional supporting note..."
            value={field.helpText ?? ""}
            onChange={(e) => onChange({ helpText: e.target.value })}
          />
        </label>
      </>
    );
  }

  if (type === "paragraph") {
    return (
      <>
        <label className="studio-label">
          Block Title (for builder list)
          <input
            className="studio-control"
            value={field.label}
            onChange={(e) => onChange({ label: e.target.value })}
          />
        </label>
        <label className="studio-label">
          Paragraph Content <span className="studio-required">*</span>
          <textarea
            className="studio-control"
            rows={4}
            placeholder="Write instructions, disclosures, or descriptive copy..."
            value={field.content ?? ""}
            onChange={(e) => onChange({ content: e.target.value })}
          />
        </label>
        <div className="grid grid-cols-2 gap-2">
          <label className="studio-label">
            Text Size
            <select
              className="studio-control"
              value={field.fontSize ?? "sm"}
              onChange={(e) => onChange({ fontSize: e.target.value as "sm" | "base" | "lg" })}
            >
              <option value="sm">Small (14px)</option>
              <option value="base">Body (16px)</option>
              <option value="lg">Lead (18px)</option>
            </select>
          </label>
          <label className="studio-label">
            Alignment
            <select
              className="studio-control"
              value={field.textAlign ?? "left"}
              onChange={(e) => onChange({ textAlign: e.target.value as "left" | "center" | "right" })}
            >
              <option value="left">Left</option>
              <option value="center">Center</option>
              <option value="right">Right</option>
            </select>
          </label>
        </div>
      </>
    );
  }

  if (type === "divider") {
    return (
      <>
        <label className="studio-label">
          Divider Name (builder only)
          <input
            className="studio-control"
            value={field.label}
            onChange={(e) => onChange({ label: e.target.value })}
          />
        </label>
        <label className="studio-label">
          Line Style
          <select
            className="studio-control"
            value={field.dividerStyle ?? "solid"}
            onChange={(e) =>
              onChange({ dividerStyle: e.target.value as "solid" | "dashed" | "dotted" })
            }
          >
            <option value="solid">Solid Line</option>
            <option value="dashed">Dashed Line</option>
            <option value="dotted">Dotted Line</option>
          </select>
        </label>
        <label className="studio-label">
          Thickness (px)
          <select
            className="studio-control"
            value={field.dividerThickness ?? 1}
            onChange={(e) => onChange({ dividerThickness: Number(e.target.value) })}
          >
            <option value={1}>Thin (1px)</option>
            <option value={2}>Medium (2px)</option>
            <option value={3}>Thick (3px)</option>
          </select>
        </label>
      </>
    );
  }

  if (type === "image") {
    return (
      <>
        <label className="studio-label">
          Title / Caption
          <input
            className="studio-control"
            value={field.label}
            onChange={(e) => onChange({ label: e.target.value })}
          />
        </label>
        <label className="studio-label">
          Image Source URL
          <input
            className="studio-control"
            type="url"
            placeholder="https://example.com/banner.png"
            value={field.imageUrl ?? ""}
            onChange={(e) => onChange({ imageUrl: e.target.value, imageAssetId: undefined })}
          />
        </label>
        <div>
          <input
            ref={assetInputRef}
            type="file"
            accept={DEFAULT_IMAGE_EXTENSIONS}
            className="hidden"
            onChange={(e) => {
              handleImageUpload(e.target.files?.[0]);
              if (e.target) e.target.value = "";
            }}
          />
          <button
            type="button"
            disabled={uploadingAsset}
            onClick={() => assetInputRef.current?.click()}
            className="studio-button w-full"
          >
            {uploadingAsset ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
            {uploadingAsset ? "Uploading image..." : "Upload image asset to server"}
          </button>
          <p className="studio-muted mt-1">Stored securely on server without embedding base64 in form JSON.</p>
        </div>
        <label className="studio-label">
          Alternative Text (Accessibility)
          <input
            className="studio-control"
            placeholder="Describe this image..."
            value={field.altText ?? ""}
            onChange={(e) => onChange({ altText: e.target.value })}
          />
        </label>
        <div className="grid grid-cols-2 gap-2">
          <label className="studio-label">
            Size
            <select
              className="studio-control"
              value={field.imageWidth ?? "full"}
              onChange={(e) =>
                onChange({ imageWidth: e.target.value as "auto" | "sm" | "md" | "full" })
              }
            >
              <option value="sm">Small (240px)</option>
              <option value="md">Medium (420px)</option>
              <option value="auto">Natural Width</option>
              <option value="full">Full Container Width</option>
            </select>
          </label>
          <label className="studio-label">
            Alignment
            <select
              className="studio-control"
              value={field.imageAlign ?? "center"}
              onChange={(e) =>
                onChange({ imageAlign: e.target.value as "left" | "center" | "right" })
              }
            >
              <option value="left">Left</option>
              <option value="center">Center</option>
              <option value="right">Right</option>
            </select>
          </label>
        </div>
        <label className="studio-label">
          Image Caption / Description
          <textarea
            className="studio-control"
            rows={2}
            value={field.helpText ?? ""}
            onChange={(e) => onChange({ helpText: e.target.value })}
          />
        </label>
      </>
    );
  }

  // System Field: Hidden
  if (type === "hidden") {
    return (
      <>
        <label className="studio-label">
          Display Label (admin only) <span className="studio-required">*</span>
          <input
            className="studio-control"
            value={field.label}
            onChange={(e) => onChange({ label: e.target.value })}
          />
        </label>
        <label className="studio-label">
          Internal Field Identifier
          <input
            className="studio-control font-mono"
            placeholder="e.g. utm_campaign or source_code"
            value={field.fieldKey ?? ""}
            onChange={(e) =>
              onChange({
                fieldKey: e.target.value.replace(/[^a-zA-Z0-9_-]/g, "_"),
              })
            }
          />
        </label>
        <label className="studio-label">
          Predefined Value
          <input
            className="studio-control"
            placeholder="Static server-enforced default value..."
            value={field.defaultValue ?? ""}
            onChange={(e) => onChange({ defaultValue: e.target.value })}
          />
        </label>
        <label className="studio-toggle-row">
          <span>
            <span className="studio-label">Allow URL Parameter Prefill</span>
            <span className="studio-muted">
              Read ?{field.fieldKey || field.id}=value from form URL when present
            </span>
          </span>
          <input
            type="checkbox"
            className="studio-toggle"
            checked={Boolean(field.allowUrlPrefill)}
            onChange={(e) => onChange({ allowUrlPrefill: e.target.checked })}
          />
        </label>
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-[11px] leading-relaxed text-amber-950 flex gap-2">
          <ShieldAlert size={15} className="shrink-0 text-amber-700 mt-0.5" />
          <span>
            Hidden fields are invisible to respondents and are never trusted for authorization, ownership, or privilege checks.
          </span>
        </div>
      </>
    );
  }

  return (
    <>
      {type === "checkbox" && !field.options?.length && (
        <label className="studio-toggle-row">
          <span>
            <span className="studio-label">Checked by default</span>
            <span className="studio-muted">Initial state in the live preview</span>
          </span>
          <input
            className="studio-toggle"
            type="checkbox"
            checked={field.defaultValue === "true"}
            onChange={(event) => onChange({ defaultValue: String(event.target.checked) })}
          />
        </label>
      )}

      <label className="studio-label">
        Field Label <span className="studio-required">*</span>
        <input
          className="studio-control"
          value={field.label}
          onChange={(event) => onChange({ label: event.target.value })}
        />
      </label>

      {meta.supportsPlaceholder && (
        <label className="studio-label">
          Placeholder Text
          <input
            className="studio-control"
            placeholder="e.g. Enter value..."
            value={field.placeholder ?? ""}
            onChange={(event) => onChange({ placeholder: event.target.value })}
          />
        </label>
      )}

      <label className="studio-label">
        Help Text / Description
        <textarea
          className="studio-control"
          rows={2}
          placeholder="Explanatory guide below field..."
          value={field.helpText ?? ""}
          onChange={(event) => onChange({ helpText: event.target.value })}
        />
      </label>

      {/* Type-specific General Settings */}
      {type === "textarea" && (
        <label className="studio-label">
          Visible Rows
          <input
            type="number"
            min={2}
            max={16}
            className="studio-control"
            value={field.rows ?? 4}
            onChange={(e) => {
              const v = Math.max(2, Math.min(16, Math.floor(Number(e.target.value) || 4)));
              onChange({ rows: v });
            }}
          />
        </label>
      )}

      {type === "phone" && (
        <label className="studio-label">
          Default Country Code
          <select
            className="studio-control"
            value={field.defaultCountry ?? "US"}
            onChange={(e) => onChange({ defaultCountry: e.target.value })}
          >
            {PHONE_COUNTRIES.map((c) => (
              <option key={c.code} value={c.code}>
                {c.name} ({c.dialCode})
              </option>
            ))}
          </select>
        </label>
      )}

      {type === "yes_no" && (
        <div className="grid grid-cols-2 gap-2">
          <label className="studio-label">
            Yes Label
            <input
              className="studio-control"
              value={field.yesLabel ?? "Yes"}
              onChange={(e) => onChange({ yesLabel: e.target.value })}
            />
          </label>
          <label className="studio-label">
            No Label
            <input
              className="studio-control"
              value={field.noLabel ?? "No"}
              onChange={(e) => onChange({ noLabel: e.target.value })}
            />
          </label>
        </div>
      )}

      {type === "rating" && (
        <div className="grid grid-cols-2 gap-2">
          <label className="studio-label">
            Maximum Scale
            <select
              className="studio-control"
              value={field.maxRating ?? 5}
              onChange={(e) => onChange({ maxRating: Number(e.target.value) })}
            >
              {[3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
                <option key={num} value={num}>
                  1 – {num}
                </option>
              ))}
            </select>
          </label>
          <label className="studio-label">
            Icon Style
            <select
              className="studio-control"
              value={field.ratingStyle ?? "star"}
              onChange={(e) =>
                onChange({ ratingStyle: e.target.value as "star" | "heart" | "thumb" })
              }
            >
              <option value="star">Stars</option>
              <option value="heart">Hearts</option>
              <option value="thumb">Thumbs Up</option>
            </select>
          </label>
        </div>
      )}

      {(type === "time" || type === "datetime") && (
        <label className="studio-label">
          Time Display Format
          <select
            className="studio-control"
            value={field.timeFormat ?? "12h"}
            onChange={(e) => onChange({ timeFormat: e.target.value as "12h" | "24h" })}
          >
            <option value="12h">12-hour (AM / PM)</option>
            <option value="24h">24-hour (HH:MM)</option>
          </select>
        </label>
      )}

      {type === "address" && (
        <div className="space-y-2 rounded-lg border border-surface-container-highest bg-surface p-3">
          <span className="studio-label">Address Components</span>
          {ADDRESS_KEYS.map(({ key, defaultLabel }) => {
            const current = field.addressFields?.[key] ?? {
              enabled: true,
              required: true,
              label: defaultLabel,
            };
            const updateSub = (patch: Partial<typeof current>) =>
              onChange({
                addressFields: {
                  ...field.addressFields,
                  [key]: { ...current, ...patch },
                },
              });
            return (
              <div key={key} className="rounded-md border border-surface-container-highest bg-white p-2 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <label className="flex items-center gap-2 text-xs font-medium text-on-surface">
                    <input
                      type="checkbox"
                      checked={current.enabled}
                      onChange={(e) => updateSub({ enabled: e.target.checked })}
                    />
                    {defaultLabel}
                  </label>
                  {current.enabled && (
                    <label className="flex items-center gap-1.5 text-[11px] text-on-surface-variant">
                      <input
                        type="checkbox"
                        checked={current.required}
                        onChange={(e) => updateSub({ required: e.target.checked })}
                      />
                      Required
                    </label>
                  )}
                </div>
                {current.enabled && (
                  <input
                    className="studio-control py-1! text-[11px]!"
                    value={current.label ?? defaultLabel}
                    placeholder={defaultLabel}
                    onChange={(e) => updateSub({ label: e.target.value })}
                  />
                )}
              </div>
            );
          })}
        </div>
      )}

      {meta.supportsDefaultValue && (
        <label className="studio-label">
          Default Value
          {type === "select" || type === "radio" ? (
            <select
              className="studio-control"
              value={field.defaultValue ?? ""}
              onChange={(event) => onChange({ defaultValue: event.target.value })}
            >
              <option value="">No default</option>
              {field.options?.map((option, index) => (
                <option key={index} value={getOptionValue(option)}>
                  {getOptionLabel(option)}
                </option>
              ))}
            </select>
          ) : type === "yes_no" ? (
            <select
              className="studio-control"
              value={field.defaultValue ?? ""}
              onChange={(e) => onChange({ defaultValue: e.target.value })}
            >
              <option value="">No default</option>
              <option value="yes">{field.yesLabel || "Yes"}</option>
              <option value="no">{field.noLabel || "No"}</option>
            </select>
          ) : type === "rating" ? (
            <select
              className="studio-control"
              value={field.defaultValue ?? ""}
              onChange={(e) => onChange({ defaultValue: e.target.value })}
            >
              <option value="">No default</option>
              {Array.from({ length: field.maxRating ?? 5 }, (_, idx) => idx + 1).map((n) => (
                <option key={n} value={String(n)}>
                  {n}
                </option>
              ))}
            </select>
          ) : (
            <input
              className="studio-control"
              type={
                type === "textarea" || type === "phone" || type === "url"
                  ? "text"
                  : type === "slider" || type === "number"
                    ? "number"
                    : type === "datetime"
                      ? "datetime-local"
                      : type
              }
              min={type === "slider" ? (field.min ?? 0) : field.min}
              max={type === "slider" ? (field.max ?? 100) : field.max}
              step={type === "slider" ? (field.step ?? 1) : field.step}
              placeholder="Pre-filled value"
              value={field.defaultValue ?? ""}
              onChange={(event) => onChange({ defaultValue: event.target.value })}
            />
          )}
        </label>
      )}

      {meta.supportsRequired && (
        <label className="studio-toggle-row">
          <span>
            <span className="studio-label">Required Field</span>
            <span className="studio-muted">Prevents form submission if empty</span>
          </span>
          <input
            type="checkbox"
            className="studio-toggle"
            checked={field.required}
            onChange={(event) => onChange({ required: event.target.checked })}
          />
        </label>
      )}
    </>
  );
}
