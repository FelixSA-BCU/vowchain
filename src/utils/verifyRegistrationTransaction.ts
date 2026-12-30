import {
  createPublicClient,
  http,
  parseEventLogs,
  type Hex,
} from "viem";
import { sepolia } from "viem/chains";
import {
  VOWCHAIN_ADDRESS,
  VOWCHAIN_ABI,
} from "../config/vowChain";

const publicClient = createPublicClient({
  chain: sepolia,
  transport: http(
    "https://eth-sepolia.api.onfinality.io/public",
    {
      retryCount: 3,
      retryDelay: 2000,
    }
  ),
});

export async function verifyRegistrationTransaction(
  documentHash: Hex,
  transactionHash: Hex
): Promise<boolean> {
  
  const receipt = await publicClient.getTransactionReceipt({
    hash: transactionHash,
  });

  if (receipt.status !== "success") {
    return false;
  }

  const events = parseEventLogs({
    abi: VOWCHAIN_ABI,
    logs: receipt.logs,
    eventName: "DocumentRegistered",
  });

  return events.some(
    (event) =>
      event.address.toLowerCase() ===
        VOWCHAIN_ADDRESS.toLowerCase() &&
      event.args.hash.toLowerCase() ===
        documentHash.toLowerCase()
  );
}
