"use client";

import {
  BarChart,
  Database,
  Layers,
  PieChart,
  SquareKanban,
  type LucideIcon,
} from "lucide-react";
import { useState, type ReactNode } from "react";
import { cn } from "cn";

import { BorderBeam } from "~/src/components/ui/border-beam";
import { Button } from "~/src/components/ui/button";
import { FormBuilderMockup } from "~/src/components/FormBuilderMockup";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "~/src/components/ui/tabs";

interface HeroSaasTab {
  title: string;
  image: Image;
}
interface Image {
  src: string;
  alt: string;
  srcDark?: string;
}
interface Button {
  text: string;
  url: string;
  icon?: ReactNode;
  className?: string;
}
interface Buttons {
  primary?: Button;
  secondary?: Button;
}

interface HeroSaasProps {
  className?: string;
  heading: string;
  description: string;
  buttons?: Buttons;
  tabs?: HeroSaasTab[];
}

interface Hero195Props extends HeroSaasProps { }
type Props = Partial<Hero195Props>;

const defaultProps: Hero195Props = {
  heading: "The AI-powered CRM solution.",
  description:
    "Let AI help you manage accounts, deals, and handoffs in one place. Experience the future of CRM with AI-powered insights and automation.",
  buttons: {
    primary: { text: "Get started", url: "#" },
    secondary: { text: "Learn more", url: "#" },
  },
  tabs: [
    {
      title: "Pipeline",
      image: {
        src: "https://cdn.shadcnblocks.com/shadcnblocks/image-set/modern/saas-hero/saas-hero-1-16x9.png",
        srcDark: "https://cdn.shadcnblocks.com/shadcnblocks/image-set/modern/saas-hero/saas-hero-1-16x9-dark.png",
        alt: "CRM pipeline dashboard",
      },
    },
    {
      title: "Contacts",
      image: {
        src: "https://cdn.shadcnblocks.com/shadcnblocks/image-set/modern/saas-hero/saas-hero-2-16x9.png",
        srcDark: "https://cdn.shadcnblocks.com/shadcnblocks/image-set/modern/saas-hero/saas-hero-2-16x9-dark.png",
        alt: "Contacts and accounts",
      },
    },
    {
      title: "Deals",
      image: {
        src: "https://cdn.shadcnblocks.com/shadcnblocks/image-set/modern/saas-hero/saas-hero-3-16x9.png",
        srcDark: "https://cdn.shadcnblocks.com/shadcnblocks/image-set/modern/saas-hero/saas-hero-3-16x9-dark.png",
        alt: "Deal stages and forecast",
      },
    },
    {
      title: "Activity",
      image: {
        src: "https://cdn.shadcnblocks.com/shadcnblocks/image-set/modern/saas-hero/saas-hero-4-16x9.png",
        srcDark: "https://cdn.shadcnblocks.com/shadcnblocks/image-set/modern/saas-hero/saas-hero-4-16x9-dark.png",
        alt: "Activity and tasks",
      },
    },
  ],
};

const TAB_ICONS: readonly LucideIcon[] = [
  SquareKanban,
  BarChart,
  PieChart,
  Database,
  Layers,
];

const Hero195 = (props: Props) => {
  const {
    heading,
    description,
    buttons,
    tabs = [],
    className,
  } = {
    ...defaultProps,
    ...props,
  };
  const [activeTab, setActiveTab] = useState(tabs[0]?.title ?? "");
  const activeIndex = Math.max(
    0,
    tabs.findIndex((tab) => tab.title === activeTab),
  );
  const ActiveIcon = TAB_ICONS[activeIndex % TAB_ICONS.length];

  return (
    <section className={cn("flex w-full justify-center overflow-hidden text-center", className)}>
      <div className="container mx-auto w-full">
        <div className="mx-auto border-x border-border py-20 text-center">
          <div className="relative mx-auto max-w-4xl items-center px-6 pt-8 pb-4 text-center lg:p-2">
            <h1 className="mx-auto mt-6 max-w-3xl text-center text-3xl font-bold tracking-tight text-pretty md:text-4xl lg:text-6xl lg:tracking-tighter">
              {heading}
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-center text-sm text-muted-foreground md:text-lg">
              {description}
            </p>
            <div className="mx-auto mt-6 flex w-full max-w-sm flex-col gap-2 sm:max-w-none sm:flex-row sm:justify-center">
              {buttons?.primary && (
                <Button className={cn("w-full sm:w-auto rounded-lg", buttons.primary.className)} asChild>
                  <a href={buttons.primary.url}>{buttons.primary.text}</a>
                </Button>
              )}
              {buttons?.secondary && (
                <Button className={cn("w-full sm:w-auto", buttons.secondary.className)} asChild>
                  <a href={buttons.secondary.url}>{buttons.secondary.text}</a>
                </Button>
              )}
            </div>
          </div>
          <span className="text-xs text-center text-gray-500 font-medium">Free for all  ·  No card needed</span>

          <div className="px-4 sm:px-6">
            <FormBuilderMockup />
          </div>
        </div>
      </div>
    </section>
  );
};

export { Hero195 };
