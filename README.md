
# VowChain

VowChain is a blockchain-based document verification dApp developed as a degree project.

## About the Project

VowChain is a blockchain-based document verification dApp developed as a degree project.

The application allows users to register and verify PDF documents using Ethereum blockchain technology.

When registering a document, VowChain generates a SHA-256 hash locally in the browser and stores the hash on the Ethereum Sepolia test network through a Solidity smart contract.

After registration, users can download a JSON receipt containing information about the blockchain registration.

To verify a document, users upload the original PDF and its JSON receipt. VowChain compares the document hashes and checks the registration and transaction on Ethereum Sepolia.

Document verification does not require a MetaMask connection or transaction fees.

The project is inspired by Swedish marriage agreements (äktenskapsförord), but VowChain is a technical prototype and does not provide legal registration or verify legal validity.

## Tech Stack

### Frontend
- React 19
- TypeScript
- Vite
- HTML and CSS

### Blockchain
- Solidity
- Ethereum Sepolia testnet
- Viem
- Hardhat
- MetaMask

### Testing
- Vitest
- React Testing Library
- Hardhat smart contract tests

### Document Integrity
- SHA-256 hashing using the Web Crypto API
- Local PDF processing in the browser
- JSON registration receipts

## Getting Started

### Prerequisites

Before running VowChain, make sure you have:

- Node.js (version 24 recommended)
- npm
- Git
- A modern web browser
- MetaMask (required for document registration)

Document verification does not require MetaMask.

### Installation

Clone the repository:

```bash
git clone https://github.com/FelixSA-BCU/vowchain.git
```

Navigate to the project folder:

```bash
cd vowchain
```

Install the dependencies:

```bash
npm install
```

### Run the Frontend

Start the local development server:

```bash
npm run dev
```

Open the application in your browser:

http://localhost:5173

### Additional Commands

Run automated frontend tests:

```bash
npm test
```

Check the code with ESLint:

```bash
npm run lint
```

Build the application for production:

```bash
npm run build
```

## Smart Contract

The VowChain smart contract is written in Solidity and deployed on Ethereum Sepolia.

Contract file: `blockchain/contracts/VowChain.sol`

### Main Functions

- `registerDocument(bytes32 hash)` - Registers a document hash on the blockchain. Empty and duplicate hashes are rejected.
- `isRegistered(bytes32 hash)` - Checks whether a document hash has been registered.
- `getDocument(bytes32 hash)` - Returns the stored registration information, including the document hash, registering address and timestamp.

### Registration Event

The contract emits a `DocumentRegistered` event when a document is successfully registered.

VowChain uses this event to verify that the transaction matches the expected smart contract and document hash.

### Data Storage

Only the SHA-256 document hash and registration metadata are stored on the blockchain.

The original PDF remains on the user's device and is not uploaded to the blockchain.

### Run Hardhat Tests

Navigate to the blockchain directory:

```bash
cd blockchain
```

Install the blockchain dependencies:

```bash
npm install
```

Run the smart contract tests:

```bash
npx hardhat test
```

The tests check the document registration and verification functionality of the VowChain smart contract.

These tests run locally and do not require MetaMask or Sepolia test ETH.

To return to the project root:

```bash
cd ..
```

## User Guide

### Register a PDF Document

1. Open VowChain in your browser.
2. Select **Register Document**.
3. Connect your MetaMask wallet.
4. Make sure MetaMask is connected to Ethereum Sepolia.
5. Select a PDF document.
6. VowChain generates a SHA-256 hash locally in the browser.
7. Click **Register on Blockchain**.
8. Confirm the transaction in MetaMask.
9. Wait for the registration confirmation.
10. Click **Download Receipt** to save the JSON registration receipt.

Registration requires Sepolia test ETH to pay the transaction fee.

Keep the original PDF and its JSON receipt for future verification.

### Verify a PDF Document

1. Open VowChain in your browser.
2. Select **Verify Document**.
3. Upload the original PDF document.
4. Upload the corresponding JSON registration receipt.
5. VowChain calculates the PDF's SHA-256 hash and compares it with the receipt.
6. Click **Check Blockchain**.
7. VowChain checks the document registration and transaction on Ethereum Sepolia.
8. If all checks pass, the application displays **Document verified successfully!**

If the PDF or receipt does not match the blockchain registration, VowChain displays an error message.

Verification does not require MetaMask or transaction fees.

### Important

The original PDF must remain unchanged.

Re-saving a PDF can modify its underlying bytes, even if the visible content looks identical. This produces a different SHA-256 hash.

## Getting Sepolia Test ETH

Registering a PDF document requires Sepolia test ETH to pay blockchain transaction fees.

Sepolia ETH is used for testing and has no real monetary value.

### How to Get Test ETH

1. Install MetaMask and create or connect a wallet.
2. Select the Ethereum Sepolia test network in MetaMask.
3. Copy your public wallet address.
4. Open a Sepolia faucet, such as:
   - Chainlink Faucet: https://faucets.chain.link/sepolia
   - Alchemy Faucet: https://www.alchemy.com/faucets/ethereum-sepolia
5. Follow the faucet's instructions and request Sepolia ETH.
6. Check your MetaMask wallet to confirm that the test ETH has arrived.

Faucets may require an account, wallet authentication or other eligibility requirements.

### Important Safety Notes

- Never share your wallet's private key or recovery phrase.
- Never send real ETH to someone promising Sepolia test ETH.
- Make sure you are using Ethereum Sepolia, not Ethereum Mainnet.
- Sepolia test ETH is required for registration but not for document verification.

## Verification Scope and Limitations

VowChain is a technical prototype designed to demonstrate blockchain-based document integrity verification.

### What VowChain Can Verify

- A PDF document's SHA-256 hash matches its registration receipt.
- The document hash is registered in the VowChain smart contract on Ethereum Sepolia.
- The registration transaction was successful and contains the expected DocumentRegistered event.
- The uploaded PDF has the same bytes as the document represented by the registered hash, assuming SHA-256 remains secure.

### What VowChain Cannot Verify

- The legal validity of a document or agreement.
- The identity of the people mentioned in a document.
- Document ownership or authorship.
- Whether signatures are authentic or legally binding.
- Whether the document's contents are truthful.

### Legal Limitations

VowChain is inspired by Swedish marriage agreements (äktenskapsförord).

However, registering a document hash on Ethereum does not replace any legal registration requirements with Swedish authorities.

VowChain is not a legal registration service and does not provide legal advice.

### Technical Limitations

- Re-saving a PDF may change its underlying bytes and SHA-256 hash.
- Verification requires access to Ethereum Sepolia through an RPC provider.
- Public RPC providers may experience downtime or rate limiting.
- Ethereum Sepolia is a test network and should not be treated as a production service.
- JSON receipts are not digitally signed certificates. Their contents must be checked against the blockchain.
- Blockchain registration data is publicly visible and may be difficult or impossible to remove.

### Privacy

PDF documents are processed locally in the browser.

The original PDF is not uploaded to the blockchain. Only its document hash and registration metadata are stored on-chain.

Users should avoid including unnecessary personal information in public blockchain transactions.

## Important Notes

VowChain is a technical prototype and does not replace the legal registration of marriage agreements with Skatteverket.

PDF documents will be processed locally in the browser and will not be uploaded to a server.

## Project Status

Development in progress.

## Sepolia Deployment

VowChain is deployed on the Ethereum Sepolia testnet.

- Network: Ethereum Sepolia
- Chain ID: 11155111
- Contract address: 0x884f383142a2d21c820349f3ff32d695ecb165f6

View the deployed contract:
https://sepolia.etherscan.io/address/0x884f383142a2d21c820349f3ff32d695ecb165f6
