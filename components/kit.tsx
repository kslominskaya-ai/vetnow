import { Button } from "@/components/ui/button";

export type Query = Promise<{ state?: string; pet?: string; service?: string }>;

export function Icon({ name }: { name: string }) {
  return <img alt="" className="shrink-0" src={`/kit/${name}.svg`} />;
}

export function Action({ href, children, secondary = false }: {
  href: string; children: React.ReactNode; secondary?: boolean;
}) {
  return <Button asChild className={secondary
    ? "flex min-h-14 w-full bg-glass text-ink shadow-card hover:bg-surface text-center"
    : "flex min-h-14 w-full text-center shadow-card"}>
    <a href={href}>{children}</a>
  </Button>;
}

export function Status() {
  return <div aria-hidden className="absolute inset-x-0 top-3 mx-auto flex max-w-phone items-center justify-between px-7 text-black md:hidden">
    <span className="w-19 text-center font-semibold text-status">9:41</span>
    <span className="h-9 w-island rounded-control bg-black" />
    <Icon name="levels" />
  </div>;
}

export function Page({ title, back, children }: {
  title: string; back: string; children: React.ReactNode;
}) {
  return <main className="relative mx-auto flex min-h-dvh max-w-reading flex-col gap-5 px-5 pt-16 pb-8 md:pt-10">
    <Status />
    <header className="grid grid-cols-5 items-center">
      <a href={back} aria-label="Назад" className="grid size-12 place-items-center rounded-control bg-surface shadow-card">
        <span className="rotate-180"><Icon name="right" /></span>
      </a>
      <h1 className="col-span-3 text-center text-heading font-semibold">{title}</h1>
    </header>
    {children}
  </main>;
}

export function Loading({ home = false }: { home?: boolean }) {
  return <div role="status" className={home ? "grid gap-3 p-1 md:grid-cols-2" : "grid gap-3"}>
    <p className="col-span-full py-3 text-center">{home ? "Загружаем данные питомца…" : "Ищем клиники рядом…"}</p>
    <div className="min-h-hero animate-pulse rounded-card bg-line motion-reduce:animate-none" />
    <div className="grid gap-3"><div className="min-h-action rounded-card bg-surface" />
      <div className="min-h-visit rounded-card bg-glass" /></div>
  </div>;
}

export function Message({ title, text, href, action }: {
  title: string; text: string; href: string; action: string;
}) {
  return <section className="m-auto flex w-full max-w-phone flex-col items-center gap-4 p-5 text-center">
    <img alt="" className="w-36" src="/kit/welcome.png" />
    <h2 className="text-title font-semibold text-accent">{title}</h2>
    <p>{text}</p>
    <Action href={href}>{action}</Action>
  </section>;
}
