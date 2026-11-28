import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogOut, Orbit, PanelsTopLeft, UserRound } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { useSaasContent } from '@/lib/saasTranslations';
import { LanguageToggle } from './LanguageToggle';

export function SaasHeader() {
  const { user, profile, signOut } = useAuth();
  const copy = useSaasContent();
  const navigate = useNavigate();
  const [isSigningOut, setIsSigningOut] = useState(false);

  const handleSignOut = async () => {
    setIsSigningOut(true);
    try {
      await signOut();
      navigate('/', { replace: true });
    } catch {
      toast.error(copy.auth.authError);
      setIsSigningOut(false);
    }
  };

  return (
    <header className="relative z-20 flex min-h-16 items-center justify-between gap-3 border-b border-border bg-background px-4 sm:px-6 lg:px-8">
      <Link to="/dashboard" className="inline-flex min-w-0 items-center gap-2.5 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-primary text-primary-foreground">
          <Orbit className="h-5 w-5" aria-hidden="true" />
        </span>
        <span className="truncate text-sm font-semibold sm:text-base">{copy.brand}</span>
      </Link>

      <nav className="hidden items-center gap-1 md:flex" aria-label={copy.dashboard.title}>
        <Button variant="ghost" size="sm" asChild><Link to="/dashboard">{copy.nav.dashboard}</Link></Button>
        <Button variant="ghost" size="sm" asChild><Link to="/workspace">{copy.nav.workspace}</Link></Button>
        <Button variant="ghost" size="sm" asChild><Link to="/account">{copy.nav.account}</Link></Button>
      </nav>

      <div className="flex shrink-0 items-center gap-1 sm:gap-2">
        <span className="hidden max-w-40 truncate text-sm text-muted-foreground lg:block">
          {profile?.full_name || user?.email}
        </span>
        <Button variant="ghost" size="icon" asChild className="md:hidden" aria-label={copy.nav.workspace} title={copy.nav.workspace}>
          <Link to="/workspace"><PanelsTopLeft aria-hidden="true" /></Link>
        </Button>
        <Button variant="ghost" size="icon" asChild className="md:hidden" aria-label={copy.nav.account} title={copy.nav.account}>
          <Link to="/account"><UserRound aria-hidden="true" /></Link>
        </Button>
        <LanguageToggle />
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={handleSignOut}
          disabled={isSigningOut}
          className="h-9 px-2 sm:px-3"
          aria-label={copy.nav.signOut}
          title={copy.nav.signOut}
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          <span className="hidden sm:inline">{copy.nav.signOut}</span>
        </Button>
      </div>
    </header>
  );
}