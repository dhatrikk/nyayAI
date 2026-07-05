import { NextRequest, NextResponse } from "next/server";
import { callGroq, GroqMessage } from "@/lib/grok";
import {
  CASE_TYPE_LABELS,
  LegalNoticeInput,
  normalizeGeneratedNotice,
} from "@/lib/legal-notice";

const SYSTEM_PROMPT = `You are an Indian legal drafting copilot used by enrolled advocates.
Return only one valid JSON object. Do not add markdown or formatting instructions.

Your job is limited to converting supplied facts into careful legal prose. Never invent a date, amount, party, document, transaction, court, statute or section. Preserve the user's chronology. If a legal citation is uncertain, omit it and add a short item to verificationNotes.

Required JSON shape:
{
  "subject": "concise subject line",
  "facts": ["one numbered-paragraph fact per string"],
  "legalGrounds": [{"proposition":"legal proposition", "citation":"exact statute and section or empty", "requiresVerification":true}],
  "demands": ["one precise demand per string"],
  "consequence": "reserved-remedies paragraph without threats or guaranteed outcomes",
  "verificationNotes": ["missing fact or citation that advocate must verify"]
}

Write formal Indian English. Do not claim guilt, liability, fraud, criminality, or entitlement as established fact. Attribute disputed assertions to the client. Do not use obsolete criminal-law citations unless the supplied events and applicable law clearly justify them. All legalGrounds must set requiresVerification to true.`;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as LegalNoticeInput;

    const {
      senderName,
      senderAddress,
      receiverName,
      receiverAddress,
      caseType,
      factsOfCase,
      reliefSought,
      responseDeadline,
      advocateName,
      advocateAddress,
      advocateContact,
      enrollmentNumber,
    } = body;

    // Validation
    if (
      !senderName ||
      !senderAddress ||
      !receiverName ||
      !receiverAddress ||
      !caseType ||
      !factsOfCase ||
      !reliefSought ||
      !responseDeadline
    ) {
      return NextResponse.json(
        { error: "All fields are required." },
        { status: 400 }
      );
    }

    const caseTypeLabel = CASE_TYPE_LABELS[caseType] ?? caseType;
    const today = new Date().toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "Asia/Kolkata",
    });

    const userMessage = `Create the JSON content fields for an advocate-reviewed Indian legal notice.

**Date:** ${today}

**SENDER (Notice Issuer):**
Name: ${senderName}
Address: ${senderAddress}

**RECEIVER (Notice Recipient):**
Name: ${receiverName}
Address: ${receiverAddress}

**Case Type:** ${caseTypeLabel}

**ADVOCATE / CHAMBER (do not repeat these details in generated prose):**
Name: ${advocateName || "Not supplied"}
Address: ${advocateAddress || "Not supplied"}
Contact: ${advocateContact || "Not supplied"}
Enrollment number: ${enrollmentNumber || "Not supplied"}

**Facts of the Case:**
${factsOfCase}

**Relief Sought:**
${reliefSought}

**Response Deadline:** ${responseDeadline} days from the date of receipt of this notice

Separate compound facts into chronological paragraph strings. Do not create layout, headings, address blocks, signature blocks, or numbering; the application adds those deterministically.`;

    const messages: GroqMessage[] = [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: userMessage },
    ];

    const generatedJson = await callGroq(messages, {
      temperature: 0.2,
      max_tokens: 3000,
      json: true,
    });
    let parsed: unknown;
    try {
      parsed = JSON.parse(generatedJson);
    } catch {
      throw new Error("The drafting model returned invalid structured data. Please try again.");
    }
    const id = crypto.randomUUID();
    const notice = normalizeGeneratedNotice(parsed, body, id, today);

    return NextResponse.json({ notice });
  } catch (error) {
    console.error("Legal draft API error:", error);

    if (error instanceof Error) {
      if (error.message.includes("GROQ_API_KEY")) {
        return NextResponse.json(
          {
            error:
              "API key not configured. Please set GROQ_API_KEY in your environment.",
          },
          { status: 503 }
        );
      }
      if (error.message.includes("401") || error.message.includes("403")) {
        return NextResponse.json(
          { error: "Invalid API key. Please check your GROQ_API_KEY." },
          { status: 401 }
        );
      }
      if (error.message.includes("429")) {
        return NextResponse.json(
          {
            error: "Rate limit exceeded. Please wait a moment and try again.",
          },
          { status: 429 }
        );
      }
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json(
      { error: "An unexpected error occurred. Please try again." },
      { status: 500 }
    );
  }
}
