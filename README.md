# Base Token Community Agent

A small, self-hosted community agent for a token on **Base**. It runs as a
Telegram bot, a Discord bot, or both, and can:

- Answer `/about` and `/links` with your project info
- Show live **price, 24h change, liquidity, and market cap** via DexScreener (`/price`)
- Check **ETH and your token balance** for any address on Base (`/balance <address>`)
- Optionally chat using Claude (Anthropic API) for general questions about your
  project and Base/Ethereum L2 concepts — with built-in guardrails so it never
  gives financial advice or price predictions

This repo is intentionally small and easy to read so it can double as a real,
working "project link" — for example for the **Project link** field on
[supergemma.ai/launch](https://supergemma.ai/launch) (SGF Launchpad).

## Tech stack

- Node.js + TypeScript (ESM)
- [grammY](https://grammy.dev/) for Telegram
- [discord.js](https://discord.js.org/) for Discord
- [viem](https://viem.sh/) for reading on-chain balances on Base
- [DexScreener public API](https://docs.dexscreener.com/) for price/liquidity
- Optional: [Anthropic SDK](https://docs.claude.com/) for AI chat

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Copy the example env file and fill it in:

```bash
cp .env.example .env
```

| Variable | Required | Description |
| --- | --- | --- |
| `TELEGRAM_BOT_TOKEN` | for Telegram | Get from [@BotFather](https://t.me/BotFather) on Telegram (`/newbot`) |
| `DISCORD_BOT_TOKEN` | for Discord | Get from the [Discord Developer Portal](https://discord.com/developers/applications) → your app → Bot tab |
| `RUN_MODE` | yes | `telegram`, `discord`, or `both` |
| `ANTHROPIC_API_KEY` | optional | Enables free-text AI chat. Without it, the bot still works but only responds to commands |
| `BASE_RPC_URL` | no | Defaults to the public Base RPC (`https://mainnet.base.org`) |
| `PROJECT_NAME` | yes | Your project's display name |
| `TOKEN_SYMBOL` | yes | Your token's ticker |
| `TOKEN_ADDRESS` | yes (for `/price`, `/balance`) | Your ERC-20 contract address on Base, fill in after launch |
| `PROJECT_WEBSITE` / `PROJECT_TWITTER` / `PROJECT_FARCASTER` | no | Shown in `/links` |
| `PROJECT_DESCRIPTION` | no | Shown in `/about` |

### Discord bot setup notes

In the Developer Portal, under **Bot**, enable the **Message Content Intent**
(it's required for the bot to read message text). Then use the OAuth2 URL
generator (scopes: `bot`; permissions: `Send Messages`, `Read Message History`)
to invite the bot to your server.

### 3. Run locally

```bash
npm run dev
```

### 4. Build & run for production

```bash
npm run build
npm start
```

## Deploying

Any Node-friendly host works since this is a long-running process (not a
serverless function): [Railway](https://railway.app/), [Render](https://render.com/),
[Fly.io](https://fly.io/), or a small VPS. Set the same environment variables
from `.env` in your host's dashboard, then use `npm run build && npm start`
as the start command.

## After your token launches

Once your token has a live pool on Base (e.g. via SGF/Doppler on Uniswap v4),
set `TOKEN_ADDRESS` to the contract address. `/price` will then pull live data
from DexScreener, and `/balance` will report holders' token balances alongside
their ETH balance.

## Extending this agent

Some natural next steps:

- **Farcaster**: add a bot using the [Neynar API](https://docs.neynar.com/) to
  post updates and reply to mentions on Farcaster.
- **Onchain actions**: integrate [Coinbase AgentKit](https://github.com/coinbase/agentkit)
  if you want the agent to perform on-chain actions (e.g. swaps, transfers)
  rather than just reading data — this requires careful key management and is
  a bigger security surface, so plan accordingly.
- **Holder/whale alerts**: poll Transfer events on your token contract and post
  notable transfers to Telegram/Discord.

## Disclaimer

This bot is a community/utility tool. It is **not** financial advice, and
nothing it outputs should be treated as investment guidance. Crypto assets,
including tokens launched via SGF Launchpad's "Instant Launch" (beta), can
lose most or all of their value. Always read the platform's own
[Risk Disclosure](https://supergemma.ai/risk) and [Terms](https://supergemma.ai/terms)
before launching or interacting with a token.
