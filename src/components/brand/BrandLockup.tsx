import clsx from "clsx";

type BrandLockupProps = {
  className?: string;
  size?: "header" | "footer";
};

export function BrandMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      className={clsx("shrink-0 text-brand-navy", className)}
      aria-hidden="true"
    >
      <circle cx="24" cy="24" r="22.25" fill="none" stroke="currentColor" strokeWidth="1.15" />
      <circle cx="24" cy="24" r="18.5" fill="none" stroke="currentColor" strokeWidth="0.6" opacity="0.45" />
      <path
        d="M24 34.5c-3.4 0-5.6-2.3-5.6-5.2 0-2.2 1.3-3.8 3.1-4.6"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.15"
        strokeLinecap="round"
      />
      <path
        d="M24 34.5c3.4 0 5.6-2.3 5.6-5.2 0-2.2-1.3-3.8-3.1-4.6"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.15"
        strokeLinecap="round"
      />
      <path
        d="M24 24.6V12.8"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <path
        d="M24 16.2c2.4-1.1 4.2-1 5.6.4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinecap="round"
      />
      <circle cx="24" cy="29.4" r="1.55" fill="#C45C54" />
    </svg>
  );
}

export function BrandLockup({ className, size = "header" }: BrandLockupProps) {
  const footer = size === "footer";

  return (
    <span className={clsx("inline-flex items-center gap-3 text-brand-graphite", className)}>
      <BrandMark className={footer ? "h-12 w-12" : "h-9 w-9 sm:h-10 sm:w-10"} />
      <span className="min-w-0">
        <span
          className={clsx(
            "block font-serif leading-none",
            footer ? "text-[1.7rem]" : "text-[1.15rem] sm:text-[1.35rem]",
          )}
        >
          Trichology
          <span className="salmon-stop">.</span>
        </span>
        <span
          className={clsx(
            "mt-1 block font-mono uppercase leading-none text-[#4A433C]",
            footer ? "text-[10px] tracking-[0.18em]" : "text-[8px] tracking-[0.14em] sm:text-[9px] sm:tracking-[0.16em]",
          )}
        >
          By Lorraine Hawkins
        </span>
      </span>
    </span>
  );
}
