"use client";

import { useRef, useState } from "react";
import { toast } from "sonner";
import { BookOpen, Loader2, Sparkles, FileSearch, Info, Upload } from "lucide-react";

interface DocumentInputProps {
  onAnalyze: (text: string) => Promise<void>;
  isLoading: boolean;
}

const EXAMPLE_SNIPPET = `RENTAL AGREEMENT

This Rental Agreement is made on 1st June 2025 between:
LANDLORD: Ramesh Kumar Sharma, residing at 42, MG Road, Bengaluru - 560001
TENANT: Priya Anand, residing at 15, Koramangala, Bengaluru - 560034

The Landlord agrees to rent the property at Flat No. 3B, Sunrise Apartments, Bengaluru for a monthly rent of ₹18,000. The lease period is 11 months commencing 1st June 2025. The Tenant shall pay a security deposit of ₹36,000 refundable at the end of the lease. Either party may terminate this agreement with 30 days written notice.`;

export default function DocumentInput({ onAnalyze, isLoading }: DocumentInputProps) {
  const [documentText, setDocumentText] = useState("");
  const [charCount, setCharCount] = useState(0);
  const [isExtracting, setIsExtracting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const MAX_CHARS = 30000;

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    if (val.length <= MAX_CHARS) {
      setDocumentText(val);
      setCharCount(val.length);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!documentText.trim()) {
      toast.error("Please paste or upload a legal document before analyzing.");
      return;
    }
    if (documentText.trim().length < 50) {
      toast.error("Document is too short. Please paste a complete legal document.");
      return;
    }
    await onAnalyze(documentText);
  };

  const handleLoadExample = () => {
    setDocumentText(EXAMPLE_SNIPPET);
    setCharCount(EXAMPLE_SNIPPET.length);
  };

  const handleClear = () => {
    setDocumentText("");
    setCharCount(0);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const setText = (text: string) => {
    const trimmed = text.slice(0, MAX_CHARS);
    setDocumentText(trimmed);
    setCharCount(trimmed.length);
  };

  /** Extract plain text from a .docx or .doc file using fflate (pure-JS ZIP) + DOMParser */
  const extractWordText = async (file: File): Promise<string> => {
    const { unzipSync } = await import("fflate");
    const arrayBuffer = await file.arrayBuffer();
    const data = new Uint8Array(arrayBuffer);

    let unzipped: Record<string, Uint8Array>;
    try {
      unzipped = unzipSync(data);
    } catch {
      throw new Error(
        "This appears to be an old-format .doc file (Word 97–2003 binary). Please open it in Microsoft Word and save as .docx, then upload again — or paste the text manually."
      );
    }

    const decoder = new TextDecoder("utf-8");
    const parts: string[] = [];

    // Pull text from main document + common header/footer XML files
    const xmlTargets = [
      "word/document.xml",
      "word/header1.xml",
      "word/header2.xml",
      "word/header3.xml",
      "word/footer1.xml",
      "word/footer2.xml",
    ];

    for (const target of xmlTargets) {
      if (!unzipped[target]) continue;
      const xmlString = decoder.decode(unzipped[target]);
      const parser = new DOMParser();
      const xmlDoc = parser.parseFromString(xmlString, "application/xml");
      const NS = "http://schemas.openxmlformats.org/wordprocessingml/2006/main";
      const tNodes = xmlDoc.getElementsByTagNameNS(NS, "t");
      const texts: string[] = [];
      for (let i = 0; i < tNodes.length; i++) {
        const content = tNodes[i].textContent;
        if (content) texts.push(content);
      }
      if (texts.length) parts.push(texts.join(" "));
    }

    const extracted = parts.join("\n\n").trim();
    if (!extracted) {
      throw new Error("Could not extract text from this Word document. Please paste the text manually.");
    }
    return extracted;
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const ext = file.name.split(".").pop()?.toLowerCase();
    const allowed = ["pdf", "docx", "doc", "txt"];
    if (!ext || !allowed.includes(ext)) {
      toast.error("Unsupported file type. Please upload a PDF, Word (.doc / .docx), or text file.");
      return;
    }

    setIsExtracting(true);
    try {
      if (ext === "txt") {
        const text = await file.text();
        setText(text);
        toast.success("Text file loaded successfully.");

      } else if (ext === "pdf") {
        const pdfjsLib = await import("pdfjs-dist");
        const { getDocument, GlobalWorkerOptions } = pdfjsLib;
        GlobalWorkerOptions.workerSrc = new URL(
          "pdfjs-dist/build/pdf.worker.min.mjs",
          import.meta.url
        ).toString();
        const arrayBuffer = await file.arrayBuffer();
        const pdf = await getDocument({ data: arrayBuffer }).promise;
        let fullText = "";
        for (let i = 1; i <= pdf.numPages; i++) {
          const page = await pdf.getPage(i);
          const content = await page.getTextContent();
          const pageText = content.items.map((item) => ("str" in item ? item.str : "")).join(" ");
          fullText += pageText + "\n";
        }
        if (!fullText.trim()) {
          toast.error("Could not extract text from this PDF. It may be a scanned image.");
          return;
        }
        setText(fullText.trim());
        toast.success(`PDF loaded — ${pdf.numPages} page${pdf.numPages > 1 ? "s" : ""} extracted.`);

      } else if (ext === "docx" || ext === "doc") {
        const extracted = await extractWordText(file);
        setText(extracted);
        toast.success("Word document loaded successfully.");
      }
    } catch (err) {
      console.error("File extraction error:", err);
      const message = err instanceof Error ? err.message : "Failed to read the file. Please try again or paste the text manually.";
      toast.error(message);
    } finally {
      setIsExtracting(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const charPercent = Math.round((charCount / MAX_CHARS) * 100);
  const charColor =
    charPercent > 90 ? "#ef4444" : charPercent > 70 ? "#f59e0b" : "#c9a84c";

  const busy = isLoading || isExtracting;

  return (
    <form onSubmit={handleSubmit} noValidate>
      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,.docx,.doc,.txt"
        style={{ display: "none" }}
        onChange={handleFileUpload}
        id="file-upload-input"
      />

      <div
        style={{
          background: "rgba(13, 20, 38, 0.7)",
          border: "1px solid rgba(201, 168, 76, 0.15)",
          borderRadius: "16px",
          padding: "2rem",
          backdropFilter: "blur(12px)",
        }}
      >
        {/* Form header */}
        <div
          style={{
            marginBottom: "1.5rem",
            paddingBottom: "1.25rem",
            borderBottom: "1px solid rgba(201, 168, 76, 0.1)",
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: "0.75rem",
          }}
        >
          <div>
            <h2
              style={{
                fontFamily: "var(--font-playfair)",
                fontSize: "1.25rem",
                fontWeight: 700,
                color: "#f1f5f9",
                marginBottom: "0.375rem",
              }}
            >
              Paste or Upload Your Document
            </h2>
            <p style={{ fontSize: "0.875rem", color: "rgba(148, 163, 184, 0.7)" }}>
              Paste text directly or upload a PDF, Word, or text file.
            </p>
          </div>

          {/* Buttons */}
          <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
            {/* Upload button */}
            <button
              type="button"
              id="upload-document-btn"
              onClick={() => fileInputRef.current?.click()}
              disabled={busy}
              style={{
                background: "rgba(201, 168, 76, 0.12)",
                border: "1px solid rgba(201, 168, 76, 0.3)",
                borderRadius: "8px",
                padding: "0.375rem 0.875rem",
                fontSize: "0.8125rem",
                color: "#c9a84c",
                cursor: busy ? "not-allowed" : "pointer",
                opacity: busy ? 0.5 : 1,
                fontFamily: "var(--font-inter)",
                transition: "all 0.2s",
                display: "flex",
                alignItems: "center",
                gap: "0.375rem",
              }}
            >
              {isExtracting ? (
                <><Loader2 size={13} style={{ animation: "spin 1s linear infinite" }} /> Extracting...</>
              ) : (
                <><Upload size={13} /> Upload File</>
              )}
            </button>

            {/* Load Example */}
            <button
              type="button"
              onClick={handleLoadExample}
              disabled={busy}
              style={{
                background: "rgba(201, 168, 76, 0.08)",
                border: "1px solid rgba(201, 168, 76, 0.2)",
                borderRadius: "8px",
                padding: "0.375rem 0.875rem",
                fontSize: "0.8125rem",
                color: "#c9a84c",
                cursor: busy ? "not-allowed" : "pointer",
                opacity: busy ? 0.5 : 1,
                fontFamily: "var(--font-inter)",
                transition: "all 0.2s",
              }}
            >
              Load Example
            </button>

            {/* Clear */}
            {documentText && (
              <button
                type="button"
                onClick={handleClear}
                disabled={busy}
                style={{
                  background: "rgba(148, 163, 184, 0.06)",
                  border: "1px solid rgba(148, 163, 184, 0.15)",
                  borderRadius: "8px",
                  padding: "0.375rem 0.875rem",
                  fontSize: "0.8125rem",
                  color: "rgba(148, 163, 184, 0.7)",
                  cursor: busy ? "not-allowed" : "pointer",
                  opacity: busy ? 0.5 : 1,
                  fontFamily: "var(--font-inter)",
                  transition: "all 0.2s",
                }}
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Tip */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.375rem",
            marginBottom: "0.625rem",
          }}
        >
          <Info size={13} style={{ color: "rgba(148, 163, 184, 0.5)" }} />
          <span style={{ fontSize: "0.75rem", color: "rgba(148, 163, 184, 0.5)" }}>
            Supported: Rental agreements, sale deeds, employment contracts, NDAs, service agreements, legal notices, court orders · Uploads: PDF, DOC, DOCX, TXT
          </span>
        </div>

        {/* Textarea */}
        <div style={{ position: "relative", marginBottom: "1rem" }}>
          <label htmlFor="documentText" className="label-gold" style={{ marginBottom: "0.5rem" }}>
            Document Text *
          </label>
          <textarea
            id="documentText"
            name="documentText"
            className="textarea-dark"
            placeholder={"Paste your legal document here, or use the Upload File button above...\n\nExample: Rental agreement, Sale deed, Employment contract, NDA, Legal notice..."}
            value={documentText}
            onChange={handleChange}
            disabled={busy}
            rows={14}
            style={{
              minHeight: "280px",
              fontSize: "0.875rem",
              lineHeight: 1.7,
              fontFamily: "Georgia, 'Times New Roman', serif",
            }}
          />

          {/* Character counter */}
          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              marginTop: "0.375rem",
              gap: "0.25rem",
              alignItems: "center",
            }}
          >
            <span style={{ fontSize: "0.6875rem", color: charColor }}>
              {charCount.toLocaleString()}
            </span>
            <span style={{ fontSize: "0.6875rem", color: "rgba(148, 163, 184, 0.4)" }}>
              / {MAX_CHARS.toLocaleString()} characters
            </span>
          </div>
        </div>

        {/* Submit */}
        <button
          id="analyze-document-btn"
          type="submit"
          className="btn-gold"
          disabled={busy || !documentText.trim()}
          style={{
            width: "100%",
            fontSize: "1rem",
            padding: "0.875rem 2rem",
            justifyContent: "center",
            opacity: busy || !documentText.trim() ? 0.65 : 1,
            cursor: busy || !documentText.trim() ? "not-allowed" : "pointer",
          }}
        >
          {isLoading ? (
            <>
              <Loader2 size={20} className="animate-spin" style={{ animation: "spin 1s linear infinite" }} />
              Analyzing Document...
            </>
          ) : (
            <>
              <FileSearch size={20} />
              Analyze Document
              <Sparkles size={16} />
            </>
          )}
        </button>

        <p
          style={{
            fontSize: "0.75rem",
            color: "rgba(148, 163, 184, 0.45)",
            textAlign: "center",
            marginTop: "1rem",
          }}
        >
          Analyzed by AI. Always verify with a qualified lawyer.
        </p>
      </div>
    </form>
  );
}
