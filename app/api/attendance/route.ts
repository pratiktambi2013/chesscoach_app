import { NextResponse } from "next/server";

function deprecated() {
  return NextResponse.json(
    { error: "Deprecated endpoint. Use /api/coach, /api/student, or /api/shared routes." },
    { status: 410 }
  );
}

export async function GET() {
  return deprecated();
}

export async function POST() {
  return deprecated();
}

export async function PATCH() {
  return deprecated();
}

export async function PUT() {
  return deprecated();
}

export async function DELETE() {
  return deprecated();
}