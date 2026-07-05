import { NextRequest, NextResponse } from "next/server";
import { savePilotRow } from "@/lib/pilot-store";

export const runtime = "nodejs";
const allowedEvents = new Set(["notice_generated", "word_downloaded", "pdf_downloaded", "feedback_submitted"]);

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    if (!allowedEvents.has(body.event) || !body.sessionId) {
      return NextResponse.json({ error: "Invalid anonymous analytics event." }, { status: 400 });
    }
    await savePilotRow("usage_events", {
      timestamp: new Date().toISOString(),
      event: body.event,
      session_id: String(body.sessionId).slice(0, 64),
      draft_id: String(body.draftId ?? "").slice(0, 64),
      case_type: String(body.caseType ?? "").slice(0, 80),
    });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Analytics storage error:", error);
    return NextResponse.json({ error: "Analytics event could not be stored." }, { status: 500 });
  }
}
