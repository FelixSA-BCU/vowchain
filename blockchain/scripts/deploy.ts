
import { network } from "hardhat";

const { viem, networkName } = await network.create();

console.log(`Deploying VowChain to ${networkName}...`);

// Deploy the VowChain smart contract
const vowChain = await viem.deployContract("VowChain");

console.log("VowChain deployed successfully!");
console.log("Contract address:", vowChain.address);
