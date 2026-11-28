import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Orbit } from 'lucide-react';
import { LanguageToggle } from '@/components/layout/LanguageToggle';
import { useSaasContent } from '@/lib/saasTranslations';

export function AuthFrame({ children }: { children: ReactNode }) {
  const copy = useSaasContent();

  return (
    <div className="min-h-screen bg-background text-foreground lg:grid lg:grid-cols-[minmax(0,1.05fr)_minmax(450px,0.95fr)]">
      <aside className="relative hidden min-h-screen flex-col justify-between overflow-hidden bg-sidebar-background p-10 text-sidebar-foreground lg:flex xl:p-14">
        <Link to="/" className="relative z-10 inline-flex w-fit items-center gap-3 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring">
          <span className="flex h-10 w-10 items-center justify-center rounded-md bg-sidebar-primary text-sidebar-primary-foreground">
            <Orbit className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="text-base font-semibold">{copy.brand}</span>
        </Link>
        <div className="relative z-10 max-w-xl py-12">
          <p className="mb-5 text-sm font-medium text-sidebar-primary">{copy.tagline}</p>
          <h1 className="max-w-lg text-4xl font-semibold leading-tight xl:text-5xl">{copy.auth.visualTitle}</h1>
          <p className="mt-6 max-w-lg text-base leading-8 text-sidebar-foreground/75">{copy.auth.visualBody}</p>
          <div className="mt-10 flex items-center gap-4 border-s border-sidebar-primary ps-4 text-sm text-sidebar-foreground/70">
            <span className="h-2 w-2 rounded-full bg-sidebar-primary" aria-hidden="true" />
            <span>{copy.auth.termsNote}</span>
          </div>
        </div>
        <div className="relative z-10 flex items-center justify-between text-xs text-sidebar-foreground/60">
          <span>{copy.marketing.footer}</span>
          <LanguageToggle />
        </div>
        <div className="pointer-events-none absolute -bottom-36 -end-24 h-[460px] w-[460px] rounded-full border border-sidebar-border/80" aria-hidden="true" />
        <div className="pointer-events-none absolute -bottom-24 -end-12 h-[340px] w-[340px] rounded-full border border-sidebar-border/70" aria-hidden="true" />
        <div className="pointer-events-none absolute -bottom-12 end-0 h-[220px] w-[220px] rounded-full border border-sidebar-border/60" aria-hidden="true" />
      </aside>

      <main className="flex min-h-screen flex-col px-5 py-5 sm:px-8 lg:px-12">
        <div className="flex items-center justify-between lg:justify-end">
          <Link to="/" className="inline-flex items-center gap-2 text-sm font-semibold text-foreground lg:hidden">
            <Orbit className="h-5 w-5 text-primary" aria-hidden="true" />
            {copy.brand}
          </Link>
          <LanguageToggle />
        </div>
        <section className="flex flex-1 items-center justify-center py-10">
          <div className="w-full max-w-md rounded-lg border border-border bg-card p-6 shadow-soft sm:p-8">
            {children}
          </div>
        </section>
        <div className="pb-3 text-center text-xs text-muted-foreground lg:hidden">{copy.auth.termsNote}</div>
      </main>
    </div>
  );
}