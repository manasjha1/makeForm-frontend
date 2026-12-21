import {
  Eye,
  Files,
  LayoutDashboard,
  LayoutFreeform,
  RotateCcw,
  Redo2,
  Undo2,
  Play,
} from "lucide-react";
import { Link, useLocation } from "react-router";
import { Button } from "./ui/button";
import AccountDetails from "./AccountDetails";
import makeFormLogo from "~/assests/makeForm_lightLogo.png";

type HeaderProps = {
  viewPage?: toggleBtn;
  count?: number;
  preview?: boolean;
  onPreview?: () => void;
  onEdit?: () => void;
  onReset?: () => void;
  onUndo?: () => void;
  canUndo?: boolean;
  onRedo?: () => void;
  canRedo?: boolean;
};

export default function Header({
  viewPage,
  count,
  preview,
  onPreview,
  onEdit,
  onReset,
  onUndo,
  canUndo,
  onRedo,
  canRedo,
}: HeaderProps) {
  const { pathname } = useLocation();
  const current =
    viewPage ??
    (pathname === "/dashboard"
      ? "Dashboard"
      : pathname === "/live-preview" || preview
        ? "LivePreview"
        : pathname === "/templates"
          ? "Templates"
          : pathname === "/form-builder"
            ? "FormBuilder"
            : pathname === "/"
              ? "Home"
              : undefined);
  const links = [
    {
      label: "Templates",
      page: "Templates",
      to: "/templates",
      Icon: Files,
    },
    {
      label: "Dashboard",
      page: "Dashboard",
      to: "/dashboard",
      Icon: LayoutDashboard,
    },
    {
      label: "Form Builder",
      page: "FormBuilder",
      to: "/form-builder",
      action: onEdit,
      Icon: LayoutFreeform,
    },
    {
      label: "Live Preview",
      page: "LivePreview",
      to: "/live-preview",
      action: onPreview,
      Icon: Play,
    },
  ];
  const navigation = (mobile = false) =>
    links.map(({ label, page, to, action, Icon }) => {
      const active = current === page;
      const className = mobile
        ? `flex h-14 w-full flex-col items-center justify-center gap-1 rounded-xl px-1 text-[10px] font-medium leading-none transition-colors ${
            active
              ? "bg-primary-fixed text-primary"
              : "text-gray-600 hover:bg-gray-100"
          }`
        : "justify-center rounded-md text-[13px] transition-colors duration-200 " +
          (active
            ? "bg-transparent hover:bg-transparent hover:text-primary text-primary"
            : "hover:bg-transparent text-gray-900 hover:text-gray-500");
      const content = (
        <>
          {mobile && <Icon aria-hidden="true" className="size-5" />}
          <span className={mobile ? "flex items-center gap-1" : undefined}>
            {label}
            {page === "FormBuilder" && count !== undefined && (
              <span className="rounded bg-primary-fixed px-1.5 text-[10px] font-semibold text-on-primary-fixed">
                {count}
              </span>
            )}
          </span>
        </>
      );
      return action ? (
        <Button
          key={page}
          variant="ghost"
          className={className}
          aria-pressed={active}
          onClick={() => {
            action();
          }}
        >
          {content}
        </Button>
      ) : (
        <Button key={page} asChild variant="ghost" className={className}>
          <Link
            to={to}
            aria-current={active ? "page" : undefined}
          >
            {content}
          </Link>
        </Button>
      );
    });
  const actions = (
    <>
      {onUndo && (
        <Button
          type="button"
          size="icon-sm"
          variant="outline"
          onClick={onUndo}
          disabled={!canUndo}
          aria-label="Undo last edit"
          title="Undo last edit"
        >
          <Undo2 className="size-4" />
        </Button>
      )}
      {onRedo && (
        <Button
          type="button"
          size="icon-sm"
          variant="outline"
          onClick={onRedo}
          disabled={!canRedo}
          aria-label="Redo last edit"
          title="Redo last edit"
        >
          <Redo2 className="size-4" />
        </Button>
      )}
      {onReset && (
        <Button
          type="button"
          size="icon-sm"
          variant="outline"
          onClick={onReset}
          aria-label="Reset to template"
          title="Reset to template"
        >
          <RotateCcw className="size-4" />
        </Button>
      )}
      <AccountDetails />
    </>
  );
  return (
    <>
      <header className="app-header sticky top-0 z-40 w-full border-b border-border bg-white backdrop-blur">
        <div className="relative mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link
            to="/"
            className="flex shrink-0 items-center gap-2"
            aria-label="makeForm home"
          >
            <img
              className="h-9 w-auto object-contain sm:h-10"
              src={makeFormLogo}
              alt="makeForm"
            />
          </Link>
          <nav
            aria-label="Main navigation"
            className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-2 lg:flex"
          >
            {navigation()}
          </nav>
          <div className="ml-auto flex items-center gap-2.5">{actions}</div>
        </div>
      </header>
      <nav
        aria-label="Mobile main navigation"
        className="mobile-bottom-nav fixed inset-x-0 bottom-0 z-50 grid grid-cols-4 gap-1 border-t border-border bg-white/95 px-3 pt-1.5 shadow-[0_-4px_16px_rgba(15,23,42,0.06)] backdrop-blur lg:hidden"
      >
        {navigation(true)}
      </nav>
      <div aria-hidden="true" className="mobile-bottom-nav-spacer lg:hidden" />
    </>
  );
}
