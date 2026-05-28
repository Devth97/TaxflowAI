import { TaxFlowApp } from "@/components/taxflow-app";

export default async function InvoiceDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <TaxFlowApp route={`/invoices/${id}`} />;
}
