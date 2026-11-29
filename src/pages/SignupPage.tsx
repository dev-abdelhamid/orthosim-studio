import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle2, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AuthFrame } from '@/components/auth/AuthFrame';
import { GoogleSignInButton } from '@/components/auth/GoogleSignInButton';
import { useSaasContent } from '@/lib/saasTranslations';
import { supabase } from '@/integrations/supabase/client';

export default function SignupPage() {
  const copy = useSaasContent();
  const navigate = useNavigate();
  const [fullName, setFullName] = useState('');
  const [institution, setInstitution] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmationSent, setConfirmationSent] = useState(false);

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
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        emailRedirectTo: window.location.origin,
        data: {
          full_name: fullName.trim(),
          institution: institution.trim(),
          specialty: specialty.trim(),
        },
      },
    });

    if (error) {
      setErrorMessage(copy.auth.authError);
      setIsSubmitting(false);
      return;
    }

    if (data.session) {
      const { data: verifiedUser, error: verificationError } = await supabase.auth.getUser();
      if (!verificationError && verifiedUser.user) {
        navigate('/dashboard', { replace: true });
        return;
      }
    }

    setConfirmationSent(true);
    setIsSubmitting(false);
  };

  if (confirmationSent) {
    return (
      <AuthFrame>
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-success/10 text-success">
          <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
        </div>
        <h1 className="mt-5 text-2xl font-semibold">{copy.auth.checkEmailTitle}</h1>
        <p className="mt-3 text-sm leading-7 text-muted-foreground">{copy.auth.checkEmailBody}</p>
        <Button asChild className="mt-7 w-full"><Link to="/login">{copy.auth.backToLogin}</Link></Button>
      </AuthFrame>
    );
  }

  const fields = [
    { id: 'signup-name', label: copy.auth.fullName, type: 'text', value: fullName, onChange: setFullName, placeholder: copy.auth.namePlaceholder, autoComplete: 'name' },
    { id: 'signup-institution', label: copy.auth.institution, type: 'text', value: institution, onChange: setInstitution, placeholder: copy.auth.institutionPlaceholder, autoComplete: 'organization' },
    { id: 'signup-specialty', label: copy.auth.specialty, type: 'text', value: specialty, onChange: setSpecialty, placeholder: copy.auth.specialtyPlaceholder, autoComplete: 'off' },
    { id: 'signup-email', label: copy.auth.email, type: 'email', value: email, onChange: setEmail, placeholder: copy.auth.emailPlaceholder, autoComplete: 'email' },
  ];

  return (
    <AuthFrame>
      <div>
        <p className="text-sm font-semibold text-primary">{copy.brand}</p>
        <h1 className="mt-3 text-2xl font-semibold">{copy.auth.signUpTitle}</h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">{copy.auth.signUpBody}</p>
      </div>

      <div className="mt-6 space-y-4">
        <GoogleSignInButton mode="signUp" />
        <div className="relative py-1 text-center text-xs text-muted-foreground">
          <span className="relative z-10 bg-card px-3">{copy.auth.or}</span>
          <span className="absolute inset-x-0 top-1/2 border-t border-border" aria-hidden="true" />
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-4 space-y-4">
        {fields.map((field) => (
          <div key={field.id} className="space-y-2">
            <Label htmlFor={field.id}>{field.label}</Label>
            <Input id={field.id} type={field.type} value={field.value} onChange={(event) => field.onChange(event.target.value)} placeholder={field.placeholder} autoComplete={field.autoComplete} required />
          </div>
        ))}
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="signup-password">{copy.auth.password}</Label>
            <Input id="signup-password" type="password" autoComplete="new-password" minLength={8} value={password} onChange={(event) => setPassword(event.target.value)} required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="signup-confirm-password">{copy.auth.confirmPassword}</Label>
            <Input id="signup-confirm-password" type="password" autoComplete="new-password" minLength={8} value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} required />
          </div>
        </div>

        {errorMessage && <p role="alert" className="text-sm text-destructive">{errorMessage}</p>}

        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
          {copy.auth.createAccount}
        </Button>
        <p className="text-xs leading-6 text-muted-foreground">{copy.auth.termsNote}</p>
      </form>

      <p className="mt-5 text-center text-sm text-muted-foreground">
        {copy.auth.haveAccount}{' '}
        <Link to="/login" className="font-medium text-primary underline-offset-4 hover:underline">{copy.auth.signIn}</Link>
      </p>
    </AuthFrame>
  );
}