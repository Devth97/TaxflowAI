"use client";

import clsx from "clsx";
import {
  AlertTriangle,
  BadgeCheck,
  BellRing,
  Building2,
  Check,
  ChevronRight,
  ClipboardList,
  Download,
  FileSpreadsheet,
  FileText,
  Filter,
  Gauge,
  LayoutDashboard,
  ListChecks,
  Lock,
  LogOut,
  MessageSquareText,
  Plus,
  RefreshCw,
  Save,
  Search,
  Settings,
  ShieldAlert,
  SlidersHorizontal,
  UploadCloud,
} from "lucide-react";
import { useMemo, useState } from "react";
import * as XLSX from "xlsx";
import {
  Client,
  FollowUp,
  Invoice,
  InvoiceIssue,
  clients as seedClients,
  followUps as seedFollowUps,
  invoices as seedInvoices,
  ruleSet,
  users,
  validateInvoices,
  validationRules,
} from "@/lib/taxflow-data";

type View =
  | "login"
  | "dashboard"
  | "clients"
  | "upload-invoices"
  | "invoices"
  | "invoice-detail"
  | "review-queue"
  | "follow-ups"
  | "export"
  | "settings"
  | "rules";

const routeToView: Record<string, View> = {
  "/": "dashboard",
  "/login": "login",
  "/dashboard": "dashboard",
  "/clients": "clients",
  "/upload-invoices": "upload-invoices",
  "/invoices": "invoices",
  "/review-queue": "review-queue",
  "/follow-ups": "follow-ups",
  "/export": "export",
  "/settings": "settings",
  "/rules": "rules",
};

const navItems = [
  { view: "dashboard" as View, label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { view: "clients" as View, label: "Clients", href: "/clients", icon: Building2 },
  { view: "upload-invoices" as View, label: "Upload", href: "/upload-invoices", icon: UploadCloud },
  { view: "invoices" as View, label: "Invoices", href: "/invoices", icon: FileText },
  { view: "review-queue" as View, label: "Review Queue", href: "/review-queue", icon: ClipboardList },
  { view: "follow-ups" as View, label: "Follow-Ups", href: "/follow-ups", icon: BellRing },
  { view: "export" as View, label: "Export", href: "/export", icon: FileSpreadsheet },
  { view: "rules" as View, label: "Rules", href: "/rules", icon: ListChecks },
  { view: "settings" as View, label: "Settings", href: "/settings", icon: Settings },
];

const money = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

function Badge({ children, tone = "slate" }: { children: React.ReactNode; tone?: "green" | "yellow" | "red" | "blue" | "slate" | "purple" }) {
  return (
    <span
      className={clsx(
        "inline-flex items-center gap-1 rounded-md border px-2 py-1 text-xs font-medium",
        tone === "green" && "border-emerald-200 bg-emerald-50 text-emerald-700",
        tone === "yellow" && "border-amber-200 bg-amber-50 text-amber-800",
        tone === "red" && "border-rose-200 bg-rose-50 text-rose-700",
        tone === "blue" && "border-sky-200 bg-sky-50 text-sky-700",
        tone === "purple" && "border-violet-200 bg-violet-50 text-violet-700",
        tone === "slate" && "border-slate-200 bg-slate-50 text-slate-700",
      )}
    >
      {children}
    </span>
  );
}

function Card({ children, className }: { children: React.ReactNode; className?: string }) {
  return <section className={clsx("rounded-lg border border-slate-200 bg-white p-4 shadow-sm", className)}>{children}</section>;
}

function Button({
  children,
  variant = "primary",
  className,
  onClick,
  type = "button",
}: {
  children: React.ReactNode;
  variant?: "primary" | "secondary" | "ghost" | "danger";
  className?: string;
  onClick?: () => void;
  type?: "button" | "submit";
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      className={clsx(
        "inline-flex min-h-10 items-center justify-center gap-2 rounded-md px-3 text-sm font-semibold transition",
        variant === "primary" && "bg-slate-950 text-white hover:bg-slate-800",
        variant === "secondary" && "border border-slate-200 bg-white text-slate-800 hover:bg-slate-50",
        variant === "ghost" && "text-slate-700 hover:bg-slate-100",
        variant === "danger" && "bg-rose-600 text-white hover:bg-rose-700",
        className,
      )}
    >
      {children}
    </button>
  );
}

function Field({ label, value, onChange, type = "text" }: { label: string; value: string | number; onChange?: (value: string) => void; type?: string }) {
  return (
    <label className="grid gap-1 text-sm">
      <span className="font-medium text-slate-600">{label}</span>
      <input
        type={type}
        value={value}
        onChange={(event) => onChange?.(event.target.value)}
        className="h-10 rounded-md border border-slate-200 bg-white px-3 text-slate-950 outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-100"
      />
    </label>
  );
}

function severityTone(severity?: string) {
  if (severity === "high") return "red";
  if (severity === "medium") return "yellow";
  if (severity === "low") return "blue";
  return "green";
}

function statusTone(status: string) {
  if (status === "verified") return "green";
  if (status === "needs_review" || status === "validation_pending") return "yellow";
  if (status === "failed" || status === "rejected") return "red";
  if (status === "uploaded" || status === "extracting" || status === "extracted") return "blue";
  return "slate";
}

function cleanStatus(status: string) {
  return status.replaceAll("_", " ");
}

export function TaxFlowApp({ route = "/" }: { route?: string }) {
  const [isAuthed, setIsAuthed] = useState(route !== "/login");
  const [user, setUser] = useState(users[0]);
  const [view, setView] = useState<View>(routeToView[route] ?? (route.startsWith("/invoices/") ? "invoice-detail" : "dashboard"));
  const [clients, setClients] = useState<Client[]>(seedClients);
  const [invoices, setInvoices] = useState<Invoice[]>(seedInvoices);
  const [followUps, setFollowUps] = useState<FollowUp[]>(seedFollowUps);
  const [selectedInvoiceId, setSelectedInvoiceId] = useState(route.startsWith("/invoices/") ? route.split("/").pop() ?? "inv-14" : "inv-14");
  const [invoiceFilter, setInvoiceFilter] = useState("all");
  const [clientSearch, setClientSearch] = useState("");
  const [newClientName, setNewClientName] = useState("");
  const [uploadState, setUploadState] = useState<"idle" | "uploaded" | "extracting" | "done">("idle");
  const [settings, setSettings] = useState({
    firmName: "Shah Mehta & Co.",
    email: "office@shahmehta.demo",
    phone: "+91 22 4000 1100",
    aiProvider: "Mock AI extractor",
    confidence: 80,
    tolerance: 1,
    period: "May 2026",
  });

  const issues = useMemo(() => validateInvoices(invoices), [invoices]);
  const issueMap = useMemo(() => {
    return issues.reduce<Record<string, InvoiceIssue[]>>((acc, issue) => {
      acc[issue.invoiceId] ??= [];
      acc[issue.invoiceId].push(issue);
      return acc;
    }, {});
  }, [issues]);

  const metrics = useMemo(() => {
    const needsReview = invoices.filter((invoice) => (issueMap[invoice.id] ?? []).some((issue) => issue.status === "open") || invoice.status === "needs_review");
    return {
      totalClients: clients.length,
      uploaded: invoices.length,
      processed: invoices.filter((invoice) => invoice.status !== "uploaded" && invoice.status !== "failed").length,
      clean: invoices.filter((invoice) => (issueMap[invoice.id] ?? []).length === 0).length,
      needsReview: needsReview.length,
      missingGstin: issues.filter((issue) => issue.issueType === "Missing GSTIN").length,
      totalMismatch: issues.filter((issue) => issue.issueType === "Invoice total mismatch").length,
      duplicate: issues.filter((issue) => issue.issueType === "Possible duplicate invoice").length,
      lowConfidence: issues.filter((issue) => issue.issueType === "Low confidence").length,
      highSeverity: issues.filter((issue) => issue.severity === "high").length,
    };
  }, [clients.length, invoices, issueMap, issues]);

  const selectedInvoice = invoices.find((invoice) => invoice.id === selectedInvoiceId) ?? invoices[13];
  const selectedIssues = issueMap[selectedInvoice.id] ?? [];

  const setViewRoute = (nextView: View, invoiceId?: string) => {
    setView(nextView);
    if (invoiceId) setSelectedInvoiceId(invoiceId);
    const href = invoiceId ? `/invoices/${invoiceId}` : navItems.find((item) => item.view === nextView)?.href ?? `/${nextView}`;
    window.history.pushState(null, "", href);
  };

  const clientName = (clientId: string) => clients.find((client) => client.id === clientId)?.tradeName ?? "Unknown client";
  const clientGstin = (clientId: string) => clients.find((client) => client.id === clientId)?.gstin ?? "";

  const filteredInvoices = invoices.filter((invoice) => {
    const invoiceIssues = issueMap[invoice.id] ?? [];
    if (invoiceFilter === "all") return true;
    if (invoiceFilter === "clean") return invoiceIssues.length === 0;
    if (invoiceFilter === "needs_review") return invoiceIssues.length > 0 || invoice.status === "needs_review";
    if (invoiceFilter === "verified") return invoice.status === "verified";
    if (invoiceFilter === "high") return invoiceIssues.some((issue) => issue.severity === "high");
    if (invoiceFilter === "missing_gstin") return invoiceIssues.some((issue) => issue.issueType === "Missing GSTIN");
    if (invoiceFilter === "tax_mismatch") return invoiceIssues.some((issue) => issue.issueType === "Invoice total mismatch");
    if (invoiceFilter === "duplicate") return invoiceIssues.some((issue) => issue.issueType === "Possible duplicate invoice");
    if (invoiceFilter === "low_confidence") return invoiceIssues.some((issue) => issue.issueType === "Low confidence");
    return true;
  });

  const updateInvoice = (id: string, patch: Partial<Invoice>) => {
    setInvoices((current) => current.map((invoice) => (invoice.id === id ? { ...invoice, ...patch, status: patch.status ?? "needs_review" } : invoice)));
  };

  const markVerified = (id: string) => {
    setInvoices((current) =>
      current.map((invoice) =>
        invoice.id === id
          ? {
              ...invoice,
              status: "verified",
              reviewerNote: invoice.reviewerNote || "High-severity items reviewed or acknowledged by CA staff.",
              verifiedBy: user.fullName,
              verifiedAt: "2026-05-28",
            }
          : invoice,
      ),
    );
  };

  const addClient = () => {
    if (!newClientName.trim()) return;
    setClients((current) => [
      {
        id: `c${current.length + 1}`,
        legalName: newClientName,
        tradeName: newClientName,
        gstin: "",
        pan: "",
        businessType: "To be configured",
        contactPerson: "",
        phone: "",
        email: "",
        address: "",
        state: "",
        gstRegistrationType: "Regular",
        filingFrequency: "Monthly",
        status: "active",
        documentStatus: "pending",
        createdAt: "2026-05-28",
      },
      ...current,
    ]);
    setNewClientName("");
  };

  const simulateUpload = () => {
    setUploadState("uploaded");
    window.setTimeout(() => setUploadState("extracting"), 500);
    window.setTimeout(() => {
      const next = {
        ...seedInvoices[0],
        id: `inv-${invoices.length + 1}`,
        fileName: `Uploaded-Demo-${invoices.length + 1}.pdf`,
        clientId: clients[0].id,
        supplierName: "New Demo Supplier",
        invoiceNumber: `UPLOAD/2026/${invoices.length + 1}`,
        status: "needs_review" as const,
        confidenceScore: 78,
        verifiedBy: undefined,
        verifiedAt: undefined,
        reviewerNote: "",
      };
      setInvoices((current) => [next, ...current]);
      setSelectedInvoiceId(next.id);
      setUploadState("done");
    }, 1200);
  };

  const exportExcel = () => {
    const rows = invoices.map((invoice) => {
      const invoiceIssues = issueMap[invoice.id] ?? [];
      const worst = invoiceIssues.find((issue) => issue.severity === "high") ?? invoiceIssues.find((issue) => issue.severity === "medium") ?? invoiceIssues[0];
      return {
        "Client name": clientName(invoice.clientId),
        "Client GSTIN": clientGstin(invoice.clientId),
        "Supplier name": invoice.supplierName,
        "Supplier GSTIN": invoice.supplierGstin,
        "Buyer GSTIN": invoice.buyerGstin,
        "Invoice number": invoice.invoiceNumber,
        "Invoice date": invoice.invoiceDate,
        "Place of supply": invoice.placeOfSupply,
        "HSN/SAC": invoice.hsnSacSummary,
        "Taxable value": invoice.taxableValue,
        CGST: invoice.cgstAmount,
        SGST: invoice.sgstAmount,
        IGST: invoice.igstAmount,
        Cess: invoice.cessAmount,
        Total: invoice.invoiceTotal,
        Status: cleanStatus(invoice.status),
        Issues: invoiceIssues.map((issue) => issue.issueMessage).join("; "),
        Severity: worst?.severity ?? "none",
        "Reviewer note": invoice.reviewerNote,
        "Verified by": invoice.verifiedBy ?? "",
        "Verified date": invoice.verifiedAt ?? "",
      };
    });
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(rows.filter((row) => row.Issues === "")), "Clean Invoices");
    XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(rows.filter((row) => row.Issues !== "")), "Needs Review");
    XLSX.utils.book_append_sheet(
      workbook,
      XLSX.utils.json_to_sheet([
        { Metric: "Generated at", Value: "28 May 2026" },
        { Metric: "Rule set", Value: ruleSet.version },
        { Metric: "Rule set status", Value: ruleSet.status },
        { Metric: "High severity issues", Value: metrics.highSeverity },
        { Metric: "Needs CA review", Value: metrics.needsReview },
      ]),
      "Issue Summary",
    );
    XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(rows), "All Extracted Data");
    XLSX.writeFile(workbook, "TaxFlow-AI-GST-Review-May-2026.xlsx");
  };

  if (!isAuthed || view === "login") {
    return (
      <main className="min-h-screen bg-slate-100">
        <div className="mx-auto grid min-h-screen max-w-6xl items-center gap-8 px-4 py-8 lg:grid-cols-[1fr_420px]">
          <section className="space-y-6">
            <Badge tone="blue">Assistive prototype for CA review</Badge>
            <div className="space-y-3">
              <h1 className="max-w-2xl text-4xl font-bold tracking-normal text-slate-950 sm:text-5xl">TaxFlow AI Assistant</h1>
              <p className="max-w-xl text-lg leading-8 text-slate-600">
                Upload GST invoices, simulate AI extraction, flag possible issues, review corrections, and export clean Excel workbooks for CA workflows.
              </p>
            </div>
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
              This is an assistive tool, not a substitute for professional judgment. Review before filing.
            </div>
          </section>
          <Card className="p-6">
            <div className="mb-6 flex items-center gap-3">
              <div className="grid size-11 place-items-center rounded-lg bg-slate-950 text-white">
                <Lock size={20} />
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-950">Firm login</h2>
                <p className="text-sm text-slate-500">Demo users with role-based profile data.</p>
              </div>
            </div>
            <div className="grid gap-4">
              <label className="grid gap-1 text-sm font-medium text-slate-600">
                User role
                <select
                  value={user.id}
                  onChange={(event) => setUser(users.find((candidate) => candidate.id === event.target.value) ?? users[0])}
                  className="h-10 rounded-md border border-slate-200 bg-white px-3 text-slate-950"
                >
                  {users.map((candidate) => (
                    <option key={candidate.id} value={candidate.id}>
                      {candidate.fullName} - {candidate.role}
                    </option>
                  ))}
                </select>
              </label>
              <Field label="Email" value={user.email} />
              <Field label="Password" value="demo-password" type="password" />
              <Button
                onClick={() => {
                  setIsAuthed(true);
                  setViewRoute("dashboard");
                }}
                className="w-full"
              >
                <Lock size={16} /> Log in
              </Button>
            </div>
          </Card>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-100 text-slate-950">
      <div className="grid min-h-screen lg:grid-cols-[272px_1fr]">
        <aside className="border-r border-slate-200 bg-white p-4">
          <div className="mb-6 flex items-center gap-3">
            <div className="grid size-11 place-items-center rounded-lg bg-slate-950 text-white">
              <Gauge size={22} />
            </div>
            <div>
              <p className="text-lg font-bold">TaxFlow AI</p>
              <p className="text-xs text-slate-500">GST review assistant</p>
            </div>
          </div>
          <nav className="grid gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <a
                  key={item.view}
                  href={item.href}
                  onClick={(event) => {
                    event.preventDefault();
                    setViewRoute(item.view);
                  }}
                  className={clsx(
                    "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium",
                    view === item.view ? "bg-slate-950 text-white" : "text-slate-600 hover:bg-slate-100 hover:text-slate-950",
                  )}
                >
                  <Icon size={17} />
                  {item.label}
                </a>
              );
            })}
          </nav>
          <div className="mt-6 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-900">
            <strong>Rule set:</strong> {ruleSet.version}
            <br />
            {ruleSet.status}. Last updated {ruleSet.lastUpdated}.
          </div>
        </aside>
        <section>
          <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">Shah Mehta & Co.</p>
                <h1 className="text-2xl font-bold capitalize text-slate-950">{view.replaceAll("-", " ")}</h1>
              </div>
              <div className="flex items-center gap-2">
                <Badge tone="slate">{user.fullName} · {user.role}</Badge>
                <Button
                  variant="secondary"
                  onClick={() => {
                    setIsAuthed(false);
                    setView("login");
                    window.history.pushState(null, "", "/login");
                  }}
                >
                  <LogOut size={16} /> Log out
                </Button>
              </div>
            </div>
          </header>
          <div className="p-4 sm:p-6">{renderView()}</div>
        </section>
      </div>
    </main>
  );

  function renderView() {
    if (view === "dashboard") return <Dashboard />;
    if (view === "clients") return <Clients />;
    if (view === "upload-invoices") return <UploadInvoices />;
    if (view === "invoices") return <InvoiceTable queueOnly={false} />;
    if (view === "invoice-detail") return <InvoiceDetail />;
    if (view === "review-queue") return <InvoiceTable queueOnly />;
    if (view === "follow-ups") return <FollowUps />;
    if (view === "export") return <ExportPage />;
    if (view === "rules") return <RulesPage />;
    if (view === "settings") return <SettingsPage />;
    return <Dashboard />;
  }

  function Dashboard() {
    const cards = [
      ["Total clients", metrics.totalClients, Building2, "slate"],
      ["Invoices uploaded today", metrics.uploaded, UploadCloud, "blue"],
      ["Invoices processed", metrics.processed, RefreshCw, "slate"],
      ["No configured issues found", metrics.clean, BadgeCheck, "green"],
      ["Invoices needing review", metrics.needsReview, AlertTriangle, "yellow"],
      ["Missing GSTIN", metrics.missingGstin, ShieldAlert, "red"],
      ["Total mismatch", metrics.totalMismatch, SlidersHorizontal, "red"],
      ["Duplicate invoices", metrics.duplicate, FileText, "red"],
      ["Low confidence", metrics.lowConfidence, Gauge, "yellow"],
      ["Estimated time saved", "2h 45m", Check, "green"],
    ] as const;
    return (
      <div className="grid gap-6">
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
          {cards.map(([label, value, Icon, tone]) => (
            <Card key={label}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-medium text-slate-500">{label}</p>
                  <p className="mt-2 text-2xl font-bold text-slate-950">{value}</p>
                </div>
                <div className={clsx("grid size-10 place-items-center rounded-lg", tone === "red" ? "bg-rose-50 text-rose-600" : tone === "green" ? "bg-emerald-50 text-emerald-600" : tone === "yellow" ? "bg-amber-50 text-amber-700" : tone === "blue" ? "bg-sky-50 text-sky-600" : "bg-slate-100 text-slate-600")}>
                  <Icon size={18} />
                </div>
              </div>
            </Card>
          ))}
        </div>
        <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
          <Card>
            <h2 className="mb-4 text-lg font-bold">Processing summary</h2>
            {[
              ["Total uploaded invoices", metrics.uploaded],
              ["Processed invoices", metrics.processed],
              ["Pending extraction", invoices.filter((invoice) => invoice.status === "uploaded" || invoice.status === "extracting").length],
              ["Pending review", metrics.needsReview],
              ["Verified invoices", invoices.filter((invoice) => invoice.status === "verified").length],
            ].map(([label, value]) => (
              <div key={label} className="flex items-center justify-between border-t border-slate-100 py-3 text-sm">
                <span className="text-slate-600">{label}</span>
                <strong>{value}</strong>
              </div>
            ))}
          </Card>
          <Card>
            <h2 className="mb-4 text-lg font-bold">Issue summary</h2>
            {["Missing GSTIN", "Invalid GSTIN", "Missing invoice number", "Missing invoice date", "Invoice total mismatch", "Possible duplicate invoice", "CGST/SGST mismatch", "Missing HSN/SAC", "Low confidence"].map((label) => (
              <div key={label} className="flex items-center justify-between border-t border-slate-100 py-3 text-sm">
                <span className="text-slate-600">{label}</span>
                <Badge tone={issues.filter((issue) => issue.issueType === label).length ? "yellow" : "green"}>{issues.filter((issue) => issue.issueType === label).length}</Badge>
              </div>
            ))}
          </Card>
        </div>
        <Card>
          <h2 className="mb-4 text-lg font-bold">Client summary</h2>
          <div className="grid gap-3 md:grid-cols-3">
            <div className="rounded-md bg-emerald-50 p-4 text-emerald-800">Complete documents: {clients.filter((client) => client.documentStatus === "complete").length}</div>
            <div className="rounded-md bg-amber-50 p-4 text-amber-900">Pending documents: {clients.filter((client) => client.documentStatus === "pending").length}</div>
            <div className="rounded-md bg-rose-50 p-4 text-rose-800">Needs follow-up: {clients.filter((client) => client.documentStatus === "follow_up").length}</div>
          </div>
        </Card>
      </div>
    );
  }

  function Clients() {
    const visibleClients = clients.filter((client) => `${client.legalName} ${client.gstin}`.toLowerCase().includes(clientSearch.toLowerCase()));
    return (
      <div className="grid gap-6">
        <Card>
          <div className="flex flex-wrap items-end gap-3">
            <Field label="Add client legal name" value={newClientName} onChange={setNewClientName} />
            <Button onClick={addClient}>
              <Plus size={16} /> Add client
            </Button>
            <label className="ml-auto flex min-w-64 items-center gap-2 rounded-md border border-slate-200 bg-white px-3">
              <Search size={16} className="text-slate-400" />
              <input value={clientSearch} onChange={(event) => setClientSearch(event.target.value)} placeholder="Search client or GSTIN" className="h-10 flex-1 outline-none" />
            </label>
          </div>
        </Card>
        <div className="grid gap-3">
          {visibleClients.map((client) => (
            <Card key={client.id}>
              <div className="grid gap-4 lg:grid-cols-[1fr_180px_170px_130px] lg:items-center">
                <div>
                  <h2 className="text-lg font-bold">{client.legalName}</h2>
                  <p className="text-sm text-slate-500">{client.tradeName} · {client.businessType}</p>
                  <p className="mt-2 text-sm text-slate-600">{client.address} · {client.contactPerson} · {client.phone}</p>
                </div>
                <div className="text-sm">
                  <p className="font-semibold">{client.gstin || "GSTIN pending"}</p>
                  <p className="text-slate-500">{client.filingFrequency} filing</p>
                </div>
                <Badge tone={client.documentStatus === "complete" ? "green" : client.documentStatus === "follow_up" ? "red" : "yellow"}>{client.documentStatus.replaceAll("_", " ")}</Badge>
                <Button variant="secondary" onClick={() => setViewRoute("invoices")}>
                  History <ChevronRight size={16} />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  function UploadInvoices() {
    return (
      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <Card className="min-h-96">
          <div className="grid h-full place-items-center rounded-lg border-2 border-dashed border-slate-300 bg-slate-50 p-8 text-center">
            <div className="max-w-lg">
              <UploadCloud className="mx-auto mb-4 text-sky-600" size={42} />
              <h2 className="text-xl font-bold">Drop GST invoices here</h2>
              <p className="mt-2 text-slate-600">Prototype accepts PDF, JPG, JPEG, PNG, and WebP. Uploads are linked to ABC Traders and May 2026 in this demo.</p>
              <div className="mt-5 flex flex-wrap justify-center gap-2">
                <Button onClick={simulateUpload}>
                  <UploadCloud size={16} /> Simulate upload and extraction
                </Button>
                <Button variant="secondary" onClick={() => setViewRoute("invoices")}>
                  Open review table
                </Button>
              </div>
            </div>
          </div>
        </Card>
        <Card>
          <h2 className="mb-4 text-lg font-bold">Batch status</h2>
          {["uploaded", "extracting", "done"].map((step) => (
            <div key={step} className="flex items-center gap-3 border-t border-slate-100 py-4">
              <div className={clsx("grid size-8 place-items-center rounded-full", uploadState === step || (step === "uploaded" && uploadState !== "idle") || (step === "extracting" && uploadState === "done") ? "bg-sky-600 text-white" : "bg-slate-100 text-slate-400")}>
                {uploadState === step || uploadState === "done" ? <Check size={16} /> : <RefreshCw size={16} />}
              </div>
              <div>
                <p className="font-semibold capitalize">{step === "done" ? "Validation pending / needs review" : step}</p>
                <p className="text-sm text-slate-500">Status visible to staff during processing.</p>
              </div>
            </div>
          ))}
          <div className="mt-4 rounded-lg bg-slate-50 p-3 text-sm text-slate-600">Failed extraction will be shown clearly and can be retried in a production integration.</div>
        </Card>
      </div>
    );
  }

  function InvoiceTable({ queueOnly }: { queueOnly: boolean }) {
    const rows = queueOnly ? filteredInvoices.filter((invoice) => (issueMap[invoice.id] ?? []).length > 0) : filteredInvoices;
    const filters = [
      ["all", "All"],
      ["clean", "Clean"],
      ["needs_review", "Needs review"],
      ["verified", "Verified"],
      ["high", "High severity"],
      ["missing_gstin", "Missing GSTIN"],
      ["tax_mismatch", "Tax mismatch"],
      ["duplicate", "Duplicate"],
      ["low_confidence", "Low confidence"],
    ];
    return (
      <div className="grid gap-4">
        <Card>
          <div className="flex flex-wrap items-center gap-2">
            <Filter size={17} className="text-slate-500" />
            {filters.map(([value, label]) => (
              <button key={value} onClick={() => setInvoiceFilter(value)} className={clsx("rounded-md border px-3 py-2 text-sm font-medium", invoiceFilter === value ? "border-slate-950 bg-slate-950 text-white" : "border-slate-200 bg-white text-slate-700")}>
                {label}
              </button>
            ))}
          </div>
        </Card>
        <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
          <div className="overflow-x-auto">
            <table className="min-w-[1180px] w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  {["File", "Client", "Supplier", "GSTIN", "Invoice no.", "Date", "Taxable", "CGST", "SGST", "IGST", "Total", "Confidence", "Status", "Issues", "Reviewer", "Action"].map((head) => (
                    <th key={head} className="px-3 py-3 font-semibold">{head}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((invoice) => {
                  const invoiceIssues = issueMap[invoice.id] ?? [];
                  const worst = invoiceIssues.find((issue) => issue.severity === "high") ?? invoiceIssues.find((issue) => issue.severity === "medium") ?? invoiceIssues[0];
                  return (
                    <tr key={invoice.id} className="border-t border-slate-100">
                      <td className="px-3 py-3 font-medium">{invoice.fileName}</td>
                      <td className="px-3 py-3">{clientName(invoice.clientId)}</td>
                      <td className="px-3 py-3">{invoice.supplierName}</td>
                      <td className="px-3 py-3">{invoice.supplierGstin || <Badge tone="red">Missing</Badge>}</td>
                      <td className="px-3 py-3">{invoice.invoiceNumber || <Badge tone="red">Missing</Badge>}</td>
                      <td className="px-3 py-3">{invoice.invoiceDate || <Badge tone="red">Missing</Badge>}</td>
                      <td className="px-3 py-3">{money.format(invoice.taxableValue)}</td>
                      <td className="px-3 py-3">{money.format(invoice.cgstAmount)}</td>
                      <td className="px-3 py-3">{money.format(invoice.sgstAmount)}</td>
                      <td className="px-3 py-3">{money.format(invoice.igstAmount)}</td>
                      <td className="px-3 py-3">{money.format(invoice.invoiceTotal)}</td>
                      <td className="px-3 py-3">{invoice.confidenceScore}%</td>
                      <td className="px-3 py-3"><Badge tone={statusTone(invoice.status)}>{cleanStatus(invoice.status)}</Badge></td>
                      <td className="px-3 py-3"><Badge tone={severityTone(worst?.severity)}>{invoiceIssues.length ? `${invoiceIssues.length} possible issue${invoiceIssues.length > 1 ? "s" : ""}` : "No configured issues"}</Badge></td>
                      <td className="px-3 py-3">{invoice.reviewer}</td>
                      <td className="px-3 py-3">
                        <Button variant="secondary" onClick={() => setViewRoute("invoice-detail", invoice.id)}>Open</Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  function InvoiceDetail() {
    return (
      <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <Card>
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold">Invoice preview</h2>
              <p className="text-sm text-slate-500">{selectedInvoice.fileName} · Uploaded {selectedInvoice.uploadedAt.slice(0, 10)}</p>
            </div>
            <div className="flex gap-2">
              <Button variant="secondary">-</Button>
              <Button variant="secondary">+</Button>
            </div>
          </div>
          <div className="min-h-[560px] rounded-lg border border-slate-200 bg-white p-6 shadow-inner">
            <div className="mx-auto max-w-md rounded-md border border-slate-300 bg-slate-50 p-6 text-sm">
              <div className="mb-6 flex items-start justify-between">
                <div>
                  <p className="text-xl font-bold">{selectedInvoice.supplierName}</p>
                  <p className="text-slate-500">{selectedInvoice.supplierAddress}</p>
                </div>
                <Badge tone="blue">{selectedInvoice.invoiceType}</Badge>
              </div>
              <div className="grid gap-2 border-y border-slate-200 py-4">
                <p><strong>Invoice:</strong> {selectedInvoice.invoiceNumber || "Unreadable"}</p>
                <p><strong>Date:</strong> {selectedInvoice.invoiceDate || "Unreadable"}</p>
                <p><strong>Supplier GSTIN:</strong> {selectedInvoice.supplierGstin || "Not visible"}</p>
                <p><strong>Buyer:</strong> {selectedInvoice.buyerName}</p>
                <p><strong>Buyer GSTIN:</strong> {selectedInvoice.buyerGstin || "Not visible"}</p>
              </div>
              <div className="mt-4 grid gap-2">
                <div className="flex justify-between"><span>Taxable value</span><strong>{money.format(selectedInvoice.taxableValue)}</strong></div>
                <div className="flex justify-between"><span>CGST</span><strong>{money.format(selectedInvoice.cgstAmount)}</strong></div>
                <div className="flex justify-between"><span>SGST</span><strong>{money.format(selectedInvoice.sgstAmount)}</strong></div>
                <div className="flex justify-between"><span>IGST</span><strong>{money.format(selectedInvoice.igstAmount)}</strong></div>
                <div className="flex justify-between border-t border-slate-200 pt-3 text-lg"><span>Total</span><strong>{money.format(selectedInvoice.invoiceTotal)}</strong></div>
              </div>
            </div>
          </div>
        </Card>
        <div className="grid gap-6">
          <Card>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-bold">Extracted data</h2>
                <p className="text-sm text-slate-500">Edit fields before marking verified by CA staff.</p>
              </div>
              <Badge tone={selectedInvoice.confidenceScore < 80 ? "yellow" : "green"}>{selectedInvoice.confidenceScore}% confidence</Badge>
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              <Field label="Supplier name" value={selectedInvoice.supplierName} onChange={(value) => updateInvoice(selectedInvoice.id, { supplierName: value })} />
              <Field label="Supplier GSTIN" value={selectedInvoice.supplierGstin} onChange={(value) => updateInvoice(selectedInvoice.id, { supplierGstin: value.toUpperCase() })} />
              <Field label="Buyer name" value={selectedInvoice.buyerName} onChange={(value) => updateInvoice(selectedInvoice.id, { buyerName: value })} />
              <Field label="Buyer GSTIN" value={selectedInvoice.buyerGstin} onChange={(value) => updateInvoice(selectedInvoice.id, { buyerGstin: value.toUpperCase() })} />
              <Field label="Invoice number" value={selectedInvoice.invoiceNumber} onChange={(value) => updateInvoice(selectedInvoice.id, { invoiceNumber: value })} />
              <Field label="Invoice date" value={selectedInvoice.invoiceDate} onChange={(value) => updateInvoice(selectedInvoice.id, { invoiceDate: value })} />
              <Field label="Place of supply" value={selectedInvoice.placeOfSupply} onChange={(value) => updateInvoice(selectedInvoice.id, { placeOfSupply: value })} />
              <Field label="HSN/SAC" value={selectedInvoice.hsnSacSummary} onChange={(value) => updateInvoice(selectedInvoice.id, { hsnSacSummary: value })} />
              <Field label="Taxable value" value={selectedInvoice.taxableValue} type="number" onChange={(value) => updateInvoice(selectedInvoice.id, { taxableValue: Number(value) })} />
              <Field label="CGST" value={selectedInvoice.cgstAmount} type="number" onChange={(value) => updateInvoice(selectedInvoice.id, { cgstAmount: Number(value) })} />
              <Field label="SGST" value={selectedInvoice.sgstAmount} type="number" onChange={(value) => updateInvoice(selectedInvoice.id, { sgstAmount: Number(value) })} />
              <Field label="IGST" value={selectedInvoice.igstAmount} type="number" onChange={(value) => updateInvoice(selectedInvoice.id, { igstAmount: Number(value) })} />
              <Field label="Total" value={selectedInvoice.invoiceTotal} type="number" onChange={(value) => updateInvoice(selectedInvoice.id, { invoiceTotal: Number(value) })} />
              <Field label="Reviewer note" value={selectedInvoice.reviewerNote} onChange={(value) => updateInvoice(selectedInvoice.id, { reviewerNote: value })} />
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <Button>
                <Save size={16} /> Save correction
              </Button>
              <Button variant="secondary">
                <RefreshCw size={16} /> Re-run validation
              </Button>
              <Button variant="secondary" onClick={() => markVerified(selectedInvoice.id)}>
                <BadgeCheck size={16} /> Mark verified
              </Button>
            </div>
          </Card>
          <Card>
            <h2 className="mb-4 text-lg font-bold">Issue panel</h2>
            <div className="grid gap-3">
              {selectedIssues.length === 0 ? (
                <div className="rounded-md bg-emerald-50 p-4 text-emerald-800">No configured issues found. Review before filing.</div>
              ) : (
                selectedIssues.map((issue) => (
                  <div key={issue.id} className="rounded-lg border border-slate-200 p-4">
                    <div className="mb-2 flex flex-wrap items-center gap-2">
                      <Badge tone={severityTone(issue.severity)}>{issue.severity}</Badge>
                      <strong>{issue.issueType}</strong>
                      <span className="text-sm text-slate-500">Rule {issue.ruleId}</span>
                    </div>
                    <p className="text-sm text-slate-700">{issue.issueMessage}</p>
                    {issue.expectedValue && <p className="mt-2 text-sm text-slate-600">Expected: {issue.expectedValue} · Extracted: {issue.actualValue} · Difference: {issue.difference}</p>}
                    <p className="mt-2 text-sm font-medium text-slate-700">Suggested action: {issue.suggestedAction}</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <Button variant="secondary">Resolve with note</Button>
                      <Button variant="ghost">Acknowledge for review</Button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </Card>
        </div>
      </div>
    );
  }

  function FollowUps() {
    return (
      <div className="grid gap-4">
        {followUps.map((followUp) => {
          const client = clients.find((item) => item.id === followUp.clientId)!;
          const message = `Hi ${client.tradeName}, please send your GST bills, purchase invoices, and bank statement for ${followUp.month} ${followUp.year} so we can complete your GST work on time.`;
          return (
            <Card key={followUp.id}>
              <div className="grid gap-4 lg:grid-cols-[1fr_280px_260px]">
                <div>
                  <h2 className="text-lg font-bold">{client.legalName}</h2>
                  <p className="text-sm text-slate-500">{followUp.month} {followUp.year} · {followUp.contactNumber}</p>
                  <div className="mt-3 flex flex-wrap gap-2">{followUp.missingDocuments.map((document) => <Badge key={document} tone="yellow">{document}</Badge>)}</div>
                </div>
                <div className="text-sm text-slate-600">
                  <p>Last reminder: {followUp.lastReminder}</p>
                  <p>Next reminder: {followUp.nextReminder}</p>
                  <p>Status: {followUp.status}</p>
                </div>
                <div className="rounded-md bg-slate-50 p-3 text-sm text-slate-700">
                  <MessageSquareText size={16} className="mb-2 text-sky-600" />
                  {message}
                  <div className="mt-3 flex gap-2">
                    <Button variant="secondary" onClick={() => setFollowUps((current) => current.map((item) => item.id === followUp.id ? { ...item, status: "received" } : item))}>Mark received</Button>
                    <Button variant="ghost">Preview</Button>
                  </div>
                </div>
              </div>
            </Card>
          );
        })}
        <div className="rounded-lg border border-slate-200 bg-white p-4 text-sm text-slate-600">Future integration placeholder only. This prototype does not send WhatsApp messages.</div>
      </div>
    );
  }

  function ExportPage() {
    return (
      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <Card>
          <h2 className="text-lg font-bold">Export GST review workbook</h2>
          <p className="mt-2 text-slate-600">Excel includes Clean Invoices, Needs Review, Issue Summary, and All Extracted Data. Validation issues remain visible in the export.</p>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {["All invoices", "Verified invoices", "Selected client", "May 2026", "Issue report", "Pending review list"].map((option) => (
              <label key={option} className="flex items-center gap-3 rounded-md border border-slate-200 p-3 text-sm font-medium">
                <input type="checkbox" defaultChecked={option === "All invoices" || option === "Issue report"} />
                {option}
              </label>
            ))}
          </div>
          <Button className="mt-5" onClick={exportExcel}>
            <Download size={16} /> Export Excel
          </Button>
        </Card>
        <Card>
          <h2 className="mb-4 text-lg font-bold">Export metadata</h2>
          <div className="grid gap-3 text-sm">
            <p><strong>Rule set:</strong> {ruleSet.version}</p>
            <p><strong>Generated:</strong> 28 May 2026</p>
            <p><strong>Invoices:</strong> {invoices.length}</p>
            <p><strong>Needs review:</strong> {metrics.needsReview}</p>
            <p><strong>High severity:</strong> {metrics.highSeverity}</p>
          </div>
        </Card>
      </div>
    );
  }

  function RulesPage() {
    return (
      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
        <div className="border-b border-slate-200 p-4">
          <h2 className="text-lg font-bold">Validation rules</h2>
          <p className="text-sm text-slate-500">{ruleSet.version} · {ruleSet.status}</p>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-[920px] w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>{["Rule", "Category", "Severity", "Enabled", "Source", "Effective"].map((head) => <th key={head} className="px-4 py-3">{head}</th>)}</tr>
            </thead>
            <tbody>
              {validationRules.map((rule) => (
                <tr key={rule.id} className="border-t border-slate-100">
                  <td className="px-4 py-3"><strong>{rule.ruleName}</strong><p className="text-slate-500">{rule.description}</p></td>
                  <td className="px-4 py-3">{rule.category}</td>
                  <td className="px-4 py-3"><Badge tone={severityTone(rule.severity)}>{rule.severity}</Badge></td>
                  <td className="px-4 py-3"><Badge tone={rule.enabled ? "green" : "slate"}>{rule.enabled ? "Enabled" : "Disabled"}</Badge></td>
                  <td className="px-4 py-3">{rule.sourceReference}</td>
                  <td className="px-4 py-3">{rule.effectiveFrom}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  function SettingsPage() {
    return (
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <h2 className="mb-4 text-lg font-bold">Firm settings</h2>
          <div className="grid gap-3">
            <Field label="Firm name" value={settings.firmName} onChange={(value) => setSettings((current) => ({ ...current, firmName: value }))} />
            <Field label="Email" value={settings.email} onChange={(value) => setSettings((current) => ({ ...current, email: value }))} />
            <Field label="Contact number" value={settings.phone} onChange={(value) => setSettings((current) => ({ ...current, phone: value }))} />
            <Button><Save size={16} /> Save settings</Button>
          </div>
        </Card>
        <Card>
          <h2 className="mb-4 text-lg font-bold">AI and compliance settings</h2>
          <div className="grid gap-3">
            <Field label="AI extraction provider" value={settings.aiProvider} onChange={(value) => setSettings((current) => ({ ...current, aiProvider: value }))} />
            <Field label="Manual review threshold" value={settings.confidence} type="number" onChange={(value) => setSettings((current) => ({ ...current, confidence: Number(value) }))} />
            <Field label="Rounding tolerance" value={settings.tolerance} type="number" onChange={(value) => setSettings((current) => ({ ...current, tolerance: Number(value) }))} />
            <Field label="Current return period" value={settings.period} onChange={(value) => setSettings((current) => ({ ...current, period: value }))} />
          </div>
        </Card>
        <Card className="lg:col-span-2">
          <h2 className="mb-4 text-lg font-bold">Future integration placeholders</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {["WhatsApp", "Google Drive", "Google Sheets", "Tally export", "GST portal reference"].map((item) => (
              <div key={item} className="rounded-md border border-slate-200 bg-slate-50 p-4">
                <Badge tone="slate">Disabled</Badge>
                <p className="mt-3 font-semibold">{item}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    );
  }
}
