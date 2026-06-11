import 'dotenv/config';

export type RunMode = 'telegram' | 'discord' | 'both';

export const config = {
  telegram: {
    token: process.env.TELEGRAM_BOT_TOKEN ?? '',
  },
  discord: {
    token: process.env.DISCORD_BOT_TOKEN ?? '',
  },
  anthropic: {
    apiKey: process.env.ANTHROPIC_API_KEY ?? '',
  },
  base: {
    rpcUrl: process.env.BASE_RPC_URL ?? 'https://mainnet.base.org',
  },
  project: {
    name: process.env.PROJECT_NAME ?? 'Your Project',
    symbol: process.env.TOKEN_SYMBOL ?? 'TOKEN',
    tokenAddress: (process.env.TOKEN_ADDRESS ?? '').trim(),
    website: process.env.PROJECT_WEBSITE ?? '',
    twitter: process.env.PROJECT_TWITTER ?? '',
    farcaster: process.env.PROJECT_FARCASTER ?? '',
    description:
      process.env.PROJECT_DESCRIPTION ?? 'A community project on Base.',
  },
  runMode: (process.env.RUN_MODE ?? 'telegram') as RunMode,
};
