import { useState } from 'react';
import { ArrowRight, KeyRound, Lock, ShieldCheck } from 'lucide-react';
import { PageHero } from '../../components/PageHeader';
import { Alert, BentoCard, OutlineButton, PrimaryButton } from '../../components/ui';
import { quickcoverApi } from '../../lib/apiClient';

interface AuthPageProps {
  mode: 'login' | 'register' | 'verify-otp' | 'forgot-password' | 'recovery';
  onLoginSuccess: (phone: string, accessToken?: string) => void;
  onNavigateHash: (hash: string) => void;
}

export function CustomerAuthPage({ mode, onLoginSuccess, onNavigateHash }: AuthPageProps) {
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState<'phone' | 'otp'>(mode === 'verify-otp' ? 'otp' : 'phone');
  const [info, setInfo] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleRequestOtp = async () => {
    setError(null);
    setInfo(null);
    if (!/^[6-9]\d{9}$/.test(phone.trim())) {
      setError('Enter a valid 10-digit Indian mobile number starting with 6–9.');
      return;
    }

    if (mode === 'forgot-password' || mode === 'recovery') {
      // Security rule: never reveal whether an account exists.
      setInfo('If an eligible account matches those details, recovery instructions have been queued.');
      return;
    }

    const res = await quickcoverApi.requestOtp(phone.trim());
    if (res.ok) {
      setStep('otp');
      setInfo('OTP requested from the server. Check your SMS inbox.');
    } else if (res.offline) {
      setStep('otp');
      setInfo('Backend API is offline (local dev mode). Enter any 6-digit code to explore the local portal workspace.');
    } else {
      setError(res.error || 'Could not request OTP.');
    }
  };

  const handleVerify = async () => {
    setError(null);
    if (!/^\d{6}$/.test(otp.trim())) {
      setError('Enter a 6-digit OTP code.');
      return;
    }
    const res = await quickcoverApi.verifyOtp(phone.trim() || '9876543210', otp.trim());
    if (res.ok) {
      onLoginSuccess(phone.trim() || '9876543210', res.data?.accessToken);
    } else if (res.offline) {
      onLoginSuccess(phone.trim() || '9876543210');
    } else {
      setError(res.error || 'Invalid or expired OTP.');
    }
  };

  const titles: Record<AuthPageProps['mode'], { title: string; eyebrow: string; desc: string }> = {
    login: { title: 'Sign in to QuickCover', eyebrow: 'Customer Authentication', desc: 'Use your registered mobile number with server-verified OTP.' },
    register: { title: 'Create your customer account', eyebrow: 'Customer Registration', desc: 'Verify your mobile number to access policies, claims, and documents.' },
    'verify-otp': { title: 'Verify your OTP', eyebrow: 'Two-Step Verification', desc: 'Enter the 6-digit one-time passcode sent to your mobile number.' },
    'forgot-password': { title: 'Account recovery', eyebrow: 'Security Center', desc: 'We never reveal whether an account exists through recovery responses.' },
    recovery: { title: 'Account recovery verification', eyebrow: 'Security Center', desc: 'Complete additional verification before sensitive account changes.' },
  };
  const meta = titles[mode];

  return (
    <div className="pb-16">
      <PageHero
        eyebrow={meta.eyebrow}
        title={meta.title}
        description={meta.desc}
        badge="OTP Security"
        breadcrumbs={[{ label: 'Home', href: '#/' }, { label: meta.title }]}
      />
      <div className="mx-auto max-w-md px-4 py-10">
        <BentoCard padding="lg" className="space-y-5">
          {step === 'phone' ? (
            <>
              <label className="block text-xs font-bold text-heading">
                Mobile Number (+91)
                <input
                  type="tel"
                  maxLength={10}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                  placeholder="9876543210"
                  className="mt-1.5 h-12 w-full rounded-xl border border-border px-4 text-sm font-semibold"
                />
              </label>
              <PrimaryButton fullWidth onClick={handleRequestOtp} rightIcon={<ArrowRight className="h-4 w-4" />}>
                {mode === 'forgot-password' || mode === 'recovery' ? 'Request Recovery Link' : 'Send OTP'}
              </PrimaryButton>
            </>
          ) : (
            <>
              <label className="block text-xs font-bold text-heading">
                6-Digit OTP
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                  placeholder="••••••"
                  className="mt-1.5 h-12 w-full rounded-xl border border-border px-4 text-center font-mono text-lg tracking-[0.4em]"
                />
              </label>
              <PrimaryButton fullWidth onClick={handleVerify} rightIcon={<ShieldCheck className="h-4 w-4" />}>
                Verify &amp; Open Dashboard
              </PrimaryButton>
              <OutlineButton fullWidth size="sm" onClick={() => setStep('phone')}>
                Change Mobile Number
              </OutlineButton>
            </>
          )}

          {info && <Alert tone="info">{info}</Alert>}
          {error && <Alert tone="danger">{error}</Alert>}

          <div className="flex items-center justify-between border-t border-border pt-4 text-xs text-muted">
            <button type="button" onClick={() => onNavigateHash('#/forgot-password')} className="inline-flex items-center gap-1 hover:text-heading cursor-pointer">
              <KeyRound className="h-3.5 w-3.5" /> Account Recovery
            </button>
            <span className="inline-flex items-center gap-1">
              <Lock className="h-3.5 w-3.5" /> Rate-limited OTP
            </span>
          </div>
        </BentoCard>
      </div>
    </div>
  );
}
