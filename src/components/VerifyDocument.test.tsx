
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import VerifyDocument from "./VerifyDocument";
import { verifyRegistrationTransaction } from "../utils/verifyRegistrationTransaction";
import { hashPdf } from "../utils/hashPdf";


vi.mock("../utils/hashPdf", () => ({
  hashPdf: vi.fn().mockResolvedValue(
    "0x" + "a".repeat(64)
  ),
}));

vi.mock("../utils/checkRegistration", () => ({
  isDocumentRegistered: vi.fn().mockResolvedValue(true),
}));

vi.mock("../utils/verifyRegistrationTransaction", () => ({
  verifyRegistrationTransaction: vi.fn().mockResolvedValue(true),
}));

describe("VerifyDocument", () => {
  it("displays the document verification form", () => {
    render(<VerifyDocument />);

    expect(
      screen.getByRole("heading", {
        name: "Verify a Document",
      })
    ).toBeTruthy();

    expect(
      screen.getByLabelText("PDF Document")
    ).toHaveProperty("type", "file");

    expect(
      screen.getByLabelText("JSON Receipt")
    ).toHaveProperty("type", "file");
  });

  it("shows an error for an invalid JSON receipt", async () => {
    render(<VerifyDocument />);

    const file = new File(
      ['{"test": "invalid receipt"}'],
      "invalid-receipt.json",
      { type: "application/json" }
    );

    Object.defineProperty(file, "text", {
      value: vi.fn().mockResolvedValue(
        '{"test": "invalid receipt"}'
      ),
    });

    fireEvent.change(
      screen.getByLabelText("JSON Receipt"),
      {
        target: { files: [file] },
      }
    );

    const alert = await screen.findByRole("alert");

    expect(alert.textContent).toContain(
      "Could not read the receipt or its document hash."
    );
  });

  it("rejects a receipt from the wrong network", async () => {
    render(<VerifyDocument />);

    const receipt = {
      documentHash: "0x" + "a".repeat(64),
      transactionHash: "0x" + "b".repeat(64),
      chainId: 1,
      network: "Ethereum Sepolia",
      contractAddress: "0x884f383142a2d21c820349f3ff32d695ecb165f6",
    };

    const json = JSON.stringify(receipt);

    const file = new File(
      [json],
      "invalid-network-receipt.json",
      { type: "application/json" }
    );

    Object.defineProperty(file, "text", {
      value: vi.fn().mockResolvedValue(json),
    });

    fireEvent.change(screen.getByLabelText("JSON Receipt"), {
      target: { files: [file] },
    });

    const alert = await screen.findByRole("alert");

    expect(alert.textContent).toContain(
      "Wrong network or smart contract"
    );
  });

  it("rejects a receipt from the wrong contract", async () => {
    render(<VerifyDocument />);

    const receipt = {
      documentHash: "0x" + "a".repeat(64),
      transactionHash: "0x" + "b".repeat(64),
      chainId: 11155111,
      network: "Ethereum Sepolia",
      contractAddress:
        "0x0000000000000000000000000000000000000000",
    };

    const json = JSON.stringify(receipt);

    const file = new File(
      [json],
      "invalid-contract-receipt.json",
      { type: "application/json" }
    );

    Object.defineProperty(file, "text", {
      value: vi.fn().mockResolvedValue(json),
    });

    fireEvent.change(screen.getByLabelText("JSON Receipt"), {
      target: { files: [file] },
    });

    const alert = await screen.findByRole("alert");

    expect(alert.textContent).toContain(
      "Wrong network or smart contract"
    );
  });

  it("shows a mismatch when PDF and receipt hashes differ", async () => {
    render(<VerifyDocument />);

    const pdf = new File(["test PDF"], "test.pdf", {
      type: "application/pdf",
   });

    fireEvent.change(screen.getByLabelText("PDF Document"), {
      target: { files: [pdf] },
    });

    const receipt = {
      documentHash: "0x" + "b".repeat(64),
      transactionHash: "0x" + "c".repeat(64),
      chainId: 11155111,
      network: "Ethereum Sepolia",
      contractAddress:
        "0x884f383142a2d21c820349f3ff32d695ecb165f6",
    };

    const json = JSON.stringify(receipt);

    const file = new File([json], "receipt.json", {
      type: "application/json",
    });

    Object.defineProperty(file, "text", {
      value: vi.fn().mockResolvedValue(json),
    });

    fireEvent.change(screen.getByLabelText("JSON Receipt"), {
      target: { files: [file] },
    });

    const alert = await screen.findByText(
      /Mismatch: The PDF does not match/
    );

    expect(alert.textContent).toContain(
      "document hash in this receipt"
    );

    expect(
      screen.queryByText("Check Blockchain")
    ).toBeNull();
  });

  it("shows success when document verification passes", async () => {
    render(<VerifyDocument />);

    const pdf = new File(["test PDF"], "test.pdf", {
      type: "application/pdf",
    });

    fireEvent.change(screen.getByLabelText("PDF Document"), {
      target: { files: [pdf] },
    });

    const receipt = {
      documentHash: "0x" + "a".repeat(64),
      transactionHash: "0x" + "b".repeat(64),
      chainId: 11155111,
      network: "Ethereum Sepolia",
      contractAddress:
        "0x884f383142a2d21c820349f3ff32d695ecb165f6",
    };

    const json = JSON.stringify(receipt);

    const file = new File([json], "receipt.json", {
      type: "application/json",
    });

    Object.defineProperty(file, "text", {
      value: vi.fn().mockResolvedValue(json),
    });

    fireEvent.change(screen.getByLabelText("JSON Receipt"), {
      target: { files: [file] },
    });

    const button = await screen.findByRole("button", {
      name: "Check Blockchain",
    });

    fireEvent.click(button);

    const success = await screen.findByText(
      /Document verified successfully!/
    );

    expect(success.textContent).toContain(
      "PDF hash, blockchain registration and transaction match."
    );
  });

  it("shows an error when transaction verification fails", async () => {
    vi.mocked(verifyRegistrationTransaction)
      .mockResolvedValueOnce(false);

    render(<VerifyDocument />);

    const pdf = new File(["test PDF"], "test.pdf", {
      type: "application/pdf",
    });

    fireEvent.change(screen.getByLabelText("PDF Document"), {
      target: { files: [pdf] },
    });

    const receipt = {
      documentHash: "0x" + "a".repeat(64),
      transactionHash: "0x" + "b".repeat(64),
      chainId: 11155111,
      network: "Ethereum Sepolia",
      contractAddress:
        "0x884f383142a2d21c820349f3ff32d695ecb165f6",
    };

    const json = JSON.stringify(receipt);

    const file = new File([json], "receipt.json", {
      type: "application/json",
    });

    Object.defineProperty(file, "text", {
      value: vi.fn().mockResolvedValue(json),
    });

    fireEvent.change(screen.getByLabelText("JSON Receipt"), {
      target: { files: [file] },
    });

    const button = await screen.findByRole("button", {
      name: "Check Blockchain",
    });

    fireEvent.click(button);

    const error = await screen.findByText(
      /Transaction verification failed/
    );

    expect(error.textContent).toContain(
      "The transaction does not match the expected registration."
    );

    expect(
      screen.queryByText(/Document verified successfully!/)
    ).toBeNull();
  });

  it("clears verification success when a new PDF is selected", async () => {
    render(<VerifyDocument />);

    const firstPdf = new File(["first PDF"], "first.pdf", {
      type: "application/pdf",
    });

   fireEvent.change(screen.getByLabelText("PDF Document"), {
      target: { files: [firstPdf] },
    });

    const receipt = {
      documentHash: "0x" + "a".repeat(64),
      transactionHash: "0x" + "b".repeat(64),
      chainId: 11155111,
      network: "Ethereum Sepolia",
      contractAddress:
        "0x884f383142a2d21c820349f3ff32d695ecb165f6",
    };

    const json = JSON.stringify(receipt);
    const file = new File([json], "receipt.json", {
      type: "application/json",
    });

    Object.defineProperty(file, "text", {
      value: vi.fn().mockResolvedValue(json),
    });

    fireEvent.change(screen.getByLabelText("JSON Receipt"), {
      target: { files: [file] },
    });

    const button = await screen.findByRole("button", {
      name: "Check Blockchain",
    });

    fireEvent.click(button);

    await screen.findByText(/Document verified successfully!/);

    // Simulate a different hash for the new PDF
    vi.mocked(hashPdf).mockResolvedValueOnce(
      ("0x" + "c".repeat(64)) as `0x${string}`
     );

    const secondPdf = new File(["second PDF"], "second.pdf", {
      type: "application/pdf",
   });

    fireEvent.change(screen.getByLabelText("PDF Document"), {
      target: { files: [secondPdf] },
    });

    // Previous verification must disappear
    expect(
      screen.queryByText(/Document verified successfully!/)
    ).toBeNull();

    // New PDF must produce a mismatch
    await screen.findByText(/Mismatch: The PDF does not match/);
  });

  it("clears verification success when a new receipt is selected", async () => {
    render(<VerifyDocument />);

    const pdf = new File(["test PDF"], "test.pdf", {
      type: "application/pdf",
    });

    fireEvent.change(screen.getByLabelText("PDF Document"), {
      target: { files: [pdf] },
    });

    const receipt = {
      documentHash: "0x" + "a".repeat(64),
      transactionHash: "0x" + "b".repeat(64),
      chainId: 11155111,
      network: "Ethereum Sepolia",
      contractAddress:
        "0x884f383142a2d21c820349f3ff32d695ecb165f6",
    };

    const json = JSON.stringify(receipt);

    const firstFile = new File(
      [json],
      "first-receipt.json",
      { type: "application/json" }
    );

    Object.defineProperty(firstFile, "text", {
      value: vi.fn().mockResolvedValue(json),
    });

    fireEvent.change(screen.getByLabelText("JSON Receipt"), {
      target: { files: [firstFile] },
    });

    const button = await screen.findByRole("button", {
      name: "Check Blockchain",
    });

    fireEvent.click(button);

    await screen.findByText(/Document verified successfully!/);

    // Select another receipt with a different document hash
    const newReceipt = {
      ...receipt,
      documentHash: "0x" + "c".repeat(64),
    };

    const newJson = JSON.stringify(newReceipt);

    const secondFile = new File(
      [newJson],
      "second-receipt.json",
      { type: "application/json" }
    );

    Object.defineProperty(secondFile, "text", {
      value: vi.fn().mockResolvedValue(newJson),
    });

    fireEvent.change(screen.getByLabelText("JSON Receipt"), {
      target: { files: [secondFile] },
    });

    expect(
      screen.queryByText(/Document verified successfully!/)
    ).toBeNull();

    await screen.findByText(
      /Mismatch: The PDF does not match/
    );
  });
});


