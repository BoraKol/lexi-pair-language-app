import { useState, type FormEvent } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Eye, EyeOff, Loader2, Mail, X } from 'lucide-react';
import { toast } from 'sonner';
import { useEscapeKey } from '../../../application/hooks/useEscapeKey';
import { appServices } from '../../../application/services/appContainer';
import { EASE_OUT_EXPO } from '../../../domain/constants/language';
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

function GoogleMark() {
  return (
    <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h6.44a5.5 5.5 0 0 1-2.39 3.61v3h3.87c2.26-2.08 3.57-5.15 3.57-8.64Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.87-3c-1.07.72-2.45 1.14-4.06 1.14-3.12 0-5.77-2.11-6.72-4.95H1.28v3.1A12 12 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.28A7.2 7.2 0 0 1 4.9 12c0-.79.14-1.56.38-2.28v-3.1H1.28A12 12 0 0 0 0 12c0 1.94.46 3.77 1.28 5.38l4-3.1Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.77c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.28 6.62l4 3.1C6.23 6.88 8.88 4.77 12 4.77Z"
      />
    </svg>
  );
}

function AuthModalDialog({
  uiLang,
  onClose,
  onSuccessAuth,
  onEnterDemo,
}: Omit<AuthModalProps, 'isOpen'>) {
  const copy = UI_COPY[uiLang].auth;
  const reducedMotion = useReducedMotion();
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(false);

  useEscapeKey(true, onClose);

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
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: reducedMotion ? 0.01 : 0.18 }}
        onClick={onClose}
        className="fixed inset-0 bg-[#111827]/45 backdrop-blur-[3px]"
        aria-hidden="true"
      />

      <motion.div
        initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 12, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.985 }}
        transition={{ duration: reducedMotion ? 0.01 : 0.24, ease: [...EASE_OUT_EXPO] }}
        className="studio-scroll relative z-10 w-full max-w-md max-h-[90dvh] overflow-y-auto rounded-2xl border border-[#E7E5E0] bg-white p-6 sm:p-7 shadow-2xl"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label={uiLang === 'tr' ? 'Kapat' : 'Close'}
          className="absolute right-4 top-4 rounded-lg p-2 text-[#4B5563] hover:bg-[#FAF9F6] hover:text-[#111827] transition-colors cursor-pointer"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>

        <div className="mb-4 flex items-center gap-2.5">
          <BrandIcon size={32} className="h-8 w-8" />
          <span className="font-serif text-base font-bold tracking-tight text-[#111827]">
            LexiPair
          </span>
        </div>

        <h2 id="auth-modal-title" className="pr-8 font-serif text-2xl font-semibold text-[#111827]">
          {mode === 'login' ? copy.titleLogin : copy.titleSignup}
        </h2>
        <p className="mt-1.5 text-xs leading-relaxed text-[#4B5563]">
          {uiLang === 'tr'
            ? 'İlerlemen, notların ve pratik odaların tüm cihazlarında güvenle saklanır.'
            : 'Keep your progress, notebook, and practice rooms synced across devices.'}
        </p>

        {/* Mode Segmented Switcher */}
        <div
          role="tablist"
          aria-label={uiLang === 'tr' ? 'Hesap modu' : 'Account mode'}
          className="mt-5 grid grid-cols-2 gap-1 rounded-xl border border-[#E7E5E0] bg-[#FAF9F6] p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'login'}
            onClick={() => {
              setMode('login');
              setFormError('');
            }}
            className={`min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
              mode === 'login'
                ? 'bg-white text-[#111827] shadow-xs'
                : 'text-[#4B5563] hover:text-[#111827]'
            }`}
          >
            {copy.submitLogin}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'signup'}
            onClick={() => {
              setMode('signup');
              setFormError('');
            }}
            className={`min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
              mode === 'signup'
                ? 'bg-white text-[#111827] shadow-xs'
                : 'text-[#4B5563] hover:text-[#111827]'
            }`}
          >
            {copy.submitSignup}
          </button>
        </div>

        <button
          type="button"
          disabled={loading}
          onClick={handleGoogle}
          className="mt-4 flex min-h-[44px] w-full items-center justify-center gap-2.5 rounded-xl border border-[#E7E5E0] bg-[#FAF9F6] px-4 py-2.5 text-sm font-semibold text-[#111827] hover:border-[#0F766E] hover:bg-white transition-colors disabled:opacity-60 cursor-pointer"
        >
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin text-[#0F766E]" aria-hidden="true" />
          ) : (
            <GoogleMark />
          )}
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
                className="mt-1 w-full rounded-xl border border-[#E7E5E0] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#111827] focus:border-[#0F766E] transition-colors"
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
              className="mt-1 w-full rounded-xl border border-[#E7E5E0] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#111827] focus:border-[#0F766E] transition-colors"
            />
          </label>

          <label className="block">
            <span className="text-xs font-semibold text-[#4B5563]">{copy.passwordLabel}</span>
            <div className="relative mt-1">
              <input
                type={showPassword ? 'text' : 'password'}
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••"
                className="w-full rounded-xl border border-[#E7E5E0] bg-[#FAF9F6] py-2.5 pl-3.5 pr-10 text-sm text-[#111827] focus:border-[#0F766E] transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={
                  showPassword
                    ? uiLang === 'tr'
                      ? 'Şifreyi gizle'
                      : 'Hide password'
                    : uiLang === 'tr'
                      ? 'Şifreyi göster'
                      : 'Show password'
                }
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-[#6B7280] hover:text-[#111827] transition-colors cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </label>

          {formError && (
            <p
              role="alert"
              className="rounded-xl border border-[#B91C1C]/20 bg-[#FEF2F2] px-3.5 py-2.5 text-xs font-medium text-[#B91C1C]"
            >
              {formError}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#0F766E] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#115E59] transition-colors disabled:opacity-60 cursor-pointer"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Mail className="h-4 w-4" aria-hidden="true" />
            )}
            <span>{mode === 'login' ? copy.submitLogin : copy.submitSignup}</span>
          </button>
        </form>

        <div className="mt-5 border-t border-[#E7E5E0] pt-4 text-center">
          <button
            type="button"
            onClick={onEnterDemo}
            className="text-xs font-semibold text-[#4B5563] hover:text-[#0F766E] transition-colors cursor-pointer"
          >
            {copy.continueDemo}
          </button>
        </div>
      </motion.div>
    </div>
  );
}

export function AuthModal({ isOpen, ...rest }: AuthModalProps) {
  return <AnimatePresence>{isOpen && <AuthModalDialog {...rest} />}</AnimatePresence>;
}
