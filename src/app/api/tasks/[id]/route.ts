import { NextRequest, NextResponse } from "next/server";
import { execute } from "@/lib/db";

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json();
  const fields = Object.keys(body).filter(k => k !== "id").map(k => `${k} = ?`).join(", ");
  const values = Object.keys(body).filter(k => k !== "id").map(k => body[k]);
  if (fields) {
    await execute(`UPDATE tasks SET ${fields} WHERE id = ?`, ...values, id);
  }
  return NextResponse.json({ success: true });
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await execute("DELETE FROM tasks WHERE id = ?", id);
  return NextResponse.json({ success: true });
}
