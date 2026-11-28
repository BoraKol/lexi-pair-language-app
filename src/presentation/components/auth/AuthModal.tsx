import { useState, type FormEvent } from 'react';
import { Mail, X } from 'lucide-react';
import { toast } from 'sonner';
import { useEscapeKey } from '../../../application/hooks/useEscapeKey';
import { appServices } from '../../../application/services/appContainer';
import type { UiLang } from '../../../domain/types/language';
import { UI_COPY } from '../../i18n/uiCopy';
import { BrandIcon } from '../common/BrandIcon';

interface AuthModalProps {
  isOpen: boolean;
  uiLang: UiLang;
  onClose: () => void;
  onSuccessAuth: () => void;
  onEnterDemo: () => void;
}

function formatAuthError(error: unknown, uiLang: UiLang): string {
  const msg = error instanceof Error ? error.message : String(error);
  if (msg.includes('auth/invalid-credential') || msg.includes('auth/wrong-password')) {
    return uiLang === 'tr'
      ? 'E-posta veya şifre hatalı görünüyor.'
      : 'Email or password appears to be incorrect.';
  }
  if (msg.includes('auth/email-already-in-use')) {
    return uiLang === 'tr'
      ? 'Bu e-posta adresi zaten kayıtlı. Giriş yapmayı dene.'
      : 'This email is already registered. Try signing in instead.';
  }
  if (msg.includes('auth/operation-not-allowed')) {
    return uiLang === 'tr'
      ? 'E-posta ile giriş şu an kullanılamıyor; Google ile hızlıca devam edebilir veya misafir olarak deneyebilirsin.'
      : 'Email sign-in is currently unavailable; please continue with Google or explore as a guest.';
  }
  if (msg.includes('auth/popup-closed-by-user')) {
    return uiLang === 'tr' ? 'Giriş penceresi kapatıldı.' : 'Sign-in window was closed.';
  }
  if (msg.includes('FIREBASE_NOT_CONFIGURED')) {
    return uiLang === 'tr'
      ? 'Hesap girişi şu an hazır değil; misafir olarak hemen devam edebilirsin.'
      : 'Account sign-in is currently unavailable; you can continue right away as a guest.';
  }
  return uiLang === 'tr'
    ? 'Giriş sırasında bir sorun oluştu. Tekrar deneyebilir veya misafir olarak devam edebilirsin.'
    : 'Sign-in could not be completed. Please retry or continue as a guest.';
}

export function AuthModal({
  isOpen,
  uiLang,
  onClose,
  onSuccessAuth,
  onEnterDemo,
}: AuthModalProps) {
  const copy = UI_COPY[uiLang].auth;
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(false);

  useEscapeKey(isOpen, onClose);

  if (!isOpen) return null;

  const handleGoogle = async () => {
    setFormError('');
    if (!appServices.auth.isConfigured) {
      toast.info(
        uiLang === 'tr'
          ? 'Misafir çalışma alanı başlatılıyor.'
          : 'Opening guest study workspace.'
      );
      onEnterDemo();
      return;
    }

    setLoading(true);
    try {
      await appServices.auth.signInWithGoogle();
      toast.success(
        uiLang === 'tr' ? 'Google hesabınla giriş yapıldı.' : 'Signed in with Google.'
      );
      onSuccessAuth();
    } catch (err) {
      const readable = formatAuthError(err, uiLang);
      setFormError(readable);
      toast.error(readable);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError('');

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setFormError(
        uiLang === 'tr' ? 'Geçerli bir e-posta adresi gir.' : 'Please enter a valid email address.'
      );
      return;
    }
    if (password.length < 6) {
      setFormError(
        uiLang === 'tr'
          ? 'Şifre en az 6 karakter olmalıdır.'
          : 'Password must be at least 6 characters.'
      );
      return;
    }
    if (mode === 'signup' && name.trim().length < 2) {
      setFormError(
        uiLang === 'tr'
          ? 'Lütfen adını gir (en az 2 karakter).'
          : 'Please enter your name (min 2 characters).'
      );
      return;
    }

    setLoading(true);
    try {
      if (mode === 'signup') {
        await appServices.auth.registerWithEmail(name.trim(), trimmedEmail, password);
        toast.success(uiLang === 'tr' ? 'Hesabın oluşturuldu!' : 'Account created!');
      } else {
        await appServices.auth.signInWithEmail(trimmedEmail, password);
        toast.success(uiLang === 'tr' ? 'Hoş geldin!' : 'Welcome back!');
      }
      onSuccessAuth();
    } catch (err) {
      const readable = formatAuthError(err, uiLang);
      setFormError(readable);
      toast.error(readable);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#111827]/45 p-4 backdrop-blur-[2px]"
    >
      <div className="relative w-full max-w-md max-h-[90dvh] overflow-y-auto rounded-2xl border border-[#E7E5E0] bg-white p-6 sm:p-7">
        <button
          type="button"
          onClick={onClose}
          aria-label={uiLang === 'tr' ? 'Kapat' : 'Close'}
          className="absolute right-4 top-4 rounded-lg p-2 text-[#4B5563] hover:bg-[#FAF9F6] hover:text-[#111827] transition-colors cursor-pointer"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>

        <div className="mb-3 flex items-center gap-2.5">
          <BrandIcon size={32} className="h-8 w-8" />
          <span className="font-serif text-base font-bold tracking-tight text-[#111827]">LexiPair</span>
        </div>

        <h2 id="auth-modal-title" className="pr-8 font-serif text-2xl font-semibold text-[#111827]">
          {mode === 'login' ? copy.titleLogin : copy.titleSignup}
        </h2>
        <p className="mt-1.5 text-xs text-[#4B5563]">
          {uiLang === 'tr'
            ? 'İlerlemen, notların ve pratik odaların tüm cihazlarında güvenle saklanır.'
            : 'Keep your progress, notebook, and practice rooms synced across devices.'}
        </p>

        <button
          type="button"
          disabled={loading}
          onClick={handleGoogle}
          className="mt-5 flex min-h-[44px] w-full items-center justify-center gap-2.5 rounded-lg border border-[#E7E5E0] bg-[#FAF9F6] px-4 py-2.5 text-sm font-semibold text-[#111827] hover:border-[#0F766E] transition-colors disabled:opacity-60 cursor-pointer"
        >
          <span className="font-serif text-base font-bold text-[#0F766E]">G</span>
          <span>{copy.googleBtn}</span>
        </button>

        <div className="my-5 flex items-center gap-3 text-xs text-[#9CA3AF]">
          <div className="h-px flex-1 bg-[#E7E5E0]" />
          <span>{copy.orDivider}</span>
          <div className="h-px flex-1 bg-[#E7E5E0]" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5" noValidate>
          {mode === 'signup' && (
            <label className="block">
              <span className="text-xs font-semibold text-[#4B5563]">{copy.nameLabel}</span>
              <input
                type="text"
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={uiLang === 'tr' ? 'Örn. Deniz Kaya' : 'e.g. Alex Miller'}
                className="mt-1 w-full rounded-lg border border-[#E7E5E0] bg-[#FAF9F6] px-3 py-2.5 text-sm text-[#111827]"
              />
            </label>
          )}

          <label className="block">
            <span className="text-xs font-semibold text-[#4B5563]">{copy.emailLabel}</span>
            <input
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="mt-1 w-full rounded-lg border border-[#E7E5E0] bg-[#FAF9F6] px-3 py-2.5 text-sm text-[#111827]"
            />
          </label>

          <label className="block">
            <span className="text-xs font-semibold text-[#4B5563]">{copy.passwordLabel}</span>
            <input
              type="password"
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••"
              className="mt-1 w-full rounded-lg border border-[#E7E5E0] bg-[#FAF9F6] px-3 py-2.5 text-sm text-[#111827]"
            />
          </label>

          {formError && (
            <p role="alert" className="rounded-lg bg-[#FEF2F2] px-3 py-2 text-xs text-[#B91C1C]">
              {formError}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#0F766E] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#115E59] transition-colors disabled:opacity-60 cursor-pointer"
          >
            <Mail className="h-4 w-4" aria-hidden="true" />
            <span>{mode === 'login' ? copy.submitLogin : copy.submitSignup}</span>
          </button>
        </form>

        <div className="mt-5 flex flex-col gap-2.5 border-t border-[#E7E5E0] pt-4 text-center text-xs">
          <button
            type="button"
            onClick={() => {
              setMode(mode === 'login' ? 'signup' : 'login');
              setFormError('');
            }}
            className="font-medium text-[#0F766E] hover:underline cursor-pointer"
          >
            {mode === 'login' ? copy.switchToSignup : copy.switchToLogin}
          </button>
          <button
            type="button"
            onClick={onEnterDemo}
            className="font-medium text-[#4B5563] hover:text-[#111827] cursor-pointer"
          >
            {copy.continueDemo}
          </button>
        </div>
      </div>
    </div>
  );
}
