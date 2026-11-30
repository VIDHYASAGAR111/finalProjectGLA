import React, { useState, useEffect } from 'react';
import {
  Lock,
  ShieldCheck,
  KeyRound,
  Mail,
  ArrowLeft,
} from 'lucide-react';
import GlaLogo from '../common/GlaLogo.js';
import { UNIVERSITY_CONFIG } from '../../lib/constants.js';

export default function AdminAuthGate({ onAuthenticated, onNavigatePublic }) {
  const [authStatus, setAuthStatus] = useState({
    loading: true,
    configured: true,
    needsOwnerClaim: false,
    adminEmailHint: '',
    recovery: {
      smtpOtpAvailable: false,
      hasRecoveryCodes: false,
    },
  });
  const [adminId, setAdminId] = useState('');
  const [passcode, setPasscode] = useState('');
  const [confirmPasscode, setConfirmPasscode] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [infoMsg, setInfoMsg] = useState('');
  const [showResetHelp, setShowResetHelp] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Owner-only Forgot Password state
  const [forgotMode, setForgotMode] = useState(false);
  const [recoveryMethod, setRecoveryMethod] = useState('recovery_code');
  const [otpRequested, setOtpRequested] = useState(false);
  const [recoveryCode, setRecoveryCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');

  useEffect(() => {
    let active = true;
    fetch('/api/admin/status')
      .then((res) => res.json())
      .then((data) => {
        if (active) {
          const rec = {
            smtpOtpAvailable: Boolean(data.recovery?.smtpOtpAvailable),
            hasRecoveryCodes: Boolean(data.recovery?.hasRecoveryCodes),
          };
          setAuthStatus({
            loading: false,
            configured: Boolean(data.configured),
            needsOwnerClaim: Boolean(data.needsOwnerClaim),
            adminEmailHint: data.adminEmailHint || '',
            recovery: rec,
          });
          if (!rec.hasRecoveryCodes && rec.smtpOtpAvailable) {
            setRecoveryMethod('otp');
          }
        }
      })
      .catch(() => {
        if (active) setAuthStatus((prev) => ({ ...prev, loading: false }));
      });
    return () => {
      active = false;
    };
  }, []);

  const enterForgotMode = () => {
    setErrorMsg('');
    setInfoMsg('');
    setOtpRequested(false);
    setRecoveryCode('');
    setNewPassword('');
    setConfirmNewPassword('');
    setShowResetHelp(false);
    setForgotMode(true);
  };

  const exitForgotMode = () => {
    setErrorMsg('');
    setInfoMsg('');
    setOtpRequested(false);
    setRecoveryCode('');
    setNewPassword('');
    setConfirmNewPassword('');
    setForgotMode(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');

    const trimmedId = adminId.trim();
    if (trimmedId.length < 3 || /\s/.test(trimmedId)) {
      setErrorMsg('Please enter your authorized Owner ID or Email.');
      return;
    }

    if (authStatus.needsOwnerClaim) {
      if (passcode.length < 8) {
        setErrorMsg('Password must be at least 8 characters long.');
        return;
      }
      if (passcode !== confirmPasscode) {
        setErrorMsg('Passwords do not match.');
        return;
      }
    } else if (!passcode) {
      setErrorMsg('Please enter your Password.');
      return;
    }

    setSubmitting(true);
    try {
      const endpoint = authStatus.needsOwnerClaim ? '/api/admin/setup' : '/api/admin/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          adminId: trimmedId,
          email: trimmedId,
          passcode,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success || !data.token) {
        throw new Error(data.error || 'Access denied. Only the authorized Owner may enter.');
      }
      onAuthenticated(data.token, data.adminId || data.adminEmail || trimmedId);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRequestOtp = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');

    const trimmedId = adminId.trim();
    if (trimmedId.length < 3 || /\s/.test(trimmedId)) {
      setErrorMsg('Please enter the registered Primary Owner Email.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/admin/forgot-password/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ adminId: trimmedId, email: trimmedId }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Unable to dispatch verification code.');
      }
      setOtpRequested(true);
      setInfoMsg(data.message || 'Verification code sent to the registered Owner email.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to send verification code.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotReset = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');

    const trimmedId = adminId.trim();
    if (trimmedId.length < 3 || /\s/.test(trimmedId)) {
      setErrorMsg('Please enter the registered Primary Owner Email or ID.');
      return;
    }
    if (!recoveryCode.trim()) {
      setErrorMsg(
        recoveryMethod === 'otp'
          ? 'Please enter the 6-digit OTP sent to your Owner email.'
          : 'Please enter one of your saved Personal Recovery Codes.'
      );
      return;
    }
    if (newPassword.length < 8) {
      setErrorMsg('New password must be at least 8 characters long.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setErrorMsg('New passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/admin/forgot-password/reset', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          adminId: trimmedId,
          email: trimmedId,
          method: recoveryMethod,
          code: recoveryCode.trim(),
          newPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success || !data.token) {
        throw new Error(data.error || 'Password reset failed. Only the Primary Owner can reset this account.');
      }
      onAuthenticated(data.token, data.adminId || data.adminEmail || trimmedId);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to reset Owner password.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#013320] via-[#024b30] to-[#045c3c] flex flex-col items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-emerald-900/10 p-6 sm:p-8 space-y-5">
        <div className="text-center space-y-2.5">
          <div className="inline-flex justify-center">
            <GlaLogo variant="green" />
          </div>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-[#024b30] bg-emerald-50 px-3 py-1 rounded-full">
            <Lock className="w-3.5 h-3.5 text-[#024b30]" />
            <span>{UNIVERSITY_CONFIG.shortName} Single-Owner CMS</span>
          </div>
          <h1 className="text-2xl font-extrabold font-heading text-gray-900">
            {authStatus.loading
              ? 'Loading Admin Portal...'
              : forgotMode
                ? 'Owner Password Recovery'
                : authStatus.needsOwnerClaim
                  ? 'Owner Access Setup'
                  : 'Owner & Admin Login'}
          </h1>
          <p className="text-xs text-gray-600 leading-relaxed">
            {forgotMode
              ? 'Strictly restricted: only the registered Primary Owner can verify identity and reset the CMS password.'
              : authStatus.needsOwnerClaim
                ? 'Initialize the Primary Owner password for this private CMS portal.'
                : 'Restricted access: only the Primary Owner or users explicitly approved by the Owner can sign in.'}
          </p>
        </div>

        {errorMsg && (
          <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl font-medium text-center">
            {errorMsg}
          </div>
        )}

        {infoMsg && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 text-[#024b30] text-xs rounded-xl font-medium text-center">
            {infoMsg}
          </div>
        )}

        {forgotMode ? (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl">
              <button
                type="button"
                onClick={() => {
                  setRecoveryMethod('recovery_code');
                  setErrorMsg('');
                  setInfoMsg('');
                }}
                className={`py-2 px-2.5 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
                  recoveryMethod === 'recovery_code'
                    ? 'bg-white text-[#024b30] shadow-xs'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Recovery Code
              </button>
              <button
                type="button"
                onClick={() => {
                  setRecoveryMethod('otp');
                  setErrorMsg('');
                  setInfoMsg('');
                }}
                className={`py-2 px-2.5 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
                  recoveryMethod === 'otp'
                    ? 'bg-white text-[#024b30] shadow-xs'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Email OTP
              </button>
            </div>

            {recoveryMethod === 'otp' && !otpRequested ? (
              <form onSubmit={handleRequestOtp} className="space-y-3.5">
                {!authStatus.recovery?.smtpOtpAvailable && (
                  <div className="p-3 bg-amber-50 border border-amber-200 text-amber-800 text-[11px] rounded-xl leading-relaxed">
                    Email OTP requires SMTP mail settings on the server. If SMTP is not configured, use your{' '}
                    <button
                      type="button"
                      onClick={() => setRecoveryMethod('recovery_code')}
                      className="font-bold underline cursor-pointer"
                    >
                      Personal Recovery Code
                    </button>{' '}
                    instead.
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    Primary Owner Email *
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      autoComplete="username"
                      value={adminId}
                      onChange={(e) => setAdminId(e.target.value)}
                      placeholder={authStatus.adminEmailHint ? `e.g. ${authStatus.adminEmailHint}` : 'Enter Primary Owner Email'}
                      className="w-full pl-9 pr-3.5 py-2.5 text-sm border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#024b30] outline-none"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting || !authStatus.recovery?.smtpOtpAvailable}
                  className="w-full py-3 bg-[#024b30] hover:bg-[#013824] disabled:opacity-50 text-white font-bold text-sm rounded-xl shadow cursor-pointer transition-colors flex items-center justify-center gap-2"
                >
                  <Mail className="w-4 h-4 text-[#f5b318]" />
                  <span>{submitting ? 'Sending OTP...' : 'Send 6-Digit Owner OTP'}</span>
                </button>
              </form>
            ) : (
              <form onSubmit={handleForgotReset} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    Primary Owner ID / Email *
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      minLength={3}
                      autoComplete="username"
                      value={adminId}
                      onChange={(e) => setAdminId(e.target.value)}
                      placeholder={authStatus.adminEmailHint ? `e.g. ${authStatus.adminEmailHint}` : 'Enter Primary Owner Email'}
                      className="w-full pl-9 pr-3.5 py-2.5 text-sm border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#024b30] outline-none"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-bold text-gray-700">
                      {recoveryMethod === 'otp' ? '6-Digit Email OTP *' : 'Personal Recovery Code *'}
                    </label>
                    {recoveryMethod === 'otp' && (
                      <button
                        type="button"
                        onClick={() => setOtpRequested(false)}
                        className="text-[11px] font-semibold text-[#024b30] hover:underline cursor-pointer"
                      >
                        Resend OTP
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <KeyRound className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      autoComplete="one-time-code"
                      value={recoveryCode}
                      onChange={(e) => setRecoveryCode(e.target.value)}
                      placeholder={recoveryMethod === 'otp' ? 'Enter 6-digit code' : 'GLA-XXXX-XXXX'}
                      className="w-full pl-9 pr-3.5 py-2.5 text-sm font-mono uppercase border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#024b30] outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    New Owner Password (min 8 chars) *
                  </label>
                  <div className="relative">
                    <KeyRound className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="password"
                      required
                      minLength={8}
                      autoComplete="new-password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Create new password"
                      className="w-full pl-9 pr-3.5 py-2.5 text-sm border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#024b30] outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    Confirm New Password *
                  </label>
                  <div className="relative">
                    <KeyRound className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="password"
                      required
                      minLength={8}
                      autoComplete="new-password"
                      value={confirmNewPassword}
                      onChange={(e) => setConfirmNewPassword(e.target.value)}
                      placeholder="Re-enter new password"
                      className="w-full pl-9 pr-3.5 py-2.5 text-sm border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#024b30] outline-none"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 bg-[#024b30] hover:bg-[#013824] disabled:opacity-60 text-white font-bold text-sm rounded-xl shadow cursor-pointer transition-colors flex items-center justify-center gap-2"
                >
                  <ShieldCheck className="w-4 h-4 text-[#f5b318]" />
                  <span>{submitting ? 'Verifying & Updating...' : 'Verify & Reset Owner Password'}</span>
                </button>
              </form>
            )}
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                Owner / Authorized ID or Email *
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  minLength={3}
                  autoComplete="username"
                  value={adminId}
                  onChange={(e) => setAdminId(e.target.value)}
                  placeholder={authStatus.adminEmailHint ? `e.g. ${authStatus.adminEmailHint}` : 'Enter your Owner Email or ID'}
                  className="w-full pl-9 pr-3.5 py-2.5 text-sm border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#024b30] outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                {authStatus.needsOwnerClaim ? 'Create Owner Password *' : 'Password *'}
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  minLength={authStatus.needsOwnerClaim ? 8 : 1}
                  autoComplete={authStatus.needsOwnerClaim ? 'new-password' : 'current-password'}
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full pl-9 pr-3.5 py-2.5 text-sm border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#024b30] outline-none"
                />
              </div>
            </div>

            {authStatus.needsOwnerClaim && (
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Confirm Password *</label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    minLength={8}
                    autoComplete="new-password"
                    value={confirmPasscode}
                    onChange={(e) => setConfirmPasscode(e.target.value)}
                    placeholder="Re-enter password"
                    className="w-full pl-9 pr-3.5 py-2.5 text-sm border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#024b30] outline-none"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting || authStatus.loading}
              className="w-full py-3 bg-[#024b30] hover:bg-[#013824] disabled:opacity-60 text-white font-bold text-sm rounded-xl shadow cursor-pointer transition-colors flex items-center justify-center gap-2"
            >
              <ShieldCheck className="w-4 h-4 text-[#f5b318]" />
              <span>
                {submitting
                  ? 'Verifying Access...'
                  : authStatus.needsOwnerClaim
                    ? 'Initialize Owner Access'
                    : 'Login to CMS'}
              </span>
            </button>
          </form>
        )}

        <div className="pt-2 border-t border-gray-100 flex items-center justify-between gap-2 text-xs">
          {forgotMode ? (
            <button
              type="button"
              onClick={exitForgotMode}
              className="inline-flex items-center gap-1 font-semibold text-[#024b30] hover:underline cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Login
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onNavigatePublic('/')}
              className="inline-flex items-center gap-1 font-semibold text-gray-600 hover:text-[#024b30] cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Website
            </button>
          )}

          <div className="flex items-center gap-3">
            {!forgotMode && !authStatus.needsOwnerClaim && !authStatus.loading && (
              <button
                type="button"
                onClick={enterForgotMode}
                className="font-semibold text-[#024b30] hover:underline cursor-pointer"
              >
                Forgot Owner Password?
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowResetHelp((v) => !v)}
              className="font-semibold text-gray-500 hover:text-[#024b30] hover:underline cursor-pointer"
            >
              Access Policy
            </button>
          </div>
        </div>

        {showResetHelp && (
          <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-[11px] text-gray-600 leading-relaxed">
            Public sign-up is permanently disabled. Only the Website Owner can sign in directly, reset their password using Owner Recovery Codes or Owner Email OTP, and grant or revoke access for other team members inside <strong>CMS Settings</strong>.
          </div>
        )}
      </div>
    </div>
  );
}
