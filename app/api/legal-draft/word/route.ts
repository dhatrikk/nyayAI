import { NextRequest, NextResponse } from "next/server";
import { createNoticeDocx } from "@/lib/docx";
import type { LegalNotice } from "@/lib/legal-notice";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const notice = await request.json() as LegalNotice;
    if (!notice?.id || !notice?.subject || !Array.isArray(notice?.facts)) {
      return NextResponse.json({ error: "Invalid legal notice data." }, { status: 400 });
    }
    const file = createNoticeDocx(notice);
    const safeId = notice.id.replace(/[^a-zA-Z0-9-]/g, "").slice(0, 36);
    return new NextResponse(new Uint8Array(file), {
      headers: {
        "Content-Type": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "Content-Disposition": `attachment; filename="NyayAI-Legal-Notice-${safeId}.docx"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("Word export error:", error);
    return NextResponse.json({ error: "Could not create the Word document." }, { status: 500 });
  }
}
