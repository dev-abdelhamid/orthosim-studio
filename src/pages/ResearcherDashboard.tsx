import { ArrowRight, FileSpreadsheet, Orbit, UserRound } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { SaasHeader } from '@/components/layout/SaasHeader';
import { useAuth } from '@/contexts/AuthContext';
import { useSaasContent } from '@/lib/saasTranslations';

export default function ResearcherDashboard() {
  const { user, profile } = useAuth();
  const copy = useSaasContent();

  const workspaces = [
    { title: copy.dashboard.workspaceTitle, body: copy.dashboard.workspaceBody, href: '/workspace', icon: Orbit, primary: true },
    { title: copy.dashboard.researchTitle, body: copy.dashboard.researchBody, href: '/workspace', icon: FileSpreadsheet, primary: false },
    { title: copy.dashboard.profileTitle, body: copy.dashboard.profileBody, href: '/account', icon: UserRound, primary: false },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SaasHeader />
      <main className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-14 lg:px-12">
        <section className="flex flex-col gap-7 border-b border-border pb-10 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-3xl">
            <p className="text-sm font-semibold text-primary">{copy.dashboard.title}</p>
            <h1 className="mt-3 text-3xl font-semibold leading-tight sm:text-4xl">
              {copy.dashboard.greeting}{profile?.full_name ? `، ${profile.full_name}` : user?.email ? `، ${user.email}` : ''}
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-8 text-muted-foreground">{copy.dashboard.subtitle}</p>
          </div>
          <Button size="lg" asChild className="shrink-0">
            <Link to="/workspace">{copy.dashboard.openWorkspace}<ArrowRight className="flip-rtl" aria-hidden="true" /></Link>
          </Button>
        </section>

        <section className="grid gap-4 py-9 md:grid-cols-3" aria-label={copy.dashboard.title}>
          {workspaces.map(({ title, body, href, icon: Icon, primary }) => (
            <Link
              key={title}
              to={href}
              className="group flex min-h-56 flex-col border border-border bg-card p-5 transition-colors hover:border-primary/50 hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:p-6"
            >
              <span className={`flex h-10 w-10 items-center justify-center rounded-md ${primary ? 'bg-primary text-primary-foreground' : 'bg-secondary text-secondary-foreground'}`}>
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <h2 className="mt-5 text-lg font-semibold">{title}</h2>
              <p className="mt-2 flex-1 text-sm leading-7 text-muted-foreground">{body}</p>
              <span className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-primary">
                {primary ? copy.dashboard.openWorkspace : copy.dashboard.editProfile}
                <ArrowRight className="h-4 w-4 flip-rtl transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </span>
            </Link>
          ))}
        </section>

        <section className="flex flex-col gap-2 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-muted-foreground">
            {[profile?.institution, profile?.specialty].filter(Boolean).join(' · ') || copy.dashboard.profileBody}
          </p>
          <Button variant="ghost" size="sm" asChild><Link to="/account">{copy.dashboard.editProfile}</Link></Button>
        </section>
      </main>
    </div>
  );
}