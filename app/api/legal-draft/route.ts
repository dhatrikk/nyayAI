import { NextRequest, NextResponse } from "next/server";
import { callGroq, GroqMessage } from "@/lib/grok";

const SYSTEM_PROMPT = `You are an expert Indian legal drafting assistant.
Generate a professionally formatted print-ready Indian legal notice structured as:
1. Legal Heading
2. Sender Details
3. Receiver Details
4. Facts of the Case
5. Legal Basis
6. Demand
7. Response Deadline
8. Signature Block

Cite specific section numbers wherever applicable.
Example: Section 138, Negotiable Instruments Act; Section 420, Indian Penal Code; Consumer Protection Act, 2019.
Mark any legal citation as requiring lawyer verification with the annotation: [Verify with Lawyer].
Use professional Indian legal notice formatting with proper formal language.
Use "I" for sender when it's an individual. Use "We" when it's a firm/company.
Include the date at the top of the notice.
Make it print-ready and complete.`;

const CASE_TYPE_LABELS: Record<string, string> = {
  cheque_bounce: "Cheque Bounce (Section 138, Negotiable Instruments Act)",
  consumer_complaint: "Consumer Complaint (Consumer Protection Act, 2019)",
  employment_dispute:
    "Employment Dispute (Industrial Disputes Act, 1947 / Labour Laws)",
  property_dispute: "Property Dispute (Transfer of Property Act, 1882)",
  rent_recovery:
    "Rent Recovery (Transfer of Property Act / State Rent Control Act)",
  landlord_tenant:
    "Landlord-Tenant Dispute (Transfer of Property Act / State Rent Control Act)",
  cyber_fraud:
    "Cyber Fraud / Online Fraud (IT Act, 2000 / Indian Penal Code / BNS, 2023)",
};

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const {
      senderName,
      senderAddress,
      receiverName,
      receiverAddress,
      caseType,
      factsOfCase,
      reliefSought,
      responseDeadline,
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
    });

    const userMessage = `Please draft a formal Indian legal notice with the following details:

**Date:** ${today}

**SENDER (Notice Issuer):**
Name: ${senderName}
Address: ${senderAddress}

**RECEIVER (Notice Recipient):**
Name: ${receiverName}
Address: ${receiverAddress}

**Case Type:** ${caseTypeLabel}

**Facts of the Case:**
${factsOfCase}

**Relief Sought:**
${reliefSought}

**Response Deadline:** ${responseDeadline} days from the date of receipt of this notice

Please generate a complete, formally worded, print-ready Indian legal notice. Include all relevant sections, cite applicable laws with section numbers (marked [Verify with Lawyer]), and format it professionally.`;

    const messages: GroqMessage[] = [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: userMessage },
    ];

    const generatedNotice = await callGroq(messages, {
      temperature: 0.4,
      max_tokens: 3000,
    });

    return NextResponse.json({ notice: generatedNotice });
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
