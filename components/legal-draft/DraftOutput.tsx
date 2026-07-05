"use client";

import { useRef, useState } from "react";
import { toast } from "sonner";
import { Download, Copy, Printer, CheckCircle, AlertTriangle, FileText, FileType2 } from "lucide-react";
import type { LegalNotice } from "@/lib/legal-notice";
import { noticeToPlainText } from "@/lib/legal-notice";
import { trackAnonymousEvent } from "@/lib/analytics-client";
import FeedbackCard from "@/components/legal-draft/FeedbackCard";

interface DraftOutputProps { notice: LegalNotice; }

export default function DraftOutput({ notice }: DraftOutputProps) {
  const documentRef = useRef<HTMLDivElement>(null);
  const [isCopied, setIsCopied] = useState(false);
  const [downloading, setDownloading] = useState<"pdf" | "word" | null>(null);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(noticeToPlainText(notice));
      setIsCopied(true); toast.success("Notice copied to clipboard.");
      setTimeout(() => setIsCopied(false), 2500);
    } catch { toast.error("Copy failed. Please select the text manually."); }
  };

  const handleWord = async () => {
    setDownloading("word");
    try {
      const response = await fetch("/api/legal-draft/word", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(notice) });
      if (!response.ok) throw new Error("Word document could not be created.");
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a"); anchor.href = url; anchor.download = `NyayAI-Legal-Notice-${notice.id.slice(0, 8)}.docx`; anchor.click();
      URL.revokeObjectURL(url);
      void trackAnonymousEvent("word_downloaded", { draftId: notice.id, caseType: notice.caseType });
      toast.success("Editable Word document downloaded.");
    } catch (error) { toast.error(error instanceof Error ? error.message : "Word download failed."); }
    finally { setDownloading(null); }
  };

  const handlePdf = async () => {
    setDownloading("pdf");
    try {
      const { default: jsPDF } = await import("jspdf");
      const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
      const left = 25.4, right = 25.4, top = 22, bottom = 22, width = 210 - left - right;
      let y = top;
      const ensure = (height: number) => { if (y + height > 297 - bottom) { pdf.addPage(); y = top; } };
      const write = (value: string, options: { bold?: boolean; center?: boolean; right?: boolean; size?: number; gap?: number } = {}) => {
        pdf.setFont("times", options.bold ? "bold" : "normal"); pdf.setFontSize(options.size ?? 11);
        const lines = pdf.splitTextToSize(value, width) as string[];
        const lineHeight = (options.size ?? 11) * 0.48;
        lines.forEach((line) => { ensure(lineHeight); pdf.text(line, options.center ? 105 : options.right ? 210 - right : left, y, { align: options.center ? "center" : options.right ? "right" : "justify", maxWidth: width }); y += lineHeight; });
        y += options.gap ?? 2.2;
      };
      write(notice.advocate.name.toUpperCase(), { bold: true, center: true, size: 13, gap: 1 });
      if (notice.advocate.enrollmentNumber) write(`Enrollment No.: ${notice.advocate.enrollmentNumber}`, { center: true, size: 9, gap: 1 });
      write(notice.advocate.chamberAddress, { center: true, size: 9, gap: 1 });
      if (notice.advocate.contact) write(notice.advocate.contact, { center: true, size: 9 });
      pdf.setLineWidth(.3); pdf.line(left, y, 210-right, y); y += 6;
      write(`Ref.: ${notice.referenceNumber}`, { bold: true, gap: 0 });
      write(`Date: ${notice.date}`, { right: true });
      write(notice.dispatchMode, { bold: true, center: true });
      write("TO:", { bold: true, gap: 1 }); write(notice.receiver.name, { bold: true, gap: 1 }); write(notice.receiver.address);
      write(`SUBJECT: ${notice.subject}`, { bold: true }); write(notice.salutation); write(notice.introduction);
      notice.facts.forEach((fact, index) => write(`${index + 1}. ${fact}`));
      notice.legalGrounds.forEach((ground, index) => write(`${notice.facts.length + index + 1}. ${ground.proposition}${ground.citation ? ` (${ground.citation})` : ""}${ground.requiresVerification ? " [ADVOCATE VERIFICATION REQUIRED]" : ""}`));
      write("YOU ARE THEREFORE CALLED UPON TO:", { bold: true });
      const start = notice.facts.length + notice.legalGrounds.length + 1;
      notice.demands.forEach((demand, index) => write(`${start + index}. ${demand}`));
      write(`You are called upon to comply within ${notice.responseDeadlineDays} days from receipt of this notice.`, { bold: true });
      write(notice.consequence); write(notice.closing); y += 5;
      write("Yours faithfully,", { right: true, gap: 5 }); write(notice.advocate.name, { bold: true, right: true, gap: 0 }); write("Advocate", { right: true }); write(`Client: ${notice.sender.name}`, { right: true });
      pdf.save(`NyayAI-Legal-Notice-${notice.id.slice(0, 8)}.pdf`);
      void trackAnonymousEvent("pdf_downloaded", { draftId: notice.id, caseType: notice.caseType });
    } catch { toast.error("PDF generation failed."); }
    finally { setDownloading(null); }
  };

  const paragraphStyle = { margin: "0 0 1rem", textAlign: "justify" as const, lineHeight: 1.65 };
  return (
    <div>
      <div className="draft-action-bar" style={{ background: "rgba(13,20,38,.82)", border: "1px solid rgba(201,168,76,.2)", borderRadius: "12px 12px 0 0", padding: "1rem 1.25rem", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: ".75rem" }}>
        <div style={{ display: "flex", gap: ".6rem", alignItems: "center", color: "#e2e8f0" }}><FileText size={18} color="#c9a84c"/><div><strong style={{ fontSize: ".88rem" }}>Advocate-ready draft</strong><div style={{ color: "#94a3b8", fontSize: ".72rem" }}>Structured by code; legal content requires review</div></div></div>
        <div style={{ display: "flex", gap: ".45rem", flexWrap: "wrap" }}>
          <button type="button" className="btn-outline-gold" onClick={handleCopy} style={{ padding: ".5rem .8rem" }}>{isCopied ? <CheckCircle size={15}/> : <Copy size={15}/>} {isCopied ? "Copied" : "Copy"}</button>
          <button type="button" className="btn-outline-gold" onClick={() => window.print()} style={{ padding: ".5rem .8rem" }}><Printer size={15}/> Print</button>
          <button type="button" className="btn-outline-gold" onClick={handlePdf} disabled={downloading !== null} style={{ padding: ".5rem .8rem" }}><Download size={15}/> {downloading === "pdf" ? "Creating…" : "PDF"}</button>
          <button type="button" className="btn-gold" onClick={handleWord} disabled={downloading !== null} style={{ padding: ".5rem .8rem" }}><FileType2 size={15}/> {downloading === "word" ? "Creating…" : "Editable Word"}</button>
        </div>
      </div>
      <div className="draft-warning" style={{ background: "#fff7df", borderLeft: "4px solid #c28a16", color: "#633f05", padding: ".7rem 1rem", display: "flex", gap: ".5rem", fontSize: ".78rem" }}><AlertTriangle size={16} style={{ flexShrink: 0 }}/><span><strong>Advocate verification required.</strong> Confirm facts, limitation/deadline calculations, jurisdiction and every statutory citation before signing or dispatch.</span></div>
      <div style={{ background: "#d8dbe2", padding: "clamp(.75rem,3vw,2.25rem)", borderRadius: "0 0 12px 12px", overflowX: "auto" }}>
        <article ref={documentRef} id="legal-document-output" className="legal-notice-paper" style={{ width: "min(100%, 794px)", minHeight: "1123px", boxSizing: "border-box", margin: "0 auto", background: "white", color: "#111", padding: "72px 78px", boxShadow: "0 10px 35px rgba(0,0,0,.18)", fontFamily: '"Times New Roman", Times, serif', fontSize: "16px" }}>
          <header style={{ textAlign: "center", borderBottom: "2px solid #111", paddingBottom: ".7rem", marginBottom: "1.5rem" }}>
            <div style={{ fontWeight: 700, fontSize: "1.25rem", textTransform: "uppercase" }}>{notice.advocate.name}</div>
            {notice.advocate.enrollmentNumber && <div style={{ fontSize: ".84rem" }}>Enrollment No.: {notice.advocate.enrollmentNumber}</div>}
            <div style={{ whiteSpace: "pre-line", fontSize: ".86rem" }}>{notice.advocate.chamberAddress}</div>
            {notice.advocate.contact && <div style={{ whiteSpace: "pre-line", fontSize: ".84rem" }}>{notice.advocate.contact}</div>}
          </header>
          <div style={{ display: "flex", justifyContent: "space-between", gap: "1rem", marginBottom: "1.2rem" }}><strong>Ref.: {notice.referenceNumber}</strong><strong>Date: {notice.date}</strong></div>
          <p style={{ textAlign: "center", fontWeight: 700, textDecoration: "underline", margin: "0 0 1.5rem" }}>{notice.dispatchMode}</p>
          <div style={{ marginBottom: "1.2rem" }}><strong>TO:</strong><div style={{ fontWeight: 700 }}>{notice.receiver.name}</div><div style={{ whiteSpace: "pre-line" }}>{notice.receiver.address}</div></div>
          <p style={{ ...paragraphStyle, fontWeight: 700, textDecoration: "underline" }}>SUBJECT: {notice.subject}</p>
          <p style={paragraphStyle}>{notice.salutation}</p><p style={paragraphStyle}>{notice.introduction}</p>
          {notice.facts.map((fact, index) => <p key={`fact-${index}`} style={paragraphStyle}><strong>{index + 1}.</strong> {fact}</p>)}
          {notice.legalGrounds.map((ground, index) => <p key={`ground-${index}`} style={paragraphStyle}><strong>{notice.facts.length + index + 1}.</strong> {ground.proposition}{ground.citation && <> <strong>({ground.citation})</strong></>}{ground.requiresVerification && <span style={{ color: "#9a3412", fontSize: ".82rem" }}> [ADVOCATE VERIFICATION REQUIRED]</span>}</p>)}
          <p style={{ ...paragraphStyle, fontWeight: 700, textDecoration: "underline" }}>YOU ARE THEREFORE CALLED UPON TO:</p>
          {notice.demands.map((demand, index) => <p key={`demand-${index}`} style={paragraphStyle}><strong>{notice.facts.length + notice.legalGrounds.length + index + 1}.</strong> {demand}</p>)}
          <p style={{ ...paragraphStyle, fontWeight: 700 }}>You are called upon to comply within {notice.responseDeadlineDays} days from receipt of this notice.</p>
          <p style={paragraphStyle}>{notice.consequence}</p><p style={paragraphStyle}>{notice.closing}</p>
          <footer style={{ textAlign: "right", marginTop: "3rem" }}><div>Yours faithfully,</div><div style={{ marginTop: "2.5rem", fontWeight: 700 }}>{notice.advocate.name}</div><div>Advocate</div><div style={{ marginTop: ".7rem" }}>Client: {notice.sender.name}</div></footer>
          {notice.verificationNotes.length > 0 && <aside style={{ marginTop: "3rem", borderTop: "1px dashed #999", paddingTop: ".7rem", color: "#7c2d12", fontSize: ".78rem" }}><strong>Internal review notes (remove before dispatch):</strong><ul>{notice.verificationNotes.map((note, index) => <li key={index}>{note}</li>)}</ul></aside>}
        </article>
      </div>
      <FeedbackCard draftId={notice.id}/>
    </div>
  );
}
