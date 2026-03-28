import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const db = getDb();
  const body = await req.json();
  db.prepare(`UPDATE approvals SET status = ?, resolved_at = datetime('now'), resolved_by = ?, notes = ? WHERE id = ?`).run(
    body.status, body.resolved_by || "admin", body.notes || null, id
  );
  return NextResponse.json({ success: true });
}
