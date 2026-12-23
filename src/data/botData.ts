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
  supportInvite: 'discord.gg/s5uCJnKACa',
  tagline:
    'A fast, modern Discord moderation and auto-security bot built from scratch—featuring 21 slash tools including /warn, /kick, /ban, /slowmode, /badwords, /lock, auto anti-link & anti-spam, and /panel control.',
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
  { value: 21, suffix: '', label: 'Slash commands included' },
  { value: 13, suffix: '', label: 'Free moderation tools' },
  { value: 8, suffix: '', label: 'Premium security tools' },
  { value: 100, suffix: '%', label: 'Slash-native & SQLite backed' },
];

export const BOT_COMMANDS: BotCommand[] = [
  {
    id: 'timeout',
    name: '/timeout',
    category: 'Moderation',
    summary: 'Temporarily mute a member in minutes (or lift it anytime with /untimeout) while logging the action.',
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
    id: 'badwords',
    name: '/badwords',
    category: 'Moderation',
    summary: '[Premium] Add, remove, or list blocked words—automatically deletes offending messages in real time.',
    permission: 'Administrator',
    cooldown: '2s per admin',
    params: [
      { key: 'action', label: 'Action', defaultValue: 'Add word', placeholder: 'Add word / Remove word / List' },
      { key: 'word', label: 'Word to block', defaultValue: 'scamlink', placeholder: 'Enter word' },
    ],
    hasSilentOption: false,
    buildResponse: (values) => ({
      embedTitle: 'Blocked Words Filter Updated',
      embedBody: `Action "${values.action || 'Add word'}" applied for \`${values.word || 'scamlink'}\` in instant memory cache.`,
      fields: [
        { name: 'Action', value: values.action || 'Add word' },
        { name: 'Target Word', value: `\`${values.word || 'scamlink'}\`` },
        { name: 'Plan', value: 'White eyes Premium' },
      ],
      footerNote: 'Premium Feature · Zero-latency memory filter',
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
    id: 'lock',
    name: '/lock',
    category: 'Moderation',
    summary: '[Premium] Instantly lock the current channel for @everyone during raids, or reopen it with /unlock.',
    permission: 'Manage Channels',
    cooldown: '2s per moderator',
    params: [
      { key: 'channel', label: 'Target channel', defaultValue: '#general', placeholder: '#channel' },
    ],
    hasSilentOption: false,
    buildResponse: (values) => ({
      embedTitle: `Channel Locked — ${values.channel || '#general'}`,
      embedBody: `Send Messages permission disabled for @everyone in ${values.channel || '#general'}. Use /unlock to reopen.`,
      fields: [
        { name: 'Channel', value: values.channel || '#general' },
        { name: 'Status', value: 'Locked (@everyone restricted)' },
        { name: 'Plan', value: 'White eyes Premium' },
      ],
      footerNote: 'Premium Feature · Instant Raid Lockdown',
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
        { name: 'Tracked Events', value: 'Clear, Warn, Kick, Ban, Unban, Timeout, Blocked Words, Anti-Link, Anti-Spam' },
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
    tagline: '13 essential moderation and auto-punish tools free for every server.',
    monthlyPrice: '$0',
    annualPrice: '$0',
    unit: 'Free forever · Unlimited members',
    ctaLabel: 'Add white eyes to Discord',
    features: [
      'Full access to /clear, /kick, /ban, /unban, /timeout & /untimeout',
      'Channel /slowmode control + /botinfo & /help commands',
      'Persistent /warn, /warnings, and /unwarn system',
      'Auto-punish at 3 warnings (1h timeout) & 5 warnings (ban)',
      'Community support via our official Discord server',
    ],
  },
  {
    id: 'studio',
    name: 'Premium Security',
    tagline: '8 automated 24/7 security tools, word filters, channel locks, logs, and panel.',
    monthlyPrice: '$2.99',
    annualPrice: '$25',
    unit: 'per server ($2.99/mo or $25/yr)',
    ctaLabel: 'Get Premium on Discord',
    features: [
      'Everything in Free Core (13 tools) included',
      'Auto Anti-Link (/antilink), Anti-Spam (/antispam) & /badwords filter',
      'Instant channel lockdown with /lock & /unlock',
      'Private Staff Audit Logs (/set_logs) & Welcome Cards (/set_welcome)',
      'Interactive Button /panel & priority remote activation',
    ],
  },
];

export const FAQ_ITEMS = [
  {
    question: 'Which commands are free vs. Premium?',
    answer:
      'All 13 core moderation tools (/clear, /warn, /warnings, /unwarn, /kick, /ban, /unban, /timeout, /untimeout, /slowmode, /botinfo, /help) plus Auto-Punish on warnings are 100% free. Premium unlocks all 8 automated security tools: /antilink, /antispam, /badwords, /lock, /unlock, /set_logs, /set_welcome, and /panel.',
  },
  {
    question: 'How do I activate Premium on my server?',
    answer:
      'Join our Support Server, open a ticket in #get-support with your Server ID, and once your plan is confirmed, Premium is activated remotely on your server within minutes.',
  },
  {
    question: 'What permissions does white eyes need?',
    answer:
      'Grant Manage Messages, Manage Channels, Moderate Members, Kick Members, and Ban Members—and make sure the white eyes role is placed above regular member roles in Server Settings -> Roles.',
  },
  {
    question: 'How is server data stored?',
    answer:
      'white eyes uses a lightweight SQLite database with automated daily backups to keep your server warnings and settings safe.',
  },
];
