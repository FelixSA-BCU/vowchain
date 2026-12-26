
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
  // Retrieve the transaction receipt from Sepolia
  const receipt = await publicClient.getTransactionReceipt({
    hash: transactionHash,
  });

  // Check that the transaction succeeded
  if (receipt.status !== "success") {
    return false;
  }

  // Decode the registration events
  const events = parseEventLogs({
    abi: VOWCHAIN_ABI,
    logs: receipt.logs,
    eventName: "DocumentRegistered",
  });

  // Confirm the event came from our contract
  // and contains the expected document hash
  return events.some(
    (event) =>
      event.address.toLowerCase() ===
        VOWCHAIN_ADDRESS.toLowerCase() &&
      event.args.hash.toLowerCase() ===
        documentHash.toLowerCase()
  );
}
