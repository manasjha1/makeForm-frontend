import {
  Files,
  LayoutDashboard,
  LayoutFreeform,
  RotateCcw,
  Redo2,
  Undo2,
  Play,
  Search,
  Home,
  LayoutList,
  Form,
} from "lucide-react";
import { Link, useLocation } from "react-router";
import { Button } from "./ui/button";
import AccountDetails from "./AccountDetails";
import ThemeToggle from "./ThemeToggle";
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
      label: "Home",
      page: "Home",
      to: "/",
      Icon: Home,
    },
    {
      label: "Templates",
      page: "Templates",
      to: "/templates",
      Icon: Form,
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
    // {
    //   label: "Live Preview",
    //   page: "LivePreview",
    //   to: "/live-preview",
    //   action: onPreview,
    //   Icon: Play,
    // },
  ];

  const navigation = (mobile = false) => {
    const items = links;
    return items.map(({ label, page, to, action, Icon }) => {
      const active = current === page;
      const className = mobile
        ? "mobile-bottom-nav-item"
        : "justify-center rounded-md text-[13px] transition-colors duration-200 " +
        (active
          ? "bg-transparent hover:bg-transparent hover:text-primary text-primary"
          : "hover:bg-transparent text-gray-900 hover:text-gray-500");
      const content = (
        <>
          {mobile && (
            <Icon aria-hidden="true" className="size-4.75 shrink-0" />
          )}
          <span
            className={
              mobile && !active
                ? "sr-only"
                : mobile
                  ? "mobile-bottom-nav-label"
                  : undefined
            }
          >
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
          data-active={active}
          aria-pressed={active}
          aria-label={mobile ? label : undefined}
          onClick={() => {
            action();
          }}
        >
          {content}
        </Button>
      ) : (
        <Button
          key={page}
          asChild
          variant="ghost"
          className={className}
          data-active={active}
        >
          <Link
            to={to}
            aria-label={mobile ? label : undefined}
            aria-current={active ? "page" : undefined}
          >
            {content}
          </Link>
        </Button>
      );
    });
  };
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
      <ThemeToggle />
      <AccountDetails />
    </>
  );
  return (
    <>
      <header className="app-header sticky top-0 z-40 w-full border-b border-border bg-white backdrop-blur">
        <div className="relative mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link
            to="/"
            className="relative z-10 inline-flex w-fit rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4"
            aria-label="makeForm home"
          >
            <img
              className="h-auto w-32 object-contain"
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
        className="mobile-bottom-nav lg:hidden"
      >
        {navigation(true)}
      </nav>
    </>
  );
}
