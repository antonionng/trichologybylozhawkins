'use client';

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import clsx from "clsx";
import { ButtonLink } from "@/components/ui/Button";
import { usePathname } from "next/navigation";
import { useShopCart } from "@/components/shop/CartProvider";
interface Session {
  uid: string;
  role: "ADMIN" | "LEARNER";
  exp: number;
}

type NavItem = {
  href: string;
  label: string;
  children?: { href: string; label: string; tag?: string }[];
};

const navItems: NavItem[] = [
  {
    href: "/education/salon-trichology-essentials",
    label: "Stylists and salons",
    children: [
      { href: "/education/salon-trichology-essentials", label: "Salon Trichology Essentials" },
      { href: "/education/workshops", label: "Salon workshops" },
      { href: "/services", label: "On-site training" },
      { href: "/education/videos", label: "Bite-size courses" },
    ],
  },
  {
    href: "/education/trichocare-phase-1",
    label: "Career changers",
    children: [
      { href: "/education/trichocare-phase-1", label: "Trichocare Phase 1" },
      { href: "/contact?interest=trichocare-phase-1", label: "Register interest" },
    ],
  },
  {
    href: "/clinic",
    label: "Clinic and hair care",
    children: [
      { href: "/clinic", label: "Knutsford clinic" },
      { href: "/shop", label: "Academy shop" },
      { href: "/contact?interest=clinic", label: "Consultation enquiry" },
    ],
  },
  { href: "/blog", label: "Knowledge Hub" },
  { href: "/about", label: "About Lorraine" },
];

// Flatten for mobile
const mobileLinks = [
  { href: "/", label: "Home" },
  { href: "/education/salon-trichology-essentials", label: "Stylists and salons" },
  { href: "/education/workshops", label: "Salon workshops" },
  { href: "/services", label: "On-site training" },
  { href: "/education/videos", label: "Bite-size courses" },
  { href: "/education/trichocare-phase-1", label: "Trichocare Phase 1" },
  { href: "/clinic", label: "Knutsford clinic" },
  { href: "/shop", label: "Academy shop" },
  { href: "/blog", label: "Knowledge Hub" },
  { href: "/about", label: "About Lorraine" },
  { href: "/contact", label: "Contact" },
];

export function SiteHeader({ session }: { session: Session | null }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();
  const { itemCount, open } = useShopCart();

  if (pathname?.startsWith("/dashboard") || pathname?.startsWith("/academy")) {
    return null;
  }

  return (
    <header className="sticky top-0 z-50 border-b border-brand-graphite/15 bg-brand-ivory/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1180px] items-center justify-between px-6 py-4 sm:px-10 lg:px-12">
        <Link href="/" className="group text-brand-graphite">
          <span className="block font-serif text-lg leading-none">The Trichology Academy</span>
          <span className="mt-1 block font-mono text-[10px] uppercase tracking-[0.22em] text-[#4A433C]">
            Lorraine Hawkins<span className="salmon-stop">.</span>
          </span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-1 font-mono text-[11px] uppercase tracking-[0.16em] text-brand-graphite/70 lg:flex">
          {navItems.map((item) =>
            item.children ? (
              <DropdownNavItem key={item.label} item={item} pathname={pathname} />
            ) : (
              <Link
                key={item.href}
                href={item.href}
                className={clsx(
                  "rounded-full px-3 py-1.5 transition-colors",
                  pathname === item.href
                    ? "text-brand-graphite font-semibold"
                    : "hover:text-brand-graphite hover:bg-brand-graphite/5"
                )}
              >
                {item.label}
              </Link>
            )
          )}
        </nav>

        {/* Right side */}
        <div className="hidden items-center gap-3 lg:flex">
          <CartHeaderButton itemCount={itemCount} onClick={open} />
          {session ? (
            <>
              {session.role === "ADMIN" && (
                <Link
                  href="/dashboard"
                  className="text-sm font-medium text-brand-graphite/70 hover:text-brand-graphite transition-colors"
                >
                  Dashboard
                </Link>
              )}
              <ButtonLink
                href="/academy"
                size="sm"
                variant="secondary"
                textured
              >
                My Academy
              </ButtonLink>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="text-sm font-medium text-brand-graphite/70 hover:text-brand-graphite transition-colors"
              >
                Login
              </Link>
              <ButtonLink href="/education/salon-trichology-essentials" size="sm" variant="primary">
                Essentials
              </ButtonLink>
            </>
          )}
        </div>

        {/* Mobile toggle */}
        <div className="flex items-center gap-2 lg:hidden">
          <CartHeaderButton itemCount={itemCount} onClick={open} compact />
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex items-center rounded-full border border-brand-graphite/20 px-3 py-2 text-sm text-brand-graphite/75"
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav"
          >
            {mobileOpen ? "Close" : "Menu"}
          </button>
        </div>
      </div>

      {/* Mobile nav */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            id="mobile-nav"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25, ease: [0.25, 0.95, 0.45, 1] }}
            className="border-t border-brand-graphite/10 bg-brand-ivory px-6 py-6 sm:px-10 lg:hidden"
          >
            <ul className="space-y-1 text-base text-brand-graphite">
              {mobileLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className={clsx(
                      "block rounded-lg px-3 py-2.5 transition-colors",
                      pathname === link.href
                        ? "bg-brand-salmon/10 font-semibold text-brand-graphite"
                        : "hover:bg-brand-graphite/5"
                    )}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-6 flex flex-col gap-3">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  open();
                }}
                className="flex h-11 items-center justify-center gap-2 rounded-xl border border-brand-graphite/10 text-sm font-medium text-brand-graphite"
              >
                <CartIcon />
                <span>Cart{itemCount > 0 ? ` (${itemCount})` : ""}</span>
              </button>
              {session ? (
                <>
                  {session.role === "ADMIN" && (
                    <Link
                      href="/dashboard"
                      onClick={() => setMobileOpen(false)}
                      className="flex h-11 items-center justify-center rounded-xl border border-brand-graphite/10 text-sm font-medium text-brand-graphite"
                    >
                      Dashboard
                    </Link>
                  )}
                  <ButtonLink
                    href="/academy"
                    size="md"
                    variant="secondary"
                    textured
                    className="w-full justify-center"
                    onClick={() => setMobileOpen(false)}
                  >
                    My Academy
                  </ButtonLink>
                </>
              ) : (
                <>
                  <Link
                    href="/login"
                    onClick={() => setMobileOpen(false)}
                    className="flex h-11 items-center justify-center rounded-xl border border-brand-graphite/10 text-sm font-medium text-brand-graphite"
                  >
                    Login
                  </Link>
                  <ButtonLink
                    href="/education"
                    size="md"
                    variant="secondary"
                    textured
                    className="w-full justify-center"
                    onClick={() => setMobileOpen(false)}
                  >
                    Browse Training
                  </ButtonLink>
                </>
              )}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}

function CartHeaderButton({
  itemCount,
  onClick,
  compact = false,
}: {
  itemCount: number;
  onClick: () => void;
  compact?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={clsx(
        "inline-flex items-center rounded-full border border-brand-graphite/20 text-brand-graphite/75 transition-colors hover:bg-brand-graphite/5 hover:text-brand-graphite",
        compact ? "px-3 py-2" : "gap-2 px-3.5 py-2 text-sm"
      )}
      aria-label={`Open cart${itemCount > 0 ? ` with ${itemCount} item${itemCount === 1 ? "" : "s"}` : ""}`}
    >
      <span className="relative inline-flex shrink-0">
        <CartIcon />
        {itemCount > 0 ? (
          <span
            className="absolute -top-1 -right-1 flex min-w-[18px] h-[18px] items-center justify-center rounded-full bg-brand-salmon px-1 text-[10px] font-semibold leading-none text-white shadow-sm"
            aria-hidden
          >
            {itemCount > 99 ? "99+" : itemCount}
          </span>
        ) : null}
      </span>
      {!compact ? <span>Cart</span> : null}
    </button>
  );
}

function CartIcon() {
  return (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 4h2l2.2 10.2a1 1 0 0 0 1 .8h8.9a1 1 0 0 0 1-.7L22 7H7.4M10 20a1 1 0 1 1-2 0 1 1 0 0 1 2 0Zm9 0a1 1 0 1 1-2 0 1 1 0 0 1 2 0Z" />
    </svg>
  );
}

/* ── Dropdown nav item (desktop) ──────────────────────────────────────────── */

function DropdownNavItem({ item, pathname }: { item: NavItem; pathname: string | null }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const timeout = useRef<ReturnType<typeof setTimeout>>();

  const isActive = item.children?.some((c) => pathname === c.href || pathname?.startsWith(c.href + "/"));

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  return (
    <div
      ref={ref}
      className="relative"
      onMouseEnter={() => {
        clearTimeout(timeout.current);
        setOpen(true);
      }}
      onMouseLeave={() => {
        timeout.current = setTimeout(() => setOpen(false), 150);
      }}
    >
      <button
        type="button"
        className={clsx(
          "rounded-full px-3 py-1.5 transition-colors inline-flex items-center gap-1",
          isActive
            ? "text-brand-graphite font-semibold"
            : "hover:text-brand-graphite hover:bg-brand-graphite/5"
        )}
        onClick={() => setOpen((v) => !v)}
      >
        {item.label}
        <svg className="h-3 w-3 opacity-50" fill="none" viewBox="0 0 12 12">
          <path d="M3 5l3 3 3-3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            transition={{ duration: 0.15 }}
            className="absolute left-0 top-full mt-1 w-56 rounded-xl border border-brand-graphite/10 bg-brand-ivory p-2 shadow-lg"
          >
            {item.children!.map((child) => (
              <Link
                key={child.href}
                href={child.href}
                onClick={() => setOpen(false)}
                className={clsx(
                  "flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors",
                  pathname === child.href
                    ? "bg-brand-salmon/10 font-semibold text-brand-graphite"
                    : "text-brand-graphite/75 hover:bg-brand-graphite/5 hover:text-brand-graphite"
                )}
              >
                <span>{child.label}</span>
                {child.tag && (
                  <span className="rounded-full bg-brand-salmon/20 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-brand-salmon">
                    {child.tag}
                  </span>
                )}
              </Link>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
