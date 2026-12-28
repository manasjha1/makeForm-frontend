import { useState } from "react";
import { Plus, RefreshCw, Save, Search, Share2, X } from "lucide-react";
import type { FieldType } from "../../lib/form-types";
import { Button } from "../ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "../ui/sheet";
import { fieldCatalog } from "./field-catalog";

const fieldCategories = [
  ...new Set(fieldCatalog.map((field) => field.category)),
];

export default function MobileFieldPicker({
  onAdd,
  onSaveDraft,
  onPublish,
  isSavingDraft,
  isPublishing,
  disabled,
}: {
  onAdd: (type: FieldType) => void;
  onSaveDraft: () => void;
  onPublish: () => void;
  isSavingDraft: boolean;
  isPublishing: boolean;
  disabled: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const query = search.trim().toLowerCase();
  const filteredFields = fieldCatalog.filter((field) =>
    `${field.label} ${field.category} ${field.description}`
      .toLowerCase()
      .includes(query),
  );

  const closePicker = () => {
    setOpen(false);
    setSearch("");
  };

  return (
    <>
      <div className="studio-mobile-action-bar">
        <Button
          type="button"
          variant="outline"
          className="studio-mobile-action-button studio-mobile-save"
          aria-label={isSavingDraft ? "Saving draft" : "Save draft"}
          title={isSavingDraft ? "Saving draft" : "Save draft"}
          disabled={disabled || isSavingDraft || isPublishing}
          onClick={onSaveDraft}
        >
          {isSavingDraft ? (
            <RefreshCw size={15} className="animate-spin" aria-hidden="true" />
          ) : (
            <Save size={15} aria-hidden="true" />
          )}
          <span>{isSavingDraft ? "Saving…" : "Save draft"}</span>
        </Button>
        <Button
          type="button"
          variant="outline"
          className="studio-mobile-action-button studio-mobile-add-button"
          aria-label="Add a field"
          title="Add a field"
          onClick={() => setOpen(true)}
        >
          <Plus size={16} aria-hidden="true" />
          <span>Add field</span>
        </Button>
        <Button
          type="button"
          className="studio-mobile-action-button studio-mobile-publish"
          aria-label={isPublishing ? "Publishing form" : "Publish and share"}
          title={isPublishing ? "Publishing form" : "Publish and share"}
          disabled={disabled || isPublishing || isSavingDraft}
          onClick={onPublish}
        >
          {isPublishing ? (
            <RefreshCw size={15} className="animate-spin" aria-hidden="true" />
          ) : (
            <Share2 size={15} aria-hidden="true" />
          )}
          <span>{isPublishing ? "Publishing…" : "Publish"}</span>
        </Button>
      </div>

      <Sheet
        open={open}
        onOpenChange={(nextOpen) => {
          setOpen(nextOpen);
          if (!nextOpen) setSearch("");
        }}
      >
        <SheetContent
          side="bottom"
          showCloseButton={false}
          className="studio-field-drawer"
        >
          <div className="studio-field-drawer-grab" aria-hidden="true">
            <span />
          </div>
          <div className="studio-field-drawer-header">
            <div className="studio-field-drawer-title-row">
              <div>
                <SheetTitle>Add a field</SheetTitle>
                <SheetDescription className="studio-field-drawer-description">
                  Tap a field type to add it to your form.
                </SheetDescription>
              </div>
              <SheetClose asChild>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Close field picker"
                >
                  <X size={18} />
                </Button>
              </SheetClose>
            </div>
            <label className="studio-field-drawer-search">
              <Search size={16} aria-hidden="true" />
              <input
                type="search"
                aria-label="Search fields"
                placeholder="Search fields..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </label>
          </div>

          <div className="studio-field-drawer-list">
            {fieldCategories.map((category) => {
              const fields = filteredFields.filter(
                (field) => field.category === category,
              );
              if (!fields.length) return null;

              return (
                <section
                  key={category}
                  className="studio-field-drawer-category"
                  aria-label={category}
                >
                  <h3>
                    <span>{category}</span>
                    <span className="studio-field-drawer-category-count">
                      {fields.length}
                    </span>
                  </h3>
                  {fields.map(({ type, label, description, icon: Icon }) => (
                    <button
                      key={type}
                      type="button"
                      className="studio-field-drawer-item"
                      aria-label={`Add ${label} field`}
                      title={description}
                      onClick={() => {
                        onAdd(type);
                        closePicker();
                      }}
                    >
                      <span className="studio-field-drawer-icon">
                        <Icon size={16} aria-hidden="true" />
                      </span>
                      <span>{label}</span>
                      <Plus size={16} aria-hidden="true" />
                    </button>
                  ))}
                </section>
              );
            })}
            {!filteredFields.length && (
              <p className="studio-field-drawer-empty" role="status">
                No fields match “{search}”.
              </p>
            )}
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
