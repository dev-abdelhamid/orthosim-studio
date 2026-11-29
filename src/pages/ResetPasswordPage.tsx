import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AuthFrame } from '@/components/auth/AuthFrame';
import { useSaasContent } from '@/lib/saasTranslations';
import { supabase } from '@/integrations/supabase/client';

export default function ResetPasswordPage() {
  const copy = useSaasContent();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [updated, setUpdated] = useState(false);
  const recoveryActive = new URLSearchParams(window.location.hash.replace(/^#/, '')).get('type') === 'recovery';

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage('');
    if (password.length < 8) {
      setErrorMessage(copy.auth.passwordShort);
      return;
    }
    if (password !== confirmPassword) {
      setErrorMessage(copy.auth.passwordMismatch);
      return;
    }

    setIsSubmitting(true);
    const { error } = await supabase.auth.updateUser({ password });
    setIsSubmitting(false);

    if (error) {
      setErrorMessage(copy.auth.invalidRecovery);
      return;
    }
    setUpdated(true);
  };

  return (
    <AuthFrame>
      {updated ? (
        <>
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-success/10 text-success">
            <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
          </span>
          <h1 className="mt-5 text-2xl font-semibold">{copy.auth.passwordUpdated}</h1>
          <Button asChild className="mt-7 w-full"><Link to="/dashboard">{copy.nav.dashboard}</Link></Button>
        </>
      ) : !recoveryActive ? (
        <>
          <h1 className="text-2xl font-semibold">{copy.auth.invalidRecovery}</h1>
          <Button variant="outline" asChild className="mt-6 w-full"><Link to="/forgot-password">{copy.auth.sendReset}</Link></Button>
        </>
      ) : (
        <>
          <h1 className="text-2xl font-semibold">{copy.auth.resetTitle}</h1>
          <p className="mt-2 text-sm leading-7 text-muted-foreground">{copy.auth.resetBody}</p>
          <form onSubmit={handleSubmit} className="mt-7 space-y-5">
            <div className="space-y-2">
              <Label htmlFor="new-password">{copy.auth.password}</Label>
              <Input id="new-password" type="password" autoComplete="new-password" minLength={8} value={password} onChange={(event) => setPassword(event.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirm-new-password">{copy.auth.confirmPassword}</Label>
              <Input id="confirm-new-password" type="password" autoComplete="new-password" minLength={8} value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} required />
            </div>
            {errorMessage && <p role="alert" className="text-sm text-destructive">{errorMessage}</p>}
            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              {copy.auth.updatePassword}
            </Button>
          </form>
        </>
      )}
    </AuthFrame>
  );
}