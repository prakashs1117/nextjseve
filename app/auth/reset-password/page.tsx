'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { AppLayout } from '@/components/layout/AppLayout';
import { GlassCard } from '@/components/ui/glass-card';

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  useEffect(() => {
    const emailParam = searchParams.get('email');
    if (emailParam) {
      setEmail(decodeURIComponent(emailParam));
    }
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess(false);

    // Validation
    if (!email || !otp || !newPassword || !confirmPassword) {
      setError('All fields are required');
      return;
    }

    if (otp.length !== 6) {
      setError('Please enter a valid 6-digit code');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (newPassword.length < 8) {
      setError('Password must be at least 8 characters long');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('/api/v1/auth/password/reset', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp, newPassword }),
      });

      const data = await response.json();

      if (response.ok) {
        setSuccess(true);
        // Redirect to sign in page after 2 seconds
        setTimeout(() => {
          router.push('/auth/signin');
        }, 2000);
      } else {
        setError(data.error || 'Failed to reset password');
      }
    } catch (err) {
      setError('An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (!email) {
      setError('Email is required');
      return;
    }

    setError('');
    setLoading(true);

    try {
      const response = await fetch('/api/v1/auth/password/forgot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      if (response.ok) {
        setError('New code sent to your email');
      } else {
        setError('Failed to resend code');
      }
    } catch (err) {
      setError('An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppLayout title="Reset Password">
      <div className="min-h-screen bg-hero-gradient flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <GlassCard className="p-8">
            {/* Header */}
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-theme-primary/10 mb-4">
                <span className="material-symbols-outlined text-theme-primary text-4xl">
                  key
                </span>
              </div>
              <h1 className="text-3xl font-bold text-[#0d0d1b] dark:text-white mb-2">
                Reset Password
              </h1>
              <p className="text-gray-600 dark:text-gray-400">
                Enter the code sent to {email || 'your email'}
              </p>
            </div>

            {/* Error Message */}
            {error && (
              <div className={`mb-6 p-4 rounded-xl ${
                error.includes('sent to your email')
                  ? 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400'
                  : 'bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400'
              }`}>
                <p className="text-sm font-medium">{error}</p>
              </div>
            )}

            {/* Success Message */}
            {success && (
              <div className="mb-6 p-4 rounded-xl bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400">
                <p className="text-sm font-medium">
                  Password reset successfully! Redirecting to sign in...
                </p>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="email" className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                  Email Address
                </label>
                <input
                  type="email"
                  id="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full h-12 px-4 rounded-xl border-2 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:border-theme-primary focus:outline-none transition-colors"
                  placeholder="your@email.com"
                  required
                  disabled={loading || success}
                />
              </div>

              <div>
                <label htmlFor="otp" className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                  Verification Code
                </label>
                <input
                  type="text"
                  id="otp"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  className="w-full h-14 px-4 rounded-xl border-2 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-center text-2xl font-bold tracking-widest focus:border-theme-primary focus:outline-none transition-colors"
                  placeholder="000000"
                  maxLength={6}
                  required
                  disabled={loading || success}
                />
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-2 text-center">
                  Check your email for the 6-digit code
                </p>
              </div>

              <div>
                <label htmlFor="newPassword" className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                  New Password
                </label>
                <input
                  type="password"
                  id="newPassword"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full h-12 px-4 rounded-xl border-2 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:border-theme-primary focus:outline-none transition-colors"
                  placeholder="••••••••"
                  minLength={8}
                  required
                  disabled={loading || success}
                />
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  Must be at least 8 characters
                </p>
              </div>

              <div>
                <label htmlFor="confirmPassword" className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                  Confirm New Password
                </label>
                <input
                  type="password"
                  id="confirmPassword"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full h-12 px-4 rounded-xl border-2 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:border-theme-primary focus:outline-none transition-colors"
                  placeholder="••••••••"
                  required
                  disabled={loading || success}
                />
              </div>

              <button
                type="submit"
                disabled={loading || success}
                className="w-full h-12 rounded-xl bg-theme-primary text-white font-bold shadow-lg shadow-primary/20 hover:bg-theme-primary-hover transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <span className="material-symbols-outlined animate-spin text-xl">
                      progress_activity
                    </span>
                    Resetting password...
                  </>
                ) : (
                  <>
                    <span className="material-symbols-outlined text-xl">
                      check_circle
                    </span>
                    Reset Password
                  </>
                )}
              </button>

              <div className="text-center">
                <button
                  type="button"
                  onClick={handleResendOtp}
                  disabled={loading || success}
                  className="text-sm text-theme-primary hover:text-theme-primary-hover font-semibold disabled:opacity-50"
                >
                  Resend Code
                </button>
              </div>
            </form>

            {/* Back to Sign In */}
            <div className="mt-6 text-center">
              <Link href="/auth/signin" className="text-sm text-theme-primary hover:text-theme-primary-hover font-semibold">
                ← Back to Sign In
              </Link>
            </div>
          </GlassCard>
        </div>
      </div>
    </AppLayout>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={
      <AppLayout title="Reset Password">
        <div className="min-h-screen bg-hero-gradient flex items-center justify-center p-4">
          <div className="w-full max-w-md">
            <GlassCard className="p-8">
              <div className="text-center">
                <span className="material-symbols-outlined animate-spin text-4xl text-theme-primary">
                  progress_activity
                </span>
              </div>
            </GlassCard>
          </div>
        </div>
      </AppLayout>
    }>
      <ResetPasswordForm />
    </Suspense>
  );
}
