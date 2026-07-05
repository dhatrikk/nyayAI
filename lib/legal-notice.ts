export interface NoticeParty {
  name: string;
  address: string;
}

export interface AdvocateDetails {
  name: string;
  chamberAddress: string;
  contact: string;
  enrollmentNumber: string;
}

export interface LegalGround {
  proposition: string;
  citation: string;
  requiresVerification: boolean;
}

export interface LegalNotice {
  id: string;
  date: string;
  referenceNumber: string;
  dispatchMode: string;
  advocate: AdvocateDetails;
  sender: NoticeParty;
  receiver: NoticeParty;
  caseType: string;
  subject: string;
  salutation: string;
  introduction: string;
  facts: string[];
  legalGrounds: LegalGround[];
  demands: string[];
  responseDeadlineDays: number;
  consequence: string;
  closing: string;
  verificationNotes: string[];
}

export interface LegalNoticeInput {
  senderName: string;
  senderAddress: string;
  receiverName: string;
  receiverAddress: string;
  advocateName: string;
  advocateAddress: string;
  advocateContact: string;
  enrollmentNumber: string;
  caseType: string;
  factsOfCase: string;
  reliefSought: string;
  responseDeadline: string;
}

export const CASE_TYPE_LABELS: Record<string, string> = {
  cheque_bounce: "Cheque Bounce",
  consumer_complaint: "Consumer Complaint",
  employment_dispute: "Employment Dispute",
  property_dispute: "Property Dispute",
  rent_recovery: "Rent Recovery",
  landlord_tenant: "Landlord-Tenant Dispute",
  cyber_fraud: "Cyber Fraud / Online Fraud",
};

function text(value: unknown, fallback = ""): string {
  return typeof value === "string" && value.trim() ? value.trim() : fallback;
}

function textArray(value: unknown): string[] {
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === "string" && item.trim().length > 0).map((item) => item.trim())
    : [];
}

export function normalizeGeneratedNotice(
  generated: unknown,
  input: LegalNoticeInput,
  id: string,
  date: string
): LegalNotice {
  const raw = generated && typeof generated === "object" ? generated as Record<string, unknown> : {};
  const rawGrounds = Array.isArray(raw.legalGrounds) ? raw.legalGrounds : [];
  const facts = textArray(raw.facts);
  const demands = textArray(raw.demands);

  return {
    id,
    date,
    referenceNumber: `NYAYAI/${date.replace(/\D/g, "")}/${id.slice(0, 8).toUpperCase()}`,
    dispatchMode: "BY REGISTERED POST / SPEED POST / E-MAIL",
    advocate: {
      name: text(input.advocateName, "Advocate name to be inserted"),
      chamberAddress: text(input.advocateAddress, "Chamber address to be inserted"),
      contact: text(input.advocateContact),
      enrollmentNumber: text(input.enrollmentNumber),
    },
    sender: { name: text(input.senderName), address: text(input.senderAddress) },
    receiver: { name: text(input.receiverName), address: text(input.receiverAddress) },
    caseType: CASE_TYPE_LABELS[input.caseType] ?? input.caseType,
    subject: text(raw.subject, `Legal notice concerning ${CASE_TYPE_LABELS[input.caseType] ?? input.caseType}`),
    salutation: "Sir/Madam,",
    introduction: `Under instructions from and on behalf of my client, ${input.senderName}, having address at ${input.senderAddress}, I hereby address you as follows:`,
    facts: facts.length ? facts : [input.factsOfCase],
    legalGrounds: rawGrounds
      .filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === "object")
      .map((item) => ({
        proposition: text(item.proposition),
        citation: text(item.citation),
        requiresVerification: item.requiresVerification !== false,
      }))
      .filter((item) => item.proposition),
    demands: demands.length ? demands : [input.reliefSought],
    responseDeadlineDays: Math.min(90, Math.max(1, Number.parseInt(input.responseDeadline, 10) || 15)),
    consequence: text(
      raw.consequence,
      "Failing compliance within the stated period, my client reserves the right to pursue such remedies as may be available in law, at your risk as to costs and consequences."
    ),
    closing: "A copy of this notice is retained in my office for record and further action.",
    verificationNotes: textArray(raw.verificationNotes),
  };
}

export function noticeToPlainText(notice: LegalNotice): string {
  const advocateLines = [
    notice.advocate.name,
    notice.advocate.enrollmentNumber && `Enrollment No.: ${notice.advocate.enrollmentNumber}`,
    notice.advocate.chamberAddress,
    notice.advocate.contact,
  ].filter(Boolean);
  const grounds = notice.legalGrounds.map((ground, index) =>
    `${notice.facts.length + index + 1}. ${ground.proposition}${ground.citation ? ` (${ground.citation})` : ""}${ground.requiresVerification ? " [Advocate verification required]" : ""}`
  );
  const demandStart = notice.facts.length + notice.legalGrounds.length + 1;
  return [
    ...advocateLines,
    "",
    `Ref.: ${notice.referenceNumber}`,
    `Date: ${notice.date}`,
    "",
    notice.dispatchMode,
    "",
    "TO:",
    notice.receiver.name,
    notice.receiver.address,
    "",
    `SUBJECT: ${notice.subject}`,
    "",
    notice.salutation,
    "",
    notice.introduction,
    "",
    ...notice.facts.map((fact, index) => `${index + 1}. ${fact}`),
    ...grounds,
    "",
    "YOU ARE THEREFORE CALLED UPON TO:",
    ...notice.demands.map((demand, index) => `${demandStart + index}. ${demand}`),
    "",
    `You are called upon to comply within ${notice.responseDeadlineDays} days from receipt of this notice.`,
    notice.consequence,
    "",
    notice.closing,
    "",
    "Yours faithfully,",
    notice.advocate.name,
    "Advocate",
    "",
    `Client: ${notice.sender.name}`,
    notice.verificationNotes.length ? `Verification notes: ${notice.verificationNotes.join("; ")}` : "",
  ].filter((line) => line !== "").join("\n");
}
