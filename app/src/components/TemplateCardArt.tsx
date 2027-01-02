import type { ReactNode } from "react";
import type { FormTemplate } from "../lib/form-types";

const EMBELLISHMENT_VIEWBOX = "0 0 80 80";

const templateEmblems: Record<string, ReactNode> = {
  // Business
  "client-onboarding": (
    <g fill="#f4f4f5">
      <rect x="14" y="18" width="24" height="44" rx="10" />
      <rect x="42" y="18" width="24" height="20" rx="8" />
      <circle cx="54" cy="52" r="10" />
    </g>
  ),
  "business-inquiry": (
    <g fill="#f4f4f5">
      <rect x="14" y="24" width="52" height="36" rx="10" />
      <path d="M29 24v-5a6 6 0 0 1 6-6h10a6 6 0 0 1 6 6v5h-6v-4a1 1 0 0 0-1-1H36a1 1 0 0 0-1 1v4h-6Z" />
      <rect x="33" y="38" width="14" height="7" rx="3.5" fill="#18181b" />
    </g>
  ),
  "project-brief": (
    <g fill="#f4f4f5">
      <rect x="16" y="14" width="48" height="52" rx="10" />
      <rect x="26" y="27" width="28" height="6" rx="3" fill="#18181b" />
      <rect x="26" y="39" width="20" height="6" rx="3" fill="#18181b" />
      <rect x="26" y="51" width="12" height="6" rx="3" fill="#18181b" />
    </g>
  ),
  "job-application": (
    <g fill="#f4f4f5">
      <circle cx="40" cy="27" r="13" />
      <path d="M16 62c0-11 10.7-19 24-19s24 8 24 19a4 4 0 0 1-4 4H20a4 4 0 0 1-4-4Z" />
    </g>
  ),

  // Contact
  contact: (
    <g fill="#f4f4f5">
      <path d="M14 24a10 10 0 0 1 10-10h32a10 10 0 0 1 10 10v22a10 10 0 0 1-10 10H34l-14 10V56h-0a10 10 0 0 1-6-9.2V24Z" />
      <circle cx="29" cy="35" r="4" fill="#18181b" />
      <circle cx="40" cy="35" r="4" fill="#18181b" />
      <circle cx="51" cy="35" r="4" fill="#18181b" />
    </g>
  ),
  "support-request": (
    <g fill="#f4f4f5">
      <circle cx="40" cy="40" r="24" />
      <circle cx="40" cy="40" r="9" fill="#18181b" />
      <rect x="37" y="12" width="6" height="14" rx="3" fill="#18181b" />
      <rect x="37" y="54" width="6" height="14" rx="3" fill="#18181b" />
      <rect x="12" y="37" width="14" height="6" rx="3" fill="#18181b" />
      <rect x="54" y="37" width="14" height="6" rx="3" fill="#18181b" />
    </g>
  ),
  "sales-inquiry": (
    <g fill="#f4f4f5">
      <rect x="16" y="42" width="12" height="22" rx="5" />
      <rect x="34" y="29" width="12" height="35" rx="5" />
      <rect x="52" y="16" width="12" height="48" rx="5" />
    </g>
  ),

  // Events
  "event-registration": (
    <g fill="#f4f4f5">
      <rect x="14" y="22" width="52" height="36" rx="9" />
      <circle cx="14" cy="40" r="7" fill="#18181b" />
      <circle cx="66" cy="40" r="7" fill="#18181b" />
      <rect x="30" y="33" width="20" height="5" rx="2.5" fill="#18181b" />
      <rect x="30" y="42" width="12" height="5" rx="2.5" fill="#18181b" />
    </g>
  ),
  rsvp: (
    <g fill="#f4f4f5">
      <rect x="14" y="18" width="52" height="44" rx="10" />
      <path
        d="M16 24l24 18 24-18"
        fill="none"
        stroke="#18181b"
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
  ),
  "workshop-registration": (
    <g fill="#f4f4f5">
      <rect x="16" y="16" width="22" height="22" rx="6" />
      <circle cx="53" cy="27" r="11" />
      <circle cx="27" cy="53" r="11" />
      <rect x="42" y="42" width="22" height="22" rx="6" />
    </g>
  ),
  "conference-registration": (
    <g fill="#f4f4f5">
      <rect x="20" y="14" width="40" height="52" rx="10" />
      <circle cx="40" cy="31" r="8" fill="#18181b" />
      <rect x="29" y="45" width="22" height="6" rx="3" fill="#18181b" />
      <rect x="33" y="54" width="14" height="4" rx="2" fill="#18181b" />
    </g>
  ),

  // Feedback
  "customer-feedback": (
    <g fill="#f4f4f5">
      <path d="M40 13l7.9 16.1 17.7 2.6-12.8 12.4 3 17.6L40 53.4l-15.8 8.3 3-17.6-12.8-12.4 17.7-2.6L40 13Z" />
    </g>
  ),
  "product-review": (
    <g fill="#f4f4f5">
      <path d="M16 39V22a6 6 0 0 1 6-6h17a6 6 0 0 1 4.2 1.8l21 21a6 6 0 0 1 0 8.4L47.2 64.2a6 6 0 0 1-8.4 0l-21-21A6 6 0 0 1 16 39Z" />
      <circle cx="29" cy="29" r="5" fill="#18181b" />
    </g>
  ),
  "customer-satisfaction-survey": (
    <g fill="#f4f4f5">
      <circle cx="40" cy="40" r="24" />
      <circle cx="31" cy="34" r="3.5" fill="#18181b" />
      <circle cx="49" cy="34" r="3.5" fill="#18181b" />
      <path
        d="M28 45c2.8 5.2 7 7.8 12 7.8s9.2-2.6 12-7.8"
        fill="none"
        stroke="#18181b"
        strokeWidth="5"
        strokeLinecap="round"
      />
    </g>
  ),
  "nps-survey": (
    <g fill="#f4f4f5">
      <path d="M14 50a26 26 0 0 1 52 0a6 6 0 0 1-6 6H20a6 6 0 0 1-6-6Z" />
      <path
        d="M40 48l12-16"
        stroke="#18181b"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <circle cx="40" cy="48" r="5.5" fill="#18181b" />
    </g>
  ),

  // Appointments
  "appointment-request": (
    <g fill="#f4f4f5">
      <rect x="14" y="20" width="52" height="44" rx="10" />
      <rect x="24" y="13" width="7" height="14" rx="3.5" />
      <rect x="49" y="13" width="7" height="14" rx="3.5" />
      <rect x="14" y="32" width="52" height="5" fill="#18181b" />
      <circle cx="30" cy="48" r="4.5" fill="#18181b" />
      <circle cx="44" cy="48" r="4.5" fill="#18181b" />
    </g>
  ),
  "consultation-booking": (
    <g fill="#f4f4f5">
      <circle cx="31" cy="36" r="16" />
      <circle cx="51" cy="44" r="15" stroke="#18181b" strokeWidth="4" />
    </g>
  ),
  "meeting-request": (
    <g fill="#f4f4f5">
      <circle cx="40" cy="40" r="24" />
      <path
        d="M40 25v15l10 7"
        fill="none"
        stroke="#18181b"
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
  ),
  "service-booking": (
    <g fill="#f4f4f5">
      <rect x="14" y="18" width="52" height="44" rx="12" />
      <path
        d="M27 40l9 9 17-18"
        fill="none"
        stroke="#18181b"
        strokeWidth="6.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
  ),
};

export function TemplateCardArt({ template }: { template: FormTemplate }) {
  const emblem = templateEmblems[template.id] ?? (
    <g fill="#f4f4f5">
      <rect x="18" y="18" width="44" height="44" rx="12" />
      <rect x="28" y="32" width="24" height="6" rx="3" fill="#18181b" />
      <rect x="28" y="43" width="16" height="6" rx="3" fill="#18181b" />
    </g>
  );

  return (
    <div className="flex h-44 w-full items-center justify-center rounded-xl bg-[#18181b] transition-transform duration-300 group-hover:scale-[1.01] dark:bg-surface-container-high">
      <svg
        viewBox={EMBELLISHMENT_VIEWBOX}
        className="h-20 w-20"
        aria-hidden="true"
        focusable="false"
      >
        {emblem}
      </svg>
    </div>
  );
}
