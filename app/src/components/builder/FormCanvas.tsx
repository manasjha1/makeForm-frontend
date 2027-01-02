import { useEffect, useState } from "react";
import { Pencil, Plus, X } from "lucide-react";
import type { FieldType, FormTemplate } from "../../lib/form-types";
import FieldCard from "./FieldCard";
import { fieldCatalog } from "./field-catalog";
import { dropTargetIndex } from "../../lib/studio-model";
import { normalizeFrontendType } from "../../lib/field-registry";

type Props = {
  form: FormTemplate;
  selectedId: string | null;
  onSelect: (id: string) => void;
  onOpenSettings: (id: string) => void;
  onChange: (form: FormTemplate) => void;
  onAdd: (type: FieldType, index?: number) => void;
  onMove: (id: string, index: number) => void;
  onDuplicate: (id: string) => void;
  onDelete: (id: string) => void;
};

export default function FormCanvas({
  form,
  selectedId,
  onSelect,
  onOpenSettings,
  onChange,
  onAdd,
  onMove,
  onDuplicate,
  onDelete,
}: Props) {
  const [editingHeader, setEditingHeader] = useState(false);
  const [dropIndex, setDropIndex] = useState<number | null>(null);

  useEffect(() => {
    const clear = () => setDropIndex(null);
    window.addEventListener("dragend", clear);
    window.addEventListener("drop", clear);
    return () => {
      window.removeEventListener("dragend", clear);
      window.removeEventListener("drop", clear);
    };
  }, []);

  const dragOver = (event: React.DragEvent, index: number) => {
    if (
      !event.dataTransfer.types.some(
        (type) =>
          type === "application/makeform-type" ||
          type === "application/makeform-id"
      )
    ) {
      return;
    }
    event.preventDefault();
    setDropIndex(index);
  };

  const drop = (event: React.DragEvent, index: number) => {
    event.preventDefault();
    event.stopPropagation();
    setDropIndex(null);
    const rawType = event.dataTransfer.getData("application/makeform-type") as FieldType;
    const normalized = rawType ? normalizeFrontendType(rawType) : null;
    const id = event.dataTransfer.getData("application/makeform-id");
    if (normalized && fieldCatalog.some((field) => field.type === normalized)) {
      onAdd(normalized, index);
    } else if (id) {
      onMove(id, dropTargetIndex(form.fields, id, index));
    }
  };

  return (
    <main
      id="studio-canvas"
      tabIndex={-1}
      className="studio-canvas"
      aria-label="Form canvas"
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null))
          setDropIndex(null);
      }}
    >
      <div className="studio-canvas-inner">
        <section className="studio-form-header" aria-label="Form header">
          <div className="studio-form-header-top">
            <span className="studio-eyebrow text-xs">
              Form header
              <span className="studio-field-count">
                {form.fields.length}{" "}
                {form.fields.length === 1 ? "field" : "fields"}
              </span>
            </span>
            <div className="flex items-center gap-2">
              {editingHeader ? (
                <button
                  type="button"
                  className="studio-icon-button studio-form-header-edit"
                  aria-label="Close form header editor"
                  aria-expanded={editingHeader}
                  onClick={() => setEditingHeader(false)}
                >
                  <X size={14} />
                </button>
              ) : (
                <button
                  type="button"
                  className="studio-icon-button studio-form-header-edit"
                  aria-label="Edit form header"
                  aria-expanded={editingHeader}
                  onClick={() => setEditingHeader(true)}
                >
                  <Pencil size={14} />
                </button>
              )}
            </div>
          </div>
          {editingHeader ? (
            <div className="mt-4 space-y-3">
              <label className="studio-label">
                Form title
                <input
                  autoFocus
                  className="studio-control"
                  value={form.title}
                  onChange={(event) =>
                    onChange({ ...form, title: event.target.value })
                  }
                />
              </label>
              <label className="studio-label">
                Description
                <textarea
                  className="studio-control"
                  rows={3}
                  value={form.description}
                  onChange={(event) =>
                    onChange({ ...form, description: event.target.value })
                  }
                />
              </label>
              <button
                className="studio-button"
                onClick={() => setEditingHeader(false)}
              >
                Done
              </button>
            </div>
          ) : (
            <>
              <h1>{form.title || "Untitled form"}</h1>
              <p
                className={
                  form.description
                    ? undefined
                    : "studio-form-description-placeholder"
                }
              >
                {form.description ||
                  "Add a description to introduce your form."}
              </p>
            </>
          )}
        </section>

        {form.fields.map((field, index) => (
          <div key={field.id}>
            {dropIndex === index && (
              <div className="mb-2 flex items-center gap-2 text-[11px] font-semibold text-primary">
                <span className="size-2 rounded-full bg-primary" />
                <div className="h-0.5 flex-1 rounded-full bg-primary-container" />
                <span>Drop here</span>
              </div>
            )}
            <FieldCard
              field={field}
              index={index}
              count={form.fields.length}
              selected={field.id === selectedId}
              dropTarget={dropIndex === index}
              onSelect={() => onSelect(field.id)}
              onOpenSettings={() => onOpenSettings(field.id)}
              onUpdate={(patch) =>
                onChange({
                  ...form,
                  fields: form.fields.map((candidate) =>
                    candidate.id === field.id
                      ? { ...candidate, ...patch }
                      : candidate,
                  ),
                })
              }
              onMove={(target) => onMove(field.id, target)}
              onDuplicate={() => onDuplicate(field.id)}
              onDelete={() => onDelete(field.id)}
              onDragOver={(event) => dragOver(event, index)}
              onDrop={(event) => drop(event, index)}
            />
          </div>
        ))}

        {dropIndex === form.fields.length && form.fields.length > 0 && (
          <div className="mb-2 flex items-center gap-2 text-[11px] font-semibold text-primary">
            <span className="size-2 rounded-full bg-primary" />
            <div className="h-0.5 flex-1 rounded-full bg-primary-container" />
            <span>Drop at end</span>
          </div>
        )}

        <div
          className="studio-quick-add"
          onDragOver={(event) => dragOver(event, form.fields.length)}
          onDrop={(event) => drop(event, form.fields.length)}
          style={
            dropIndex === form.fields.length
              ? {
                  borderColor: "var(--studio-primary-container)",
                  background:
                    "color-mix(in srgb, var(--studio-primary) 24%, var(--studio-surface))",
                }
              : undefined
          }
        >
          {!form.fields.length && (
            <>
              <Plus size={24} className="mx-auto mb-3 text-indigo-600" />
              <h2 className="mb-2 font-semibold">Your form starts here</h2>
              <p className="studio-muted mb-4">
                Tap Add field to choose a question type, or pick a quick add
                below.
              </p>
            </>
          )}
          <span className="studio-muted">Quick add:</span>
          <div
            className="studio-actions studio-quick-add-options"
            role="group"
            aria-label="Quick add a field"
          >
            {(
              ["text", "email", "select", "date", "textarea"] as FieldType[]
            ).map((type) => (
              <button
                type="button"
                className="studio-button"
                key={type}
                aria-label={`Add ${type} field`}
                onClick={() => onAdd(type)}
              >
                + {type.charAt(0).toUpperCase() + type.slice(1)}
              </button>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
