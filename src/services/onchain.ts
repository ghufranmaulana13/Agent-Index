import { createPublicClient, http, formatEther, formatUnits, getAddress } from 'viem';
import { base } from 'viem/chains';
import { config } from '../config.js';

const client = createPublicClient({
  chain: base,
  transport: http(config.base.rpcUrl),
});

// Minimal ERC20 ABI — just what we need for balance lookups.
const ERC20_ABI = [
  {
    name: 'balanceOf',
    type: 'function',
    stateMutability: 'view',
    inputs: [{ name: 'account', type: 'address' }],
    outputs: [{ name: '', type: 'uint256' }],
  },
  {
    name: 'decimals',
    type: 'function',
    stateMutability: 'view',
    inputs: [],
    outputs: [{ name: '', type: 'uint8' }],
  },
  {
    name: 'symbol',
    type: 'function',
    stateMutability: 'view',
    inputs: [],
    outputs: [{ name: '', type: 'string' }],
  },
] as const;

/** Returns the native ETH balance for an address on Base, formatted as a decimal string. */
export async function getEthBalance(address: string): Promise<string> {
  const checksummed = getAddress(address);
  const balance = await client.getBalance({ address: checksummed });
  return formatEther(balance);
}

/** Returns the ERC20 token balance for an address, formatted using the token's decimals. */
export async function getTokenBalance(
  walletAddress: string,
  tokenAddress: string,
): Promise<string> {
  const wallet = getAddress(walletAddress);
  const token = getAddress(tokenAddress);

  const [balance, decimals] = await Promise.all([
    client.readContract({
      address: token,
      abi: ERC20_ABI,
      functionName: 'balanceOf',
      args: [wallet],
    }),
    client.readContract({
      address: token,
      abi: ERC20_ABI,
      functionName: 'decimals',
    }),
  ]);

  return formatUnits(balance as bigint, decimals as number);
}
