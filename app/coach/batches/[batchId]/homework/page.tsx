import { redirect } from "next/navigation";

export default async function LegacyHomeworkRoute({
  params,
}: {
  params: Promise<{ batchId: string }>;
}) {
  const { batchId } = await params;
  redirect(`/coach/homework/create?batchId=${batchId}`);
}