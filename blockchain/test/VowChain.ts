
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import hre from "hardhat";

const { viem } = await hre.network.create();

describe("VowChain", function () {
  it("Should register a valid document hash", async function () {
    // Deploy the smart contract
    const vowChain = await viem.deployContract("VowChain");

    // Create a test hash (32 bytes)
    const documentHash = `0x${"11".repeat(32)}` as `0x${string}`;

    // Register the hash
    await vowChain.write.registerDocument([documentHash]);

    // Check if the hash is registered
    const registered = await vowChain.read.isRegistered([
      documentHash,
    ]);

    // The result should be true
    assert.equal(registered, true);
  });

  it("Should reject duplicate document hashes", async function () {
    // Deploy a new contract
    const vowChain = await viem.deployContract("VowChain");

    // Create a test hash
    const documentHash = `0x${"22".repeat(32)}` as `0x${string}`;

    // Register the hash for the first time
    await vowChain.write.registerDocument([documentHash]);

    // Registering the same hash again should fail
    await assert.rejects(
      vowChain.write.registerDocument([documentHash]),
      /Document already registered/
    );
  });

  it("Should return false for an unknown document hash", async function () {
    // Deploy a new contract
    const vowChain = await viem.deployContract("VowChain");

    // Create a hash that has not been registered
    const unknownHash = `0x${"33".repeat(32)}` as `0x${string}`;

    // Check if the hash exists
    const registered = await vowChain.read.isRegistered([unknownHash]);

    // The result should be false
    assert.equal(registered, false);
  });

  it("Should reject an empty document hash", async function () {
    // Deploy a new contract
    const vowChain = await viem.deployContract("VowChain");

    // Create an empty hash (32 zero bytes)
    const emptyHash = `0x${"00".repeat(32)}` as `0x${string}`;

    // Registering an empty hash should fail
    await assert.rejects(
      vowChain.write.registerDocument([emptyHash]),
      /Invalid document hash/
    );
  });

  it("Should return correct document information", async function () {
    // Deploy a new contract
    const vowChain = await viem.deployContract("VowChain");

    // Get the wallet used for registration
    const [wallet] = await viem.getWalletClients();

   // Create a test hash
    const documentHash = `0x${"44".repeat(32)}` as `0x${string}`;

    // Register the document hash
    await vowChain.write.registerDocument([documentHash]);

    // Retrieve the stored document
    const document = await vowChain.read.getDocument([documentHash]);

    // Check that the stored information is correct
    assert.equal(document.hash, documentHash);

    assert.equal(
      document.registeredBy.toLowerCase(),
      wallet.account.address.toLowerCase()
    );

    assert.ok(document.timestamp > 0n);
  });

  it("Should reject an unknown document", async function () {
    // Deploy a new contract
    const vowChain = await viem.deployContract("VowChain");

    // Create a hash that has not been registered
    const unknownHash = `0x${"55".repeat(32)}` as `0x${string}`;

    // Trying to retrieve an unknown document should fail
    await assert.rejects(
      vowChain.read.getDocument([unknownHash]),
      /Document not found/
    );
  });
});
