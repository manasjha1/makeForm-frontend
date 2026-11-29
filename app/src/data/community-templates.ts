import type { FormTemplate } from "../lib/form-types";

export const communityTemplates: FormTemplate[] = [
  {
    id: "event-registration",
    title: "Event Registration",
    category: "Events",
    description:
      "Plan your guest list with attendance and dietary preferences.",
    fields: [
      { id: "name", label: "Full name", type: "text", required: true },
      { id: "email", label: "Email address", type: "email", required: true },
      {
        id: "guests",
        label: "Number of attendees",
        type: "number",
        required: true,
        min: 1,
        max: 10,
      },
      {
        id: "session",
        label: "Session",
        type: "select",
        required: true,
        options: ["Morning workshop", "Afternoon workshop", "Full day"],
      },
      {
        id: "diet",
        label: "Dietary requirements",
        type: "textarea",
        required: false,
      },
    ],
  },
  {
    id: "rsvp",
    title: "RSVP",
    category: "Events",
    description:
      "Collect guest attendance responses and meal preferences for an event.",
    fields: [
      { id: "name", label: "Full name", type: "text", required: true },
      { id: "email", label: "Email address", type: "email", required: true },
      {
        id: "attendance",
        label: "Will you attend?",
        type: "radio",
        required: true,
        options: ["Yes", "No", "Maybe"],
      },
      {
        id: "guests",
        label: "Number of guests",
        type: "number",
        required: true,
        min: 0,
        max: 10,
      },
      {
        id: "meal",
        label: "Meal preference",
        type: "select",
        required: false,
        options: [
          "No meal",
          "Vegetarian",
          "Vegan",
          "Gluten-free",
          "Other",
        ],
      },
      {
        id: "notes",
        label: "Additional notes",
        type: "textarea",
        required: false,
      },
    ],
  },
  {
    id: "workshop-registration",
    title: "Workshop Registration",
    category: "Events",
    description:
      "Register participants and collect their skill level and workshop preferences.",
    fields: [
      { id: "name", label: "Full name", type: "text", required: true },
      { id: "email", label: "Email address", type: "email", required: true },
      { id: "phone", label: "Phone number", type: "tel", required: false },
      {
        id: "experience",
        label: "Experience level",
        type: "select",
        required: true,
        options: ["Beginner", "Intermediate", "Advanced"],
      },
      {
        id: "session",
        label: "Preferred session",
        type: "select",
        required: true,
        options: ["Morning", "Afternoon", "Evening"],
      },
      {
        id: "goals",
        label: "What do you hope to learn?",
        type: "textarea",
        required: false,
      },
      {
        id: "diet",
        label: "Dietary requirements",
        type: "textarea",
        required: false,
      },
    ],
  },
  {
    id: "conference-registration",
    title: "Conference Registration",
    category: "Events",
    description:
      "Capture attendee details, pass type, sessions, and accessibility needs.",
    fields: [
      { id: "name", label: "Full name", type: "text", required: true },
      { id: "email", label: "Work email", type: "email", required: true },
      { id: "company", label: "Company or organization", type: "text", required: false },
      { id: "job-title", label: "Job title", type: "text", required: false },
      {
        id: "pass",
        label: "Registration pass",
        type: "select",
        required: true,
        options: ["General admission", "VIP", "Speaker", "Student"],
      },
      {
        id: "sessions",
        label: "Interested sessions",
        type: "checkbox",
        required: false,
        options: ["Keynote", "Breakout sessions", "Workshops", "Networking"],
      },
      {
        id: "accessibility",
        label: "Accessibility requirements",
        type: "textarea",
        required: false,
      },
    ],
  },
  {
    id: "customer-feedback",
    title: "Customer Feedback Survey",
    category: "Feedback",
    description: "Learn what customers love and where you can improve.",
    fields: [
      { id: "name", label: "Name (optional)", type: "text", required: false },
      {
        id: "rating",
        label: "How likely are you to recommend us? (0–10)",
        type: "number",
        required: true,
        min: 0,
        max: 10,
      },
      {
        id: "satisfaction",
        label: "Overall satisfaction",
        type: "select",
        required: true,
        options: [
          "Very satisfied",
          "Satisfied",
          "Neutral",
          "Dissatisfied",
          "Very dissatisfied",
        ],
      },
      {
        id: "feedback",
        label: "What could we improve?",
        type: "textarea",
        required: false,
      },
    ],
  },
];
