import { X } from "lucide-react";
import type { FormField } from "../../lib/form-types";
import { Button } from "../ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetTitle,
} from "../ui/sheet";
import FieldSettings from "./FieldSettings";

export default function MobileFieldSettingsDrawer({
  open,
  onOpenChange,
  field,
  fields,
  onChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  field?: FormField;
  fields: FormField[];
  onChange: (patch: Partial<FormField>) => void;
}) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="bottom"
        showCloseButton={false}
        className="studio-mobile-settings-drawer"
      >
        <div className="studio-mobile-settings-drawer-header">
          <SheetTitle>Field settings</SheetTitle>
          <SheetClose asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Close field settings"
            >
              <X size={18} />
            </Button>
          </SheetClose>
        </div>
        <FieldSettings
          key={field?.id}
          mobile
          field={field}
          fields={fields}
          onChange={onChange}
        />
      </SheetContent>
    </Sheet>
  );
}
