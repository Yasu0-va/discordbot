export type CommandCategory = 'Moderation' | 'Audit';

export interface BotIdentity {
  name: string;
  clientId: string;
  supportInvite: string;
  tagline: string;
}

export const DEFAULT_BOT_IDENTITY: BotIdentity = {
  name: 'white eyes',
  clientId: '1579545688025600112',
  supportInvite: 'discord.gg/YOUR_INVITE_CODE',
  tagline:
    'A fast, modern Discord moderation and auto-security bot built from scratch—featuring /warn, /kick, /ban, /timeout, auto anti-link & anti-spam, and /panel control.',
};

export interface CommandParam {
  key: string;
  label: string;
  defaultValue: string;
  placeholder: string;
}

export interface BotCommand {
  id: string;
  name: string;
  category: CommandCategory;
  summary: string;
  permission: string;
  cooldown: string;
  params: CommandParam[];
  hasSilentOption?: boolean;
  buildResponse: (
    values: Record<string, string>,
    silent: boolean
  ) => {
    embedTitle: string;
    embedBody: string;
    fields: Array<{ name: string; value: string }>;
    footerNote: string;
  };
}

export const HERO_STATS: Array<{
  value: number;
  suffix: string;
  decimals?: number;
  label: string;
}> = [
  { value: 15, suffix: '', label: 'Slash commands included' },
  { value: 10, suffix: '', label: 'Free moderation tools' },
  { value: 5, suffix: '', label: 'Premium security tools' },
  { value: 100, suffix: '%', label: 'Slash-native & SQLite backed' },
];

export const BOT_COMMANDS: BotCommand[] = [
  {
    id: 'timeout',
    name: '/timeout',
    category: 'Moderation',
    summary: 'Temporarily mute a member in minutes while recording the action in your log channel.',
    permission: 'Moderate Members',
    cooldown: '2s per moderator',
    params: [
      { key: 'member', label: 'Target member', defaultValue: '@member', placeholder: '@username' },
      { key: 'minutes', label: 'Duration (minutes)', defaultValue: '30', placeholder: '10, 30, 60' },
      { key: 'reason', label: 'Reason', defaultValue: 'Cooling off period in #general', placeholder: 'Moderation reason' },
    ],
    hasSilentOption: false,
    buildResponse: (values) => ({
      embedTitle: `Member Timed Out — ${values.member || '@member'}`,
      embedBody: `Communication restricted for ${values.minutes || '30'} minute(s).`,
      fields: [
        { name: 'Member', value: values.member || '@member' },
        { name: 'Duration', value: `${values.minutes || '30'} minute(s)` },
        { name: 'Reason', value: values.reason || 'Policy violation' },
      ],
      footerNote: 'Free Command · Logged to /set_logs channel if Premium',
    }),
  },
  {
    id: 'warn',
    name: '/warn',
    category: 'Moderation',
    summary: 'Issue a persistent warning saved in SQLite—automatically triggers 1h timeout at 3 warns and ban at 5.',
    permission: 'Moderate Members',
    cooldown: '2s per moderator',
    params: [
      { key: 'member', label: 'Target member', defaultValue: '@member', placeholder: '@username' },
      { key: 'reason', label: 'Reason', defaultValue: 'Repeated rule violation', placeholder: 'Warning reason' },
    ],
    hasSilentOption: false,
    buildResponse: (values) => ({
      embedTitle: `Warning Issued — ${values.member || '@member'}`,
      embedBody: 'Warning saved to database. Auto-punish triggers at 3 and 5 warnings.',
      fields: [
        { name: 'Member', value: values.member || '@member' },
        { name: 'Total Warnings', value: '3 (Auto-Timeout Triggered)' },
        { name: 'Reason', value: values.reason || 'Rule violation' },
      ],
      footerNote: 'Free Command · Persistent SQLite Storage',
    }),
  },
  {
    id: 'antispam',
    name: '/antispam',
    category: 'Moderation',
    summary: '[Premium] Automatically detects rapid message bursts (5 msgs / 5s), deletes spam, and mutes offenders for 5m.',
    permission: 'Administrator',
    cooldown: '5s per server',
    params: [
      { key: 'status', label: 'Protection Status', defaultValue: 'Enable (ON)', placeholder: 'Enable (ON) / Disable (OFF)' },
    ],
    hasSilentOption: false,
    buildResponse: (values) => ({
      embedTitle: 'Anti-Spam Protection Updated',
      embedBody: `Auto-Spam protection is now ${values.status || 'ENABLED'} across all channels.`,
      fields: [
        { name: 'Trigger', value: '5 messages in 5 seconds' },
        { name: 'Auto Penalty', value: 'Delete messages + 5m timeout' },
        { name: 'Plan', value: 'White eyes Premium' },
      ],
      footerNote: 'Premium Feature · Toggle anytime via /panel',
    }),
  },
  {
    id: 'set_logs',
    name: '/set_logs',
    category: 'Audit',
    summary: '[Premium] Bind a private staff channel to receive instant embeds for kicks, bans, warns, and auto-mod actions.',
    permission: 'Administrator',
    cooldown: '5s per server',
    params: [
      { key: 'channel', label: 'Log channel', defaultValue: '#mod-logs', placeholder: '#channel' },
    ],
    hasSilentOption: false,
    buildResponse: (values) => ({
      embedTitle: `Audit Logs Bound — ${values.channel || '#mod-logs'}`,
      embedBody: `All moderation and auto-security events will now be sent to ${values.channel || '#mod-logs'}.`,
      fields: [
        { name: 'Channel', value: values.channel || '#mod-logs' },
        { name: 'Tracked Events', value: 'Clear, Warn, Kick, Ban, Timeout, Anti-Link, Anti-Spam' },
        { name: 'Plan', value: 'White eyes Premium' },
      ],
      footerNote: 'Premium Feature · White eyes Security Logs',
    }),
  },
];

export interface PricingTier {
  id: 'core' | 'studio';
  name: string;
  tagline: string;
  monthlyPrice: string;
  annualPrice: string;
  unit: string;
  ctaLabel: string;
  features: string[];
}

export const PRICING_TIERS: PricingTier[] = [
  {
    id: 'core',
    name: 'Free Core',
    tagline: 'Essential moderation and auto-punish commands free for every server.',
    monthlyPrice: '$0',
    annualPrice: '$0',
    unit: 'Free forever · Unlimited members',
    ctaLabel: 'Add white eyes to Discord',
    features: [
      'Full access to /clear, /kick, /ban, and /timeout',
      'Persistent /warn, /warnings, and /unwarn system',
      'Auto-punish at 3 warnings (timeout) & 5 warnings (ban)',
      'Instant /botinfo and /help slash commands',
      'Community support via our official Discord server',
    ],
  },
  {
    id: 'studio',
    name: 'Premium Security',
    tagline: 'Automated 24/7 protection, audit logs, welcome cards, and button panel.',
    monthlyPrice: '$2.99',
    annualPrice: '$2.08',
    unit: 'per server monthly ($24.99/yr)',
    ctaLabel: 'Get Premium on Discord',
    features: [
      'Everything in Free Core included',
      'Auto Anti-Link (/antilink) & Anti-Spam (/antispam)',
      'Private Staff Audit Logs (/set_logs)',
      'Custom Welcome Cards (/set_welcome) & Button /panel',
      'Priority support & remote server activation',
    ],
  },
];

export const FAQ_ITEMS = [
  {
    question: 'Which commands are free vs. Premium?',
    answer:
      'All core moderation tools (/clear, /warn, /warnings, /unwarn, /kick, /ban, /timeout, /botinfo, /help) plus Auto-Punish on warnings are 100% free. Premium unlocks automated Anti-Link, Anti-Spam, Audit Logs, Welcome Cards, and the interactive /panel.',
  },
  {
    question: 'How do I activate Premium on my server?',
    answer:
      'Join our Support Server, open a ticket in #get-support with your Server ID, and once your plan is confirmed, Premium is activated remotely on your server within minutes.',
  },
  {
    question: 'What permissions does white eyes need?',
    answer:
      'Grant Manage Messages, Moderate Members, Kick Members, and Ban Members—and make sure the white eyes role is placed above regular member roles in Server Settings -> Roles.',
  },
  {
    question: 'How is server data stored?',
    answer:
      'white eyes uses a lightweight SQLite database with automated daily backups to keep your server warnings and settings safe.',
  },
];
