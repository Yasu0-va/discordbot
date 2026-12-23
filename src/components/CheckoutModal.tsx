import { useEffect, useMemo, useState } from 'react';
import { Check, CheckCircle2, Copy, ShieldCheck, X, ArrowUpRight } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { BotIdentity, DEFAULT_BOT_IDENTITY } from '../data/botData';

// ─────────────────────────────────────────────────────────────
// ✏️ ضع رابط PayPal.Me الخاص بك هنا (بدون / في النهاية)
// مثال: 'https://paypal.com'
// ─────────────────────────────────────────────────────────────
const PAYPAL_ME_URL = 'https://paypal.com';

interface InviteModalProps {
  isOpen: boolean;
  initialTier: 'core' | 'studio';
  botIdentity: BotIdentity;
  onClose: () => void;
  onCheckout?: (plan: 'monthly' | 'annual') => void;
}

type Plan = 'core' | 'monthly' | 'annual';

const PLAN_OPTIONS: Array<{ key: Plan; label: string }> = [
  { key: 'core', label: 'Core (Free)' },
  { key: 'monthly', label: 'Monthly ($2.99/mo)' },
  { key: 'annual', label: 'Annual ($25/yr)' },
];

const toPlan = (tier: 'core' | 'studio'): Plan => (tier === 'studio' ? 'annual' : 'core');

type PermissionPreset = 'moderator' | 'logging' | 'minimal';

const PRESET_PERMISSIONS: Record<
  PermissionPreset,
  { label: string; scopeBitmask: string; description: string }
> = {
  moderator: {
    label: 'Recommended Moderator',
    scopeBitmask: '1099511720966',
    description: 'Moderate Members (/timeout), Kick and Ban Members, Manage Messages (/clear, /warn), and Send Messages.',
  },
  logging: {
    label: 'Moderation & Basic Permissions',
    scopeBitmask: '1099511647234',
    description: 'Moderate Members, Kick Members, and Embed Links in your server channels.',
  },
  minimal: {
    label: 'Slash Commands Only',
    scopeBitmask: '2147485696',
    description: 'Application Commands and Send Messages only for basic testing.',
  },
};

const SERVER_TYPES = [
  'Gaming Server',
  'Community & Chat',
  'Store / Business',
  'Content Creator / Streamer',
  'Other',
];

const PAID_PLANS: Record<
  'monthly' | 'annual',
  { label: string; price: string; period: string; short: string; amount: string; note: string; badge?: string }
> = {
  monthly: {
    label: 'Monthly Plan',
    price: '$2.99',
    period: '/ month',
    short: '$2.99/mo',
    amount: '2.99',
    note: 'All 8 Premium security features, billed monthly.',
  },
  annual: {
    label: 'Annual Plan',
    price: '$25',
    period: '/ year',
    short: '$25/yr',
    amount: '25',
    note: 'All 8 Premium security features — saves about 30% vs. monthly.',
    badge: 'Save 30%',
  },
};

const STEPS = [
  { id: 1, label: 'Step 1', hint: 'Details' },
  { id: 2, label: 'Step 2', hint: 'Plan' },
  { id: 3, label: 'Step 3', hint: 'Payment' },
];

const EASE_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

function PayPalIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="currentColor">
      <path d="M7.076 21.337H2.47a.641.641 0 0 1-.633-.74L4.944.901C5.026.382 5.474 0 5.998 0h7.46c2.57 0 4.578.543 5.69 1.81 1.01 1.15 1.304 2.42 1.012 4.287-.023.143-.047.288-.077.437-.983 5.05-4.349 6.797-8.647 6.797h-2.19c-.524 0-.968.382-1.05.9l-1.12 7.106zm14.146-14.42a3.35 3.35 0 0 0-.607-.541c-.013.076-.026.175-.041.254-.93 4.778-4.005 7.201-9.138 7.201h-2.19a.563.563 0 0 0-.556.479l-1.187 7.527h-.506l-.24 1.516a.56.56 0 0 0 .554.647h3.882c.46 0 .85-.334.922-.788.06-.26.76-4.852.816-5.09a.932.932 0 0 1 .923-.788h.58c3.76 0 6.705-1.528 7.565-5.946.36-1.847.174-3.388-.777-4.471z" />
    </svg>
  );
}

export function InviteModal({ isOpen, initialTier, botIdentity, onClose }: InviteModalProps) {
  const [plan, setPlan] = useState<Plan>(toPlan(initialTier));
  const [preset, setPreset] = useState<PermissionPreset>('moderator');
  const [serverName, setServerName] = useState('');
  const [modules, setModules] = useState({
    moderation: true,
    warnings: true,
    slowmode: true,
  });
  const [copiedUrl, setCopiedUrl] = useState(false);

  // Checkout state (when Monthly or Annual is selected)
  const [step, setStep] = useState(1);
  const [username, setUsername] = useState('');
  const [serverId, setServerId] = useState('');
  const [serverType, setServerType] = useState('');
  const [paypalAccount, setPaypalAccount] = useState('');
  const [txId, setTxId] = useState('');
  const [paymentConfirmed, setPaymentConfirmed] = useState(false);
  const [copiedSummary, setCopiedSummary] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setPlan(toPlan(initialTier));
      setStep(1);
      setPaypalAccount('');
      setTxId('');
      setPaymentConfirmed(false);
      setCopiedSummary(false);
    }
  }, [initialTier, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  const inviteUrl = useMemo(() => {
    const bitmask = PRESET_PERMISSIONS[preset].scopeBitmask;
    const clientId = botIdentity.clientId.trim() || DEFAULT_BOT_IDENTITY.clientId;
    const url = new URL('https://discord.com');
    url.pathname = '/oauth2/authorize';
    url.searchParams.set('client_id', clientId);
    url.searchParams.set('permissions', bitmask);
    url.searchParams.set('scope', 'bot applications.commands');
    return url.toString();
  }, [preset, botIdentity.clientId]);

  const supportUrl = `https://${(botIdentity.supportInvite.trim() || DEFAULT_BOT_IDENTITY.supportInvite).replace(/^https?:\/\//, '')}`;

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(inviteUrl);
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 1800);
    } catch {
      setCopiedUrl(false);
    }
  };

  // Checkout calculations
  const paidPlanKey: 'monthly' | 'annual' = plan === 'monthly' ? 'monthly' : 'annual';
  const selectedPaid = PAID_PLANS[paidPlanKey];
  const cleanUsername = username.trim().replace(/^@/, '');
  const cleanServerId = serverId.trim();
  const serverIdValid = /^\d{17,20}$/.test(cleanServerId);
  const step1Valid = cleanUsername.length >= 2 && serverIdValid && serverType !== '';

  const cleanPaypalAccount = paypalAccount.trim();
  const cleanTxId = txId.trim();
  const proofValid = cleanPaypalAccount.length >= 3 && cleanTxId.length >= 6;

  const paypalUrl = PAYPAL_ME_URL.includes('YOUR_')
    ? 'https://paypal.com'
    : `${PAYPAL_ME_URL}/${selectedPaid.amount}USD`;

  const summaryText = useMemo(
    () =>
      [
        `💎 ${botIdentity.name} Premium Order`,
        `Discord Username: ${cleanUsername}`,
        `Server ID: ${cleanServerId}`,
        `Server Type: ${serverType}`,
        `Plan: ${selectedPaid.short}`,
        `PayPal Email / Name: ${cleanPaypalAccount}`,
        `PayPal Transaction ID: ${cleanTxId}`,
        `Screenshot Proof: Attached in ticket`,
      ].join('\n'),
    [botIdentity.name, cleanUsername, cleanServerId, serverType, selectedPaid, cleanPaypalAccount, cleanTxId]
  );

  const handleCopySummary = async () => {
    try {
      await navigator.clipboard.writeText(summaryText);
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 1800);
    } catch {
      setCopiedSummary(false);
    }
  };

  const inputClass =
    'w-full px-3.5 py-2.5 text-sm bg-[#050505] border border-white/18 text-white placeholder:text-neutral-600 focus:outline-none focus:border-white transition-colors';

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="invite-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 10 }}
            transition={{ duration: 0.2, ease: EASE_EXPO }}
            className="w-full max-w-xl bg-[#0A0A0C] border border-white/25 text-white p-6 sm:p-8 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 pb-5 border-b border-white/12">
              <div>
                <p className="text-xs text-neutral-400">
                  {plan === 'core' ? 'Discord OAuth2 Setup' : 'Secure Premium Checkout'}
                </p>
                <h2 id="invite-modal-title" className="text-2xl font-bold text-white mt-1">
                  {plan === 'core'
                    ? `Add ${botIdentity.name} to your server`
                    : `Get ${botIdentity.name} Premium`}
                </h2>
              </div>
              <button
                type="button"
                aria-label="Close dialog"
                onClick={onClose}
                className="w-10 h-10 inline-flex items-center justify-center border border-white/20 text-white hover:bg-white hover:text-black transition-colors cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-6 space-y-6">
              {/* Top Plan Switcher (Always visible) */}
              <div>
                <span className="block text-xs font-medium text-neutral-400 mb-2">
                  Selected plan
                </span>
                <div className="grid grid-cols-3 border border-white/18 bg-[#050505] p-1 gap-1">
                  {PLAN_OPTIONS.map((option) => (
                    <button
                      key={option.key}
                      type="button"
                      aria-pressed={plan === option.key}
                      onClick={() => {
                        setPlan(option.key);
                        setPaymentConfirmed(false);
                      }}
                      className={`py-2 px-2 text-xs font-semibold transition-colors cursor-pointer ${
                        plan === option.key ? 'bg-white text-black' : 'text-neutral-300 hover:text-white'
                      }`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* VIEW 1: CORE (FREE) */}
              {plan === 'core' && (
                <>
                  <label className="block">
                    <span className="block text-xs font-medium text-neutral-400 mb-2">
                      Server name (optional)
                    </span>
                    <input
                      type="text"
                      value={serverName}
                      onChange={(e) => setServerName(e.target.value)}
                      placeholder="e.g. My Community Server"
                      className={inputClass}
                    />
                  </label>

                  <div>
                    <span className="block text-xs font-medium text-neutral-400 mb-2">
                      Permission scope preset
                    </span>
                    <div className="space-y-2">
                      {(Object.keys(PRESET_PERMISSIONS) as PermissionPreset[]).map((key) => {
                        const item = PRESET_PERMISSIONS[key];
                        const active = preset === key;
                        return (
                          <button
                            key={key}
                            type="button"
                            onClick={() => setPreset(key)}
                            className={`w-full text-left p-3.5 border transition-colors cursor-pointer ${
                              active
                                ? 'border-white bg-white/10 text-white'
                                : 'border-white/12 bg-[#050505] text-neutral-300 hover:border-white/35'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-sm font-semibold">{item.label}</span>
                              <span className="font-[family-name:var(--font-mono)] text-xs text-neutral-400">
                                bitmask {item.scopeBitmask}
                              </span>
                            </div>
                            <p className="mt-1 text-xs text-neutral-400">{item.description}</p>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <span className="block text-xs font-medium text-neutral-400 mb-2">
                      Free tools included on join
                    </span>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { key: 'moderation' as const, label: '/kick, /ban, /timeout' },
                        { key: 'warnings' as const, label: '/warn & Auto-Punish' },
                        { key: 'slowmode' as const, label: '/clear & /slowmode' },
                      ].map((mod) => {
                        const enabled = modules[mod.key];
                        return (
                          <button
                            key={mod.key}
                            type="button"
                            onClick={() => setModules((prev) => ({ ...prev, [mod.key]: !prev[mod.key] }))}
                            className={`py-2.5 px-3 text-xs font-medium border transition-colors cursor-pointer flex items-center justify-center gap-1.5 ${
                              enabled
                                ? 'border-white bg-white text-black'
                                : 'border-white/15 bg-[#050505] text-neutral-300'
                            }`}
                          >
                            {enabled && <Check className="w-3.5 h-3.5" />}
                            <span>{mod.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="border border-white/15 bg-[#050505] p-4 space-y-2">
                    <span className="block text-xs text-neutral-400">Scoped OAuth2 authorize URL</span>
                    <code className="block font-[family-name:var(--font-mono)] text-xs text-neutral-300 break-all">
                      {inviteUrl}
                    </code>
                  </div>

                  <div className="space-y-3 pt-2">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <a
                        href={inviteUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-2 px-6 py-2.5 text-sm font-semibold bg-white text-black hover:bg-neutral-200 transition-colors min-h-[44px]"
                      >
                        <span>Add to Discord</span>
                        <ArrowUpRight className="w-4 h-4" />
                      </a>
                      <a
                        href={supportUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-2 px-6 py-2.5 text-sm font-semibold border border-white/25 text-white hover:border-white transition-colors min-h-[44px]"
                      >
                        <span>Join Support Server</span>
                        <ArrowUpRight className="w-4 h-4" />
                      </a>
                    </div>
                    <button
                      type="button"
                      onClick={handleCopyUrl}
                      className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 text-xs font-medium text-white hover:underline cursor-pointer"
                    >
                      {copiedUrl ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedUrl ? 'Copied link' : 'Copy OAuth2 Invite Link'}</span>
                    </button>
                  </div>
                </>
              )}

              {/* VIEW 2: MONTHLY OR ANNUAL (3-STEP CHECKOUT) */}
              {plan !== 'core' && (
                <>
                  {/* 3 Steps Progress Bar */}
                  <ol className="flex items-start pt-1" aria-label="Checkout progress">
                    {STEPS.map((s, i) => {
                      const done = step > s.id || (s.id === 3 && paymentConfirmed);
                      const current = step === s.id && !paymentConfirmed;
                      return (
                        <li
                          key={s.id}
                          aria-current={current ? 'step' : undefined}
                          className={`flex items-start ${i < STEPS.length - 1 ? 'flex-1' : ''}`}
                        >
                          <div className="flex flex-col items-center gap-1.5 w-16 shrink-0">
                            <span
                              className={`w-9 h-9 rounded-full inline-flex items-center justify-center text-sm font-semibold border transition-colors duration-200 ${
                                done
                                  ? 'bg-white text-black border-white'
                                  : current
                                  ? 'border-white text-white'
                                  : 'border-white/25 text-neutral-500'
                              }`}
                            >
                              {done ? <Check className="w-4 h-4" aria-label="completed" /> : s.id}
                            </span>
                            <span
                              className={`text-xs font-medium ${
                                done || current ? 'text-white' : 'text-neutral-500'
                              }`}
                            >
                              {s.label}
                            </span>
                            <span className="text-[11px] text-neutral-500 -mt-1">{s.hint}</span>
                          </div>
                          {i < STEPS.length - 1 && (
                            <span
                              aria-hidden="true"
                              className={`flex-1 h-px mt-[18px] transition-colors duration-200 ${
                                done ? 'bg-white' : 'bg-white/20'
                              }`}
                            />
                          )}
                        </li>
                      );
                    })}
                  </ol>

                  <div className="pt-5 border-t border-white/12">
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.div
                        key={`${step}-${paymentConfirmed}`}
                        initial={{ opacity: 0, x: 12 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -12 }}
                        transition={{ duration: 0.16, ease: EASE_EXPO }}
                      >
                        {step === 1 && (
                          <div className="space-y-5">
                            <label className="block">
                              <span className="block text-xs font-medium text-neutral-400 mb-2">
                                Discord Username
                              </span>
                              <input
                                type="text"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                placeholder="e.g. yasu"
                                autoComplete="off"
                                className={inputClass}
                              />
                            </label>

                            <label className="block">
                              <span className="block text-xs font-medium text-neutral-400 mb-2">
                                Server ID
                              </span>
                              <input
                                type="text"
                                inputMode="numeric"
                                value={serverId}
                                onChange={(e) => setServerId(e.target.value)}
                                placeholder="e.g. 123456789012345678"
                                autoComplete="off"
                                aria-invalid={cleanServerId !== '' && !serverIdValid}
                                className={inputClass}
                              />
                              <span
                                className={`block mt-1.5 text-xs ${
                                  cleanServerId !== '' && !serverIdValid
                                    ? 'text-red-300'
                                    : 'text-neutral-500'
                                }`}
                              >
                                {cleanServerId !== '' && !serverIdValid
                                  ? 'Server ID must be 17–20 digits.'
                                  : 'Discord → Settings → Advanced → Developer Mode, then right-click your server → Copy Server ID.'}
                              </span>
                            </label>

                            <label className="block">
                              <span className="block text-xs font-medium text-neutral-400 mb-2">
                                Type of Discord Server
                              </span>
                              <select
                                value={serverType}
                                onChange={(e) => setServerType(e.target.value)}
                                className={`${inputClass} [color-scheme:dark] cursor-pointer`}
                              >
                                <option value="" disabled>
                                  Select a server type
                                </option>
                                {SERVER_TYPES.map((t) => (
                                  <option key={t} value={t}>
                                    {t}
                                  </option>
                                ))}
                              </select>
                            </label>
                          </div>
                        )}

                        {step === 2 && (
                          <div
                            role="radiogroup"
                            aria-label="Choose a plan"
                            className="grid grid-cols-1 sm:grid-cols-2 gap-3"
                          >
                            {(['monthly', 'annual'] as const).map((key) => {
                              const p = PAID_PLANS[key];
                              const active = paidPlanKey === key;
                              return (
                                <button
                                  key={key}
                                  type="button"
                                  role="radio"
                                  aria-checked={active}
                                  onClick={() => setPlan(key)}
                                  className={`text-left p-5 border transition-colors cursor-pointer flex flex-col gap-3 ${
                                    active
                                      ? 'bg-white text-black border-white'
                                      : 'bg-[#050505] text-white border-white/20 hover:border-white/50'
                                  }`}
                                >
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="text-sm font-semibold">{p.label}</span>
                                    {p.badge && (
                                      <span
                                        className={`text-[11px] font-semibold px-2 py-0.5 ${
                                          active ? 'bg-black text-white' : 'bg-white text-black'
                                        }`}
                                      >
                                        {p.badge}
                                      </span>
                                    )}
                                  </div>
                                  <div className="flex items-baseline gap-1.5">
                                    <span className="font-[family-name:var(--font-display)] text-3xl font-bold tabular-nums">
                                      {p.price}
                                    </span>
                                    <span className={`text-xs ${active ? 'text-neutral-700' : 'text-neutral-400'}`}>
                                      {p.period}
                                    </span>
                                  </div>
                                  <p className={`text-xs leading-relaxed ${active ? 'text-neutral-700' : 'text-neutral-400'}`}>
                                    {p.note}
                                  </p>
                                </button>
                              );
                            })}
                          </div>
                        )}

                        {step === 3 && !paymentConfirmed && (
                          <div className="space-y-5">
                            <dl className="border border-white/15 bg-[#050505] divide-y divide-white/10 text-sm">
                              {[
                                ['Discord Username', cleanUsername],
                                ['Server ID', cleanServerId],
                                ['Server type', serverType],
                                ['Plan', `${selectedPaid.label} — ${selectedPaid.price} ${selectedPaid.period}`],
                              ].map(([k, v]) => (
                                <div key={k} className="flex items-start justify-between gap-4 px-4 py-3">
                                  <dt className="text-neutral-400 shrink-0">{k}</dt>
                                  <dd className="text-white text-right break-all">{v}</dd>
                                </div>
                              ))}
                            </dl>

                            <div className="border border-white/30 bg-white/5 p-4 text-sm leading-relaxed space-y-1.5">
                              <p className="font-semibold text-white">
                                1. Pay on PayPal & Take a Screenshot
                              </p>
                              <p className="text-neutral-300 text-xs leading-relaxed">
                                Click the PayPal button below to pay{' '}
                                <strong className="text-white">{selectedPaid.price}</strong> on PayPal’s
                                official page (include Server ID{' '}
                                <code className="font-[family-name:var(--font-mono)] text-white">
                                  {cleanServerId}
                                </code>{' '}
                                in the note), then <strong className="text-white">take a screenshot</strong>{' '}
                                of your completed receipt.
                              </p>
                            </div>

                            <a
                              href={paypalUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="w-full inline-flex items-center justify-center gap-2.5 px-6 py-3 text-sm font-semibold bg-[#FFC439] text-[#111] hover:brightness-95 transition min-h-[48px]"
                            >
                              <PayPalIcon className="w-5 h-5 text-[#003087]" />
                              <span>Pay {selectedPaid.price} with PayPal</span>
                              <ArrowUpRight className="w-4 h-4" />
                            </a>

                            <div className="space-y-4 border-t border-white/12 pt-5">
                              <p className="text-xs font-medium text-neutral-300">
                                2. Confirm your payment details below to unlock your Discord links:
                              </p>
                              <label className="block">
                                <span className="block text-xs font-medium text-neutral-400 mb-2">
                                  Your PayPal Email or Account Name
                                </span>
                                <input
                                  type="text"
                                  value={paypalAccount}
                                  onChange={(e) => setPaypalAccount(e.target.value)}
                                  placeholder="e.g. name@email.com"
                                  autoComplete="off"
                                  className={inputClass}
                                />
                              </label>
                              <label className="block">
                                <span className="block text-xs font-medium text-neutral-400 mb-2">
                                  PayPal Transaction ID
                                </span>
                                <input
                                  type="text"
                                  value={txId}
                                  onChange={(e) => setTxId(e.target.value)}
                                  placeholder="e.g. 5TY05013RG002845M"
                                  autoComplete="off"
                                  className={`${inputClass} font-[family-name:var(--font-mono)]`}
                                />
                                <span className="block mt-1.5 text-xs text-neutral-500">
                                  Found on your PayPal receipt screenshot or Activity page.
                                </span>
                              </label>

                              <button
                                type="button"
                                disabled={!proofValid}
                                onClick={() => setPaymentConfirmed(true)}
                                className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold bg-white text-black hover:bg-neutral-200 transition-colors cursor-pointer min-h-[46px] disabled:opacity-35 disabled:cursor-not-allowed disabled:hover:bg-white"
                              >
                                <Check className="w-4 h-4" />
                                <span>I Have Paid — Confirm & Show My Links</span>
                              </button>
                            </div>

                            <p className="flex items-start gap-2 text-xs text-neutral-500 leading-relaxed">
                              <ShieldCheck className="w-4 h-4 shrink-0 mt-px" />
                              <span>
                                You’ll pay on PayPal’s own secure page — card details are never entered
                                or stored on this site.
                              </span>
                            </p>
                          </div>
                        )}

                        {step === 3 && paymentConfirmed && (
                          <div className="space-y-5">
                            <div className="border border-emerald-400/40 bg-emerald-500/10 p-4 space-y-1.5">
                              <div className="flex items-center gap-2 text-emerald-300 font-semibold text-sm">
                                <CheckCircle2 className="w-5 h-5 shrink-0" />
                                <span>Payment Confirmed — Complete Your 2 Final Steps!</span>
                              </div>
                              <p className="text-xs text-neutral-200 leading-relaxed">
                                Copy your order summary below, join our Support Server, and send both the{' '}
                                <strong>order summary</strong> and your{' '}
                                <strong>PayPal payment screenshot</strong> in a ticket so we activate
                                Premium on Server ID{' '}
                                <code className="font-[family-name:var(--font-mono)] text-white">
                                  {cleanServerId}
                                </code>
                                .
                              </p>
                            </div>

                            <div className="border border-white/15 bg-[#050505] p-4 space-y-3">
                              <div className="flex items-center justify-between">
                                <span className="text-xs font-medium text-neutral-400">Your Verified Order Summary</span>
                                <button
                                  type="button"
                                  onClick={handleCopySummary}
                                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-white hover:underline cursor-pointer"
                                >
                                  {copiedSummary ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                                  <span>{copiedSummary ? 'Copied!' : 'Copy Summary'}</span>
                                </button>
                              </div>
                              <pre className="font-[family-name:var(--font-mono)] text-xs text-neutral-200 whitespace-pre-wrap break-all">
                                {summaryText}
                              </pre>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                              <a
                                href={supportUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold bg-white text-black hover:bg-neutral-200 transition-colors min-h-[46px]"
                              >
                                <span>1. Open Support Server</span>
                                <ArrowUpRight className="w-4 h-4" />
                              </a>
                              <a
                                href={inviteUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold border border-white text-white hover:bg-white hover:text-black transition-colors min-h-[46px]"
                              >
                                <span>2. Add {botIdentity.name} to Server</span>
                                <ArrowUpRight className="w-4 h-4" />
                              </a>
                            </div>
                          </div>
                        )}
                      </motion.div>
                    </AnimatePresence>
                  </div>

                  {/* Checkout Navigation Footer */}
                  <div className="mt-6 flex items-center justify-between gap-3">
                    {step > 1 ? (
                      <button
                        type="button"
                        onClick={() => {
                          if (paymentConfirmed) {
                            setPaymentConfirmed(false);
                          } else {
                            setStep((s) => s - 1);
                          }
                        }}
                        className="px-5 py-2.5 text-sm font-medium border border-white/25 text-white hover:border-white transition-colors cursor-pointer min-h-[44px]"
                      >
                        Back
                      </button>
                    ) : (
                      <span />
                    )}
                    {step < 3 ? (
                      <button
                        type="button"
                        disabled={step === 1 && !step1Valid}
                        onClick={() => setStep((s) => s + 1)}
                        className="px-8 py-2.5 text-sm font-semibold bg-white text-black hover:bg-neutral-200 transition-colors cursor-pointer min-h-[44px] disabled:opacity-35 disabled:cursor-not-allowed disabled:hover:bg-white"
                      >
                        Next
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={onClose}
                        className="px-6 py-2.5 text-sm font-medium text-neutral-400 hover:text-white transition-colors cursor-pointer min-h-[44px]"
                      >
                        Close
                      </button>
                    )}
                  </div>
                </>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
