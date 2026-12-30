import "viem/window";
import {
  createPublicClient,
  custom,
  parseEventLogs,
  type Hex,
} from "viem";
import { sepolia } from "viem/chains";
import { VOWCHAIN_ADDRESS, VOWCHAIN_ABI } from "../config/vowChain";

export async function generateRegistrationReceipt(
  documentHash: Hex,
  transactionHash: Hex
) {
    
  const provider = window.ethereum;

  if (!provider) {
    throw new Error("MetaMask is not available.");
  }

  const chainId = await provider.request({
    method: "eth_chainId",
  });

  if (Number(chainId) !== sepolia.id) {
    throw new Error("Please switch MetaMask to Ethereum Sepolia.");
  }

  const publicClient = createPublicClient({
    chain: sepolia,
    transport: custom(provider),
  });

  const receipt = await publicClient.getTransactionReceipt({
    hash: transactionHash,
  });

  if (receipt.status !== "success") {
    throw new Error("Transaction was not successful.");
  }

  const events = parseEventLogs({
    abi: VOWCHAIN_ABI,
    logs: receipt.logs,
    eventName: "DocumentRegistered",
  });

  const registration = events.find(
    (event) =>
      event.address.toLowerCase() ===
        VOWCHAIN_ADDRESS.toLowerCase() &&
      event.args.hash.toLowerCase() === documentHash.toLowerCase()
  );

  if (!registration) {
    throw new Error("Document registration event not found.");
  }

  return {
    version: 1,
    documentHash,
    transactionHash,
    contractAddress: VOWCHAIN_ADDRESS,
    network: "Ethereum Sepolia",
    chainId: sepolia.id,
    registeredBy: registration.args.registeredBy,
    registeredAt: new Date(
      Number(registration.args.timestamp) * 1000
    ).toISOString(),
    blockNumber: Number(receipt.blockNumber),
  };
}
