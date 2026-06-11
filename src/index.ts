import { config } from './config.js';
import { startTelegramBot } from './bots/telegram.js';
import { startDiscordBot } from './bots/discord.js';

const validModes = ['telegram', 'discord', 'both'];

if (!validModes.includes(config.runMode)) {
  console.error(
    `Unknown RUN_MODE "${config.runMode}". Use one of: ${validModes.join(', ')}.`,
  );
  process.exit(1);
}

if (config.runMode === 'telegram' || config.runMode === 'both') {
  startTelegramBot();
}

if (config.runMode === 'discord' || config.runMode === 'both') {
  startDiscordBot();
}
