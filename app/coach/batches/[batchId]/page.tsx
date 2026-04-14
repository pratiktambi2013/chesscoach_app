import { redirect } from "next/navigation";

export default async function BatchOverviewPage({
  params,
}: {
  params: Promise<{ batchId: string }>;
}) {
  const { batchId } = await params;
  redirect(`/coach/batches/${batchId}/attendance`);
}