import type { generateRegistrationReceipt } from "./generateReceipt";

type RegistrationReceipt = Awaited<
  ReturnType<typeof generateRegistrationReceipt>
>;

export function downloadRegistrationReceipt(
  receipt: RegistrationReceipt
) {
  
  const json = JSON.stringify(receipt, null, 2);

  const blob = new Blob([json], {
    type: "application/json",
  });

  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = `vowchain-receipt-${receipt.documentHash.slice(2, 10)}.json`;

  document.body.appendChild(link);
  link.click();
  link.remove();

  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
