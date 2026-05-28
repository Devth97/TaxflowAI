export type Role = "admin" | "manager" | "staff";
export type Severity = "low" | "medium" | "high";
export type InvoiceStatus =
  | "uploaded"
  | "extracting"
  | "extracted"
  | "validation_pending"
  | "needs_review"
  | "verified"
  | "failed"
  | "rejected";

export type Client = {
  id: string;
  legalName: string;
  tradeName: string;
  gstin: string;
  pan: string;
  businessType: string;
  contactPerson: string;
  phone: string;
  email: string;
  address: string;
  state: string;
  gstRegistrationType: string;
  filingFrequency: string;
  status: "active" | "inactive";
  documentStatus: "complete" | "pending" | "follow_up";
  createdAt: string;
};

export type InvoiceIssue = {
  id: string;
  invoiceId: string;
  ruleId: string;
  issueType: string;
  issueMessage: string;
  severity: Severity;
  expectedValue?: string;
  actualValue?: string;
  difference?: number;
  status: "open" | "resolved" | "acknowledged";
  reviewerNote?: string;
  suggestedAction: string;
};

export type Invoice = {
  id: string;
  clientId: string;
  batchId: string;
  fileName: string;
  fileType: string;
  supplierName: string;
  supplierGstin: string;
  supplierAddress: string;
  supplierState: string;
  buyerName: string;
  buyerGstin: string;
  buyerAddress: string;
  buyerState: string;
  invoiceNumber: string;
  invoiceDate: string;
  invoiceType: string;
  placeOfSupply: string;
  reverseCharge: "yes" | "no" | "unknown";
  irn: string;
  eInvoiceQrDetected: "yes" | "no" | "unknown";
  hsnSacSummary: string;
  taxableValue: number;
  cgstAmount: number;
  sgstAmount: number;
  igstAmount: number;
  cessAmount: number;
  discountAmount: number;
  roundOffAmount: number;
  invoiceTotal: number;
  confidenceScore: number;
  ocrQuality: "good" | "fair" | "poor";
  status: InvoiceStatus;
  reviewer: string;
  reviewerNote: string;
  verifiedBy?: string;
  verifiedAt?: string;
  periodMonth: string;
  periodYear: number;
  uploadedAt: string;
};

export type ValidationRule = {
  id: string;
  ruleCode: string;
  ruleName: string;
  category: string;
  description: string;
  severity: Severity;
  enabled: boolean;
  sourceReference: string;
  effectiveFrom: string;
  effectiveTo: string;
  lastUpdatedBy: string;
  lastUpdatedAt: string;
};

export type FollowUp = {
  id: string;
  clientId: string;
  month: string;
  year: number;
  missingDocuments: string[];
  status: "pending" | "received" | "not_required";
  lastReminder: string;
  nextReminder: string;
  contactNumber: string;
  notes: string;
};

export const ruleSet = {
  version: "GST Invoice Prototype Rules v1.0",
  lastUpdated: "28 May 2026",
  status: "For CA review only",
  tolerance: 1,
};

export const users = [
  { id: "u1", fullName: "Anika Shah", email: "partner@taxflow.demo", role: "admin" as Role },
  { id: "u2", fullName: "Rohit Mehta", email: "manager@taxflow.demo", role: "manager" as Role },
  { id: "u3", fullName: "Priya Nair", email: "staff@taxflow.demo", role: "staff" as Role },
];

export const clients: Client[] = [
  {
    id: "c1",
    legalName: "ABC Traders Private Limited",
    tradeName: "ABC Traders",
    gstin: "27AABCA1234A1Z5",
    pan: "AABCA1234A",
    businessType: "Wholesale trading",
    contactPerson: "Ramesh Shah",
    phone: "+91 98765 11001",
    email: "accounts@abctraders.in",
    address: "Andheri East, Mumbai",
    state: "Maharashtra",
    gstRegistrationType: "Regular",
    filingFrequency: "Monthly",
    status: "active",
    documentStatus: "complete",
    createdAt: "2026-05-01",
  },
  {
    id: "c2",
    legalName: "Coastal Textiles LLP",
    tradeName: "Coastal Textiles",
    gstin: "29AAHFC2234B1Z2",
    pan: "AAHFC2234B",
    businessType: "Textile manufacturing",
    contactPerson: "Meera Rao",
    phone: "+91 98450 22002",
    email: "gst@coastaltextiles.in",
    address: "Peenya, Bengaluru",
    state: "Karnataka",
    gstRegistrationType: "Regular",
    filingFrequency: "Monthly",
    status: "active",
    documentStatus: "follow_up",
    createdAt: "2026-05-02",
  },
  {
    id: "c3",
    legalName: "Green Mart Retail",
    tradeName: "Green Mart",
    gstin: "33AAGFG4421L1Z8",
    pan: "AAGFG4421L",
    businessType: "Retail grocery",
    contactPerson: "Arun Kumar",
    phone: "+91 98840 33003",
    email: "finance@greenmart.in",
    address: "T Nagar, Chennai",
    state: "Tamil Nadu",
    gstRegistrationType: "Composition",
    filingFrequency: "Quarterly",
    status: "active",
    documentStatus: "pending",
    createdAt: "2026-05-03",
  },
  {
    id: "c4",
    legalName: "Nandan Enterprises",
    tradeName: "Nandan Enterprises",
    gstin: "24AALFN6632Q1Z1",
    pan: "AALFN6632Q",
    businessType: "Industrial supplies",
    contactPerson: "Jignesh Patel",
    phone: "+91 98240 44004",
    email: "nandan.accounts@example.com",
    address: "GIDC, Ahmedabad",
    state: "Gujarat",
    gstRegistrationType: "Regular",
    filingFrequency: "Monthly",
    status: "active",
    documentStatus: "pending",
    createdAt: "2026-05-04",
  },
  {
    id: "c5",
    legalName: "Sunrise Distributors",
    tradeName: "Sunrise Distributors",
    gstin: "07AARFS9182M1Z4",
    pan: "AARFS9182M",
    businessType: "FMCG distribution",
    contactPerson: "Neha Bansal",
    phone: "+91 98100 55005",
    email: "gst@sunrisedist.in",
    address: "Karol Bagh, New Delhi",
    state: "Delhi",
    gstRegistrationType: "Regular",
    filingFrequency: "Monthly",
    status: "inactive",
    documentStatus: "complete",
    createdAt: "2026-05-05",
  },
];

const supplierNames = [
  "Omega Packaging",
  "Bharat Chemicals",
  "Metro Logistics",
  "Kaveri Mills",
  "Prakash Electronics",
  "Western Paper Co",
  "Lotus Services",
  "Prime Components",
  "Dakshin Foods",
  "Veda Office Supplies",
];

const makeInvoice = (index: number, overrides: Partial<Invoice> = {}): Invoice => {
  const client = clients[index % clients.length];
  const taxable = 10000 + index * 750;
  const intraState = index % 3 !== 0;
  const cgst = intraState ? Math.round(taxable * 0.09) : 0;
  const sgst = intraState ? Math.round(taxable * 0.09) : 0;
  const igst = intraState ? 0 : Math.round(taxable * 0.18);
  return {
    id: `inv-${index.toString().padStart(2, "0")}`,
    clientId: client.id,
    batchId: `batch-${Math.ceil(index / 5)}`,
    fileName: `GST-Invoice-${index.toString().padStart(3, "0")}.pdf`,
    fileType: index % 4 === 0 ? "image/png" : "application/pdf",
    supplierName: supplierNames[index % supplierNames.length],
    supplierGstin: `${(20 + (index % 15)).toString().padStart(2, "0")}AABCS${(1200 + index).toString()}A1Z${index % 9}`,
    supplierAddress: "Industrial Estate, India",
    supplierState: intraState ? client.state : "Maharashtra",
    buyerName: client.legalName,
    buyerGstin: client.gstin,
    buyerAddress: client.address,
    buyerState: client.state,
    invoiceNumber: `TF/${client.tradeName.slice(0, 3).toUpperCase()}/2026/${1000 + index}`,
    invoiceDate: `2026-05-${((index % 24) + 1).toString().padStart(2, "0")}`,
    invoiceType: "Tax invoice",
    placeOfSupply: client.state,
    reverseCharge: "no",
    irn: `IRN${index}MAY2026DEMO`,
    eInvoiceQrDetected: "yes",
    hsnSacSummary: `${8400 + index}`,
    taxableValue: taxable,
    cgstAmount: cgst,
    sgstAmount: sgst,
    igstAmount: igst,
    cessAmount: 0,
    discountAmount: 0,
    roundOffAmount: 0,
    invoiceTotal: taxable + cgst + sgst + igst,
    confidenceScore: 92,
    ocrQuality: "good",
    status: "verified",
    reviewer: index % 2 === 0 ? "Priya Nair" : "Rohit Mehta",
    reviewerNote: "Reviewed against configured prototype checks.",
    verifiedBy: "Priya Nair",
    verifiedAt: "2026-05-28",
    periodMonth: "May",
    periodYear: 2026,
    uploadedAt: "2026-05-28T09:30:00",
    ...overrides,
  };
};

export const invoices: Invoice[] = [
  ...Array.from({ length: 10 }, (_, i) => makeInvoice(i + 1)),
  makeInvoice(11, { supplierGstin: "", status: "needs_review", verifiedBy: undefined, verifiedAt: undefined }),
  makeInvoice(12, { supplierGstin: "", status: "needs_review", verifiedBy: undefined, verifiedAt: undefined }),
  makeInvoice(13, { buyerGstin: "", status: "needs_review", verifiedBy: undefined, verifiedAt: undefined }),
  makeInvoice(14, { invoiceTotal: 11800, status: "needs_review", verifiedBy: undefined, verifiedAt: undefined }),
  makeInvoice(15, { invoiceTotal: 12700, status: "needs_review", verifiedBy: undefined, verifiedAt: undefined }),
  makeInvoice(16, { cgstAmount: 900, sgstAmount: 0, igstAmount: 0, invoiceTotal: 11900, status: "needs_review", verifiedBy: undefined, verifiedAt: undefined }),
  makeInvoice(17, { invoiceNumber: "DUP/2026/778", status: "needs_review", verifiedBy: undefined, verifiedAt: undefined }),
  makeInvoice(18, { invoiceNumber: "DUP/2026/778", status: "needs_review", verifiedBy: undefined, verifiedAt: undefined }),
  makeInvoice(19, { confidenceScore: 63, ocrQuality: "poor", status: "needs_review", verifiedBy: undefined, verifiedAt: undefined }),
  makeInvoice(20, { confidenceScore: 72, ocrQuality: "fair", status: "needs_review", verifiedBy: undefined, verifiedAt: undefined }),
  makeInvoice(21, { invoiceDate: "", status: "needs_review", verifiedBy: undefined, verifiedAt: undefined }),
  makeInvoice(22, { invoiceNumber: "", status: "needs_review", verifiedBy: undefined, verifiedAt: undefined }),
];

export const validationRules: ValidationRule[] = [
  ["r1", "GSTIN_REQUIRED", "GSTIN required", "GSTIN validation", "Supplier or buyer GSTIN is missing where expected.", "high"],
  ["r2", "GSTIN_FORMAT", "GSTIN format appears valid", "GSTIN validation", "GSTIN should be 15 characters and follow the configured pattern.", "high"],
  ["r3", "INVOICE_NUMBER_REQUIRED", "Invoice number required", "Invoice number validation", "Invoice number should be readable.", "high"],
  ["r4", "INVOICE_DATE_REQUIRED", "Invoice date required", "Date validation", "Invoice date should be present and valid.", "high"],
  ["r5", "TOTAL_MISMATCH", "Invoice total arithmetic", "Tax arithmetic", "Expected total should match extracted total within configured tolerance.", "high"],
  ["r6", "CGST_WITHOUT_SGST", "CGST without SGST", "CGST/SGST/IGST logic", "CGST and SGST usually appear together for intra-state supplies.", "medium"],
  ["r7", "SGST_WITHOUT_CGST", "SGST without CGST", "CGST/SGST/IGST logic", "SGST and CGST usually appear together for intra-state supplies.", "medium"],
  ["r8", "IGST_AND_CGST_SGST", "IGST with CGST/SGST", "CGST/SGST/IGST logic", "Both IGST and CGST/SGST detected on one summary.", "medium"],
  ["r9", "DUPLICATE_INVOICE", "Possible duplicate invoice", "Duplicate detection", "Same supplier GSTIN and invoice number appears for the client.", "high"],
  ["r10", "LOW_CONFIDENCE", "Low confidence extraction", "Confidence threshold", "Confidence below configured manual review threshold.", "medium"],
  ["r11", "HSN_SAC_REQUIRED", "HSN/SAC required", "HSN/SAC validation", "HSN/SAC summary is missing.", "medium"],
  ["r12", "E_INVOICE_REVIEW", "E-invoice review required", "E-invoice review", "IRN or QR is not visible and applicability is unknown.", "low"],
].map(([id, ruleCode, ruleName, category, description, severity]) => ({
  id,
  ruleCode,
  ruleName,
  category,
  description,
  severity: severity as Severity,
  enabled: true,
  sourceReference: "Internal prototype configuration",
  effectiveFrom: "2026-05-28",
  effectiveTo: "Open",
  lastUpdatedBy: "Anika Shah",
  lastUpdatedAt: "2026-05-28",
}));

const gstinPattern = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;

export function validateInvoices(allInvoices: Invoice[]): InvoiceIssue[] {
  const duplicateCounts = new Map<string, number>();
  allInvoices.forEach((invoice) => {
    const key = `${invoice.clientId}-${invoice.supplierGstin}-${invoice.invoiceNumber}`.toLowerCase();
    if (invoice.supplierGstin && invoice.invoiceNumber) {
      duplicateCounts.set(key, (duplicateCounts.get(key) ?? 0) + 1);
    }
  });

  return allInvoices.flatMap((invoice) => {
    const issues: InvoiceIssue[] = [];
    const add = (
      ruleCode: string,
      issueType: string,
      issueMessage: string,
      suggestedAction: string,
      options: Partial<InvoiceIssue> = {},
    ) => {
      const rule = validationRules.find((candidate) => candidate.ruleCode === ruleCode);
      if (!rule?.enabled) return;
      issues.push({
        id: `${invoice.id}-${ruleCode}`,
        invoiceId: invoice.id,
        ruleId: rule.id,
        issueType,
        issueMessage,
        severity: options.severity ?? rule.severity,
        status: "open",
        suggestedAction,
        ...options,
      });
    };

    if (!invoice.supplierGstin) add("GSTIN_REQUIRED", "Missing GSTIN", "Supplier GSTIN missing. Please review invoice.", "Check the supplier section or request a clearer invoice.");
    if (!invoice.buyerGstin) add("GSTIN_REQUIRED", "Missing GSTIN", "Buyer GSTIN missing. Please review invoice.", "Confirm whether buyer GSTIN is applicable for this client.");
    [invoice.supplierGstin, invoice.buyerGstin].filter(Boolean).forEach((gstin) => {
      if (gstin.length !== 15 || !gstinPattern.test(gstin)) {
        add("GSTIN_FORMAT", "Invalid GSTIN", "GSTIN format appears invalid.", "Verify GSTIN against source document before export.", { actualValue: gstin });
      }
    });
    if (invoice.supplierGstin && invoice.supplierGstin === invoice.buyerGstin) {
      add("GSTIN_FORMAT", "GSTIN review", "Supplier and buyer GSTIN are the same.", "Check whether extraction mapped the wrong GSTIN.", { severity: "high" });
    }
    if (!invoice.invoiceNumber) add("INVOICE_NUMBER_REQUIRED", "Missing invoice number", "Invoice number missing.", "Review invoice header and enter the invoice number.");
    if (!invoice.invoiceDate) add("INVOICE_DATE_REQUIRED", "Missing invoice date", "Invoice date missing.", "Review invoice header and enter the invoice date.");
    if (invoice.invoiceDate && !invoice.invoiceDate.startsWith("2026-05")) {
      add("INVOICE_DATE_REQUIRED", "Date outside period", "Invoice date is outside selected May 2026 period.", "Confirm selected return period or invoice date.", { severity: "medium" });
    }
    const expected = invoice.taxableValue + invoice.cgstAmount + invoice.sgstAmount + invoice.igstAmount + invoice.cessAmount - invoice.discountAmount + invoice.roundOffAmount;
    const difference = Number((expected - invoice.invoiceTotal).toFixed(2));
    if (Math.abs(difference) > ruleSet.tolerance) {
      add("TOTAL_MISMATCH", "Invoice total mismatch", "Possible mismatch between extracted tax values and invoice total.", "Review taxable value, tax amounts, discount, and round off.", {
        expectedValue: expected.toString(),
        actualValue: invoice.invoiceTotal.toString(),
        difference,
      });
    }
    if (invoice.cgstAmount > 0 && invoice.sgstAmount === 0 && invoice.igstAmount === 0) add("CGST_WITHOUT_SGST", "CGST/SGST mismatch", "CGST found without SGST. Please review tax split.", "Check if SGST was missed during extraction.");
    if (invoice.sgstAmount > 0 && invoice.cgstAmount === 0 && invoice.igstAmount === 0) add("SGST_WITHOUT_CGST", "CGST/SGST mismatch", "SGST found without CGST. Please review tax split.", "Check if CGST was missed during extraction.");
    if (invoice.igstAmount > 0 && (invoice.cgstAmount > 0 || invoice.sgstAmount > 0)) add("IGST_AND_CGST_SGST", "Tax split review", "Both IGST and CGST/SGST detected. Please review invoice lines and place of supply.", "Confirm if this is a multi-supply invoice or extraction issue.");
    if (!invoice.hsnSacSummary) add("HSN_SAC_REQUIRED", "Missing HSN/SAC", "HSN/SAC summary missing.", "Enter HSN/SAC if visible on the invoice.");
    const duplicateKey = `${invoice.clientId}-${invoice.supplierGstin}-${invoice.invoiceNumber}`.toLowerCase();
    if ((duplicateCounts.get(duplicateKey) ?? 0) > 1) add("DUPLICATE_INVOICE", "Possible duplicate invoice", "Possible duplicate invoice.", "Compare supplier GSTIN, invoice number, date, and amount.");
    if (invoice.confidenceScore < 80) add("LOW_CONFIDENCE", "Low confidence", "Low confidence extraction. Manual review required.", "Review key fields against invoice preview.");
    if (!invoice.irn || invoice.eInvoiceQrDetected !== "yes") add("E_INVOICE_REVIEW", "E-invoice review", "IRN/QR not visible and applicability is unknown.", "Review e-invoice applicability if vendor turnover data is available.");
    return issues;
  });
}

export const followUps: FollowUp[] = [
  {
    id: "f1",
    clientId: "c2",
    month: "May",
    year: 2026,
    missingDocuments: ["Purchase invoices", "Bank statement", "Credit notes"],
    status: "pending",
    lastReminder: "2026-05-24",
    nextReminder: "2026-05-29",
    contactNumber: "+91 98450 22002",
    notes: "Manager asked for purchase files first.",
  },
  {
    id: "f2",
    clientId: "c3",
    month: "May",
    year: 2026,
    missingDocuments: ["Sales invoices", "Expense bills", "GSTR-2B"],
    status: "pending",
    lastReminder: "2026-05-25",
    nextReminder: "2026-05-30",
    contactNumber: "+91 98840 33003",
    notes: "Client sends files after month close.",
  },
  {
    id: "f3",
    clientId: "c4",
    month: "May",
    year: 2026,
    missingDocuments: ["Debit notes", "E-way bills"],
    status: "pending",
    lastReminder: "2026-05-23",
    nextReminder: "2026-05-28",
    contactNumber: "+91 98240 44004",
    notes: "Follow up before review meeting.",
  },
];
