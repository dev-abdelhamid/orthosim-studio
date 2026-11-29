import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AuthFrame } from '@/components/auth/AuthFrame';
import { GoogleSignInButton } from '@/components/auth/GoogleSignInButton';
import { useSaasContent } from '@/lib/saasTranslations';
import { supabase } from '@/integrations/supabase/client';

export default function LoginPage() {
  const copy = useSaasContent();
  const location = useLocation();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const state = location.state as { from?: { pathname?: string } } | null;
  const returnTo = state?.from?.pathname?.startsWith('/') ? state.from.pathname : '/dashboard';

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage('');
    setIsSubmitting(true);

    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error) {
      setErrorMessage(copy.auth.authError);
      setIsSubmitting(false);
      return;
    }

    const { data: verifiedUser, error: verificationError } = await supabase.auth.getUser();
    if (verificationError || !verifiedUser.user) {
      setErrorMessage(copy.auth.authError);
      setIsSubmitting(false);
      return;
    }

    navigate(returnTo, { replace: true });
  };

  return (
    <AuthFrame>
      <div>
        <p className="text-sm font-semibold text-primary">{copy.brand}</p>
        <h1 className="mt-3 text-2xl font-semibold">{copy.auth.signInTitle}</h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">{copy.auth.signInBody}</p>
      </div>

      <div className="mt-6 space-y-4">
        <GoogleSignInButton mode="signIn" />
        <div className="relative py-1 text-center text-xs text-muted-foreground">
          <span className="relative z-10 bg-card px-3">{copy.auth.or}</span>
          <span className="absolute inset-x-0 top-1/2 border-t border-border" aria-hidden="true" />
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-4 space-y-5">
        <div className="space-y-2">
          <Label htmlFor="login-email">{copy.auth.email}</Label>
          <Input id="login-email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder={copy.auth.emailPlaceholder} required />
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-3">
            <Label htmlFor="login-password">{copy.auth.password}</Label>
            <Link to="/forgot-password" className="rounded-sm text-xs font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{copy.auth.forgotPassword}</Link>
          </div>
          <Input id="login-password" type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required />
        </div>

        {errorMessage && <p role="alert" className="text-sm text-destructive">{errorMessage}</p>}

        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
          {copy.auth.signIn}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        {copy.auth.noAccount}{' '}
        <Link to="/signup" className="font-medium text-primary underline-offset-4 hover:underline">{copy.nav.signup}</Link>
      </p>
    </AuthFrame>
  );
}