import Anthropic from '@anthropic-ai/sdk';
import { config } from '../config.js';

const client = config.anthropic.apiKey
  ? new Anthropic({ apiKey: config.anthropic.apiKey })
  : null;

function buildSystemPrompt(): string {
  return `You are the community assistant for ${config.project.name} (${config.project.symbol}), a token launched on the Base network.

Project description: ${config.project.description}

Guidelines:
- Be friendly, concise, and helpful.
- You can explain what the project is, share its official links, and explain general
  concepts about Base, Ethereum L2s, DEX liquidity pools, gas fees, wallets, etc.
- NEVER give financial advice, price predictions, or tell anyone to buy, sell, or hold.
- If asked about price targets, "will it moon", or whether someone should invest,
  explain that you can't give financial advice and that they should do their own research
  and consider that crypto assets are volatile and can lose value.
- If you don't know something specific about this project, say so honestly instead of
  making it up.
- Keep replies short enough for a chat app (a few sentences, not an essay).`;
}

export async function getAiReply(userMessage: string): Promise<string> {
  if (!client) {
    return "AI chat isn't configured yet. Try /about, /price, or /links instead.";
  }

  const response = await client.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 400,
    system: buildSystemPrompt(),
    messages: [{ role: 'user', content: userMessage }],
  });

  const textBlock = response.content.find((block) => block.type === 'text');
  return textBlock && 'text' in textBlock
    ? textBlock.text
    : "Sorry, I couldn't generate a reply just now.";
}
