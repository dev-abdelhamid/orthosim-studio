import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { SaasHeader } from '@/components/layout/SaasHeader';
import { useAuth } from '@/contexts/AuthContext';
import { useSaasContent } from '@/lib/saasTranslations';
import { supabase } from '@/integrations/supabase/client';

export default function ResearcherAccount() {
  const { user, profile, refreshProfile } = useAuth();
  const copy = useSaasContent();
  const [fullName, setFullName] = useState('');
  const [institution, setInstitution] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setFullName(profile?.full_name ?? '');
    setInstitution(profile?.institution ?? '');
    setSpecialty(profile?.specialty ?? '');
  }, [profile]);

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!user) return;
    setIsSaving(true);

    const { error } = await supabase
      .from('profiles')
      .update({
        full_name: fullName.trim(),
        institution: institution.trim(),
        specialty: specialty.trim(),
        updated_at: new Date().toISOString(),
      })
      .eq('id', user.id);

    if (error) {
      toast.error(copy.auth.profileError);
      setIsSaving(false);
      return;
    }

    try {
      await refreshProfile();
      toast.success(copy.dashboard.profileSaved);
    } catch {
      toast.error(copy.auth.profileError);
    }
    setIsSaving(false);
  };

  const fields = [
    { id: 'researcher-name', label: copy.auth.fullName, value: fullName, onChange: setFullName, placeholder: copy.auth.namePlaceholder },
    { id: 'researcher-institution', label: copy.auth.institution, value: institution, onChange: setInstitution, placeholder: copy.auth.institutionPlaceholder },
    { id: 'researcher-specialty', label: copy.auth.specialty, value: specialty, onChange: setSpecialty, placeholder: copy.auth.specialtyPlaceholder },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SaasHeader />
      <main className="mx-auto max-w-4xl px-5 py-10 sm:px-8 sm:py-14">
        <Button variant="ghost" size="sm" asChild className="mb-6 -ms-3">
          <Link to="/dashboard"><ArrowRight className="flip-rtl" aria-hidden="true" />{copy.nav.dashboard}</Link>
        </Button>
        <div className="max-w-2xl">
          <p className="text-sm font-semibold text-primary">{copy.nav.account}</p>
          <h1 className="mt-3 text-3xl font-semibold">{copy.dashboard.accountTitle}</h1>
          <p className="mt-3 text-sm leading-7 text-muted-foreground">{copy.dashboard.profileBody}</p>
        </div>

        <form onSubmit={handleSave} className="mt-8 space-y-6 border-t border-border pt-7">
          <div className="grid gap-6 sm:grid-cols-2">
            {fields.map((field) => (
              <div key={field.id} className="space-y-2">
                <Label htmlFor={field.id}>{field.label}</Label>
                <Input id={field.id} value={field.value} onChange={(event) => field.onChange(event.target.value)} placeholder={field.placeholder} required autoComplete="off" />
              </div>
            ))}
            <div className="space-y-2">
              <Label htmlFor="researcher-email">{copy.auth.email}</Label>
              <Input id="researcher-email" value={user?.email ?? ''} readOnly aria-readonly="true" className="bg-muted text-muted-foreground" />
            </div>
          </div>
          <Button type="submit" disabled={isSaving}>
            {isSaving && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            {copy.dashboard.saveProfile}
          </Button>
        </form>
      </main>
    </div>
  );
}