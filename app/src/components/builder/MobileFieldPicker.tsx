import { useState } from "react";
import { Plus, Search, X } from "lucide-react";
import type { FieldType } from "../../lib/form-types";
import { Button } from "../ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetTitle,
} from "../ui/sheet";
import { fieldCatalog } from "./field-catalog";

const fieldCategories = [
  ...new Set(fieldCatalog.map((field) => field.category)),
];

export default function MobileFieldPicker({
  onAdd,
}: {
  onAdd: (type: FieldType) => void;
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
      <Button
        type="button"
        className="studio-mobile-add-button"
        aria-label="Add a field"
        onClick={() => setOpen(true)}
      >
        <Plus size={24} aria-hidden="true" />
      </Button>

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
          <div className="studio-field-drawer-header">
            <div className="studio-field-drawer-title-row">
              <SheetTitle>Add a question</SheetTitle>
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
                  <h3>{category}</h3>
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
