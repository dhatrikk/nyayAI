import { NextRequest, NextResponse } from "next/server";
import { callGroq, GroqMessage } from "@/lib/grok";

const SYSTEM_PROMPT = `You are a legal document assistant trained on Indian law. Analyze the provided legal document or contract and return a structured JSON response with exactly these keys:

{
  "summary": "Plain English summary of the entire document in 3-5 sentences, written for a non-lawyer Indian citizen.",
  "keyParties": ["Party 1 name and role", "Party 2 name and role"],
  "importantDates": ["Date 1 with context", "Date 2 with context"],
  "mainObligations": ["Obligation 1", "Obligation 2"],
  "potentialRisks": ["Risk 1", "Risk 2"],
  "redFlags": ["Red flag clause or term 1", "Red flag clause or term 2"],
  "missingClauses": ["Missing clause 1 that is typically expected", "Missing clause 2"],
  "relevantActs": ["Act name and section number", "Act name and section number"]
}

Rules:
- Keep language simple for a non-lawyer Indian citizen.
- "redFlags" should highlight clauses that are unusually one-sided, vague, potentially unfair, or legally risky. Return [] if none.
- "missingClauses" should list standard clauses typically expected in this type of document that are absent (e.g., dispute resolution, termination notice, confidentiality). Return [] if none or if document is not a contract.
- If any legal citation may not be fully certain, append: (Requires verification by a qualified lawyer)
- Do not provide legal advice.
- If a section has no relevant information, return an empty array [].
- Return ONLY valid JSON, no markdown, no explanation outside the JSON.`;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { documentText } = body;

    if (!documentText || typeof documentText !== "string") {
      return NextResponse.json(
        { error: "Document text is required." },
        { status: 400 }
      );
    }

    if (documentText.trim().length < 50) {
      return NextResponse.json(
        { error: "Document is too short to analyze. Please paste a complete legal document." },
        { status: 400 }
      );
    }

    if (documentText.length > 30000) {
      return NextResponse.json(
        { error: "Document is too long. Please paste the most relevant section (max ~30,000 characters)." },
        { status: 400 }
      );
    }

    const userMessage = `Please analyze this legal document and return a structured JSON response as instructed:\n\n${documentText}`;

    const messages: GroqMessage[] = [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: userMessage },
    ];

    const raw = await callGroq(messages, {
      temperature: 0.3,
      max_tokens: 2048,
    });

    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error("Could not parse structured response from AI. Please try again.");
    }

    const parsed = JSON.parse(jsonMatch[0]);

    const result = {
      summary: parsed.summary ?? "",
      keyParties: Array.isArray(parsed.keyParties) ? parsed.keyParties : [],
      importantDates: Array.isArray(parsed.importantDates) ? parsed.importantDates : [],
      mainObligations: Array.isArray(parsed.mainObligations) ? parsed.mainObligations : [],
      potentialRisks: Array.isArray(parsed.potentialRisks) ? parsed.potentialRisks : [],
      redFlags: Array.isArray(parsed.redFlags) ? parsed.redFlags : [],
      missingClauses: Array.isArray(parsed.missingClauses) ? parsed.missingClauses : [],
      relevantActs: Array.isArray(parsed.relevantActs) ? parsed.relevantActs : [],
    };

    return NextResponse.json({ result });
  } catch (error) {
    console.error("Document summary API error:", error);

    if (error instanceof Error) {
      if (error.message.includes("GROQ_API_KEY")) {
        return NextResponse.json(
          { error: "API key not configured. Please set GROQ_API_KEY in your environment." },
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
          { error: "Rate limit exceeded. Please wait a moment and try again." },
          { status: 429 }
        );
      }
      if (error.message.includes("JSON")) {
        return NextResponse.json(
          { error: "AI returned an unexpected format. Please try again." },
          { status: 500 }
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
