
import { useState, type ChangeEvent } from "react";
import { hashPdf } from "../utils/hashPdf";
import { registerDocumentOnChain } from "../utils/registerDocument";
import { generateRegistrationReceipt } from "../utils/generateReceipt";
import { downloadRegistrationReceipt } from "../utils/downloadReceipt";


export default function PdfHashUploader() {
  const [fileName, setFileName] = useState("");
  const [hash, setHash] = useState<`0x${string}` | "">("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [receiptMessage, setReceiptMessage] = useState("");
  const [registrationError, setRegistrationError] = useState("");
  const [transactionHash, setTransactionHash] = useState<`0x${string}` | "">("");



  async function handleFileChange(
    event: ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];

    if (!file) return;

    setFileName(file.name);
    setHash("");
    setError("");
    setRegistrationError("");
    setTransactionHash("");
    setReceiptMessage("");
    setIsLoading(true);

    try {
      const result = await hashPdf(file);
      setHash(result);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setIsLoading(false);
    }
  }

  async function handleRegister() {
    if (!hash) {
      setRegistrationError("Please select a PDF first.");
      return;
    }

    setRegistrationError("");
    setTransactionHash("");
    setIsRegistering(true);

    try {
      const txHash = await registerDocumentOnChain(hash);
      setTransactionHash(txHash);
    
    
    } catch (err) {
      const message = err instanceof Error ? err.message : "";

      if (/user rejected|user denied transaction signature/i.test(message)) {
        setRegistrationError(
          "Transaction cancelled. No document was registered."
        );
      } else if (message.includes("This document is already registered.")) {
        setRegistrationError(
          "This document is already registered."
        );

      } else if (
        /insufficient sepolia eth|insufficient funds|insufficient balance|not enough funds/i.test(message)
      ) {
        setRegistrationError(
          "Insufficient Sepolia ETH. Please add test ETH to your wallet."
        );
      } else {
        setRegistrationError(
          "Registration failed. Please try again."
        );
        console.error("Registration error:", err);
      }
    
    } finally {
      setIsRegistering(false);
    }
  }

async function handleDownloadReceipt() {
  if (!hash || !transactionHash) {
    return;
  }

  setRegistrationError("");
  setReceiptMessage("");
  setIsDownloading(true);

  try {
    // Get verified registration data from Sepolia
    const receipt = await generateRegistrationReceipt(
      hash,
      transactionHash
    );

    // Download the receipt as JSON
    downloadRegistrationReceipt(receipt);
    
     // Show confirmation after starting the download
    setReceiptMessage(
      "Receipt generated successfully! Your JSON download has started."
    );

  } catch (err) {
    console.error("Receipt generation error:", err);
    setRegistrationError(
      "Failed to generate receipt. Please try again."
    );
  } finally {
    setIsDownloading(false);
  }
}

  return (
    <div>
      <h2>Hash PDF Document</h2>

      <input
        type="file"
        accept=".pdf,application/pdf"
        onChange={handleFileChange}
        disabled={isRegistering}
      />

      {fileName && <p>Selected file: {fileName}</p>}

      {isLoading && <p>Generating SHA-256 hash...</p>}

      {error && <p role="alert">{error}</p>}

      
      {hash && (
        <div>
          <h3>SHA-256 Hash</h3>
          <p style={{ overflowWrap: "anywhere" }}>{hash}</p>

          <button
            onClick={handleRegister}
            disabled={isRegistering}
          >
            {isRegistering
              ? "Registering..."
              : "Register on Blockchain"}
          </button>

          {registrationError && (
            <p role="alert">{registrationError}</p>
          )}

          {transactionHash && (
            <div>
              <p>Document registered successfully!</p>
              <p>Transaction Hash:</p>
              <p style={{ overflowWrap: "anywhere" }}>
                {transactionHash}
              </p>

              <a
                href={`https://sepolia.etherscan.io/tx/${transactionHash}`}
                target="_blank"
                rel="noopener noreferrer"
             >
                View transaction on Etherscan
              </a>

              <button
                onClick={handleDownloadReceipt}
                disabled={isDownloading}
              >
                {isDownloading
                  ? "Generating Receipt..."
                  : "Download Receipt"}
              </button>

              {receiptMessage && (
                <p role="status">{receiptMessage}</p>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
