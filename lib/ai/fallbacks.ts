export function buildFallbackDocumentReview(documentText: string): string {
  const preview =
    documentText.trim().slice(0, 120) + (documentText.length > 120 ? "..." : "");

  return `# Executive Summary
[Fallback review — AI was unavailable]

This is a static sample review for learning and offline use. Document preview: "${preview}"

# Key Concerns
- Termination and exit conditions are not defined.
- Liability and indemnity clauses appear missing or unclear.
- Payment timing, method, and late-payment terms need detail.
- Dispute resolution process is not specified.

# Missing Information
- Contract end date or renewal terms
- Notice period for termination
- Insurance requirements
- Force majeure clause

# Recommended Improvements
- Add a termination clause with 30–60 day notice.
- Define revenue share calculation and audit rights.
- Specify coach certification and background check requirements.
- Include a dispute resolution path (mediation before litigation).

# Action Checklist
- [ ] Legal review of liability section
- [ ] Confirm payment collection and reconciliation process
- [ ] Define facility maintenance responsibilities
- [ ] Set review date before signing

# Draft Response
Thank you for sharing this agreement. Before we proceed, we would like to clarify several items including termination terms, liability allocation, payment details, and dispute resolution. Please share an updated draft addressing these points so we can move forward confidently.`;
}
