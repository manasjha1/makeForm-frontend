import {
  CalendarDays,
  Eye,
  GitBranch,
  Layers,
  MessageSquareText,
  Smartphone,
  SlidersHorizontal,
  UsersRound,
  ShieldCheck,
  ArrowBigRight,
  MoveRight,
} from "lucide-react";

import Header from "~/src/components/Headers";
import { Button } from "~/src/components/ui/button";
import { Card, CardContent, CardFooter } from "~/src/components/ui/card";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "~/src/components/ui/accordion";
import appointmentFormImage from "~/assests/appointmentForm2.jpeg";
import eventFormImage from "~/assests/eventForm2.jpeg";
import feedbackFormImage from "~/assests/feedbackForm2.jpeg";
import formImage from "~/assests/formImg.png";
import onboardingFormImage from "~/assests/onboardingForm2.jpeg";
import statsBackground from "~/assests/stats_background.png";
import statImage1 from "~/assests/stat_img1.jpeg";
import statImage2 from "~/assests/stat_img2.jpeg";
import statImage3 from "~/assests/stat_img3.jpeg";
import statImage4 from "~/assests/stat_img4.jpeg";
import statImage5 from "~/assests/stat_img5.jpeg";
import statImage6 from "~/assests/stat-img6.jpeg";
import { Link } from "react-router";
import Footer from "~/src/components/Footer";

import { findTemplate } from "~/src/data/form-templates";
import { Logos19 } from "~/src/components/logos19";
import { Hero195 } from "~/src/components/hero195";
import VerticalTabs from "~/src/components/vertical-tabs";

const HomeVerticalTabs = VerticalTabs as (props: {
  title: string;
  eyebrow: string;
  className: string;
  items: {
    id: string;
    title: string;
    description: string;
    image: string;
    imageAlt: string;
  }[];
}) => ReturnType<typeof VerticalTabs>;

const featuredTemplates = [
  {
    id: "client-onboarding",
    image: onboardingFormImage,
    imageAlt:
      "Client onboarding form with a welcome message and project detail fields",
    description:
      "Gather a new client’s goals, timeline, and budget before your first project meeting.",
  },
  {
    id: "event-registration",
    image: eventFormImage,
    imageAlt: "Event registration form with attendee details and an event date",
    description:
      "Collect attendee details, session preferences, and dietary needs in one quick sign-up.",
  },
  {
    id: "customer-feedback",
    image: feedbackFormImage,
    imageAlt: "Customer feedback form with a star rating and experience field",
    description:
      "Measure customer satisfaction and give people room to share what could be better.",
  },
  {
    id: "appointment-request",
    image: appointmentFormImage,
    imageAlt:
      "Appointment request form with name, email, and preferred date fields",
    description:
      "Let people request a convenient date and time, with space to explain what they need.",
  },
]
  .map(({ id, image, imageAlt, description }) => {
    const template = findTemplate(id);
    return template ? { template, description, image, imageAlt } : null;
  })
  .filter((item) => item !== null);

const categoryIcons = {
  Business: UsersRound,
  Contact: Smartphone,
  Events: CalendarDays,
  Feedback: MessageSquareText,
  Appointments: CalendarDays,
} as const;

const featureStats = [
  {
    icon: SlidersHorizontal,
    image: statImage1,
    imageAlt: "Illustration of a form with a cursor",
    stat: "No code",
    title: "Visual form builder",
    description:
      "Create polished forms with an intuitive drag-and-drop editing workspace.",
  },
  {
    icon: Eye,
    image: statImage2,
    imageAlt: "Illustration of a form preview on a screen",
    stat: "Live",
    title: "Preview as you build",
    description:
      "See how your form looks while you shape its fields and layout.",
  },
  {
    icon: GitBranch,
    image: statImage3,
    imageAlt: "Illustration of a branching form workflow",
    stat: "If / then",
    title: "Conditional logic",
    description: "Show relevant questions based on each respondent’s answers.",
  },
  {
    icon: ShieldCheck,
    image: statImage4,
    imageAlt: "Illustration of a shield with a check mark",
    stat: "Built in",
    title: "Field validation",
    description:
      "Use configurable validation to help keep form submissions complete.",
  },
  {
    icon: Layers,
    image: statImage5,
    imageAlt: "Illustration of stacked form templates",
    stat: `${featuredTemplates.length} featured`,
    title: "Ready-to-use templates",
    description:
      "Start with a template and customize its fields to fit your needs.",
  },
  {
    icon: Smartphone,
    image: statImage6,
    imageAlt: "Illustration of a completed form on a phone",
    stat: "Responsive",
    title: "Mobile-friendly forms",
    description:
      "Give respondents a comfortable form experience on any screen size.",
  },
];

const homeMetrics = [
  {
    value: "4,000+",
    label: "product teams plan in Ondrel",
  },
  {
    value: "38%",
    label: "fewer status meetings in the first quarter",
  },
  {
    value: "2.4x",
    label: "faster from request to release",
  },
  {
    value: "99.99%",
    label: "uptime over the last 12 months",
  },
];

export function meta() {
  return [
    { title: "makeForm | Visual Form Builder" },
    {
      name: "description",
      content:
        "Build forms from templates with validation, conditional logic, and live previews.",
    },
  ];
}

export default function Home() {
  return (
    <div className="relative min-h-screen bg-white">
      <Header viewPage="Home" />
      <main className="home-content min-h-full mx-auto bg-white">
        <Hero195
          className="bg-white border-b"
          heading="Build high-converting forms with effortless elegance."
          description="Design and customize forms with live validation, conditional logic, and an interactive preview—no code required."
          buttons={{
            primary: {
              text: "Start building",
              url: "/form-builder",
              className:
                "min-h-11 rounded-lg border border-gray-300 bg-white px-4 text-sm font-medium text-gray-900 hover:bg-black/5",
            },
            secondary: {
              text: "Explore prebuilt templates",
              url: "/templates",
              className:
                "min-h-11 rounded-lg border-black bg-black px-4 text-sm font-medium text-white hover:bg-primary hover:text-white",
            },
          }}
        />

        <div className="">
          <div className="my-5">
            <Logos19 className="w-full md:w-[80%] mx-auto" />
          </div>
          <div className="w-full mx-auto">
            <VerticalTabs />
          </div>
        </div>
        <div className="">
          <section
            className="w-full border-y border-surface-container-highest bg-white px-4 sm:px-6"
            aria-label="makeForm product metrics"
          >
            <div className="grid grid-cols-2 lg:grid-cols-4 w-fit mx-auto border-x border-border">
              {homeMetrics.map((metric, index) => (
                <article
                  key={metric.value}
                  className={`flex min-h-36 flex-col justify-center px-6 py-8 sm:min-h-44 sm:px-10 lg:min-h-48 lg:px-12 ${index % 2 !== 0
                    ? "border-l border-surface-container-highest"
                    : ""
                    } ${index >= 2
                      ? "border-t border-surface-container-highest lg:border-t-0"
                      : ""
                    } ${index > 0 ? "lg:border-l lg:border-l-surface-container-highest" : ""}`}
                >
                  <p className="text-4xl font-medium leading-none tracking-tight text-on-surface sm:text-5xl">
                    {metric.value}
                  </p>
                  <p className="mt-4 max-w-56 text-sm font-medium leading-5 text-[#505254] sm:text-base sm:leading-6">
                    {metric.label}
                  </p>
                </article>
              ))}
            </div>
          </section>
          <section
            className="w-full border-t border-border bg-white"
            aria-labelledby="home-features-title"
          >
            <div className="container mx-auto w-full border-x border-border">
              <div className="border-b border-border px-6 py-14 sm:px-10 lg:px-14 lg:py-20">
                <p className="text-xs font-medium tracking-wide text-primary">
                  Made for better forms
                </p>
                <h2
                  id="home-features-title"
                  className="mt-3 max-w-3xl text-3xl font-medium leading-[1.08] tracking-tight text-on-surface sm:text-4xl lg:text-5xl"
                >
                  Everything you need to build with{" "}
                  <span className="font-normal text-[#7d8489]">confidence.</span>
                </h2>
                <p className="mt-4 max-w-2xl text-sm leading-6 text-[#505254] sm:text-base sm:leading-7">
                  From a quick start to a polished final form, makeForm keeps
                  the tools you need in one simple workspace.
                </p>
              </div>

              <div className="grid grid-cols-1 divide-y divide-border md:grid-cols-2 lg:grid-cols-3 lg:divide-y-0">
                {featureStats.map(
                  ({ image, imageAlt, stat, title, description }, index) => {
                    const isFeatured = index === 0 || index === 5;
                    return (
                      <article
                        key={title}
                        className={`flex flex-col justify-between bg-white p-6 transition-colors duration-200 hover:bg-muted/20 sm:p-8 lg:p-10 ${
                          isFeatured
                            ? "md:col-span-2 lg:col-span-2 lg:flex-row lg:items-center lg:gap-10"
                            : ""
                        } ${
                          index >= 2 ? "lg:border-t lg:border-border" : ""
                        } ${
                          index === 1 || index === 3 || index === 4 || index === 5
                            ? "lg:border-l lg:border-border"
                            : ""
                        }`}
                      >
                        <div className={isFeatured ? "min-w-0 flex-1" : ""}>
                          <span className="inline-block rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">
                            {stat}
                          </span>
                          <h3 className="mt-4 text-xl font-medium tracking-tight text-on-surface sm:text-2xl">
                            {title}
                          </h3>
                          <p className="mt-2 max-w-md text-sm leading-6 text-[#505254]">
                            {description}
                          </p>
                        </div>

                        <div
                          className={`mt-6 flex items-center justify-center overflow-hidden rounded-xl bg-muted/30 p-4 ${
                            isFeatured
                              ? "lg:mt-0 lg:w-72 lg:shrink-0"
                              : "h-44 w-full"
                          }`}
                        >
                          <img
                            src={image}
                            alt={imageAlt}
                            className="h-full max-h-40 w-auto object-contain mix-blend-multiply"
                            loading="lazy"
                            decoding="async"
                          />
                        </div>
                      </article>
                    );
                  },
                )}
              </div>
            </div>
          </section>
          <section className="w-full border-t border-b border-border bg-white">
            <div className="container mx-auto w-full border-x border-border px-6 py-16 sm:px-10 lg:px-14 lg:py-24">
              <div className="flex items-end justify-between gap-6">
                <div>
                  <p className="text-xs font-medium tracking-wide text-primary">
                    Templates
                  </p>
                  <h2 className="mt-3 max-w-2xl text-3xl font-medium leading-[1.08] tracking-tight text-on-surface sm:text-4xl lg:text-5xl">
                    Start faster.{" "}
                    <span className="font-normal text-[#7d8489]">
                      Choose a ready-to-use form.
                    </span>
                  </h2>
                </div>
                <Link
                  to="/templates"
                  className="hidden shrink-0 items-center gap-1.5 pb-1 text-xs font-medium text-on-surface transition-colors hover:text-primary sm:flex"
                >
                  All templates <MoveRight className="size-3.5" />
                </Link>
              </div>

              <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-3">
                {featuredTemplates.slice(0, 3).map((featured) => {
                  const { template, description, image, imageAlt } = featured;
                  const CategoryIcon = categoryIcons[template.category];

                  return (
                    <Link
                      key={template.id}
                      to={`/form-builder?template=${encodeURIComponent(template.id)}`}
                      className="group flex min-w-0 flex-col rounded-2xl border border-border bg-white p-2.5 transition-shadow duration-200 hover:shadow-md"
                    >
                      <div className="overflow-hidden rounded-xl bg-[#f1f3f4]">
                        <img
                          src={image}
                          alt={imageAlt}
                          className="block aspect-[1.55/1] h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                          loading="lazy"
                          decoding="async"
                        />
                      </div>

                      <div className="flex flex-1 flex-col px-2.5 pt-4 pb-2.5">
                        <div className="flex items-center justify-between gap-3">
                          <span className="flex items-center gap-1.5 text-xs font-medium text-on-surface">
                            <CategoryIcon
                              aria-hidden="true"
                              className="size-3.5 text-on-surface"
                            />
                            {template.title}
                          </span>
                          <span className="shrink-0 text-xs text-[#7d8489]">
                            {template.category}
                          </span>
                        </div>

                        <p className="mt-3 text-[15px] font-medium leading-snug text-on-surface">
                          {description}
                        </p>

                        <div className="mt-auto pt-5">
                          <div className="border-t border-border/70 pt-3.5">
                            <p className="text-xs text-[#7d8489]">
                              <span className="text-sm font-medium text-primary">
                                {template.fields.length} fields
                              </span>{" "}
                              {template.category} form
                            </p>
                          </div>
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>

              <div className="mt-8 flex justify-center sm:hidden">
                <Button
                  asChild
                  variant="outline"
                  className="min-h-11 border-[#d6d9da] bg-white px-5 font-semibold text-on-surface"
                >
                  <Link to="/templates">Browse all templates</Link>
                </Button>
              </div>
            </div>
          </section>
          <section className="w-full border-t border-b bg-white">
            <div className="container mx-auto flex w-full flex-col items-center justify-center border-x border-border px-6 py-24 text-center sm:px-10 lg:px-14 lg:py-32">
              <svg
                viewBox="0 0 32 24"
                fill="none"
                aria-hidden="true"
                className="mb-8 h-6 w-8 text-primary"
              >
                <path
                  d="M12.5 11.5H7.2c.2-3.4 2.1-6.2 5.3-7.6L11.1 1.5C6.2 3.6 3.5 8 3.5 13.7v8.8h9V11.5Zm16 0h-5.3c.2-3.4 2.1-6.2 5.3-7.6l-1.4-2.4c-4.9 2.1-7.6 6.5-7.6 12.2v8.8h9V11.5Z"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                />
              </svg>
              <blockquote className="max-w-3xl text-2xl font-medium leading-[1.2] tracking-tight text-on-surface sm:text-4xl lg:text-[42px]">
                We used to spend days building forms and chasing scattered
                responses. Now every form launches in minutes, and our team
                focuses on what matters.
              </blockquote>
              <p className="mt-8 text-xs">
                <span className="font-semibold text-on-surface">
                  Manas Jha
                </span>
                <span className="mx-2 text-[#7d8489]">·</span>
                <span className="text-[#7d8489]">
                  Developer of makeForm
                </span>
              </p>
            </div>
          </section>
          <section
            className="w-full border-t border-border bg-white"
            aria-labelledby="home-faq-title"
          >
            <div className="container mx-auto grid w-full grid-cols-1 gap-12 border-x border-border px-6 py-20 sm:px-10 lg:grid-cols-12 lg:gap-16 lg:px-14 lg:py-28">
              <div className="lg:col-span-4">
                <p className="text-xs font-medium tracking-wide text-primary">
                  Questions
                </p>
                <h2
                  id="home-faq-title"
                  className="mt-4 text-3xl font-medium leading-[1.08] tracking-tight text-on-surface sm:text-4xl lg:text-5xl"
                >
                  Answers before you ask.
                </h2>
                <p className="mt-5 max-w-xs text-sm leading-6 text-[#7d8489]">
                  Can&apos;t find what you need? Explore our templates or jump
                  straight into the builder.
                </p>
                <div className="mt-7">
                  <Button
                    asChild
                    variant="outline"
                    className="rounded-lg border-border bg-white px-5 text-sm font-medium text-on-surface hover:bg-muted/40"
                  >
                    <Link to="/templates">Browse templates</Link>
                  </Button>
                </div>
              </div>

              <div className="lg:col-span-8">
                <Accordion
                  type="single"
                  collapsible
                  className="w-full border-t border-border"
                >
                  <AccordionItem
                    value="create-forms"
                    className="border-b border-border py-1"
                  >
                    <AccordionTrigger className="py-5 text-left text-base font-medium text-on-surface hover:no-underline">
                      What can I create with makeForm?
                    </AccordionTrigger>
                    <AccordionContent className="pb-5 text-sm leading-6 text-[#505254]">
                      Build custom forms for things like client onboarding,
                      event registration, feedback, and appointment requests.
                      Start from a blank form or customize a ready-to-use
                      template.
                    </AccordionContent>
                  </AccordionItem>
                  <AccordionItem
                    value="coding"
                    className="border-b border-border py-1"
                  >
                    <AccordionTrigger className="py-5 text-left text-base font-medium text-on-surface hover:no-underline">
                      Do I need coding experience?
                    </AccordionTrigger>
                    <AccordionContent className="pb-5 text-sm leading-6 text-[#505254]">
                      No. The visual form builder lets you add and arrange
                      fields in an editing workspace without writing code.
                    </AccordionContent>
                  </AccordionItem>
                  <AccordionItem
                    value="preview"
                    className="border-b border-border py-1"
                  >
                    <AccordionTrigger className="py-5 text-left text-base font-medium text-on-surface hover:no-underline">
                      Can I preview my form while I build it?
                    </AccordionTrigger>
                    <AccordionContent className="pb-5 text-sm leading-6 text-[#505254]">
                      Yes. Use the live preview to see how your form looks as
                      you adjust its fields and layout.
                    </AccordionContent>
                  </AccordionItem>
                  <AccordionItem
                    value="conditional-logic"
                    className="border-b border-border py-1"
                  >
                    <AccordionTrigger className="py-5 text-left text-base font-medium text-on-surface hover:no-underline">
                      Can forms show different questions based on answers?
                    </AccordionTrigger>
                    <AccordionContent className="pb-5 text-sm leading-6 text-[#505254]">
                      Yes. Add conditional logic to show relevant questions
                      based on the answers a respondent selects.
                    </AccordionContent>
                  </AccordionItem>
                  <AccordionItem
                    value="validation"
                    className="border-b border-border py-1"
                  >
                    <AccordionTrigger className="py-5 text-left text-base font-medium text-on-surface hover:no-underline">
                      How do I help ensure form responses are complete?
                    </AccordionTrigger>
                    <AccordionContent className="pb-5 text-sm leading-6 text-[#505254]">
                      Configure field validation to guide respondents and help
                      keep submissions complete.
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>
              </div>
            </div>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
