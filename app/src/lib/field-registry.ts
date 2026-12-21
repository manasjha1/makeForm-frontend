export const BACKEND_FIELD_TYPES = [
  'TEXT',
  'TEXTAREA',
  'NUMBER',
  'EMAIL',
  'PHONE',
  'URL',
  'SELECT',
  'MULTI_SELECT',
  'RADIO',
  'CHECKBOX',
  'YES_NO',
  'RATING',
  'DATE',
  'TIME',
  'DATETIME',
  'DATE_RANGE',
  'FILE',
  'IMAGE_UPLOAD',
  'SIGNATURE',
  'ADDRESS',
  'SLIDER',
] as const;

export type BackendFieldType = (typeof BACKEND_FIELD_TYPES)[number];

export const FRONTEND_FIELD_TYPES = [
  'text',
  'textarea',
  'number',
  'email',
  'phone',
  'url',
  'select',
  'multi_select',
  'radio',
  'checkbox',
  'yes_no',
  'rating',
  'date',
  'time',
  'datetime',
  'date_range',
  'file',
  'image_upload',
  'signature',
  'address',
  'slider',
] as const;

export type CanonicalFrontendFieldType = (typeof FRONTEND_FIELD_TYPES)[number];

export type FieldCategory =
  | 'Basic'
  | 'Choice'
  | 'Date & Time'
  | 'Advanced';

export const FIELD_CATEGORIES: FieldCategory[] = [
  'Basic',
  'Choice',
  'Date & Time',
  'Advanced',
];

export type FieldRegistryEntry = {
  backendType: BackendFieldType;
  frontendType: CanonicalFrontendFieldType;
  label: string;
  category: FieldCategory;
  isUpload: boolean;
  supportsOptions: boolean;
  supportsRequired: boolean;
  supportsPlaceholder: boolean;
  supportsDefaultValue: boolean;
  supportsConditionalParent: boolean;
};

export const FIELD_REGISTRY: Record<CanonicalFrontendFieldType, FieldRegistryEntry> = {
  text: {
    backendType: 'TEXT',
    frontendType: 'text',
    label: 'Text',
    category: 'Basic',
    isUpload: false,
    supportsOptions: false,
    supportsRequired: true,
    supportsPlaceholder: true,
    supportsDefaultValue: true,
    supportsConditionalParent: true,
  },
  textarea: {
    backendType: 'TEXTAREA',
    frontendType: 'textarea',
    label: 'Textarea',
    category: 'Basic',
    isUpload: false,
    supportsOptions: false,
    supportsRequired: true,
    supportsPlaceholder: true,
    supportsDefaultValue: true,
    supportsConditionalParent: true,
  },
  number: {
    backendType: 'NUMBER',
    frontendType: 'number',
    label: 'Number',
    category: 'Basic',
    isUpload: false,
    supportsOptions: false,
    supportsRequired: true,
    supportsPlaceholder: true,
    supportsDefaultValue: true,
    supportsConditionalParent: true,
  },
  email: {
    backendType: 'EMAIL',
    frontendType: 'email',
    label: 'Email',
    category: 'Basic',
    isUpload: false,
    supportsOptions: false,
    supportsRequired: true,
    supportsPlaceholder: true,
    supportsDefaultValue: true,
    supportsConditionalParent: true,
  },
  phone: {
    backendType: 'PHONE',
    frontendType: 'phone',
    label: 'Phone',
    category: 'Basic',
    isUpload: false,
    supportsOptions: false,
    supportsRequired: true,
    supportsPlaceholder: true,
    supportsDefaultValue: true,
    supportsConditionalParent: true,
  },
  url: {
    backendType: 'URL',
    frontendType: 'url',
    label: 'URL',
    category: 'Basic',
    isUpload: false,
    supportsOptions: false,
    supportsRequired: true,
    supportsPlaceholder: true,
    supportsDefaultValue: true,
    supportsConditionalParent: true,
  },
  select: {
    backendType: 'SELECT',
    frontendType: 'select',
    label: 'Select',
    category: 'Choice',
    isUpload: false,
    supportsOptions: true,
    supportsRequired: true,
    supportsPlaceholder: true,
    supportsDefaultValue: true,
    supportsConditionalParent: true,
  },
  multi_select: {
    backendType: 'MULTI_SELECT',
    frontendType: 'multi_select',
    label: 'Multi-select',
    category: 'Choice',
    isUpload: false,
    supportsOptions: true,
    supportsRequired: true,
    supportsPlaceholder: true,
    supportsDefaultValue: false,
    supportsConditionalParent: true,
  },
  radio: {
    backendType: 'RADIO',
    frontendType: 'radio',
    label: 'Radio',
    category: 'Choice',
    isUpload: false,
    supportsOptions: true,
    supportsRequired: true,
    supportsPlaceholder: false,
    supportsDefaultValue: true,
    supportsConditionalParent: true,
  },
  checkbox: {
    backendType: 'CHECKBOX',
    frontendType: 'checkbox',
    label: 'Checkbox',
    category: 'Choice',
    isUpload: false,
    supportsOptions: true,
    supportsRequired: true,
    supportsPlaceholder: false,
    supportsDefaultValue: false,
    supportsConditionalParent: true,
  },
  yes_no: {
    backendType: 'YES_NO',
    frontendType: 'yes_no',
    label: 'Yes/No',
    category: 'Choice',
    isUpload: false,
    supportsOptions: false,
    supportsRequired: true,
    supportsPlaceholder: false,
    supportsDefaultValue: true,
    supportsConditionalParent: true,
  },
  rating: {
    backendType: 'RATING',
    frontendType: 'rating',
    label: 'Rating',
    category: 'Choice',
    isUpload: false,
    supportsOptions: false,
    supportsRequired: true,
    supportsPlaceholder: false,
    supportsDefaultValue: true,
    supportsConditionalParent: true,
  },
  date: {
    backendType: 'DATE',
    frontendType: 'date',
    label: 'Date',
    category: 'Date & Time',
    isUpload: false,
    supportsOptions: false,
    supportsRequired: true,
    supportsPlaceholder: true,
    supportsDefaultValue: true,
    supportsConditionalParent: true,
  },
  time: {
    backendType: 'TIME',
    frontendType: 'time',
    label: 'Time',
    category: 'Date & Time',
    isUpload: false,
    supportsOptions: false,
    supportsRequired: true,
    supportsPlaceholder: false,
    supportsDefaultValue: true,
    supportsConditionalParent: true,
  },
  datetime: {
    backendType: 'DATETIME',
    frontendType: 'datetime',
    label: 'Date & Time',
    category: 'Date & Time',
    isUpload: false,
    supportsOptions: false,
    supportsRequired: true,
    supportsPlaceholder: false,
    supportsDefaultValue: true,
    supportsConditionalParent: true,
  },
  date_range: {
    backendType: 'DATE_RANGE',
    frontendType: 'date_range',
    label: 'Date Range',
    category: 'Date & Time',
    isUpload: false,
    supportsOptions: false,
    supportsRequired: true,
    supportsPlaceholder: false,
    supportsDefaultValue: false,
    supportsConditionalParent: false,
  },
  file: {
    backendType: 'FILE',
    frontendType: 'file',
    label: 'File Upload',
    category: 'Advanced',
    isUpload: true,
    supportsOptions: false,
    supportsRequired: true,
    supportsPlaceholder: false,
    supportsDefaultValue: false,
    supportsConditionalParent: false,
  },
  image_upload: {
    backendType: 'IMAGE_UPLOAD',
    frontendType: 'image_upload',
    label: 'Image Upload',
    category: 'Advanced',
    isUpload: true,
    supportsOptions: false,
    supportsRequired: true,
    supportsPlaceholder: false,
    supportsDefaultValue: false,
    supportsConditionalParent: false,
  },
  signature: {
    backendType: 'SIGNATURE',
    frontendType: 'signature',
    label: 'Signature',
    category: 'Advanced',
    isUpload: true,
    supportsOptions: false,
    supportsRequired: true,
    supportsPlaceholder: false,
    supportsDefaultValue: false,
    supportsConditionalParent: false,
  },
  address: {
    backendType: 'ADDRESS',
    frontendType: 'address',
    label: 'Address',
    category: 'Advanced',
    isUpload: false,
    supportsOptions: false,
    supportsRequired: true,
    supportsPlaceholder: false,
    supportsDefaultValue: false,
    supportsConditionalParent: false,
  },
  slider: {
    backendType: 'SLIDER',
    frontendType: 'slider',
    label: 'Slider',
    category: 'Advanced',
    isUpload: false,
    supportsOptions: false,
    supportsRequired: true,
    supportsPlaceholder: false,
    supportsDefaultValue: true,
    supportsConditionalParent: true,
  },
};

export function normalizeFrontendType(type: string | undefined): CanonicalFrontendFieldType {
  if (!type) return 'text';
  const lower = type.trim().toLowerCase();
  if (lower === 'tel') return 'phone';
  if (lower in FIELD_REGISTRY) {
    return lower as CanonicalFrontendFieldType;
  }
  return 'text';
}

export function mapFrontendTypeToBackend(type: string): BackendFieldType {
  const canonical = normalizeFrontendType(type);
  return FIELD_REGISTRY[canonical].backendType;
}

export function mapBackendTypeToFrontend(type: string): CanonicalFrontendFieldType {
  const upper = (type || '').trim().toUpperCase();
  const matched = Object.values(FIELD_REGISTRY).find((item) => item.backendType === upper);
  return matched ? matched.frontendType : 'text';
}

export function getFieldMeta(type: string | undefined): FieldRegistryEntry {
  return FIELD_REGISTRY[normalizeFrontendType(type)];
}

export type PhoneCountryInfo = {
  code: string;
  name: string;
  dialCode: string;
  minDigits: number;
  maxDigits: number;
};

export const PHONE_COUNTRIES: PhoneCountryInfo[] = [
  { code: 'US', name: 'United States', dialCode: '+1', minDigits: 10, maxDigits: 10 },
  { code: 'CA', name: 'Canada', dialCode: '+1', minDigits: 10, maxDigits: 10 },
  { code: 'GB', name: 'United Kingdom', dialCode: '+44', minDigits: 10, maxDigits: 10 },
  { code: 'IN', name: 'India', dialCode: '+91', minDigits: 10, maxDigits: 10 },
  { code: 'AU', name: 'Australia', dialCode: '+61', minDigits: 9, maxDigits: 9 },
  { code: 'DE', name: 'Germany', dialCode: '+49', minDigits: 10, maxDigits: 11 },
  { code: 'FR', name: 'France', dialCode: '+33', minDigits: 9, maxDigits: 9 },
  { code: 'SG', name: 'Singapore', dialCode: '+65', minDigits: 8, maxDigits: 8 },
  { code: 'AE', name: 'UAE', dialCode: '+971', minDigits: 9, maxDigits: 9 },
  { code: 'JP', name: 'Japan', dialCode: '+81', minDigits: 10, maxDigits: 10 },
  { code: 'BR', name: 'Brazil', dialCode: '+55', minDigits: 10, maxDigits: 11 },
  { code: 'MX', name: 'Mexico', dialCode: '+52', minDigits: 10, maxDigits: 10 },
  { code: 'ZA', name: 'South Africa', dialCode: '+27', minDigits: 9, maxDigits: 9 },
  { code: 'ES', name: 'Spain', dialCode: '+34', minDigits: 9, maxDigits: 9 },
  { code: 'IT', name: 'Italy', dialCode: '+39', minDigits: 9, maxDigits: 10 },
  { code: 'NL', name: 'Netherlands', dialCode: '+31', minDigits: 9, maxDigits: 9 },
];

export const DEFAULT_IMAGE_EXTENSIONS = '.png,.jpg,.jpeg,.webp,.gif';
