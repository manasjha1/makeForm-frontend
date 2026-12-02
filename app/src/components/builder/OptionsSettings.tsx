import { ArrowUp, ArrowDown, X, Plus } from "lucide-react";
import type { SettingsProps } from "./GeneralSettings";
import {
  getOptionLabel,
  getOptionValue,
  nextOptionLabel,
  renameOption,
} from "../../lib/field-options";
import { normalizeFrontendType } from "../../lib/field-registry";
import type { FieldOptionItem } from "../../lib/form-types";
import { useState } from "react";

export default function OptionsSettings({ field, onChange }: SettingsProps) {
  const options = field.options ?? [];
  const type = normalizeFrontendType(field.type);
  const hasSeparateValues = options.some(
    (opt) => typeof opt === "object" && opt.label !== opt.value
  );
  const [showCustomValues, setShowCustomValues] = useState(hasSeparateValues);

  const optionValues = options.map(getOptionValue);
  const optionLabels = options.map(getOptionLabel);

  const update = (next: FieldOptionItem[]) => {
    const nextValues = next.map(getOptionValue);
    onChange({
      options: next,
      ...(field.defaultValue && !nextValues.includes(field.defaultValue)
        ? { defaultValue: "" }
        : {}),
    });
  };

  const move = (index: number, delta: number) => {
    const next = [...options];
    [next[index], next[index + delta]] = [next[index + delta], next[index]];
    update(next);
  };

  return (
    <div>
      <div className="flex items-center justify-between gap-2">
        <h3 className="studio-label">Options Editor</h3>
        {(type === "radio" || type === "checkbox" || type === "select" || type === "multi_select") && (
          <label className="flex items-center gap-1.5 text-[10px] font-medium text-on-surface-variant cursor-pointer">
            <input
              type="checkbox"
              checked={showCustomValues}
              onChange={(e) => {
                setShowCustomValues(e.target.checked);
                if (e.target.checked) {
                  update(
                    options.map((opt) =>
                      typeof opt === "string" ? { label: opt, value: opt } : opt
                    )
                  );
                }
              }}
            />
            Custom values
          </label>
        )}
      </div>
      <p className="studio-muted mt-1">
        Add, edit, or reorder available choices.
      </p>

      {options.map((option, index) => {
        const label = getOptionLabel(option);
        const val = getOptionValue(option);
        return (
          <div className="mt-2 space-y-1" key={index}>
            <div className="studio-option-row">
              <input
                className="studio-control min-w-0"
                aria-label={`Option ${index + 1} label`}
                placeholder="Display label"
                value={label}
                onChange={(event) =>
                  onChange(
                    renameOption(
                      field,
                      index,
                      event.target.value,
                      showCustomValues ? val : undefined
                    )
                  )
                }
              />
              <button
                type="button"
                className="studio-icon-button shrink-0"
                aria-label={`Move option ${index + 1} up`}
                disabled={index === 0}
                onClick={() => move(index, -1)}
              >
                <ArrowUp size={12} />
              </button>
              <button
                type="button"
                className="studio-icon-button shrink-0"
                aria-label={`Move option ${index + 1} down`}
                disabled={index === options.length - 1}
                onClick={() => move(index, 1)}
              >
                <ArrowDown size={12} />
              </button>
              <button
                type="button"
                className="studio-icon-button danger shrink-0"
                aria-label={`Remove option ${index + 1}`}
                onClick={() => update(options.filter((_, position) => position !== index))}
              >
                <X size={13} />
              </button>
            </div>
            {showCustomValues && (
              <input
                className="studio-control py-1! text-[11px]! font-mono"
                aria-label={`Option ${index + 1} stored value`}
                placeholder="Stored value"
                value={val}
                onChange={(event) =>
                  onChange(renameOption(field, index, label, event.target.value))
                }
              />
            )}
          </div>
        );
      })}

      <button
        type="button"
        className="studio-button mt-3 w-full"
        onClick={() => {
          const nextLabel = nextOptionLabel(options);
          update([
            ...options,
            showCustomValues
              ? { label: nextLabel, value: nextLabel.toLowerCase().replace(/\s+/g, "_") }
              : nextLabel,
          ]);
        }}
      >
        <Plus size={13} />
        Add Option
      </button>

      {type === "checkbox" && !options.length && (
        <p className="studio-muted mt-3">
          Without options, this field renders as a single agreement checkbox.
        </p>
      )}
      {type !== "checkbox" && !options.length && (
        <p role="alert" className="studio-error mt-3">
          Add at least one option so this field can be answered.
        </p>
      )}
      {(optionLabels.some((lbl) => !lbl.trim()) ||
        optionValues.some((val) => !val.trim()) ||
        new Set(optionValues).size !== optionValues.length) && (
        <p role="alert" className="studio-error mt-3">
          Give each option a non-empty label and unique stored value.
        </p>
      )}
    </div>
  );
}
