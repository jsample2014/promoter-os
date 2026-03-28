import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const db = getDb();
  const body = await req.json();
  const fields = Object.keys(body).filter(k => k !== "id").map(k => `${k} = ?`).join(", ");
  const values = Object.keys(body).filter(k => k !== "id").map(k => body[k]);
  if (fields) {
    db.prepare(`UPDATE tasks SET ${fields} WHERE id = ?`).run(...values, id);
  }
  return NextResponse.json({ success: true });
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  getDb().prepare("DELETE FROM tasks WHERE id = ?").run(id);
  return NextResponse.json({ success: true });
}
