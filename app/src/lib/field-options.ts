import type { FieldOptionItem, FormField } from "./form-types";

export function getOptionLabel(option: FieldOptionItem): string {
  return typeof option === "string" ? option : option.label;
}

export function getOptionValue(option: FieldOptionItem): string {
  return typeof option === "string" ? option : option.value;
}

export function getOptionValues(options?: FieldOptionItem[]): string[] {
  return (options ?? []).map(getOptionValue);
}

export function nextOptionLabel(options: FieldOptionItem[]): string {
  const labels = options.map(getOptionLabel);
  let number = 1;
  while (labels.includes(`Option ${number}`)) number++;
  return `Option ${number}`;
}

export function renameOption(
  field: FormField,
  index: number,
  label: string,
  explicitValue?: string
): Partial<FormField> {
  const options = field.options ?? [];
  const current = options[index];
  const prevValue = current !== undefined ? getOptionValue(current) : "";
  const isObjectMode = typeof current === "object" || explicitValue !== undefined;
  const nextValue = explicitValue !== undefined ? explicitValue : isObjectMode ? prevValue : label;
  const nextOption: FieldOptionItem = isObjectMode ? { label, value: nextValue } : label;

  return {
    options: options.map((value, position) => (position === index ? nextOption : value)),
    ...(field.defaultValue === prevValue ? { defaultValue: nextValue } : {}),
  };
}
