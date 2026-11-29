import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AuthFrame } from '@/components/auth/AuthFrame';
import { useSaasContent } from '@/lib/saasTranslations';
import { supabase } from '@/integrations/supabase/client';

export default function ForgotPasswordPage() {
  const copy = useSaasContent();
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage('');
    setIsSubmitting(true);

    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/reset-password`,
    });

    setIsSubmitting(false);
    if (error) {
      setErrorMessage(copy.auth.authError);
      return;
    }
    setSent(true);
  };

  return (
    <AuthFrame>
      {sent ? (
        <>
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-success/10 text-success">
            <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
          </span>
          <h1 className="mt-5 text-2xl font-semibold">{copy.auth.forgotTitle}</h1>
          <p role="status" className="mt-3 text-sm leading-7 text-muted-foreground">{copy.auth.resetSent}</p>
          <Button asChild className="mt-7 w-full"><Link to="/login">{copy.auth.backToLogin}</Link></Button>
        </>
      ) : (
        <>
          <Button variant="ghost" size="sm" asChild className="-ms-3 mb-5">
            <Link to="/login"><ArrowRight className="flip-rtl" aria-hidden="true" />{copy.auth.backToLogin}</Link>
          </Button>
          <h1 className="text-2xl font-semibold">{copy.auth.forgotTitle}</h1>
          <p className="mt-2 text-sm leading-7 text-muted-foreground">{copy.auth.forgotBody}</p>
          <form onSubmit={handleSubmit} className="mt-7 space-y-5">
            <div className="space-y-2">
              <Label htmlFor="recovery-email">{copy.auth.email}</Label>
              <Input id="recovery-email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder={copy.auth.emailPlaceholder} required />
            </div>
            {errorMessage && <p role="alert" className="text-sm text-destructive">{errorMessage}</p>}
            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              {copy.auth.sendReset}
            </Button>
          </form>
        </>
      )}
    </AuthFrame>
  );
}