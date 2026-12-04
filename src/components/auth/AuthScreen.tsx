import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../ui/Button';
import {
  Building2,
  Eye,
  EyeOff,
  Mail,
  Lock,
  User,
  Briefcase,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';

type AuthMode = 'signin' | 'signup' | 'forgot';

export const AuthScreen: React.FC = () => {
  const {
    signIn,
    signUp,
    sendPasswordReset,
    updatePassword,
    isPasswordRecovery,
    clearPasswordRecovery,
    configError,
  } = useAuth();

  const [mode, setMode] = useState<AuthMode>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [brokerName, setBrokerName] = useState('');
  const [agencyName, setAgencyName] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setErrorMessage(null);
    setInfoMessage(null);
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setInfoMessage(null);

    if (!email.trim() || !password) {
      setErrorMessage('Enter both your email address and password.');
      return;
    }

    setSubmitting(true);
    const res = await signIn(email, password);
    setSubmitting(false);

    if (res.error) {
      setErrorMessage(res.error);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setInfoMessage(null);

    if (!brokerName.trim()) {
      setErrorMessage('Enter your full name so your workspace is personalized.');
      return;
    }
    if (!email.trim()) {
      setErrorMessage('Enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setErrorMessage('Password must be at least 6 characters long.');
      return;
    }

    setSubmitting(true);
    const res = await signUp({
      email,
      password,
      brokerName,
      agencyName,
    });
    setSubmitting(false);

    if (res.error) {
      setErrorMessage(res.error);
      return;
    }

    if (res.requiresEmailConfirmation) {
      setInfoMessage(
        `Confirmation email sent to ${email.trim()}. Please open the verification link in your inbox, then sign in.`
      );
      setPassword('');
      setMode('signin');
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setInfoMessage(null);

    if (!email.trim()) {
      setErrorMessage('Enter your registered email address.');
      return;
    }

    setSubmitting(true);
    const res = await sendPasswordReset(email);
    setSubmitting(false);

    if (res.error) {
      setErrorMessage(res.error);
      return;
    }

    setInfoMessage(
      `Password reset instructions sent to ${email.trim()}. Check your inbox and follow the link to choose a new password.`
    );
  };

  const handleResetPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setInfoMessage(null);

    if (password.length < 6) {
      setErrorMessage('New password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMessage('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    const res = await updatePassword(password);
    setSubmitting(false);

    if (res.error) {
      setErrorMessage(res.error);
    }
  };

  return (
    <div className="min-h-dvh bg-[var(--color-paper)] text-[var(--color-ink)] font-sans flex flex-col justify-center items-center px-4 py-10">
      <div className="w-full max-w-[420px] space-y-6">
        {/* Clean Workspace Brand Mark */}
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-[var(--color-accent)] flex items-center justify-center text-[var(--color-accent-ink)] shrink-0">
            <Building2 className="w-4 h-4" />
          </div>
          <div>
            <h1 className="font-display text-lg font-semibold text-[var(--color-ink)] tracking-tight leading-tight">
              Broker CRM
            </h1>
            <p className="text-xs text-[var(--color-muted)]">
              Client & Follow-up Workspace
            </p>
          </div>
        </div>

        {/* Auth Surface */}
        <div className="bg-[var(--color-surface)] rounded-lg border border-[var(--color-rule)] shadow-[var(--shadow-card)] overflow-hidden">
          {configError && (
            <div
              role="alert"
              className="m-5 mb-0 p-3 rounded-md bg-[var(--color-danger-soft)] border border-[var(--color-danger-border)] text-xs text-[var(--color-danger)] flex items-start gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{configError}</span>
            </div>
          )}

          {isPasswordRecovery ? (
            <div className="p-6 space-y-5">
              <div>
                <h2 className="font-display text-base font-semibold text-[var(--color-ink)]">
                  Set New Password
                </h2>
                <p className="text-xs text-[var(--color-muted)] mt-1">
                  Choose a new password for your broker account.
                </p>
              </div>

              {errorMessage && (
                <div
                  role="alert"
                  className="p-3 rounded-md bg-[var(--color-danger-soft)] border border-[var(--color-danger-border)] text-xs text-[var(--color-danger)] flex items-start gap-2"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{errorMessage}</span>
                </div>
              )}

              <form onSubmit={handleResetPasswordSubmit} className="space-y-4">
                <div>
                  <label
                    htmlFor="recovery-password"
                    className="block text-xs font-medium text-[var(--color-ink-2)] mb-1"
                  >
                    New Password
                  </label>
                  <input
                    id="recovery-password"
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="w-full h-10 text-sm rounded-md border border-[var(--color-rule-strong)] bg-[var(--color-surface)] px-3 text-[var(--color-ink)]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="recovery-confirm-password"
                    className="block text-xs font-medium text-[var(--color-ink-2)] mb-1"
                  >
                    Confirm New Password
                  </label>
                  <input
                    id="recovery-confirm-password"
                    type="password"
                    required
                    minLength={6}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    className="w-full h-10 text-sm rounded-md border border-[var(--color-rule-strong)] bg-[var(--color-surface)] px-3 text-[var(--color-ink)]"
                  />
                </div>

                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  disabled={submitting}
                  className="w-full"
                >
                  {submitting ? 'Updating password…' : 'Update Password'}
                </Button>

                <button
                  type="button"
                  onClick={clearPasswordRecovery}
                  className="w-full text-center text-xs text-[var(--color-muted)] hover:text-[var(--color-ink)]"
                >
                  Back to Sign In
                </button>
              </form>
            </div>
          ) : (
            <>
              {/* Mode Switch Tabs */}
              {mode !== 'forgot' && (
                <div className="grid grid-cols-2 border-b border-[var(--color-rule)] bg-[var(--color-surface-subtle)]">
                  <button
                    type="button"
                    onClick={() => switchMode('signin')}
                    className={`py-3 text-xs font-semibold transition-colors border-b-2 ${
                      mode === 'signin'
                        ? 'bg-[var(--color-surface)] text-[var(--color-ink)] border-[var(--color-accent)]'
                        : 'text-[var(--color-muted)] border-transparent hover:text-[var(--color-ink)]'
                    }`}
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => switchMode('signup')}
                    className={`py-3 text-xs font-semibold transition-colors border-b-2 ${
                      mode === 'signup'
                        ? 'bg-[var(--color-surface)] text-[var(--color-ink)] border-[var(--color-accent)]'
                        : 'text-[var(--color-muted)] border-transparent hover:text-[var(--color-ink)]'
                    }`}
                  >
                    Create Account
                  </button>
                </div>
              )}

              <div className="p-6 space-y-5">
                {mode === 'forgot' && (
                  <div className="space-y-1">
                    <button
                      type="button"
                      onClick={() => switchMode('signin')}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--color-accent)] hover:underline mb-2"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>Back to Sign In</span>
                    </button>
                    <h2 className="font-display text-base font-semibold text-[var(--color-ink)]">
                      Reset Password
                    </h2>
                    <p className="text-xs text-[var(--color-muted)]">
                      Enter the email you use for your CRM account.
                    </p>
                  </div>
                )}

                {mode === 'signin' && (
                  <div>
                    <h2 className="font-display text-base font-semibold text-[var(--color-ink)]">
                      Sign in to your CRM
                    </h2>
                    <p className="text-xs text-[var(--color-muted)] mt-0.5">
                      Access your clients, follow-ups, and site visits.
                    </p>
                  </div>
                )}

                {mode === 'signup' && (
                  <div>
                    <h2 className="font-display text-base font-semibold text-[var(--color-ink)]">
                      Register Broker Account
                    </h2>
                    <p className="text-xs text-[var(--color-muted)] mt-0.5">
                      Every broker gets a private workspace for leads and follow-ups.
                    </p>
                  </div>
                )}

                {errorMessage && (
                  <div
                    role="alert"
                    className="p-3 rounded-md bg-[var(--color-danger-soft)] border border-[var(--color-danger-border)] text-xs text-[var(--color-danger)] flex items-start gap-2"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                {infoMessage && (
                  <div
                    role="status"
                    className="p-3 rounded-md bg-[var(--color-success-soft)] border border-[var(--color-success-border)] text-xs text-[var(--color-ink)] flex items-start gap-2"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[var(--color-success)] shrink-0 mt-0.5" />
                    <span>{infoMessage}</span>
                  </div>
                )}

                {mode === 'signin' && (
                  <form onSubmit={handleSignIn} className="space-y-4">
                    <div>
                      <label
                        htmlFor="signin-email"
                        className="block text-xs font-medium text-[var(--color-ink-2)] mb-1"
                      >
                        Email Address
                      </label>
                      <div className="relative">
                        <Mail className="w-4 h-4 text-[var(--color-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          id="signin-email"
                          type="email"
                          autoComplete="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="broker@example.com"
                          className="w-full h-10 text-sm rounded-md border border-[var(--color-rule-strong)] bg-[var(--color-surface)] pl-9 pr-3 text-[var(--color-ink)] placeholder:text-[var(--color-muted)]"
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label
                          htmlFor="signin-password"
                          className="block text-xs font-medium text-[var(--color-ink-2)]"
                        >
                          Password
                        </label>
                        <button
                          type="button"
                          onClick={() => switchMode('forgot')}
                          className="text-xs font-medium text-[var(--color-accent)] hover:underline"
                        >
                          Forgot password?
                        </button>
                      </div>
                      <div className="relative">
                        <Lock className="w-4 h-4 text-[var(--color-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          id="signin-password"
                          type={showPassword ? 'text' : 'password'}
                          autoComplete="current-password"
                          required
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="Enter your password"
                          className="w-full h-10 text-sm rounded-md border border-[var(--color-rule-strong)] bg-[var(--color-surface)] pl-9 pr-10 text-[var(--color-ink)] placeholder:text-[var(--color-muted)]"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((prev) => !prev)}
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--color-muted)] hover:text-[var(--color-ink)] p-1"
                        >
                          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    <Button
                      type="submit"
                      variant="primary"
                      size="lg"
                      disabled={submitting || Boolean(configError)}
                      className="w-full"
                    >
                      {submitting ? 'Signing in…' : 'Sign In'}
                    </Button>
                  </form>
                )}

                {mode === 'signup' && (
                  <form onSubmit={handleSignUp} className="space-y-3.5">
                    <div>
                      <label
                        htmlFor="signup-name"
                        className="block text-xs font-medium text-[var(--color-ink-2)] mb-1"
                      >
                        Your Name <span className="text-[var(--color-danger)]">*</span>
                      </label>
                      <div className="relative">
                        <User className="w-4 h-4 text-[var(--color-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          id="signup-name"
                          type="text"
                          autoComplete="name"
                          required
                          value={brokerName}
                          onChange={(e) => setBrokerName(e.target.value)}
                          placeholder="e.g. Rajesh Deshmukh"
                          className="w-full h-10 text-sm rounded-md border border-[var(--color-rule-strong)] bg-[var(--color-surface)] pl-9 pr-3 text-[var(--color-ink)] placeholder:text-[var(--color-muted)]"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="signup-agency"
                        className="block text-xs font-medium text-[var(--color-ink-2)] mb-1"
                      >
                        Agency / Firm Name <span className="text-[var(--color-muted)] font-normal">(Optional)</span>
                      </label>
                      <div className="relative">
                        <Briefcase className="w-4 h-4 text-[var(--color-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          id="signup-agency"
                          type="text"
                          value={agencyName}
                          onChange={(e) => setAgencyName(e.target.value)}
                          placeholder="e.g. Sahyadri Realty"
                          className="w-full h-10 text-sm rounded-md border border-[var(--color-rule-strong)] bg-[var(--color-surface)] pl-9 pr-3 text-[var(--color-ink)] placeholder:text-[var(--color-muted)]"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="signup-email"
                        className="block text-xs font-medium text-[var(--color-ink-2)] mb-1"
                      >
                        Email Address <span className="text-[var(--color-danger)]">*</span>
                      </label>
                      <div className="relative">
                        <Mail className="w-4 h-4 text-[var(--color-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          id="signup-email"
                          type="email"
                          autoComplete="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="broker@example.com"
                          className="w-full h-10 text-sm rounded-md border border-[var(--color-rule-strong)] bg-[var(--color-surface)] pl-9 pr-3 text-[var(--color-ink)] placeholder:text-[var(--color-muted)]"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="signup-password"
                        className="block text-xs font-medium text-[var(--color-ink-2)] mb-1"
                      >
                        Password <span className="text-[var(--color-danger)]">*</span>
                      </label>
                      <div className="relative">
                        <Lock className="w-4 h-4 text-[var(--color-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          id="signup-password"
                          type={showPassword ? 'text' : 'password'}
                          autoComplete="new-password"
                          required
                          minLength={6}
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="Minimum 6 characters"
                          className="w-full h-10 text-sm rounded-md border border-[var(--color-rule-strong)] bg-[var(--color-surface)] pl-9 pr-10 text-[var(--color-ink)] placeholder:text-[var(--color-muted)]"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((prev) => !prev)}
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--color-muted)] hover:text-[var(--color-ink)] p-1"
                        >
                          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    <Button
                      type="submit"
                      variant="primary"
                      size="lg"
                      disabled={submitting || Boolean(configError)}
                      className="w-full"
                    >
                      {submitting ? 'Creating account…' : 'Create Broker Account'}
                    </Button>
                  </form>
                )}

                {mode === 'forgot' && (
                  <form onSubmit={handleForgotPassword} className="space-y-4">
                    <div>
                      <label
                        htmlFor="forgot-email"
                        className="block text-xs font-medium text-[var(--color-ink-2)] mb-1"
                      >
                        Email Address
                      </label>
                      <div className="relative">
                        <Mail className="w-4 h-4 text-[var(--color-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          id="forgot-email"
                          type="email"
                          autoComplete="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="broker@example.com"
                          className="w-full h-10 text-sm rounded-md border border-[var(--color-rule-strong)] bg-[var(--color-surface)] pl-9 pr-3 text-[var(--color-ink)] placeholder:text-[var(--color-muted)]"
                        />
                      </div>
                    </div>

                    <Button
                      type="submit"
                      variant="primary"
                      size="lg"
                      disabled={submitting || Boolean(configError)}
                      className="w-full"
                    >
                      {submitting ? 'Sending reset link…' : 'Send Reset Link'}
                    </Button>
                  </form>
                )}
              </div>
            </>
          )}
        </div>

        <p className="text-center text-xs text-[var(--color-muted)]">
          Your client database is private and protected per account.
        </p>
      </div>
    </div>
  );
};
