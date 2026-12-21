
import { parseAbi } from "viem";

// VowChain contract deployed on Ethereum Sepolia
export const VOWCHAIN_ADDRESS =
  "0x884f383142a2d21c820349f3ff32d695ecb165f6" as const;

// VowChain smart contract ABI
export const VOWCHAIN_ABI = parseAbi([
  "function registerDocument(bytes32 _hash)",
  "function isRegistered(bytes32 _hash) view returns (bool)",
  "event DocumentRegistered(bytes32 indexed hash, address indexed registeredBy, uint256 timestamp)",
]);
