import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { supabase, supabaseConfigured, supabaseConfigError } from '@/lib/supabase';
import type { Profile } from '@/types';

interface AuthContextValue {
  session: Session | null;
  user: User | null;
  profile: Profile | null;
  isAdmin: boolean;
  loading: boolean;
  authError: string | null;
  configError: string | null;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
  requestPasswordReset: (email: string) => Promise<{ error: string | null }>;
  updatePassword: (password: string) => Promise<{ error: string | null }>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);
  const mountedRef = useRef(true);
  const initialisedRef = useRef(false);

  const fetchProfile = useCallback(async (userId: string) => {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle();

    if (error) {
      console.error('[auth] profile fetch error', error.message);
      return null;
    }
    return (data as Profile | null) ?? null;
  }, []);

  const refreshProfile = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setProfile(null);
      return;
    }
    const p = await fetchProfile(user.id);
    if (mountedRef.current) setProfile(p);
  }, [fetchProfile]);

  useEffect(() => {
    mountedRef.current = true;

    if (!supabaseConfigured) {
      setLoading(false);
      return;
    }

    const initialise = async () => {
      try {
        const { data, error } = await supabase.auth.getSession();
        if (error) {
          console.warn('[auth] getSession error', error.message);
        }
        const currentSession = data.session ?? null;
        if (!mountedRef.current) return;
        setSession(currentSession);
        if (currentSession?.user) {
          const p = await fetchProfile(currentSession.user.id);
          if (mountedRef.current) setProfile(p);
        } else {
          setProfile(null);
        }
      } catch (err) {
        console.error('[auth] init error', err);
      } finally {
        if (mountedRef.current) {
          setLoading(false);
          initialisedRef.current = true;
        }
      }
    };

    initialise();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, newSession) => {
        if (!mountedRef.current) return;
        setSession(newSession);

        if (event === 'SIGNED_OUT') {
          setProfile(null);
          setLoading(false);
          return;
        }

        if (newSession?.user) {
          // Avoid double-fetch on initial load (initialise() handles it).
          if (event === 'INITIAL_SESSION' && initialisedRef.current) return;
          // For TOKEN_REFRESHED we can keep existing profile.
          if (event === 'TOKEN_REFRESHED' && profile) return;
          const p = await fetchProfile(newSession.user.id);
          if (mountedRef.current) setProfile(p);
        } else {
          setProfile(null);
        }
        if (mountedRef.current) setLoading(false);
      }
    );

    return () => {
      mountedRef.current = false;
      subscription.unsubscribe();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fetchProfile]);

  const signIn = useCallback(async (email: string, password: string) => {
    setAuthError(null);
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error) {
      const message = mapAuthError(error.message);
      setAuthError(message);
      return { error: message };
    }

    // Verify admin role
    const userId = data.user?.id;
    if (userId) {
      const p = await fetchProfile(userId);
      if (!p || p.role !== 'admin') {
        await supabase.auth.signOut();
        const message = "Ce compte n'a pas accès à l'espace d'administration.";
        setAuthError(message);
        return { error: message };
      }
      setProfile(p);
    }

    return { error: null };
  }, [fetchProfile]);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    setProfile(null);
    setSession(null);
  }, []);

  const requestPasswordReset = useCallback(async (email: string) => {
    if (!supabaseConfigured) {
      return { error: supabaseConfigError || "La connexion à Supabase n'est pas configurée." };
    }
    const redirectTo = `${window.location.origin}/admin/reset-password`;
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo });
    if (error) return { error: mapAuthError(error.message) };
    return { error: null };
  }, []);

  const updatePassword = useCallback(async (password: string) => {
    if (!supabaseConfigured) {
      return { error: supabaseConfigError || "La connexion à Supabase n'est pas configurée." };
    }
    const { error } = await supabase.auth.updateUser({ password });
    if (error) return { error: mapAuthError(error.message) };
    return { error: null };
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      user: session?.user ?? null,
      profile,
      isAdmin: profile?.role === 'admin',
      loading,
      authError,
      configError: supabaseConfigError,
      signIn,
      signOut,
      requestPasswordReset,
      updatePassword,
      refreshProfile,
    }),
    [session, profile, loading, authError, signIn, signOut, requestPasswordReset, updatePassword, refreshProfile]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

function mapAuthError(message: string): string {
  const msg = message.toLowerCase();
  if (msg.includes('invalid login credentials') || msg.includes('invalid_credentials')) {
    return 'Adresse e-mail ou mot de passe incorrect.';
  }
  if (msg.includes('email not confirmed')) {
    return "Votre adresse e-mail n'est pas encore confirmée. Veuillez vérifier votre boîte de réception.";
  }
  if (msg.includes('too many requests') || msg.includes('rate limit')) {
    return 'Trop de tentatives. Veuillez patienter quelques instants avant de réessayer.';
  }
  if (msg.includes('user not found')) {
    return 'Aucun compte ne correspond à cette adresse e-mail.';
  }
  if (msg.includes('network') || msg.includes('fetch')) {
    return 'Erreur de connexion. Vérifiez votre connexion internet et réessayez.';
  }
  if (msg.includes('password should be at least')) {
    return 'Le mot de passe doit contenir au moins 6 caractères.';
  }
  return 'Une erreur est survenue. Veuillez réessayer.';
}
