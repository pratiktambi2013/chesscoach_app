"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Card, CardTitle } from "@/components/shared/ui/card";
import { Select } from "@/components/shared/ui/select";
import { Table, TBody, TD, TH, THead, TR } from "@/components/shared/ui/table";
import { useCallback } from "react";

interface AttendanceStudent {
  id: number;
  name: string;
  email: string;
  status: "PRESENT" | "ABSENT";
}

export default function AttendancePage() {
  const params = useParams();
  const batchId = Number((params as { batchId: string }).batchId);
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [batchName, setBatchName] = useState("");
  const [students, setStudents] = useState<AttendanceStudent[]>([]);

  const loadAttendance = useCallback(async (selectedDate: string) => {
    const response = await fetch(`/api/coach/batches/${batchId}/attendance?date=${selectedDate}`, {
      cache: "no-store",
    });

    if (!response.ok) {
      return;
    }

    const payload = await response.json();
    setBatchName(payload.batch.batchName);
    setStudents(payload.students);
  }, [batchId]);

  useEffect(() => {
    if (batchId) {
      void loadAttendance(date);
    }
  }, [batchId, date, loadAttendance]);

  const updateStatus = async (studentId: number, status: "PRESENT" | "ABSENT") => {
    const response = await fetch(`/api/coach/batches/${batchId}/attendance`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ studentId, status, date }),
    });

    if (!response.ok) {
      return;
    }

    setStudents((prev) =>
      prev.map((student) =>
        student.id === studentId ? { ...student, status } : student
      )
    );
  };

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-3xl text-slateboard-900">Attendance</h1>
          <p className="text-sm text-slateboard-700">Batch: {batchName || `#${batchId}`}</p>
        </div>

        <input
          type="date"
          value={date}
          onChange={(event) => setDate(event.target.value)}
          className="h-10 rounded-xl border border-slateboard-200 px-3 text-sm"
        />
      </div>

      <Card className="overflow-hidden p-0">
        <Table>
          <THead>
            <TR>
              <TH>Student</TH>
              <TH>Email</TH>
              <TH>Status</TH>
            </TR>
          </THead>
          <TBody>
            {students.length === 0 && (
              <TR>
                <TD colSpan={3}>No students are enrolled in this batch yet.</TD>
              </TR>
            )}
            {students.map((student) => (
              <TR key={student.id}>
                <TD className="font-semibold">{student.name}</TD>
                <TD>{student.email}</TD>
                <TD>
                  <Select
                    value={student.status}
                    onValueChange={(value) =>
                      void updateStatus(student.id, value as "PRESENT" | "ABSENT")
                    }
                    options={[
                      { value: "PRESENT", label: "Present" },
                      { value: "ABSENT", label: "Absent" },
                    ]}
                  />
                </TD>
              </TR>
            ))}
          </TBody>
        </Table>
      </Card>
    </section>
  );
}
