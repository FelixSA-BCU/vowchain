
import type { generateRegistrationReceipt } from "./generateReceipt";

type RegistrationReceipt = Awaited<
  ReturnType<typeof generateRegistrationReceipt>
>;

export function downloadRegistrationReceipt(
  receipt: RegistrationReceipt
) {
  // Convert the receipt to formatted JSON
  const json = JSON.stringify(receipt, null, 2);

  // Create a downloadable JSON file
  const blob = new Blob([json], {
    type: "application/json",
  });

  // Create a temporary download URL
  const url = URL.createObjectURL(blob);

  // Create a download link
  const link = document.createElement("a");
  link.href = url;
  link.download = `vowchain-receipt-${receipt.documentHash.slice(2, 10)}.json`;

  // Start the download
  document.body.appendChild(link);
  link.click();
  link.remove();

  // Clean up the temporary URL
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
