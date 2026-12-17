
import { network } from "hardhat";
import { formatEther } from "viem";

const { viem } = await network.create();

const publicClient = await viem.getPublicClient();
const [wallet] = await viem.getWalletClients();

// Check the connected network
const chainId = await publicClient.getChainId();

if (chainId !== 11155111) {
  throw new Error("Wrong network! Expected Sepolia.");
}

// Check our deployment wallet
const address = wallet.account.address;
const balance = await publicClient.getBalance({ address });

console.log("Network: Ethereum Sepolia");
console.log("Chain ID:", chainId);
console.log("Wallet address:", address);
console.log("Balance:", formatEther(balance), "Sepolia ETH");
