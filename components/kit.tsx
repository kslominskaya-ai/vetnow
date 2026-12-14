import { Button } from "@/components/ui/button";

export type Query = Promise<{ state?: string; pet?: string; service?: string; clinic?: string }>;

export function Icon({ name }: { name: string }) {
  return <img alt="" className="shrink-0" src={`/kit/${name}.svg`} />;
}

export function UiIcon({
  name,
  className = "size-4 shrink-0",
}: {
  name: "phone" | "send" | "clock" | "sliders" | "chevronDown" | "chevronUp" | "check" | "info" | "pin" | "map";
  className?: string;
}) {
  const common = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.85,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    className,
    "aria-hidden": true,
  };
  switch (name) {
    case "phone":
      return (
        <svg {...common}>
          <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.35 1.9.68 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.33 1.85.56 2.81.68A2 2 0 0 1 22 16.92Z" />
        </svg>
      );
    case "send":
      return (
        <svg {...common}>
          <path d="m22 2-7 20-4-9-9-4 20-7Z" />
          <path d="M22 2 11 13" />
        </svg>
      );
    case "clock":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5l3 2" />
        </svg>
      );
    case "sliders":
      return (
        <svg {...common}>
          <path d="M4 6h16M4 12h16M4 18h16" />
          <circle cx="9" cy="6" r="2" fill="currentColor" />
          <circle cx="15" cy="12" r="2" fill="currentColor" />
          <circle cx="11" cy="18" r="2" fill="currentColor" />
        </svg>
      );
    case "chevronDown":
      return (
        <svg {...common}>
          <path d="m6 9 6 6 6-6" />
        </svg>
      );
    case "chevronUp":
      return (
        <svg {...common}>
          <path d="m18 15-6-6-6 6" />
        </svg>
      );
    case "check":
      return (
        <svg {...common}>
          <path d="m5 12 5 5L20 7" />
        </svg>
      );
    case "info":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 16v-4M12 8h.01" />
        </svg>
      );
    case "pin":
      return (
        <svg {...common}>
          <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
          <circle cx="12" cy="10" r="2.5" />
        </svg>
      );
    case "map":
      return (
        <svg {...common}>
          <path d="M3 6.5 9 4l6 2.5L21 4v13.5L15 20l-6-2.5L3 20V6.5Z" />
          <path d="M9 4v13.5M15 6.5V20" />
        </svg>
      );
  }
}

/** Соединённая стеклянная подложка из двух капсул с плавной перемычкой (358×60, как Picker Backdrop в Figma) */
export function ConnectedRow({
  children,
  split = "left",
}: {
  children: React.ReactNode;
  split?: "left" | "right";
}) {
  // Точный центр 14px зазора между двумя кнопками (p=6px, h=48px):
  // split="left": левая 122px (6..128) + зазор 14px (128..142, центр 135) + правая 210px (142..352)
  // split="right": левая 220px (6..226) + зазор 14px (226..240, центр 233) + правая 112px (240..352)
  const xc = split === "left" ? 135 : 233;
  const r = 30;
  const xL = xc - 22;
  const xR = xc + 22;
  return (
    <div className="relative mx-auto flex h-[60px] w-full max-w-[358px] items-center px-[6px]">
      <svg
        aria-hidden
        viewBox="0 0 358 60"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 size-full drop-shadow-[0_6px_16px_rgba(0,0,0,0.06)]"
      >
        <path
          d={`M${r} 0 H${xL} C${xc - 11} 0 ${xc - 6} 10 ${xc} 10 C${xc + 6} 10 ${xc + 11} 0 ${xR} 0 H${358 - r} A${r} ${r} 0 0 1 ${358 - r} 60 H${xR} C${xc + 11} 60 ${xc + 6} 50 ${xc} 50 C${xc - 6} 50 ${xc - 11} 60 ${xL} 60 H${r} A${r} ${r} 0 0 1 ${r} 0 Z`}
          fill="rgba(255,255,255,0.62)"
        />
      </svg>
      <div className="relative z-1 flex w-full items-center gap-[14px]">{children}</div>
    </div>
  );
}

export function Action({
  href,
  children,
  secondary = false,
}: {
  href: string;
  children: React.ReactNode;
  secondary?: boolean;
}) {
  return (
    <Button
      asChild
      className={
        secondary
          ? "flex min-h-14 w-full bg-glass text-ink shadow-card hover:bg-surface text-center"
          : "flex min-h-14 w-full text-center shadow-card"
      }
    >
      <a href={href}>{children}</a>
    </Button>
  );
}

export function Status() {
  return (
    <div
      aria-hidden
      className="flex h-11 w-full items-center justify-between px-6 pt-1 text-black"
    >
      <span className="w-14 text-center font-semibold text-status">9:41</span>
      <span className="h-7 w-28 rounded-control bg-black" />
      <Icon name="levels" />
    </div>
  );
}

export function Page({
  title,
  back,
  right,
  children,
}: {
  title: string;
  back: string;
  right?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-dvh bg-canvas py-2 md:py-6">
      <main className="relative mx-auto flex min-h-dvh w-full max-w-phone flex-col gap-3 px-2 pb-6 md:min-h-[844px] md:rounded-[36px] md:bg-canvas md:px-2 md:shadow-active">
        <Status />
        <header className="grid grid-cols-[40px_1fr_auto] items-center gap-2 px-2">
          <a
            href={back}
            aria-label="Назад"
            className="grid size-10 place-items-center rounded-control bg-surface shadow-card"
          >
            <span className="rotate-180">
              <Icon name="right" />
            </span>
          </a>
          <h1 className="-translate-y-[1px] text-center text-heading font-semibold leading-none text-ink">
            {title}
          </h1>
          <div className="flex min-w-10 justify-end">{right}</div>
        </header>
        <div className="flex flex-1 flex-col gap-3 px-1">{children}</div>
        <div className="mx-auto mt-auto pt-3">
          <div className="h-1.5 w-34 rounded-control bg-black" />
        </div>
      </main>
    </div>
  );
}

export function Loading({ home = false, text }: { home?: boolean; text?: string }) {
  return (
    <div role="status" className="mx-auto grid w-full max-w-phone gap-3 p-2">
      <p className="py-3 text-center text-caption text-secondary">
        {text || (home ? "загружаем данные питомца…" : "ищем клиники рядом…")}
      </p>
      <div className="min-h-hero animate-pulse rounded-card bg-line motion-reduce:animate-none" />
      <div className="grid gap-3">
        <div className="min-h-action rounded-card bg-surface" />
        <div className="min-h-visit rounded-card bg-glass" />
      </div>
    </div>
  );
}

export function Message({
  title,
  text,
  href,
  action,
  image = "/kit/welcome.png",
}: {
  title: string;
  text: string;
  href: string;
  action: string;
  image?: string;
}) {
  return (
    <section className="m-auto flex w-full max-w-phone flex-col items-center gap-4 p-5 text-center">
      <img alt="" className="w-36 object-contain" src={image} />
      <h2 className="text-title font-semibold text-accent">{title}</h2>
      <p className="text-caption text-secondary">{text}</p>
      <Action href={href}>{action}</Action>
    </section>
  );
}
