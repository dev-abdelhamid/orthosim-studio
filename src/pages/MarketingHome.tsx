import { ArrowDown, ArrowRight, Box, Layers, Orbit, Ruler } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { DentalHeroPreview } from '@/components/3d/DentalHeroPreview';
import { useAuth } from '@/contexts/AuthContext';
import { LanguageToggle } from '@/components/layout/LanguageToggle';
import { useSaasContent } from '@/lib/saasTranslations';

const featureIcons = [Box, Ruler, Layers];

export default function MarketingHome() {
  const { user } = useAuth();
  const copy = useSaasContent();
  const features = copy.marketing.capabilities;
  const workflow = copy.marketing.workflow;
  const accountPath = user ? '/dashboard' : '/signup';
  const loginPath = user ? '/dashboard' : '/login';

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="relative z-20 flex h-16 items-center justify-between border-b border-border bg-background px-4 sm:px-7 lg:px-10">
        <Link to="/" className="inline-flex min-w-0 items-center gap-2.5 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <Orbit className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="truncate text-sm font-semibold sm:text-base">{copy.brand}</span>
        </Link>

        <nav className="hidden items-center gap-6 lg:flex" aria-label={copy.nav.overview}>
          <a href="#capabilities" className="text-sm text-muted-foreground transition-colors hover:text-foreground">{copy.nav.capabilities}</a>
          <a href="#workflow" className="text-sm text-muted-foreground transition-colors hover:text-foreground">{copy.nav.workflow}</a>
        </nav>

        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <LanguageToggle />
          <Button variant="ghost" size="sm" asChild className="hidden sm:inline-flex">
            <Link to={loginPath}>{user ? copy.nav.dashboard : copy.nav.login}</Link>
          </Button>
          <Button size="sm" asChild>
            <Link to={accountPath}>{user ? copy.nav.dashboard : copy.nav.signup}<ArrowRight className="flip-rtl" aria-hidden="true" /></Link>
          </Button>
        </div>
      </header>

      <main>
        <section className="relative isolate h-[calc(100svh-230px)] min-h-[450px] max-h-[730px] overflow-hidden bg-[hsl(var(--viewer-background))] text-primary-foreground" aria-labelledby="marketing-title">
          <div className="absolute inset-0 z-0">
            <DentalHeroPreview />
          </div>
          <div className="pointer-events-none absolute inset-0 z-[1] bg-viewer-background/20" aria-hidden="true" />
          <div className="relative z-10 mx-auto flex h-full max-w-7xl items-start px-5 pb-20 pt-12 sm:px-8 sm:pt-16 lg:items-center lg:px-12 lg:pt-0">
            <div className="max-w-2xl">
              <p className="inline-flex items-center gap-2 text-sm font-medium text-sidebar-primary-foreground/90">
                <span className="h-2 w-2 rounded-full bg-accent" aria-hidden="true" />
                {copy.marketing.eyebrow}
              </p>
              <h1 id="marketing-title" className="mt-5 max-w-xl text-4xl font-semibold leading-tight sm:text-5xl lg:text-6xl">
                {copy.marketing.title}
              </h1>
              <p className="mt-6 max-w-xl text-base leading-8 text-primary-foreground/80 sm:text-lg">
                {copy.marketing.subtitle}
              </p>
              <div className="pointer-events-auto mt-8 flex flex-wrap items-center gap-3">
                <Button size="lg" asChild>
                <Link to={accountPath}>{user ? copy.dashboard.openWorkspace : copy.marketing.primary}<ArrowRight className="flip-rtl" aria-hidden="true" /></Link>
                </Button>
                <Button variant="outline" size="lg" asChild className="border-primary-foreground/30 bg-background/10 text-primary-foreground hover:bg-background/20 hover:text-primary-foreground">
                  <Link to={loginPath}>{user ? copy.nav.dashboard : copy.marketing.secondary}</Link>
                </Button>
              </div>
            </div>
          </div>
          <a href="#capabilities" className="absolute bottom-5 start-1/2 z-10 inline-flex -translate-x-1/2 items-center gap-2 rounded-sm px-3 py-2 text-xs text-primary-foreground/75 hover:text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            {copy.marketing.scroll}<ArrowDown className="h-4 w-4" aria-hidden="true" />
          </a>
        </section>

        <section id="capabilities" className="scroll-mt-16 border-b border-border bg-background px-5 py-16 sm:px-8 sm:py-20 lg:px-12" aria-labelledby="capabilities-title">
          <div className="mx-auto max-w-7xl">
            <div className="max-w-3xl">
              <p className="text-sm font-semibold text-primary">{copy.marketing.sectionLabel}</p>
              <h2 id="capabilities-title" className="mt-3 text-3xl font-semibold leading-tight sm:text-4xl">{copy.marketing.sectionTitle}</h2>
              <p className="mt-5 max-w-2xl text-base leading-8 text-muted-foreground">{copy.marketing.sectionBody}</p>
            </div>
            <div className="mt-12 grid gap-8 md:grid-cols-3 md:gap-0">
              {features.map((feature, index) => {
                const Icon = featureIcons[index] ?? Box;
                return (
                  <article key={feature.title} className="border-border md:border-e md:px-8 md:first:ps-0 md:last:border-e-0 md:last:pe-0">
                    <span className="flex h-11 w-11 items-center justify-center rounded-md bg-secondary text-secondary-foreground">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <h3 className="mt-5 text-lg font-semibold">{feature.title}</h3>
                    <p className="mt-3 max-w-sm text-sm leading-7 text-muted-foreground">{feature.body}</p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section id="workflow" className="scroll-mt-16 bg-secondary/60 px-5 py-16 sm:px-8 sm:py-20 lg:px-12" aria-labelledby="workflow-title">
          <div className="mx-auto max-w-7xl">
            <h2 id="workflow-title" className="text-3xl font-semibold sm:text-4xl">{copy.marketing.workflowTitle}</h2>
            <div className="mt-10 grid gap-8 md:grid-cols-3 md:gap-12">
              {workflow.map((step, index) => (
                <article key={step.title} className="border-t border-border pt-5">
                  <span className="text-sm font-semibold text-primary">0{index + 1}</span>
                  <h3 className="mt-3 text-lg font-semibold">{step.title}</h3>
                  <p className="mt-3 max-w-sm text-sm leading-7 text-muted-foreground">{step.body}</p>
                </article>
              ))}
            </div>
            <div className="mt-14 flex flex-col gap-5 border-t border-border pt-8 sm:flex-row sm:items-center sm:justify-between">
              <div className="max-w-3xl">
                <h3 className="text-base font-semibold">{copy.marketing.noteTitle}</h3>
                <p className="mt-2 text-sm leading-7 text-muted-foreground">{copy.marketing.noteBody}</p>
              </div>
              <Button variant="outline" asChild className="shrink-0">
                <Link to={accountPath}>{user ? copy.dashboard.openWorkspace : copy.nav.signup}<ArrowRight className="flip-rtl" aria-hidden="true" /></Link>
              </Button>
            </div>
          </div>
        </section>
      </main>

      <footer className="flex flex-col gap-3 border-t border-border bg-background px-5 py-6 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-12">
        <span>{copy.marketing.footer}</span>
        <Link to="/login" className="w-fit rounded-sm text-foreground underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{copy.nav.login}</Link>
      </footer>
    </div>
  );
}