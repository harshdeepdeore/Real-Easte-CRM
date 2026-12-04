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
  configError: string | null;
  signIn: (email: string, password: string) => Promise<AuthResult>;
  signUp: (params: SignUpParams) => Promise<AuthResult>;
  sendPasswordReset: (email: string) => Promise<AuthResult>;
  updatePassword: (newPassword: string) => Promise<AuthResult>;
  updateProfile: (updates: Partial<BrokerProfile>) => Promise<AuthResult>;
  signOut: () => Promise<void>;
  clearPasswordRecovery: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function extractProfileFromUser(user: User | null): BrokerProfile {
  const meta = (user?.user_metadata || {}) as Record<string, unknown>;
  const emailPrefix = user?.email ? user.email.split('@')[0] : 'Broker';
  const rawName =
    typeof meta.broker_name === 'string' && meta.broker_name.trim()
      ? meta.broker_name.trim()
      : typeof meta.full_name === 'string' && meta.full_name.trim()
      ? meta.full_name.trim()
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
  const [isPasswordRecovery, setIsPasswordRecovery] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.location.hash.includes('type=recovery');
  });

  const configError = isSupabaseConfigured
    ? null
    : 'Supabase environment variables (VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY) are missing.';

  useEffect(() => {
    if (!supabase) return;

    let isMounted = true;

    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (!isMounted) return;
        setSession(data.session ?? null);
        setUser(data.session?.user ?? null);
        setLoading(false);
      })
      .catch(() => {
        if (!isMounted) return;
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
    if (window.location.hash.includes('type=recovery')) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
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
    setIsPasswordRecovery(false);
  };

  const clearPasswordRecovery = () => {
    setIsPasswordRecovery(false);
    if (window.location.hash.includes('type=recovery')) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        session,
        user,
        profile,
        loading,
        isPasswordRecovery,
        configError,
        signIn,
        signUp,
        sendPasswordReset,
        updatePassword,
        updateProfile,
        signOut,
        clearPasswordRecovery,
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
