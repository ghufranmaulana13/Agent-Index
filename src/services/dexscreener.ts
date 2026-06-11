/**
 * Lightweight client for the public DexScreener API.
 * Docs: https://docs.dexscreener.com/api/reference
 */

export interface TokenStats {
  priceUsd: string;
  priceChange24h: number;
  liquidityUsd: number;
  fdv: number;
  marketCap: number;
  pairUrl: string;
  dexId: string;
}

interface DexScreenerPair {
  chainId: string;
  dexId: string;
  url: string;
  priceUsd: string;
  priceChange?: { h24?: number };
  liquidity?: { usd?: number };
  fdv?: number;
  marketCap?: number;
}

interface DexScreenerResponse {
  pairs?: DexScreenerPair[];
}

export async function getTokenStats(
  tokenAddress: string,
): Promise<TokenStats | null> {
  if (!tokenAddress) return null;

  const res = await fetch(
    `https://api.dexscreener.com/latest/dex/tokens/${tokenAddress}`,
  );
  if (!res.ok) return null;

  const data = (await res.json()) as DexScreenerResponse;
  const pairs = data.pairs;
  if (!pairs || pairs.length === 0) return null;

  // Prefer Base pairs, then pick the one with the most liquidity.
  const basePairs = pairs.filter((p) => p.chainId === 'base');
  const candidates = basePairs.length > 0 ? basePairs : pairs;

  const best = candidates.sort(
    (a, b) => (b.liquidity?.usd ?? 0) - (a.liquidity?.usd ?? 0),
  )[0];

  return {
    priceUsd: best.priceUsd,
    priceChange24h: best.priceChange?.h24 ?? 0,
    liquidityUsd: best.liquidity?.usd ?? 0,
    fdv: best.fdv ?? 0,
    marketCap: best.marketCap ?? 0,
    pairUrl: best.url,
    dexId: best.dexId,
  };
}
