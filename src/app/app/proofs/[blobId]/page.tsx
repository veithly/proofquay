import { ReceiptClient } from "./receipt-client";

export default async function ReceiptPage({ params }: { params: Promise<{ blobId: string }> }) {
  const { blobId } = await params;
  return <ReceiptClient blobId={decodeURIComponent(blobId)} />;
}
