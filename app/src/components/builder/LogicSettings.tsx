import type { FieldCondition, FormField } from "../../lib/form-types";
import type { SettingsProps } from "./GeneralSettings";
import { getFieldMeta, normalizeFrontendType } from "../../lib/field-registry";
import { getOptionLabel, getOptionValue } from "../../lib/field-options";

export default function LogicSettings({
  field,
  fields,
  onChange,
}: SettingsProps & { fields: FormField[] }) {
  const preceding = fields
    .slice(
      0,
      fields.findIndex((item) => item.id === field.id)
    )
    .filter((item) => getFieldMeta(item.type).supportsConditionalParent);

  const rule = field.condition;
  const conditionHelpId = `condition-help-${field.id}`;
  const source = preceding.find((item) => item.id === rule?.fieldId);
  const sourceType = source ? normalizeFrontendType(source.type) : null;

  const choiceValues: Array<{ label: string; value: string }> | null = source?.options?.length
    ? source.options.map((opt) => ({
        label: getOptionLabel(opt),
        value: getOptionValue(opt),
      }))
    : sourceType === "checkbox"
      ? [
          { label: "Checked (true)", value: "true" },
          { label: "Unchecked (false)", value: "false" },
        ]
      : sourceType === "yes_no"
        ? [
            { label: source?.yesLabel || "Yes", value: "yes" },
            { label: source?.noLabel || "No", value: "no" },
          ]
        : sourceType === "rating"
          ? Array.from({ length: source?.maxRating ?? 5 }, (_, idx) => {
              const v = String(idx + 1);
              return { label: v, value: v };
            })
          : null;

  const update = (patch: Partial<FieldCondition>) =>
    rule && onChange({ condition: { ...rule, ...patch } });

  return (
    <>
      <div>
        <h3 className="font-semibold">Conditional Logic</h3>
        <p className="studio-muted mt-2">
          Show or hide this element when a preceding field matches your rule.
        </p>
      </div>
      {!preceding.length && (
        <p id={conditionHelpId} className="studio-muted">
          Add a field before this one that supports conditions to enable this
          toggle.
        </p>
      )}
      <label className="studio-toggle-row">
        <span className="studio-label">Enable condition</span>
        <input
          className="studio-toggle"
          type="checkbox"
          disabled={!preceding.length}
          aria-describedby={!preceding.length ? conditionHelpId : undefined}
          checked={!!rule}
          onChange={(event) =>
            onChange({
              condition: event.target.checked
                ? { fieldId: preceding[0].id, operator: "equals", value: "" }
                : undefined,
            })
          }
        />
      </label>
      {rule && (
        <>
          <label className="studio-label">
            Action
            <select
              className="studio-control"
              value={rule.action ?? "show"}
              onChange={(event) =>
                update({ action: event.target.value as "show" | "hide" })
              }
            >
              <option value="show">Show when matched</option>
              <option value="hide">Hide when matched</option>
            </select>
          </label>
          <label className="studio-label">
            Dependent field
            <select
              className="studio-control"
              value={rule.fieldId}
              onChange={(event) => update({ fieldId: event.target.value, value: "" })}
            >
              {preceding.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label || item.type}
                </option>
              ))}
            </select>
          </label>
          <label className="studio-label">
            Condition
            <select
              className="studio-control"
              value={rule.operator}
              onChange={(event) =>
                update({
                  operator: event.target.value as FieldCondition["operator"],
                })
              }
            >
              <option value="equals">Equals</option>
              <option value="notEquals">Does not equal</option>
              <option value="contains">Contains</option>
              <option value="notEmpty">Is not empty</option>
            </select>
          </label>
          {rule.operator !== "notEmpty" && (
            <label className="studio-label">
              Comparison value
              {choiceValues && rule.operator !== "contains" ? (
                <select
                  aria-label="Comparison value"
                  className="studio-control"
                  value={rule.value}
                  onChange={(event) => update({ value: event.target.value })}
                >
                  <option value="">Choose a value</option>
                  {!choiceValues.some((v) => v.value === rule.value) && rule.value && (
                    <option value={rule.value}>{rule.value} (unavailable)</option>
                  )}
                  {choiceValues.map((item, index) => (
                    <option key={index} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  aria-label="Comparison value"
                  className="studio-control"
                  value={rule.value}
                  onChange={(event) => update({ value: event.target.value })}
                />
              )}
            </label>
          )}
          <div className="rounded-lg border border-emerald-100 bg-emerald-50 p-3 text-xs leading-relaxed text-emerald-900 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-200">
            <strong>Rule summary</strong>
            <p className="mt-1">
              {rule.action === "hide" ? "Hide" : "Show"} “{field.label}” when “
              {source?.label || "unavailable field"}”{" "}
              {rule.operator === "notEmpty"
                ? "has an answer"
                : rule.operator === "notEquals"
                  ? "does not equal"
                  : rule.operator === "contains"
                    ? "contains"
                    : "equals"}
              {rule.operator !== "notEmpty" && <> “{rule.value || "…"}”</>}.
            </p>
          </div>
          <p className="studio-muted">
            Hidden fields are excluded from validation and submissions. Moving an element before
            its dependency clears its rule.
          </p>
        </>
      )}
    </>
  );
}
