import { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import type { User, Session } from '@supabase/supabase-js';
import type { Profile } from '@/lib/database.types';
import { deferAfterAuthCallback } from '@/lib/authHelpers';

interface AuthContextType {
  user: User | null;
  session: Session | null;
  profile: Profile | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signUp: (email: string, password: string, fullName: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function scheduleProfileFetch(userId: string, fetchProfile: (id: string) => Promise<void>) {
  deferAfterAuthCallback(() => {
    void fetchProfile(userId);
  });
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = async (userId: string) => {
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle();

    if (!data) {
      const { data: newProfile } = await supabase
        .from('profiles')
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        .insert([{ id: userId, full_name: 'Trader' }] as any)
        .select()
        .maybeSingle();
      setProfile(newProfile);
      return;
    }

    setProfile(data);
  };

  useEffect(() => {
    let mounted = true;
    let subscription: { unsubscribe: () => void } | undefined;

    const initAuth = async () => {
      try {
        const { data: { session: s }, error } = await supabase.auth.getSession();
        if (error) throw error;

        if (mounted) {
          setSession(s);
          setUser(s?.user ?? null);
          if (s?.user) {
            scheduleProfileFetch(s.user.id, fetchProfile);
          }
        }
      } catch (err) {
        console.error('Failed to init auth session:', err);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    void initAuth().then(() => {
      if (!mounted) return;

      const { data: { subscription: sub } } = supabase.auth.onAuthStateChange((_event, s) => {
        if (!mounted) return;

        setSession(s);
        setUser(s?.user ?? null);
        setLoading(false);

        if (s?.user) {
          scheduleProfileFetch(s.user.id, fetchProfile);
        } else {
          setProfile(null);
        }
      });

      subscription = sub;
    });

    return () => {
      mounted = false;
      subscription?.unsubscribe();
    };
  }, []);

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return { error: error?.message ?? null };
  };

  const signUp = async (email: string, password: string, fullName: string) => {
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName },
      },
    });
    return { error: error?.message ?? null };
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setSession(null);
    setProfile(null);
  };

  return (
    <AuthContext.Provider value={{ user, session, profile, loading, signIn, signUp, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
