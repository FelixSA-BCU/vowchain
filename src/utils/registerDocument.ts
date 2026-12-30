import "viem/window";
import {
  createPublicClient,
  createWalletClient,
  custom,
  http,
  type Hex,
} from "viem";
import { sepolia } from "viem/chains";
import { VOWCHAIN_ADDRESS, VOWCHAIN_ABI } from "../config/vowChain";
import { isDocumentRegistered } from "./checkRegistration";

export async function registerDocumentOnChain(
  hash: Hex
): Promise<Hex> {
  const provider = window.ethereum;

  if (!provider) {
    throw new Error("MetaMask is not installed.");
  }

  const chainId = await provider.request({
    method: "eth_chainId",
  });

  if (Number(chainId) !== sepolia.id) {
    throw new Error("Please switch MetaMask to Ethereum Sepolia.");
  }

  const walletClient = createWalletClient({
    chain: sepolia,
    transport: custom(provider),
  });

  const [account] = await walletClient.getAddresses();

  if (!account) {
    throw new Error("Please connect your wallet first.");
  }

  const alreadyRegistered = await isDocumentRegistered(hash);

  if (alreadyRegistered) {
    throw new Error("This document is already registered.");
  }

  const publicClient = createPublicClient({
    chain: sepolia,
    transport: http("https://ethereum-sepolia-rpc.publicnode.com"),
  });

  const balance = await publicClient.getBalance({
    address: account,
  });

  if (balance === 0n) {
    throw new Error(
      "Insufficient Sepolia ETH. Please add test ETH to your wallet."
    );
  }

  const { request } = await publicClient.simulateContract({
    address: VOWCHAIN_ADDRESS,
    abi: VOWCHAIN_ABI,
    functionName: "registerDocument",
    args: [hash],
    account,
  });

  const transactionHash = await walletClient.writeContract(request);

  const receipt = await publicClient.waitForTransactionReceipt({
    hash: transactionHash,
  });

  if (receipt.status !== "success") {
    throw new Error("Document registration failed.");
  }

  return transactionHash;
}
