import { redirect } from "next/navigation";

export default function LegacyStudentBatchDetailPage() {
  redirect("/student/my-batches");
}