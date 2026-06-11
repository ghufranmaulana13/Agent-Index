import { Bot } from 'grammy';
import { config } from '../config.js';
import { getTokenStats } from '../services/dexscreener.js';
import { getEthBalance, getTokenBalance } from '../services/onchain.js';
import { getAiReply } from '../services/ai.js';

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

export function startTelegramBot(): void {
  if (!config.telegram.token) {
    console.warn('TELEGRAM_BOT_TOKEN not set — skipping Telegram bot.');
    return;
  }

  const bot = new Bot(config.telegram.token);

  bot.command('start', (ctx) =>
    ctx.reply(
      `Hey! I'm the ${config.project.name} community bot.\n\n` +
        `Commands:\n` +
        `/about – what is ${config.project.symbol}\n` +
        `/price – current price & liquidity\n` +
        `/links – official links\n` +
        `/balance <address> – check ETH + ${config.project.symbol} balance on Base\n\n` +
        `You can also just ask me a question!`,
    ),
  );

  bot.command('about', (ctx) => ctx.reply(config.project.description));

  bot.command('links', (ctx) => ctx.reply(formatLinks()));

  bot.command('price', async (ctx) => {
    if (!config.project.tokenAddress) {
      await ctx.reply('Token contract address is not configured yet.');
      return;
    }

    await ctx.replyWithChatAction('typing');
    const stats = await getTokenStats(config.project.tokenAddress);

    if (!stats) {
      await ctx.reply(
        'No pool data found yet — the pool may be brand new or not indexed yet.',
      );
      return;
    }

    await ctx.reply(
      `${config.project.symbol} price: $${stats.priceUsd}\n` +
        `24h change: ${stats.priceChange24h}%\n` +
        `Liquidity: $${stats.liquidityUsd.toLocaleString()}\n` +
        `Market cap: $${stats.marketCap.toLocaleString()}\n` +
        `Chart: ${stats.pairUrl}\n\n` +
        `This is not financial advice — always do your own research.`,
    );
  });

  bot.command('balance', async (ctx) => {
    const address = ctx.match?.toString().trim();
    if (!address) {
      await ctx.reply('Usage: /balance 0xYourAddress');
      return;
    }

    try {
      await ctx.replyWithChatAction('typing');
      const eth = await getEthBalance(address);
      let reply = `ETH balance: ${eth}`;

      if (config.project.tokenAddress) {
        const tokenBalance = await getTokenBalance(
          address,
          config.project.tokenAddress,
        );
        reply += `\n${config.project.symbol} balance: ${tokenBalance}`;
      }

      await ctx.reply(reply);
    } catch {
      await ctx.reply(
        'Could not fetch that balance. Make sure the address is a valid 0x... address.',
      );
    }
  });

  // Fallback: any plain text message goes to the AI assistant.
  bot.on('message:text', async (ctx) => {
    if (ctx.message.text.startsWith('/')) return;
    await ctx.replyWithChatAction('typing');
    const reply = await getAiReply(ctx.message.text);
    await ctx.reply(reply);
  });

  bot.catch((err) => {
    console.error('Telegram bot error:', err);
  });

  bot.start();
  console.log('Telegram bot started.');
}
