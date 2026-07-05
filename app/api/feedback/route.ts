import { NextRequest, NextResponse } from "next/server";
import { savePilotRow } from "@/lib/pilot-store";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const rating = Number(body.rating);
    if (!body.draftId || !Number.isInteger(rating) || rating < 1 || rating > 5) {
      return NextResponse.json({ error: "Draft ID and a 1–5 rating are required." }, { status: 400 });
    }
    await savePilotRow("feedback", {
      timestamp: new Date().toISOString(),
      draft_id: String(body.draftId).slice(0, 64),
      session_id: String(body.sessionId ?? "").slice(0, 64),
      rating,
      accuracy: String(body.accuracy ?? "").slice(0, 40),
      ease_of_use: String(body.easeOfUse ?? "").slice(0, 40),
      comments: String(body.comments ?? "").slice(0, 2000),
    });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Feedback storage error:", error);
    return NextResponse.json({ error: "Feedback could not be stored." }, { status: 500 });
  }
}
