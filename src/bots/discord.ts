import { Client, Events, GatewayIntentBits } from 'discord.js';
import { config } from '../config.js';
import { getTokenStats } from '../services/dexscreener.js';
import { getEthBalance, getTokenBalance } from '../services/onchain.js';
import { getAiReply } from '../services/ai.js';

const PREFIX = '!';

function formatLinks(): string {
  const lines = [
    config.project.website && `Website: ${config.project.website}`,
    config.project.twitter && `X/Twitter: ${config.project.twitter}`,
    config.project.farcaster && `Farcaster: ${config.project.farcaster}`,
    config.project.tokenAddress &&
      `Contract (Base): ${config.project.tokenAddress}`,
  ].filter(Boolean);

  return lines.length > 0 ? lines.join('\n') : 'No links configured yet.';
}

export function startDiscordBot(): void {
  if (!config.discord.token) {
    console.warn('DISCORD_BOT_TOKEN not set — skipping Discord bot.');
    return;
  }

  const client = new Client({
    intents: [
      GatewayIntentBits.Guilds,
      GatewayIntentBits.GuildMessages,
      GatewayIntentBits.MessageContent,
    ],
  });

  client.once(Events.ClientReady, (c) => {
    console.log(`Discord bot logged in as ${c.user.tag}`);
  });

  client.on(Events.MessageCreate, async (message) => {
    if (message.author.bot) return;
    const content = message.content.trim();

    // Mention the bot to chat with the AI assistant.
    if (!content.startsWith(PREFIX)) {
      if (client.user && message.mentions.has(client.user)) {
        const question = content.replace(/<@!?\d+>/g, '').trim();
        const reply = await getAiReply(question || 'Hello!');
        await message.reply(reply);
      }
      return;
    }

    const [cmd, ...args] = content.slice(PREFIX.length).split(/\s+/);

    switch (cmd.toLowerCase()) {
      case 'help':
        await message.reply(
          `Commands:\n` +
            `${PREFIX}about – what is ${config.project.symbol}\n` +
            `${PREFIX}price – current price & liquidity\n` +
            `${PREFIX}links – official links\n` +
            `${PREFIX}balance <address> – check ETH + ${config.project.symbol} balance on Base\n\n` +
            `Mention me with a question to chat with the AI assistant.`,
        );
        break;

      case 'about':
        await message.reply(config.project.description);
        break;

      case 'links':
        await message.reply(formatLinks());
        break;

      case 'price': {
        if (!config.project.tokenAddress) {
          await message.reply('Token contract address is not configured yet.');
          break;
        }

        const stats = await getTokenStats(config.project.tokenAddress);
        if (!stats) {
          await message.reply(
            'No pool data found yet — the pool may be brand new or not indexed yet.',
          );
          break;
        }

        await message.reply(
          `${config.project.symbol} price: $${stats.priceUsd}\n` +
            `24h change: ${stats.priceChange24h}%\n` +
            `Liquidity: $${stats.liquidityUsd.toLocaleString()}\n` +
            `Market cap: $${stats.marketCap.toLocaleString()}\n` +
            `Chart: ${stats.pairUrl}\n\n` +
            `This is not financial advice — always do your own research.`,
        );
        break;
      }

      case 'balance': {
        const address = args[0];
        if (!address) {
          await message.reply(`Usage: ${PREFIX}balance 0xYourAddress`);
          break;
        }

        try {
          const eth = await getEthBalance(address);
          let reply = `ETH balance: ${eth}`;

          if (config.project.tokenAddress) {
            const tokenBalance = await getTokenBalance(
              address,
              config.project.tokenAddress,
            );
            reply += `\n${config.project.symbol} balance: ${tokenBalance}`;
          }

          await message.reply(reply);
        } catch {
          await message.reply(
            'Could not fetch that balance. Make sure the address is a valid 0x... address.',
          );
        }
        break;
      }

      default:
        break;
    }
  });

  client.login(config.discord.token);
}
