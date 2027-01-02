import { useId, useState } from "react";
import { MousePointer2 } from "lucide-react";
import type { FormField } from "../../lib/form-types";
import GeneralSettings from "./GeneralSettings";
import ValidationSettings from "./ValidationSettings";
import OptionsSettings from "./OptionsSettings";
import LogicSettings from "./LogicSettings";
import { fieldIcon } from "./field-catalog";
import { getFieldMeta } from "../../lib/field-registry";

export default function FieldSettings({
  field,
  fields,
  onChange,
  mobile = false,
}: {
  field?: FormField;
  fields: FormField[];
  onChange: (patch: Partial<FormField>) => void;
  mobile?: boolean;
}) {
  const [tab, setTab] = useState(mobile ? "Rules" : "General");
  const tabId = useId();
  const Icon = field ? fieldIcon(field.type) : MousePointer2;
  const meta = field ? getFieldMeta(field.type) : null;

  const choice = Boolean(meta?.supportsOptions);
  const showRules = Boolean(field);
  const tabs = mobile
    ? ["Rules", "Logic"]
    : [
      "General",
      ...(showRules ? ["Rules"] : []),
      ...(choice ? ["Options"] : []),
      "Logic",
    ];
  const activeTab = tabs.includes(tab) ? tab : (tabs[0] ?? "General");

  return (
    <aside
      id={mobile ? "studio-mobile-field-settings" : "studio-settings"}
      tabIndex={-1}
      className={
        mobile
          ? "studio-mobile-field-settings studio-settings-reference"
          : "studio-panel studio-settings studio-settings-reference"
      }
      aria-label="Field settings"
    >
      {!field ? (
        <div className="studio-empty">
          <MousePointer2 size={24} className="mx-auto mb-4" />
          <h2>Select an element</h2>
          <p className="studio-muted mt-2">
            Click any card on the canvas to edit its settings.
          </p>
        </div>
      ) : (
        <>
          <div className="studio-panel-header studio-settings-reference-header">
            <span className="studio-settings-reference-icon">
              <Icon className="size-6 text-primary" />
            </span>
            <div className="min-w-0">
              <span className="text-on-surface-variant uppercase tracking-wider text-[9px] font-semibold">
                {meta?.category} &bull; {meta?.label}
              </span>
              <h2 className="truncate font-medium">{field.label || meta?.label || "Untitled element"}</h2>
              <p className="studio-muted truncate" title={field.id}>
                ID: {field.id}
              </p>
            </div>
          </div>
          <div
            className="studio-settings-tabs studio-settings-reference-tabs studio-tabs"
            role="tablist"
            aria-label="Settings sections"
          >
            {tabs.map((item, index) => (
              <button
                key={item}
                id={tabId + item}
                role="tab"
                aria-selected={activeTab === item}
                aria-controls={tabId + "panel"}
                tabIndex={activeTab === item ? 0 : -1}
                onClick={() => setTab(item)}
                onKeyDown={(event) => {
                  const next =
                    event.key === "ArrowRight"
                      ? (index + 1) % tabs.length
                      : event.key === "ArrowLeft"
                        ? (index + tabs.length - 1) % tabs.length
                        : event.key === "Home"
                          ? 0
                          : event.key === "End"
                            ? tabs.length - 1
                            : null;
                  if (next !== null) {
                    event.preventDefault();
                    setTab(tabs[next]);
                    document.getElementById(tabId + tabs[next])?.focus();
                  }
                }}
              >
                {item}
              </button>
            ))}
          </div>
          <div
            className="studio-settings-body studio-settings-reference-body"
            role="tabpanel"
            id={tabId + "panel"}
            aria-labelledby={tabId + activeTab}
            tabIndex={0}
          >
            {activeTab === "General" && (
              <GeneralSettings field={field} onChange={onChange} />
            )}
            {activeTab === "Rules" && showRules && (
              <ValidationSettings field={field} onChange={onChange} />
            )}
            {activeTab === "Options" && choice && (
              <OptionsSettings field={field} onChange={onChange} />
            )}
            {activeTab === "Logic" && (
              <LogicSettings field={field} fields={fields} onChange={onChange} />
            )}
          </div>
        </>
      )}
    </aside>
  );
}
