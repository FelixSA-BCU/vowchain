
# VowChain

VowChain is a blockchain-based document verification dApp developed as a degree project.

## About the Project

The goal of VowChain is to allow users to register and verify digital documents using blockchain technology.

Users will be able to generate a SHA-256 hash of a PDF document and register it on the Ethereum Sepolia test network through a smart contract.

The application will later allow users to verify that a document matches its original blockchain registration.

The main use case is Swedish marriage agreements (äktenskapsförord).

## Tech Stack

- React, Vite and TypeScript
- Solidity
- Ethereum Sepolia
- viem
- Hardhat
- MetaMask

## Getting Started

Install dependencies:

    npm install

Start the development server:

    npm run dev

Open the local address displayed in the terminal.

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
