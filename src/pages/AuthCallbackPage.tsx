import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { AuthFrame } from '@/components/auth/AuthFrame';
import { useSaasContent } from '@/lib/saasTranslations';
import { supabase } from '@/integrations/supabase/client';

export default function AuthCallbackPage() {
  const copy = useSaasContent();
  const navigate = useNavigate();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    const resolveSignIn = async () => {
      const { data, error } = await supabase.auth.getUser();
      if (!active) return;
      if (error || !data.user) {
        setFailed(true);
        return;
      }
      navigate('/dashboard', { replace: true });
    };

    void resolveSignIn();
    return () => { active = false; };
  }, [navigate]);

  return (
    <AuthFrame>
      {failed ? (
        <>
          <h1 className="text-2xl font-semibold">{copy.auth.authError}</h1>
          <Button asChild className="mt-6 w-full"><a href="/login">{copy.auth.backToLogin}</a></Button>
        </>
      ) : (
        <div className="flex items-center justify-center gap-3 py-8 text-muted-foreground" aria-live="polite">
          <Loader2 className="h-5 w-5 animate-spin text-primary" aria-hidden="true" />
          <span>{copy.common.loading}</span>
        </div>
      )}
    </AuthFrame>
  );
}