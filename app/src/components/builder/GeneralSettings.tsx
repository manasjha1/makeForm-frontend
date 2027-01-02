import type { AddressFieldsConfig, FormField } from "../../lib/form-types";
import {
  getFieldMeta,
  normalizeFrontendType,
  PHONE_COUNTRIES,
} from "../../lib/field-registry";
import { getOptionLabel, getOptionValue } from "../../lib/field-options";

export type SettingsProps = {
  field: FormField;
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

export default function GeneralSettings({ field, onChange }: SettingsProps) {
  const type = normalizeFrontendType(field.type);
  const meta = getFieldMeta(type);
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
              <div key={key} className="rounded-md border border-surface-container-highest bg-surface p-2 space-y-1.5">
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
