
import { createPublicClient, http, type Hex } from "viem";
import { sepolia } from "viem/chains";
import { VOWCHAIN_ADDRESS, VOWCHAIN_ABI } from "../config/vowChain";

// Connect to Ethereum Sepolia
const publicClient = createPublicClient({
  chain: sepolia,
  transport: http("https://ethereum-sepolia-rpc.publicnode.com"),
});

// Check if a document hash is already registered
export async function isDocumentRegistered(
  hash: Hex
): Promise<boolean> {
  const registered = await publicClient.readContract({
    address: VOWCHAIN_ADDRESS,
    abi: VOWCHAIN_ABI,
    functionName: "isRegistered",
    args: [hash],
  });

  return registered;
}
