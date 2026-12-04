import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type { BrokerProfile } from '../types/crm';

export const DEFAULT_FOLLOWUP_TEMPLATE =
  'Hello {clientName}, greetings from {agencyName}! Following up regarding your {requirement} requirement in {location}. Would you be free for a brief call today?';

export const DEFAULT_MEETING_TEMPLATE =
  'Hello {clientName}, confirming our scheduled site visit at {property} in {location} on {date} at {time}. Please let us know if you need directions or wish to reschedule.';

interface SignUpParams {
  email: string;
  password: string;
  brokerName: string;
  agencyName?: string;
}

interface AuthResult {
  error: string | null;
  requiresEmailConfirmation?: boolean;
}

interface AuthContextValue {
  session: Session | null;
  user: User | null;
  profile: BrokerProfile;
  loading: boolean;
  isPasswordRecovery: boolean;
  authError: string | null;
  configError: string | null;
  signIn: (email: string, password: string) => Promise<AuthResult>;
  signUp: (params: SignUpParams) => Promise<AuthResult>;
  signInWithGoogle: () => Promise<AuthResult>;
  sendPasswordReset: (email: string) => Promise<AuthResult>;
  updatePassword: (newPassword: string) => Promise<AuthResult>;
  updateProfile: (updates: Partial<BrokerProfile>) => Promise<AuthResult>;
  signOut: () => Promise<void>;
  clearPasswordRecovery: () => void;
  clearAuthError: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function parseUrlOAuthError(): string | null {
  if (typeof window === 'undefined') return null;

  const searchParams = new URLSearchParams(window.location.search);
  const hashRaw = window.location.hash.startsWith('#')
    ? window.location.hash.slice(1)
    : window.location.hash;
  const hashParams = new URLSearchParams(hashRaw);

  const errorCode = searchParams.get('error') || hashParams.get('error');
  const errorDesc =
    searchParams.get('error_description') || hashParams.get('error_description');

  if (!errorCode && !errorDesc) return null;

  if (errorCode === 'access_denied') {
    return 'Google sign-in was cancelled. You can sign in anytime below.';
  }
  return errorDesc
    ? errorDesc.replace(/\+/g, ' ')
    : 'Unable to complete Google sign-in. Please try again.';
}

function extractProfileFromUser(user: User | null): BrokerProfile {
  const meta = (user?.user_metadata || {}) as Record<string, unknown>;
  const emailPrefix = user?.email ? user.email.split('@')[0] : 'Broker';
  const rawName =
    typeof meta.broker_name === 'string' && meta.broker_name.trim()
      ? meta.broker_name.trim()
      : typeof meta.full_name === 'string' && meta.full_name.trim()
      ? meta.full_name.trim()
      : typeof meta.name === 'string' && meta.name.trim()
      ? meta.name.trim()
      : emailPrefix;

  return {
    brokerName: rawName,
    agencyName: typeof meta.agency_name === 'string' ? meta.agency_name : '',
    reraNumber: typeof meta.rera_number === 'string' ? meta.rera_number : '',
    city: typeof meta.city === 'string' ? meta.city : '',
    followUpTemplate:
      typeof meta.followup_template === 'string' && meta.followup_template.trim()
        ? meta.followup_template
        : DEFAULT_FOLLOWUP_TEMPLATE,
    meetingTemplate:
      typeof meta.meeting_template === 'string' && meta.meeting_template.trim()
        ? meta.meeting_template
        : DEFAULT_MEETING_TEMPLATE,
  };
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(isSupabaseConfigured);
  const [authError, setAuthError] = useState<string | null>(() => parseUrlOAuthError());
  const [isPasswordRecovery, setIsPasswordRecovery] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return (
      window.location.hash.includes('type=recovery') ||
      window.location.search.includes('type=recovery')
    );
  });

  const configError = isSupabaseConfigured
    ? null
    : 'Supabase environment variables (VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY) are missing.';

  useEffect(() => {
    if (!supabase) return;

    let isMounted = true;
    const urlErrorBeforeInit = parseUrlOAuthError();
    const isCallbackPath = window.location.pathname === '/auth/callback';

    supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (!isMounted) return;

        if (urlErrorBeforeInit) {
          setAuthError(urlErrorBeforeInit);
        } else if (error) {
          setAuthError(error.message || 'Authentication callback failed. Please try again.');
        }

        setSession(data.session ?? null);
        setUser(data.session?.user ?? null);

        if (isCallbackPath || urlErrorBeforeInit) {
          window.history.replaceState(null, '', '/');
        }

        setLoading(false);
      })
      .catch(() => {
        if (!isMounted) return;
        if (urlErrorBeforeInit) {
          setAuthError(urlErrorBeforeInit);
        } else if (isCallbackPath) {
          setAuthError('Authentication callback could not be completed. Please try again.');
        }
        if (isCallbackPath || urlErrorBeforeInit) {
          window.history.replaceState(null, '', '/');
        }
        setSession(null);
        setUser(null);
        setLoading(false);
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (!isMounted) return;
      if (event === 'PASSWORD_RECOVERY') {
        setIsPasswordRecovery(true);
      } else if (event === 'SIGNED_IN') {
        setAuthError(null);
        if (window.location.pathname === '/auth/callback') {
          window.history.replaceState(null, '', '/');
        }
      } else if (event === 'SIGNED_OUT') {
        setIsPasswordRecovery(false);
      }
      setSession(nextSession ?? null);
      setUser(nextSession?.user ?? null);
      setLoading(false);
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const profile = useMemo(() => extractProfileFromUser(user), [user]);

  const signIn = async (email: string, password: string): Promise<AuthResult> => {
    if (!supabase) return { error: configError || 'Authentication is unavailable.' };
    setAuthError(null);
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error) return { error: error.message };
    setSession(data.session);
    setUser(data.user);
    return { error: null };
  };

  const signUp = async ({
    email,
    password,
    brokerName,
    agencyName = '',
  }: SignUpParams): Promise<AuthResult> => {
    if (!supabase) return { error: configError || 'Authentication is unavailable.' };
    setAuthError(null);

    const cleanName = brokerName.trim();
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        emailRedirectTo: window.location.origin,
        data: {
          broker_name: cleanName,
          full_name: cleanName,
          agency_name: agencyName.trim(),
        },
      },
    });

    if (error) return { error: error.message };

    if (data.session) {
      setSession(data.session);
      setUser(data.user);
      return { error: null, requiresEmailConfirmation: false };
    }

    return { error: null, requiresEmailConfirmation: true };
  };

  const signInWithGoogle = async (): Promise<AuthResult> => {
    if (!supabase) return { error: configError || 'Authentication is unavailable.' };
    setAuthError(null);

    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });

    if (error) return { error: error.message };
    return { error: null };
  };

  const sendPasswordReset = async (email: string): Promise<AuthResult> => {
    if (!supabase) return { error: configError || 'Authentication is unavailable.' };
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: window.location.origin,
    });
    if (error) return { error: error.message };
    return { error: null };
  };

  const updatePassword = async (newPassword: string): Promise<AuthResult> => {
    if (!supabase) return { error: configError || 'Authentication is unavailable.' };
    const { data, error } = await supabase.auth.updateUser({
      password: newPassword,
    });
    if (error) return { error: error.message };
    setUser(data.user);
    setIsPasswordRecovery(false);
    if (
      window.location.hash.includes('type=recovery') ||
      window.location.search.includes('type=recovery')
    ) {
      window.history.replaceState(null, '', '/');
    }
    return { error: null };
  };

  const updateProfile = async (updates: Partial<BrokerProfile>): Promise<AuthResult> => {
    if (!supabase || !user) return { error: 'Not signed in.' };

    const nextProfile = { ...profile, ...updates };
    const { data, error } = await supabase.auth.updateUser({
      data: {
        broker_name: nextProfile.brokerName.trim(),
        full_name: nextProfile.brokerName.trim(),
        agency_name: nextProfile.agencyName.trim(),
        rera_number: nextProfile.reraNumber.trim(),
        city: nextProfile.city.trim(),
        followup_template: nextProfile.followUpTemplate,
        meeting_template: nextProfile.meetingTemplate,
      },
    });

    if (error) return { error: error.message };
    setUser(data.user);
    return { error: null };
  };

  const signOut = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setSession(null);
    setUser(null);
    setAuthError(null);
    setIsPasswordRecovery(false);
  };

  const clearPasswordRecovery = () => {
    setIsPasswordRecovery(false);
    if (
      window.location.hash.includes('type=recovery') ||
      window.location.search.includes('type=recovery')
    ) {
      window.history.replaceState(null, '', '/');
    }
  };

  const clearAuthError = () => {
    setAuthError(null);
  };

  return (
    <AuthContext.Provider
      value={{
        session,
        user,
        profile,
        loading,
        isPasswordRecovery,
        authError,
        configError,
        signIn,
        signUp,
        signInWithGoogle,
        sendPasswordReset,
        updatePassword,
        updateProfile,
        signOut,
        clearPasswordRecovery,
        clearAuthError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
};
