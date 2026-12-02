import type { SettingsProps } from "./GeneralSettings";
import { normalizeFrontendType, PHONE_COUNTRIES } from "../../lib/field-registry";

export default function ValidationSettings({ field, onChange }: SettingsProps) {
  const type = normalizeFrontendType(field.type);
  const numeric = type === "number" || type === "slider";
  const textLength = ["text", "textarea", "email"].includes(type);
  const choiceLimits =
    type === "multi_select" || (type === "checkbox" && (field.options?.length ?? 0) > 0);
  const isDateOrRange = type === "date" || type === "date_range";
  const isUpload = type === "file" || type === "image_upload";

  const minKey = numeric ? "min" : "minLength";
  const maxKey = numeric ? "max" : "maxLength";
  const invalidNumOrText =
    field[minKey] !== undefined && field[maxKey] !== undefined && field[minKey]! > field[maxKey]!;
  const invalidSelections =
    field.minSelections !== undefined &&
    field.maxSelections !== undefined &&
    field.minSelections > field.maxSelections;
  const invalidDates =
    Boolean(field.minDate && field.maxDate && field.minDate > field.maxDate);

  const allowedCountries = field.allowedCountries ?? [];

  return (
    <>
      <div>
        <h3 className="font-semibold">Validation Rules</h3>
        <p className="studio-muted mt-1">
          Enforced identically in live preview and backend submissions.
        </p>
      </div>

      {(numeric || textLength) && (
        <>
          <label className="studio-label">
            {numeric ? "Minimum Value" : "Minimum Characters"}
            <input
              type="number"
              min={numeric ? undefined : 0}
              step={numeric ? "any" : 1}
              className="studio-control"
              value={field[minKey] ?? ""}
              onChange={(event) =>
                onChange({
                  [minKey]:
                    event.target.value === ""
                      ? undefined
                      : numeric
                        ? Number(event.target.value)
                        : Math.max(0, Math.floor(Number(event.target.value))),
                })
              }
            />
          </label>
          <label className="studio-label">
            {numeric ? "Maximum Value" : "Maximum Characters"}
            <input
              type="number"
              min={numeric ? undefined : 0}
              step={numeric ? "any" : 1}
              className="studio-control"
              value={field[maxKey] ?? ""}
              onChange={(event) =>
                onChange({
                  [maxKey]:
                    event.target.value === ""
                      ? undefined
                      : numeric
                        ? Number(event.target.value)
                        : Math.max(0, Math.floor(Number(event.target.value))),
                })
              }
            />
          </label>
          {invalidNumOrText && (
            <p role="alert" className="studio-error">
              Maximum must be greater than or equal to minimum.
            </p>
          )}
        </>
      )}

      {numeric && (
        <label className="studio-label">
          Step increment
          <input
            className="studio-control"
            type="number"
            min="0"
            step="any"
            placeholder={type === "slider" ? "1" : "Any increment"}
            value={field.step ?? ""}
            onChange={(event) =>
              onChange({
                step: Number(event.target.value) > 0 ? Number(event.target.value) : undefined,
              })
            }
          />
          <span className="studio-muted">
            {type === "slider"
              ? "Slider step increment (defaults to 1)."
              : "Leave blank to allow any decimal or whole number."}
          </span>
        </label>
      )}

      {type === "text" && (
        <label className="studio-label">
          Character Restrictions
          <select
            className="studio-control"
            value={field.characterRestriction ?? "none"}
            onChange={(e) =>
              onChange({
                characterRestriction: e.target.value as
                  | "none"
                  | "letters_only"
                  | "numbers_only"
                  | "alphanumeric",
              })
            }
          >
            <option value="none">No restriction (any text)</option>
            <option value="letters_only">Letters &amp; spaces only</option>
            <option value="numbers_only">Numbers / digits only</option>
            <option value="alphanumeric">Letters &amp; numbers (alphanumeric)</option>
          </select>
        </label>
      )}

      {type === "phone" && (
        <div className="space-y-2 rounded-lg border border-surface-container-highest bg-surface p-3">
          <span className="studio-label">Allowed Countries</span>
          <p className="studio-muted">
            Leave all unchecked to accept any valid international E.164 country code.
          </p>
          <div className="grid max-h-40 grid-cols-1 gap-1 overflow-y-auto pt-1">
            {PHONE_COUNTRIES.map((c) => {
              const checked = allowedCountries.includes(c.code);
              return (
                <label key={c.code} className="flex items-center gap-2 text-xs text-on-surface">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={(e) => {
                      const next = e.target.checked
                        ? [...allowedCountries, c.code]
                        : allowedCountries.filter((code) => code !== c.code);
                      onChange({ allowedCountries: next.length ? next : undefined });
                    }}
                  />
                  <span>
                    {c.name} ({c.dialCode})
                  </span>
                </label>
              );
            })}
          </div>
        </div>
      )}

      {choiceLimits && (
        <>
          <label className="studio-label">
            Minimum Selections
            <input
              type="number"
              min={0}
              className="studio-control"
              value={field.minSelections ?? ""}
              onChange={(e) =>
                onChange({
                  minSelections:
                    e.target.value === "" ? undefined : Math.max(0, Math.floor(Number(e.target.value))),
                })
              }
            />
          </label>
          <label className="studio-label">
            Maximum Selections
            <input
              type="number"
              min={1}
              className="studio-control"
              value={field.maxSelections ?? ""}
              onChange={(e) =>
                onChange({
                  maxSelections:
                    e.target.value === "" ? undefined : Math.max(1, Math.floor(Number(e.target.value))),
                })
              }
            />
          </label>
          {invalidSelections && (
            <p role="alert" className="studio-error">
              Maximum selections must be greater than or equal to minimum selections.
            </p>
          )}
        </>
      )}

      {isDateOrRange && (
        <>
          <label className="studio-label">
            Minimum Date
            <input
              type="date"
              className="studio-control"
              value={field.minDate ?? ""}
              onChange={(e) => onChange({ minDate: e.target.value || undefined })}
            />
          </label>
          <label className="studio-label">
            Maximum Date
            <input
              type="date"
              className="studio-control"
              value={field.maxDate ?? ""}
              onChange={(e) => onChange({ maxDate: e.target.value || undefined })}
            />
          </label>
          {invalidDates && (
            <p role="alert" className="studio-error">
              Maximum date must be on or after minimum date.
            </p>
          )}
        </>
      )}

      {type === "time" && (
        <>
          <label className="studio-label">
            Earliest Time
            <input
              type="time"
              className="studio-control"
              value={field.minTime ?? ""}
              onChange={(e) => onChange({ minTime: e.target.value || undefined })}
            />
          </label>
          <label className="studio-label">
            Latest Time
            <input
              type="time"
              className="studio-control"
              value={field.maxTime ?? ""}
              onChange={(e) => onChange({ maxTime: e.target.value || undefined })}
            />
          </label>
        </>
      )}

      {type === "datetime" && (
        <>
          <label className="studio-label">
            Earliest Date &amp; Time
            <input
              type="datetime-local"
              className="studio-control"
              value={field.minDateTime ?? ""}
              onChange={(e) => onChange({ minDateTime: e.target.value || undefined })}
            />
          </label>
          <label className="studio-label">
            Latest Date &amp; Time
            <input
              type="datetime-local"
              className="studio-control"
              value={field.maxDateTime ?? ""}
              onChange={(e) => onChange({ maxDateTime: e.target.value || undefined })}
            />
          </label>
        </>
      )}

      {isUpload && (
        <>
          <label className="studio-label">
            {type === "image_upload" ? "Accepted Image Formats" : "Accepted Extensions & MIME Types"}
            <input
              className="studio-control"
              value={field.accept ?? ""}
              placeholder={type === "image_upload" ? ".png,.jpg,.jpeg,.webp" : ".pdf,.png,.jpg,.docx"}
              onChange={(event) => onChange({ accept: event.target.value })}
            />
          </label>
          <label className="studio-label">
            Maximum File Size (MB)
            <input
              type="number"
              min="0"
              max="25"
              step="any"
              className="studio-control"
              value={field.maxFileSize ?? ""}
              onChange={(event) =>
                onChange({
                  maxFileSize:
                    Number(event.target.value) > 0
                      ? Math.min(25, Number(event.target.value))
                      : undefined,
                })
              }
            />
          </label>
          <label className="studio-label">
            Maximum Number of {type === "image_upload" ? "Images" : "Files"}
            <input
              type="number"
              min="1"
              max="20"
              className="studio-control"
              value={field.maxFiles ?? 1}
              onChange={(event) =>
                onChange({
                  maxFiles: Math.max(1, Math.min(20, Math.floor(Number(event.target.value) || 1))),
                })
              }
            />
          </label>
        </>
      )}

      {type === "signature" && (
        <label className="studio-label">
          Maximum PNG Size (MB)
          <input
            type="number"
            min="1"
            max="10"
            className="studio-control"
            value={field.maxFileSize ?? 5}
            onChange={(e) =>
              onChange({
                maxFileSize: Math.max(1, Math.min(10, Number(e.target.value) || 5)),
              })
            }
          />
        </label>
      )}

      {type === "email" && (
        <p className="studio-muted">
          Built-in RFC email address validation is automatically active.
        </p>
      )}

      {type === "url" && (
        <p className="studio-muted">
          Validates full http:// or https:// website URLs automatically.
        </p>
      )}

      <label className="studio-label">
        Custom Error Message
        <textarea
          rows={3}
          className="studio-control"
          value={field.errorMessage ?? ""}
          placeholder="Please enter a valid response."
          onChange={(event) => onChange({ errorMessage: event.target.value })}
        />
      </label>
    </>
  );
}
