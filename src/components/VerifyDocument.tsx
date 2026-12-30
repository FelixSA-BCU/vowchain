import { useState } from "react";
import { hashPdf } from "../utils/hashPdf";
import { isDocumentRegistered } from "../utils/checkRegistration";
import { verifyRegistrationTransaction } from "../utils/verifyRegistrationTransaction";
import { sepolia } from "viem/chains";
import { VOWCHAIN_ADDRESS } from "../config/vowChain";

export default function VerifyDocument() {
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [pdfHash, setPdfHash] = useState("");
  const [pdfError, setPdfError] = useState("");
  const [receiptHash, setReceiptHash] = useState("");
  const [receiptTransactionHash, setReceiptTransactionHash] = useState("");
  const [receiptError, setReceiptError] = useState("");
  const [isRegistered, setIsRegistered] = useState<boolean | null>(null);
  const [isCheckingChain, setIsCheckingChain] = useState(false);
  const [chainError, setChainError] = useState(""); 
  const [isTransactionVerified, setIsTransactionVerified] =
    useState<boolean | null>(null);
  const [isVerifyingTransaction, setIsVerifyingTransaction] =
    useState(false);
  const [transactionError, setTransactionError] = useState("");

  async function handleCheckRegistration() {
    if (
      !pdfHash ||
      !receiptHash ||
      !receiptTransactionHash ||
      pdfHash.toLowerCase() !== receiptHash.toLowerCase()
    ) {
      return;
    }

    setIsRegistered(null);
    setIsTransactionVerified(null);
    setChainError("");
    setTransactionError("");
    setIsCheckingChain(true);

    try {
      const registered = await isDocumentRegistered(
        receiptHash as `0x${string}`
      );

      setIsRegistered(registered);

      if (!registered) return;

      setIsVerifyingTransaction(true);

      try {
        const verified = await verifyRegistrationTransaction(
          receiptHash as `0x${string}`,
          receiptTransactionHash as `0x${string}`
        );

        setIsTransactionVerified(verified);
      } catch (error) {
        console.error("Transaction verification error:", error);
        setTransactionError(
           error instanceof Error &&
             error.name === "TransactionReceiptNotFoundError"
             ? "Transaction receipt not found. The transaction hash may be incorrect, or the RPC provider may not have the receipt."
             : "Could not verify the receipt transaction on Ethereum Sepolia. Please try again later."
        );
      } finally {
        setIsVerifyingTransaction(false);
      }
    } catch (error) {
      console.error("Blockchain verification error:", error);
      setChainError(
        "Could not check the registration on Ethereum Sepolia."
      );
    } finally {
      setIsCheckingChain(false);
    }
  }

  return (
    <section>
      <h2>Verify a Document</h2>
      <p>
        Upload a PDF document and its registration receipt
        to verify the document on Ethereum Sepolia.
      </p>

      <p>
        Note: Re-saving a PDF may change its underlying bytes,
        even if the visible content looks identical.
        This will produce a different SHA-256 hash and
        cause a verification mismatch.
      </p>

      <p>
        Important: VowChain verifies document integrity
        against a blockchain registration. It does not
        verify legal validity, document ownership,
        identities or signatures.
      </p>

      <div>
        <label htmlFor="verify-pdf">PDF Document</label>
        <input
          className="pdf-file-input"
          id="verify-pdf"
          type="file"
          accept=".pdf,application/pdf"
          
          onChange={async (event) => {
            const file = event.target.files?.[0] ?? null;

            setPdfFile(file);
            setPdfHash("");
            setPdfError("");
            setIsRegistered(null);
            setIsTransactionVerified(null);
            setChainError("");
            setTransactionError("");

            if (file) {
              try {
                const hash = await hashPdf(file);
                setPdfHash(hash);
              } catch (error) {
                console.error("Failed to hash PDF:", error);
                setPdfError(
                  error instanceof Error 
                    ? error.message
                    : "Could not read the selected PDF."
                );
              }
            }
          }}

        />
        {pdfFile && <p>Selected PDF: {pdfFile.name}</p>}

        {pdfError && (
          <p role="alert">{pdfError}</p>
        )}

        {pdfHash && (
          <p style={{ overflowWrap: "anywhere" }}>
            SHA-256 Hash: {pdfHash}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="verify-receipt">JSON Receipt</label>
        <input
          className="pdf-file-input"
          id="verify-receipt"
          type="file"
          accept=".json,application/json"
          
          
          onChange={async (event) => {
            const file = event.target.files?.[0] ?? null;
            
            setReceiptFile(file);
            setReceiptHash("");
            setReceiptTransactionHash("");
            setReceiptError("");
            setIsRegistered(null);
            setIsTransactionVerified(null);
            setChainError("");
            setTransactionError("");

            if (!file) return;

            try {
              const text = await file.text();
              const receipt: unknown = JSON.parse(text);

              if (
                !receipt ||
                typeof receipt !== "object" ||
                !("documentHash" in receipt) ||
                typeof receipt.documentHash !== "string" ||
                !/^0x[0-9a-fA-F]{64}$/.test(receipt.documentHash)
            ) {
              throw new Error("Invalid document hash in receipt");
            }

            if (
              !("chainId" in receipt) ||
              receipt.chainId !== sepolia.id ||
              !("network" in receipt) ||
              receipt.network !== "Ethereum Sepolia" ||
              !("contractAddress" in receipt) ||
              typeof receipt.contractAddress !== "string" ||
              receipt.contractAddress.toLowerCase() !==
                VOWCHAIN_ADDRESS.toLowerCase()
            ) {
              throw new Error(
                "Receipt network or contract does not match VowChain."
              );
            }

            if (
              !("transactionHash" in receipt) ||
              typeof receipt.transactionHash !== "string" ||
              !/^0x[0-9a-fA-F]{64}$/.test(receipt.transactionHash)
            ) {
              throw new Error("Invalid transaction hash in receipt");
            }

            setReceiptTransactionHash(receipt.transactionHash);

            setReceiptHash(receipt.documentHash);
          } catch (error) {
            console.error("Failed to read receipt:", error);
            setReceiptError(
              error instanceof Error &&
                error.message ===
                  "Receipt network or contract does not match VowChain."
                ? "Invalid receipt: Wrong network or smart contract. Expected Ethereum Sepolia and the VowChain contract."
                : "Could not read the receipt or its document hash."
            );
          }
        }}

        />
        {receiptFile && (
          <p>Selected receipt: {receiptFile.name}</p>
        )}
        {receiptHash && (
          <p style={{ overflowWrap: "anywhere" }}>
            Receipt Hash: {receiptHash}
          </p>
        )}
        {receiptTransactionHash && (
          <p style={{ overflowWrap: "anywhere" }}>
            Transaction Hash: {receiptTransactionHash}
          </p>
        )}
        {receiptError && (
          <p role="alert">{receiptError}</p>
        )}

        {pdfHash && receiptHash && (
          pdfHash.toLowerCase() === receiptHash.toLowerCase() ? (
            <p role="status">
              PDF hash matches the receipt.
              Blockchain verification is still required.
            </p>
          ) : (
            <p role="alert">
              Mismatch: The PDF does not match the
              document hash in this receipt.
            </p>
          )
        )}

        {pdfHash &&
          receiptHash &&
          pdfHash.toLowerCase() === receiptHash.toLowerCase() && (
            <button
              onClick={handleCheckRegistration}
              disabled={isCheckingChain}
            >
              {isCheckingChain
                ? "Checking Blockchain..."
                : "Check Blockchain"}
            </button>
          )}

        
        {pdfHash &&
          receiptHash &&
          pdfHash.toLowerCase() === receiptHash.toLowerCase() && (
            <>
              {isRegistered === true && (
                <>
                  <p>Document registration found on Ethereum Sepolia.</p>

                  {isVerifyingTransaction && (
                    <p role="status">
                      Verifying registration transaction...
                    </p>
                  )}

                  {isTransactionVerified === true && (
                    <p role="status">
                      Document verified successfully!
                      PDF hash, blockchain registration and transaction match.
                    </p>
                  )}

                  {isTransactionVerified === false && (
                    <p role="alert">
                      Transaction verification failed.
                      The transaction does not match the expected registration.
                    </p>
                  )}

                  {transactionError && (
                    <p role="alert">{transactionError}</p>
                  )}
                </>
              )}

              {isRegistered === false && (
                <p role="alert">
                  No registration found for this document hash
                  on Ethereum Sepolia.
                </p>
              )}

              {chainError && (
                <p role="alert">{chainError}</p>
              )}
            </>
          )}

      </div>
    </section>
  );
}
