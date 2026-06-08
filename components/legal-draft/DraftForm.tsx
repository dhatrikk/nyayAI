"use client";

import { useState } from "react";
import { toast } from "sonner";
import { FileText, Loader2, Sparkles, Info } from "lucide-react";

export interface LegalDraftFormData {
  senderName: string;
  senderAddress: string;
  receiverName: string;
  receiverAddress: string;
  caseType: string;
  factsOfCase: string;
  reliefSought: string;
  responseDeadline: string;
}

interface DraftFormProps {
  onGenerate: (data: LegalDraftFormData) => Promise<void>;
  isLoading: boolean;
}

const caseTypes = [
  { value: "cheque_bounce", label: "Cheque Bounce" },
  { value: "consumer_complaint", label: "Consumer Complaint" },
  { value: "employment_dispute", label: "Employment Dispute" },
  { value: "property_dispute", label: "Property Dispute" },
  { value: "rent_recovery", label: "Rent Recovery" },
  { value: "landlord_tenant", label: "Landlord-Tenant Dispute" },
  { value: "cyber_fraud", label: "Cyber Fraud / Online Fraud" },
];

export default function DraftForm({ onGenerate, isLoading }: DraftFormProps) {
  const [formData, setFormData] = useState<LegalDraftFormData>({
    senderName: "",
    senderAddress: "",
    receiverName: "",
    receiverAddress: "",
    caseType: "",
    factsOfCase: "",
    reliefSought: "",
    responseDeadline: "15",
  });

  const [errors, setErrors] = useState<Partial<LegalDraftFormData>>({});

  const validate = (): boolean => {
    const newErrors: Partial<LegalDraftFormData> = {};
    if (!formData.senderName.trim())
      newErrors.senderName = "Sender name is required";
    if (!formData.senderAddress.trim())
      newErrors.senderAddress = "Sender address is required";
    if (!formData.receiverName.trim())
      newErrors.receiverName = "Receiver name is required";
    if (!formData.receiverAddress.trim())
      newErrors.receiverAddress = "Receiver address is required";
    if (!formData.caseType) newErrors.caseType = "Please select a case type";
    if (!formData.factsOfCase.trim())
      newErrors.factsOfCase = "Facts of the case are required";
    if (!formData.reliefSought.trim())
      newErrors.reliefSought = "Relief sought is required";
    if (
      !formData.responseDeadline ||
      isNaN(Number(formData.responseDeadline)) ||
      Number(formData.responseDeadline) < 1
    )
      newErrors.responseDeadline = "Enter a valid number of days";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) {
      toast.error("Please fill in all required fields.");
      return;
    }
    await onGenerate(formData);
  };

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name as keyof LegalDraftFormData]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div
        style={{
          background: "rgba(13, 20, 38, 0.7)",
          border: "1px solid rgba(201, 168, 76, 0.15)",
          borderRadius: "16px",
          padding: "2rem",
          backdropFilter: "blur(12px)",
        }}
      >
        {/* Form Header */}
        <div
          style={{
            marginBottom: "1.75rem",
            paddingBottom: "1.25rem",
            borderBottom: "1px solid rgba(201, 168, 76, 0.1)",
          }}
        >
          <h2
            style={{
              fontFamily: "var(--font-playfair)",
              fontSize: "1.25rem",
              fontWeight: 700,
              color: "#f1f5f9",
              marginBottom: "0.375rem",
            }}
          >
            Notice Details
          </h2>
          <p style={{ fontSize: "0.875rem", color: "rgba(148, 163, 184, 0.7)" }}>
            Fill in the details below to generate a professionally formatted
            Indian legal notice.
          </p>
        </div>

        {/* Sender & Receiver — 2 col grid */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
            gap: "1.25rem",
            marginBottom: "1.25rem",
          }}
        >
          {/* Sender Name */}
          <div>
            <label htmlFor="senderName" className="label-gold">
              Sender Name *
            </label>
            <input
              id="senderName"
              name="senderName"
              type="text"
              className="input-dark"
              placeholder="Your full name"
              value={formData.senderName}
              onChange={handleChange}
              disabled={isLoading}
              style={{
                borderColor: errors.senderName
                  ? "rgba(239, 68, 68, 0.6)"
                  : undefined,
              }}
            />
            {errors.senderName && (
              <p
                style={{
                  fontSize: "0.75rem",
                  color: "#ef4444",
                  marginTop: "0.25rem",
                }}
              >
                {errors.senderName}
              </p>
            )}
          </div>

          {/* Receiver Name */}
          <div>
            <label htmlFor="receiverName" className="label-gold">
              Receiver Name *
            </label>
            <input
              id="receiverName"
              name="receiverName"
              type="text"
              className="input-dark"
              placeholder="Recipient's full name"
              value={formData.receiverName}
              onChange={handleChange}
              disabled={isLoading}
              style={{
                borderColor: errors.receiverName
                  ? "rgba(239, 68, 68, 0.6)"
                  : undefined,
              }}
            />
            {errors.receiverName && (
              <p
                style={{
                  fontSize: "0.75rem",
                  color: "#ef4444",
                  marginTop: "0.25rem",
                }}
              >
                {errors.receiverName}
              </p>
            )}
          </div>

          {/* Sender Address */}
          <div>
            <label htmlFor="senderAddress" className="label-gold">
              Sender Address *
            </label>
            <textarea
              id="senderAddress"
              name="senderAddress"
              className="textarea-dark"
              placeholder="Your complete address"
              value={formData.senderAddress}
              onChange={handleChange}
              disabled={isLoading}
              rows={3}
              style={{
                minHeight: "80px",
                borderColor: errors.senderAddress
                  ? "rgba(239, 68, 68, 0.6)"
                  : undefined,
              }}
            />
            {errors.senderAddress && (
              <p
                style={{
                  fontSize: "0.75rem",
                  color: "#ef4444",
                  marginTop: "0.25rem",
                }}
              >
                {errors.senderAddress}
              </p>
            )}
          </div>

          {/* Receiver Address */}
          <div>
            <label htmlFor="receiverAddress" className="label-gold">
              Receiver Address *
            </label>
            <textarea
              id="receiverAddress"
              name="receiverAddress"
              className="textarea-dark"
              placeholder="Recipient's complete address"
              value={formData.receiverAddress}
              onChange={handleChange}
              disabled={isLoading}
              rows={3}
              style={{
                minHeight: "80px",
                borderColor: errors.receiverAddress
                  ? "rgba(239, 68, 68, 0.6)"
                  : undefined,
              }}
            />
            {errors.receiverAddress && (
              <p
                style={{
                  fontSize: "0.75rem",
                  color: "#ef4444",
                  marginTop: "0.25rem",
                }}
              >
                {errors.receiverAddress}
              </p>
            )}
          </div>
        </div>

        {/* Case Type */}
        <div style={{ marginBottom: "1.25rem" }}>
          <label htmlFor="caseType" className="label-gold">
            Case Type *
          </label>
          <select
            id="caseType"
            name="caseType"
            className="select-dark"
            value={formData.caseType}
            onChange={handleChange}
            disabled={isLoading}
            style={{
              borderColor: errors.caseType
                ? "rgba(239, 68, 68, 0.6)"
                : undefined,
            }}
          >
            <option value="" disabled>
              Select the type of legal matter
            </option>
            {caseTypes.map((type) => (
              <option key={type.value} value={type.value}>
                {type.label}
              </option>
            ))}
          </select>
          {errors.caseType && (
            <p
              style={{
                fontSize: "0.75rem",
                color: "#ef4444",
                marginTop: "0.25rem",
              }}
            >
              {errors.caseType}
            </p>
          )}
        </div>

        {/* Facts of the Case */}
        <div style={{ marginBottom: "1.25rem" }}>
          <label htmlFor="factsOfCase" className="label-gold">
            Facts of the Case *
          </label>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.375rem",
              marginBottom: "0.375rem",
            }}
          >
            <Info size={12} style={{ color: "rgba(148, 163, 184, 0.5)" }} />
            <span
              style={{
                fontSize: "0.75rem",
                color: "rgba(148, 163, 184, 0.5)",
              }}
            >
              Include dates, amounts, and specific incidents
            </span>
          </div>
          <textarea
            id="factsOfCase"
            name="factsOfCase"
            className="textarea-dark"
            placeholder="Describe the facts of the case in detail. Include relevant dates, amounts, and specific events that led to this dispute..."
            value={formData.factsOfCase}
            onChange={handleChange}
            disabled={isLoading}
            rows={6}
            style={{
              minHeight: "150px",
              borderColor: errors.factsOfCase
                ? "rgba(239, 68, 68, 0.6)"
                : undefined,
            }}
          />
          {errors.factsOfCase && (
            <p
              style={{
                fontSize: "0.75rem",
                color: "#ef4444",
                marginTop: "0.25rem",
              }}
            >
              {errors.factsOfCase}
            </p>
          )}
        </div>

        {/* Relief Sought */}
        <div style={{ marginBottom: "1.25rem" }}>
          <label htmlFor="reliefSought" className="label-gold">
            Relief Sought *
          </label>
          <textarea
            id="reliefSought"
            name="reliefSought"
            className="textarea-dark"
            placeholder="What do you want the receiver to do? E.g., pay ₹50,000 as compensation, return the property, reinstate employment..."
            value={formData.reliefSought}
            onChange={handleChange}
            disabled={isLoading}
            rows={4}
            style={{
              minHeight: "100px",
              borderColor: errors.reliefSought
                ? "rgba(239, 68, 68, 0.6)"
                : undefined,
            }}
          />
          {errors.reliefSought && (
            <p
              style={{
                fontSize: "0.75rem",
                color: "#ef4444",
                marginTop: "0.25rem",
              }}
            >
              {errors.reliefSought}
            </p>
          )}
        </div>

        {/* Response Deadline */}
        <div style={{ marginBottom: "2rem", maxWidth: "200px" }}>
          <label htmlFor="responseDeadline" className="label-gold">
            Response Deadline (days) *
          </label>
          <input
            id="responseDeadline"
            name="responseDeadline"
            type="number"
            className="input-dark"
            placeholder="15"
            min="1"
            max="90"
            value={formData.responseDeadline}
            onChange={handleChange}
            disabled={isLoading}
            style={{
              borderColor: errors.responseDeadline
                ? "rgba(239, 68, 68, 0.6)"
                : undefined,
            }}
          />
          {errors.responseDeadline && (
            <p
              style={{
                fontSize: "0.75rem",
                color: "#ef4444",
                marginTop: "0.25rem",
              }}
            >
              {errors.responseDeadline}
            </p>
          )}
        </div>

        {/* Submit Button */}
        <button
          id="generate-notice-btn"
          type="submit"
          className="btn-gold"
          disabled={isLoading}
          style={{
            width: "100%",
            fontSize: "1rem",
            padding: "0.875rem 2rem",
            justifyContent: "center",
            opacity: isLoading ? 0.7 : 1,
            cursor: isLoading ? "not-allowed" : "pointer",
          }}
        >
          {isLoading ? (
            <>
              <Loader2 size={20} className="animate-spin" />
              Generating Legal Notice...
            </>
          ) : (
            <>
              <Sparkles size={20} />
              Generate Legal Notice
              <FileText size={18} />
            </>
          )}
        </button>

        {/* AI Disclaimer */}
        <p
          style={{
            fontSize: "0.75rem",
            color: "rgba(148, 163, 184, 0.5)",
            textAlign: "center",
            marginTop: "1rem",
          }}
        >
          Generated by Groq AI (Llama 3.3 70B). Verify all legal citations with a qualified
          lawyer before use.
        </p>
      </div>
    </form>
  );
}
