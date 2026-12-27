
"use client";

import { useQuery } from "@tanstack/react-query";
import {
  ArrowLeftRight,
  BarChart3,
  BriefcaseBusiness,
  ChartCandlestick,
  FileText,
  LayoutDashboard,
  ListOrdered,
  Megaphone,
  Menu,
  Star,
  Wallet,
  BrainCircuit,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Dialog } from "@/components/ui/dialog";
import { StockPicker } from "@/components/ui/stock-picker";
import { getStatus } from "@/lib/api/market";
import { cn } from "@/lib/utils";
import { AccountMenu } from "./account-menu";

const NAV = [
  ["", "Dashboard", LayoutDashboard],
  ["markets", "Markets", ChartCandlestick],
  ["trading", "Trading", ArrowLeftRight],
  ["orders", "Orders", ListOrdered],
  ["portfolio", "Portfolio", BriefcaseBusiness],
  ["wallet", "Wallet", Wallet],
  ["watchlist", "Watchlist", Star],
  ["analytics", "Analytics", BarChart3],
  ["reports", "Reports", FileText],
  ["predictions", "Predictions", BrainCircuit],
  ["announcements", "Announcements", Megaphone],
] as const;

const legalLinks = [
  { label: "Terms & Conditions", href: "/legal/terms" },
  { label: "Privacy Policy", href: "/legal/privacy" },
  { label: "Risk Disclaimer", href: "/legal/risk-disclaimer" },
  { label: "AI Disclaimer", href: "/legal/ai-disclaimer" },
  { label: "About", href: "/legal/about" },
];

function NavLink({
  item,
  mobile,
  onClick,
}: {
  item: (typeof NAV)[number];
  mobile?: boolean;
  onClick?: () => void;
}) {
  const path = usePathname();
  const [slug, text, Icon] = item;
  const href = slug ? `/dashboard/${slug}` : "/dashboard";
  const active = slug ? path.startsWith(href) : path === href;

  return (
    <Link
      href={href}
      onClick={onClick}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex items-center font-medium",
        mobile
          ? "flex-1 flex-col gap-0.5 rounded-lg py-1.5 text-[11px]"
          : "gap-3 rounded-xl border border-line px-3 py-2.5 text-sm shadow-sm",
        active
          ? "border-dark bg-dark text-white"
          : "bg-card hover:border-primary hover:bg-light",
      )}
    >
      <Icon className="size-5" />
      {text}
    </Link>
  );
}

function StockSearch() {
  const router = useRouter();
  const [text, setText] = useState("");

  return (
    <div role="search" className="order-last w-full sm:order-none sm:w-64">
      <StockPicker
        value={text}
        onChange={setText}
        placeholder="Search stocks"
        onPick={(symbol) => {
          setText("");
          router.push(`/dashboard/markets/${encodeURIComponent(symbol)}`);
        }}
        onEnter={(q) =>
          q && router.push(`/dashboard/markets?q=${encodeURIComponent(q)}`)
        }
      />
    </div>
  );
}

function Footer() {
  return (
    <footer className="border-t border-line bg-card">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-8 gap-y-4 px-4 py-6">
        <div className="flex flex-col gap-1">
          <span className="text-sm font-bold text-dark">
            NEPSE Bazaar
          </span>
          <span className="text-xs text-muted-foreground">
            Learn. Practice. Trade virtually.
          </span>
        </div>

        <nav
          aria-label="Legal links"
          className="flex flex-wrap gap-x-5 gap-y-3"
        >
          {legalLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-xs text-muted-foreground transition-colors hover:text-primary"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <p className="w-full border-t border-line pt-4 text-xs text-muted-foreground">
          © {new Date().getFullYear()} NEPSE Bazaar. For educational use only.
        </p>
      </div>
    </footer>
  );
}

export function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const [more, setMore] = useState(false);

  const status = useQuery({
    queryKey: ["status"],
    queryFn: getStatus,
    refetchInterval: 5 * 60_000,
  });

  const title =
    [...NAV]
      .reverse()
      .find(([slug]) => path.startsWith(`/dashboard/${slug}`))?.[1] ??
    "Dashboard";

  const open = status.data?.data.is_open;

  return (
    <div className="min-h-screen lg:pl-64">
      <aside className="fixed left-3 top-0 my-[1vh] hidden h-[98vh] w-60 overflow-y-auto rounded-2xl border border-line bg-card p-3 shadow-sm lg:block">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/brand.png"
          alt="NEPSE Bazaar"
          className="mb-4 h-24 w-full rounded-2xl object-cover shadow-md"
        />

        <nav aria-label="Main" className="space-y-2">
          {NAV.map((n) => (
            <NavLink key={n[1]} item={n} />
          ))}
        </nav>
      </aside>

      <div className="sticky top-0 z-20 bg-bg px-4 pt-[1vh]">
        <header className="mx-auto flex max-w-[78rem] flex-wrap items-center gap-2 rounded-2xl border border-line bg-card px-4 py-3 shadow-sm">
          <h1 className="mr-auto text-lg font-semibold">{title}</h1>

          <StockSearch />

          <span
            className={cn(
              "inline-flex h-11 items-center gap-2 rounded-md border px-4 text-sm font-semibold",
              !status.data
                ? "border-line bg-line"
                : open
                  ? "border-primary bg-light text-dark"
                  : "border-negative bg-negative/10 text-negative",
            )}
          >
            {status.data && (
              <span
                aria-hidden
                className={cn(
                  "size-2 rounded-full",
                  open ? "bg-primary" : "bg-negative",
                )}
              />
            )}

            {status.data
              ? open
                ? "Market open"
                : "Market closed"
              : "Market status unknown"}

            {status.data?.stale && " (old)"}
          </span>

          <AccountMenu />
        </header>
      </div>

      <main className="mx-auto max-w-7xl space-y-4 p-4 pb-24 lg:pb-6">
        {children}
      </main>

      <nav
        aria-label="Mobile"
        className="fixed inset-x-0 bottom-0 z-20 flex border-t border-line bg-card px-1 pb-[env(safe-area-inset-bottom)] lg:hidden"
      >
        {NAV.slice(0, 3)
          .concat(NAV.slice(4, 5))
          .map((n) => (
            <NavLink key={n[1]} item={n} mobile />
          ))}

        <button
          onClick={() => setMore(true)}
          className="flex flex-1 flex-col items-center gap-0.5 py-1.5 text-[11px] font-medium"
        >
          <Menu className="size-5" />
          More
        </button>
      </nav>

      <Dialog open={more} onClose={() => setMore(false)} title="More">
        <div className="space-y-1">
          {[NAV[3], ...NAV.slice(5)].map((n) => (
            <NavLink
              key={n[1]}
              item={n}
              onClick={() => setMore(false)}
            />
          ))}
        </div>
      </Dialog>

      <Footer />
    </div>
  );
}
