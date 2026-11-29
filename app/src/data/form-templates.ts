import type { FormTemplate } from "../lib/form-types";
import { businessTemplates } from "./business-templates";
import { communityTemplates } from "./community-templates";
import { contactTemplates } from "./contact-templates";

export const formTemplates: FormTemplate[] = [
  ...businessTemplates,
  ...contactTemplates,
  ...communityTemplates,
  {
    id: "job-application",
    title: "Job Application",
    category: "Business",
    description:
      "Gather candidate experience and contact details in one place.",
    fields: [
      { id: "name", label: "Full name", type: "text", required: true },
      { id: "email", label: "Email address", type: "email", required: true },
      { id: "phone", label: "Phone number", type: "tel", required: false },
      {
        id: "role",
        label: "Position applied for",
        type: "text",
        required: true,
      },
      {
        id: "experience",
        label: "Relevant experience",
        type: "textarea",
        required: true,
      },
      {
        id: "portfolio",
        label: "Portfolio or resume link",
        type: "text",
        required: false,
      },
    ],
  },
  {
    id: "appointment-request",
    title: "Appointment Request",
    category: "Appointments",
    description: "Let people request a convenient date and time to meet.",
    fields: [
      { id: "name", label: "Full name", type: "text", required: true },
      { id: "email", label: "Email address", type: "email", required: true },
      { id: "date", label: "Preferred date", type: "date", required: true },
      {
        id: "time",
        label: "Preferred time",
        type: "select",
        required: true,
        options: ["Morning", "Afternoon", "Evening"],
      },
      {
        id: "notes",
        label: "What would you like to discuss?",
        type: "textarea",
        required: false,
      },
      {
        id: "confirmation",
        label: "I understand this is a request, not a confirmed booking",
        type: "checkbox",
        required: true,
      },
    ],
  },
  {
    id: "consultation-booking",
    title: "Consultation Booking",
    category: "Appointments",
    description: "Schedule a consultation and collect the topic and preferred time.",
    fields: [
      { id: "name", label: "Full name", type: "text", required: true },
      { id: "email", label: "Email address", type: "email", required: true },
      { id: "phone", label: "Phone number", type: "tel", required: false },
      {
        id: "consultation-type",
        label: "Consultation type",
        type: "select",
        required: true,
        options: ["Initial consultation", "Follow-up", "Expert advice", "Other"],
      },
      { id: "date", label: "Preferred date", type: "date", required: true },
      {
        id: "time",
        label: "Preferred time",
        type: "select",
        required: true,
        options: ["Morning", "Afternoon", "Evening"],
      },
      {
        id: "topic",
        label: "What would you like to discuss?",
        type: "textarea",
        required: true,
      },
    ],
  },
  {
    id: "meeting-request",
    title: "Meeting Request",
    category: "Appointments",
    description: "Request a meeting and provide attendee, agenda, and scheduling details.",
    fields: [
      { id: "name", label: "Your name", type: "text", required: true },
      { id: "email", label: "Email address", type: "email", required: true },
      {
        id: "meeting-type",
        label: "Meeting type",
        type: "select",
        required: true,
        options: ["In person", "Phone call", "Video call"],
      },
      { id: "date", label: "Preferred date", type: "date", required: true },
      {
        id: "time",
        label: "Preferred time",
        type: "select",
        required: true,
        options: ["Morning", "Afternoon", "Evening"],
      },
      {
        id: "attendees",
        label: "Number of attendees",
        type: "number",
        required: false,
        min: 1,
        max: 50,
      },
      { id: "agenda", label: "Meeting agenda", type: "textarea", required: true },
    ],
  },
  {
    id: "service-booking",
    title: "Service Booking",
    category: "Appointments",
    description: "Let customers choose a service and book their preferred date and time.",
    fields: [
      { id: "name", label: "Full name", type: "text", required: true },
      { id: "email", label: "Email address", type: "email", required: true },
      { id: "phone", label: "Phone number", type: "tel", required: true },
      {
        id: "service",
        label: "Service",
        type: "select",
        required: true,
        options: ["Standard service", "Premium service", "Custom service"],
      },
      { id: "date", label: "Preferred date", type: "date", required: true },
      {
        id: "time",
        label: "Preferred time",
        type: "select",
        required: true,
        options: ["Morning", "Afternoon", "Evening"],
      },
      {
        id: "notes",
        label: "Special instructions",
        type: "textarea",
        required: false,
      },
    ],
  },
];

export function findTemplate(id: string | null) {
  return formTemplates.find((template) => template.id === id);
}
