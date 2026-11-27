import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type { User } from '@supabase/supabase-js';
import type { Tables } from '@/integrations/supabase/types';
import { supabase } from '@/integrations/supabase/client';

type ResearcherProfile = Tables<'profiles'>;

interface AuthContextValue {
  user: User | null;
  profile: ResearcherProfile | null;
  isLoading: boolean;
  refreshProfile: () => Promise<ResearcherProfile | null>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<ResearcherProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const requestId = useRef(0);

  useEffect(() => {
    let isMounted = true;

    const syncVerifiedUser = async () => {
      const currentRequest = ++requestId.current;
      const { data, error } = await supabase.auth.getUser();

      if (!isMounted || currentRequest !== requestId.current) return;

      if (error || !data.user) {
        setUser(null);
        setProfile(null);
        setIsLoading(false);
        return;
      }

      setUser(data.user);
      const { data: researcherProfile, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', data.user.id)
        .maybeSingle();

      if (!isMounted || currentRequest !== requestId.current) return;

      setProfile(profileError ? null : researcherProfile);
      setIsLoading(false);
    };

    const { data: authListener } = supabase.auth.onAuthStateChange(() => {
      setIsLoading(true);
      window.setTimeout(() => {
        void syncVerifiedUser();
      }, 0);
    });

    void syncVerifiedUser();

    return () => {
      isMounted = false;
      authListener.subscription.unsubscribe();
    };
  }, []);

  const refreshProfile = useCallback(async () => {
    if (!user) return null;

    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .maybeSingle();

    if (error) throw error;
    setProfile(data);
    return data;
  }, [user]);

  const signOut = useCallback(async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  }, []);

  const value = useMemo(
    () => ({ user, profile, isLoading, refreshProfile, signOut }),
    [user, profile, isLoading, refreshProfile, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}