import {
  Type,
  Hash,
  Mail,
  CalendarDays,
  ChevronDown,
  CircleDot,
  SquareCheck,
  Upload,
  AlignLeft,
  Phone,
  Link as LinkIcon,
  ListChecks,
  ToggleLeft,
  Star,
  Clock,
  CalendarClock,
  CalendarRange,
  ImagePlus,
  PenTool,
  MapPin,
  SlidersHorizontal,
  Heading,
  Minus,
  Image as ImageIcon,
  EyeOff,
} from "lucide-react";
import type { FieldType, FormField } from "../../lib/form-types";
import {
  DEFAULT_IMAGE_EXTENSIONS,
  type CanonicalFrontendFieldType,
  type FieldCategory,
  normalizeFrontendType,
} from "../../lib/field-registry";

export type CatalogItem = {
  type: CanonicalFrontendFieldType;
  label: string;
  category: FieldCategory;
  icon: typeof Type;
  description: string;
};

export const fieldCatalog: CatalogItem[] = [
  // A. Basic Fields (6)
  { type: "text", label: "Text", category: "Basic", icon: Type, description: "Single-line text for names, titles, and short responses" },
  { type: "textarea", label: "Textarea", category: "Basic", icon: AlignLeft, description: "Multi-line text box for feedback and descriptions" },
  { type: "number", label: "Number", category: "Basic", icon: Hash, description: "Numeric inputs with min, max, and step validation" },
  { type: "email", label: "Email", category: "Basic", icon: Mail, description: "Email address field with automatic syntax validation" },
  { type: "phone", label: "Phone", category: "Basic", icon: Phone, description: "Phone number input with country code validation" },
  { type: "url", label: "URL", category: "Basic", icon: LinkIcon, description: "Website link field with http/https URL validation" },

  // B. Choice Fields (6)
  { type: "select", label: "Select", category: "Choice", icon: ChevronDown, description: "Dropdown menu for single-choice option sets" },
  { type: "multi_select", label: "Multi-select", category: "Choice", icon: ListChecks, description: "Select multiple options with selection limits" },
  { type: "radio", label: "Radio", category: "Choice", icon: CircleDot, description: "Radio buttons for visible single-option selection" },
  { type: "checkbox", label: "Checkbox", category: "Choice", icon: SquareCheck, description: "Single consent toggle or multi-select checkbox group" },
  { type: "yes_no", label: "Yes/No", category: "Choice", icon: ToggleLeft, description: "Binary choice buttons with customizable labels" },
  { type: "rating", label: "Rating", category: "Choice", icon: Star, description: "Star, heart, or thumb rating scale" },

  // C. Date & Time Fields (4)
  { type: "date", label: "Date", category: "Date & Time", icon: CalendarDays, description: "Date picker with min and max date constraints" },
  { type: "time", label: "Time", category: "Date & Time", icon: Clock, description: "Time selector supporting 12-hour and 24-hour formats" },
  { type: "datetime", label: "Date & Time", category: "Date & Time", icon: CalendarClock, description: "Combined date and time picker with range limits" },
  { type: "date_range", label: "Date Range", category: "Date & Time", icon: CalendarRange, description: "Start and end date range picker with bounds" },

  // D. Advanced Fields (5)
  { type: "file", label: "File Upload", category: "Advanced", icon: Upload, description: "Secure multi-file uploader for docs and archives" },
  { type: "image_upload", label: "Image Upload", category: "Advanced", icon: ImagePlus, description: "Image uploader with preview and format checks" },
  { type: "signature", label: "Signature", category: "Advanced", icon: PenTool, description: "Interactive e-signature drawing pad stored as PNG" },
  { type: "address", label: "Address", category: "Advanced", icon: MapPin, description: "Structured street, city, state, postal, and country fields" },
  { type: "slider", label: "Slider", category: "Advanced", icon: SlidersHorizontal, description: "Range slider with min, max, and step increments" },

  // E. Layout & Content Elements (4)
  { type: "heading", label: "Heading", category: "Layout & Content", icon: Heading, description: "Section title or header banner (non-input)" },
  { type: "paragraph", label: "Paragraph", category: "Layout & Content", icon: AlignLeft, description: "Formatted explanatory copy or instructions (non-input)" },
  { type: "divider", label: "Divider", category: "Layout & Content", icon: Minus, description: "Visual section separator line (non-input)" },
  { type: "image", label: "Image", category: "Layout & Content", icon: ImageIcon, description: "Display a banner or reference image (non-input)" },

  // F. System Field (1)
  { type: "hidden", label: "Hidden Field", category: "System", icon: EyeOff, description: "Hidden metadata field with server-enforced value" },
];

export function fieldIcon(type: FieldType | string) {
  const normalized = normalizeFrontendType(type);
  return fieldCatalog.find((item) => item.type === normalized)?.icon ?? Type;
}

export function newField(rawType: FieldType): FormField {
  const type = normalizeFrontendType(rawType);
  const catalogEntry = fieldCatalog.find((item) => item.type === type);
  const id = crypto.randomUUID();

  switch (type) {
    case "textarea":
      return { id, type, required: false, label: catalogEntry?.label ?? "Textarea", rows: 4 };
    case "phone":
      return { id, type, required: false, label: "Phone Number", defaultCountry: "US", placeholder: "(555) 123-4567" };
    case "url":
      return { id, type, required: false, label: "Website URL", placeholder: "https://example.com" };
    case "select":
    case "multi_select":
    case "radio":
      return {
        id,
        type,
        required: false,
        label: catalogEntry?.label ?? "Choice",
        options: ["Option 1", "Option 2"],
      };
    case "yes_no":
      return {
        id,
        type,
        required: false,
        label: "Yes / No Question",
        yesLabel: "Yes",
        noLabel: "No",
      };
    case "rating":
      return {
        id,
        type,
        required: false,
        label: "Rating",
        maxRating: 5,
        ratingStyle: "star",
      };
    case "time":
      return {
        id,
        type,
        required: false,
        label: "Time",
        timeFormat: "12h",
      };
    case "datetime":
      return {
        id,
        type,
        required: false,
        label: "Date & Time",
        timeFormat: "12h",
      };
    case "file":
      return {
        id,
        type,
        required: false,
        label: "File Upload",
        accept: ".pdf,.png,.jpg,.jpeg,.zip,.docx",
        maxFileSize: 25,
        maxFiles: 1,
      };
    case "image_upload":
      return {
        id,
        type,
        required: false,
        label: "Image Upload",
        accept: DEFAULT_IMAGE_EXTENSIONS,
        maxFileSize: 10,
        maxFiles: 1,
      };
    case "signature":
      return {
        id,
        type,
        required: false,
        label: "Signature",
        helpText: "Sign inside the box below",
        maxFileSize: 5,
      };
    case "address":
      return {
        id,
        type,
        required: false,
        label: "Address",
        addressFields: {
          street: { enabled: true, required: true, label: "Street Address" },
          city: { enabled: true, required: true, label: "City" },
          state: { enabled: true, required: true, label: "State / Province" },
          postalCode: { enabled: true, required: true, label: "Postal Code" },
          country: { enabled: true, required: true, label: "Country" },
        },
      };
    case "slider":
      return {
        id,
        type,
        required: false,
        label: "Slider",
        min: 0,
        max: 100,
        step: 1,
        defaultValue: "50",
      };
    case "heading":
      return {
        id,
        type,
        required: false,
        label: "Section Heading",
        content: "Section Heading",
        headingLevel: "h2",
        textAlign: "left",
      };
    case "paragraph":
      return {
        id,
        type,
        required: false,
        label: "Information Block",
        content: "Add instructions or helpful context for respondents.",
        textAlign: "left",
        fontSize: "sm",
      };
    case "divider":
      return {
        id,
        type,
        required: false,
        label: "Divider",
        dividerStyle: "solid",
        dividerThickness: 1,
      };
    case "image":
      return {
        id,
        type,
        required: false,
        label: "Image Banner",
        imageUrl: "",
        altText: "Form visual",
        imageAlign: "center",
        imageWidth: "full",
      };
    case "hidden":
      return {
        id,
        type,
        required: false,
        label: "Hidden Field",
        fieldKey: "source",
        defaultValue: "",
        allowUrlPrefill: false,
      };
    default:
      return {
        id,
        type,
        required: false,
        label: catalogEntry?.label ?? "Text",
      };
  }
}
