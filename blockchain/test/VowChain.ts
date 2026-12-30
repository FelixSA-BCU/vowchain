import assert from "node:assert/strict";
import { describe, it } from "node:test";
import hre from "hardhat";

const { viem } = await hre.network.create();

describe("VowChain", function () {
  it("Should register a valid document hash", async function () {
  
    const vowChain = await viem.deployContract("VowChain");

    const documentHash = `0x${"11".repeat(32)}` as `0x${string}`;

    await vowChain.write.registerDocument([documentHash]);

    const registered = await vowChain.read.isRegistered([
      documentHash,
    ]);

    assert.equal(registered, true);
  });

  it("Should reject duplicate document hashes", async function () {
   
    const vowChain = await viem.deployContract("VowChain");

    const documentHash = `0x${"22".repeat(32)}` as `0x${string}`;

    await vowChain.write.registerDocument([documentHash]);

    await assert.rejects(
      vowChain.write.registerDocument([documentHash]),
      /Document already registered/
    );
  });

  it("Should return false for an unknown document hash", async function () {
    
    const vowChain = await viem.deployContract("VowChain");

    const unknownHash = `0x${"33".repeat(32)}` as `0x${string}`;

    const registered = await vowChain.read.isRegistered([unknownHash]);

    assert.equal(registered, false);
  });

  it("Should reject an empty document hash", async function () {
    
    const vowChain = await viem.deployContract("VowChain");

    const emptyHash = `0x${"00".repeat(32)}` as `0x${string}`;

    await assert.rejects(
      vowChain.write.registerDocument([emptyHash]),
      /Invalid document hash/
    );
  });

  it("Should return correct document information", async function () {
    
    const vowChain = await viem.deployContract("VowChain");

    const [wallet] = await viem.getWalletClients();

    const documentHash = `0x${"44".repeat(32)}` as `0x${string}`;

    await vowChain.write.registerDocument([documentHash]);

    const document = await vowChain.read.getDocument([documentHash]);

    assert.equal(document.hash, documentHash);

    assert.equal(
      document.registeredBy.toLowerCase(),
      wallet.account.address.toLowerCase()
    );

    assert.ok(document.timestamp > 0n);
  });

  it("Should reject an unknown document", async function () {
  
    const vowChain = await viem.deployContract("VowChain");

    const unknownHash = `0x${"55".repeat(32)}` as `0x${string}`;

    await assert.rejects(
      vowChain.read.getDocument([unknownHash]),
      /Document not found/
    );
  });
});
