import { useEffect, useMemo, useState } from 'react';
import { Check, Copy, X, ArrowUpRight } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { BotIdentity, DEFAULT_BOT_IDENTITY } from '../data/botData';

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
    description: 'Moderate Members (/timeout), Kick and Ban Members, Manage Messages (/antispam), and Send Messages (/set_logs).',
  },
  logging: {
    label: 'Moderation & Logs Only',
    scopeBitmask: '1099511647234',
    description: 'Moderate Members, Kick Members, and Embed Links in your configured /set_logs channel.',
  },
  minimal: {
    label: 'Slash Commands Only',
    scopeBitmask: '2147485696',
    description: 'Application Commands and Send Messages only for basic testing.',
  },
};

const EASE_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function InviteModal({ isOpen, initialTier, botIdentity, onClose, onCheckout }: InviteModalProps) {
  const [plan, setPlan] = useState<Plan>(toPlan(initialTier));
  const [preset, setPreset] = useState<PermissionPreset>('moderator');
  const [serverName, setServerName] = useState('');
  const [modules, setModules] = useState({
    moderation: true,
    antispam: true,
    logs: true,
  });
  const [copiedUrl, setCopiedUrl] = useState(false);

  useEffect(() => {
    setPlan(toPlan(initialTier));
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
    return `https://discord.com/oauth2/authorize?client_id=${encodeURIComponent(clientId)}&permissions=${bitmask}&scope=bot%20applications.commands`;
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
            <div className="flex items-start justify-between gap-4 pb-5 border-b border-white/12">
              <div>
                <p className="text-xs text-neutral-400">Discord OAuth2 Setup</p>
                <h2 id="invite-modal-title" className="text-2xl font-bold text-white mt-1">
                  Add {botIdentity.name} to your server
                </h2>
              </div>
              <button
                type="button"
                aria-label="Close invite dialog"
                onClick={onClose}
                className="w-10 h-10 inline-flex items-center justify-center border border-white/20 text-white hover:bg-white hover:text-black transition-colors cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-6 space-y-6">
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
                      onClick={() => setPlan(option.key)}
                      className={`py-2 px-2 text-xs font-semibold transition-colors cursor-pointer ${
                        plan === option.key ? 'bg-white text-black' : 'text-neutral-300 hover:text-white'
                      }`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>

              <label className="block">
                <span className="block text-xs font-medium text-neutral-400 mb-2">
                  Server name (optional)
                </span>
                <input
                  type="text"
                  value={serverName}
                  onChange={(e) => setServerName(e.target.value)}
                  placeholder="e.g. My Community Server"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#050505] border border-white/18 text-white placeholder:text-neutral-600 focus:outline-none focus:border-white transition-colors"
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
                  Commands to enable on join
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { key: 'moderation' as const, label: '/timeout & /kick' },
                    { key: 'antispam' as const, label: '/antispam' },
                    { key: 'logs' as const, label: '/set_logs' },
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
                {plan !== 'core' && onCheckout && (
                  <button
                    type="button"
                    onClick={() => onCheckout(plan)}
                    className="w-full inline-flex items-center justify-center gap-2 px-6 py-2.5 text-sm font-semibold border border-white text-white hover:bg-white hover:text-black transition-colors cursor-pointer min-h-[44px]"
                  >
                    <span>Continue to Checkout — {plan === 'annual' ? '$25/yr' : '$2.99/mo'}</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleCopyUrl}
                  className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 text-xs font-medium text-white hover:underline cursor-pointer"
                >
                  {copiedUrl ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedUrl ? 'Copied link' : 'Copy OAuth2 Invite Link'}</span>
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
