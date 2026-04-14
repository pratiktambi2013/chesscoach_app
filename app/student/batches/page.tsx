import { redirect } from "next/navigation";

export default function LegacyStudentBatchesPage() {
  redirect("/student/my-batches");
}