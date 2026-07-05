import { deflateRawSync } from "node:zlib";
import type { LegalNotice } from "@/lib/legal-notice";

const encoder = new TextEncoder();

function escapeXml(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function crc32(data: Uint8Array): number {
  let crc = 0xffffffff;
  for (const byte of data) {
    crc ^= byte;
    for (let i = 0; i < 8; i += 1) crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1));
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function u16(value: number): Buffer {
  const buffer = Buffer.alloc(2); buffer.writeUInt16LE(value & 0xffff); return buffer;
}

function u32(value: number): Buffer {
  const buffer = Buffer.alloc(4); buffer.writeUInt32LE(value >>> 0); return buffer;
}

function zip(entries: Array<{ name: string; content: string }>): Buffer {
  const localParts: Buffer[] = [];
  const centralParts: Buffer[] = [];
  let offset = 0;
  for (const entry of entries) {
    const name = Buffer.from(entry.name, "utf8");
    const original = Buffer.from(encoder.encode(entry.content));
    const compressed = deflateRawSync(original);
    const checksum = crc32(original);
    const local = Buffer.concat([
      u32(0x04034b50), u16(20), u16(0x0800), u16(8), u16(0), u16(0),
      u32(checksum), u32(compressed.length), u32(original.length), u16(name.length), u16(0), name, compressed,
    ]);
    localParts.push(local);
    centralParts.push(Buffer.concat([
      u32(0x02014b50), u16(20), u16(20), u16(0x0800), u16(8), u16(0), u16(0),
      u32(checksum), u32(compressed.length), u32(original.length), u16(name.length), u16(0), u16(0),
      u16(0), u16(0), u32(0), u32(offset), name,
    ]));
    offset += local.length;
  }
  const central = Buffer.concat(centralParts);
  return Buffer.concat([
    ...localParts,
    central,
    u32(0x06054b50), u16(0), u16(0), u16(entries.length), u16(entries.length),
    u32(central.length), u32(offset), u16(0),
  ]);
}

function paragraph(text: string, options: { bold?: boolean; center?: boolean; right?: boolean; underline?: boolean; spacingAfter?: number } = {}): string {
  const align = options.center ? "center" : options.right ? "right" : "both";
  const runProps = `${options.bold ? "<w:b/>" : ""}${options.underline ? '<w:u w:val="single"/>' : ""}`;
  return `<w:p><w:pPr><w:jc w:val="${align}"/><w:spacing w:after="${options.spacingAfter ?? 100}" w:line="360" w:lineRule="auto"/></w:pPr><w:r><w:rPr>${runProps}<w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman"/><w:sz w:val="24"/></w:rPr><w:t xml:space="preserve">${escapeXml(text)}</w:t></w:r></w:p>`;
}

function documentXml(notice: LegalNotice): string {
  const lines: string[] = [];
  lines.push(paragraph(notice.advocate.name.toUpperCase(), { bold: true, center: true, spacingAfter: 40 }));
  if (notice.advocate.enrollmentNumber) lines.push(paragraph(`Enrollment No.: ${notice.advocate.enrollmentNumber}`, { center: true, spacingAfter: 20 }));
  lines.push(paragraph(notice.advocate.chamberAddress, { center: true, spacingAfter: 20 }));
  if (notice.advocate.contact) lines.push(paragraph(notice.advocate.contact, { center: true }));
  lines.push(paragraph(`Ref.: ${notice.referenceNumber}`, { bold: true }));
  lines.push(paragraph(`Date: ${notice.date}`, { right: true }));
  lines.push(paragraph(notice.dispatchMode, { bold: true, underline: true, center: true }));
  lines.push(paragraph("TO:", { bold: true }));
  lines.push(paragraph(notice.receiver.name, { bold: true, spacingAfter: 20 }));
  lines.push(paragraph(notice.receiver.address));
  lines.push(paragraph(`SUBJECT: ${notice.subject}`, { bold: true, underline: true }));
  lines.push(paragraph(notice.salutation));
  lines.push(paragraph(notice.introduction));
  notice.facts.forEach((fact, index) => lines.push(paragraph(`${index + 1}. ${fact}`)));
  notice.legalGrounds.forEach((ground, index) => lines.push(paragraph(
    `${notice.facts.length + index + 1}. ${ground.proposition}${ground.citation ? ` (${ground.citation})` : ""}${ground.requiresVerification ? " [ADVOCATE VERIFICATION REQUIRED]" : ""}`
  )));
  lines.push(paragraph("YOU ARE THEREFORE CALLED UPON TO:", { bold: true, underline: true }));
  const start = notice.facts.length + notice.legalGrounds.length + 1;
  notice.demands.forEach((demand, index) => lines.push(paragraph(`${start + index}. ${demand}`)));
  lines.push(paragraph(`You are called upon to comply within ${notice.responseDeadlineDays} days from receipt of this notice.`, { bold: true }));
  lines.push(paragraph(notice.consequence));
  lines.push(paragraph(notice.closing));
  lines.push(paragraph("Yours faithfully,", { right: true }));
  lines.push(paragraph(notice.advocate.name, { bold: true, right: true, spacingAfter: 20 }));
  lines.push(paragraph("Advocate", { right: true }));
  lines.push(paragraph(`Client: ${notice.sender.name}`, { right: true }));
  if (notice.verificationNotes.length) lines.push(paragraph(`Internal verification notes: ${notice.verificationNotes.join("; ")}`));
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${lines.join("")}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440" w:header="720" w:footer="720"/></w:sectPr></w:body></w:document>`;
}

export function createNoticeDocx(notice: LegalNotice): Buffer {
  return zip([
    { name: "[Content_Types].xml", content: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>` },
    { name: "_rels/.rels", content: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>` },
    { name: "word/_rels/document.xml.rels", content: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>` },
    { name: "word/styles.xml", content: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman"/><w:sz w:val="24"/></w:rPr></w:style></w:styles>` },
    { name: "word/document.xml", content: documentXml(notice) },
  ]);
}
