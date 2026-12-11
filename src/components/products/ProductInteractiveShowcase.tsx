import { useState } from 'react';
import {
  Barcode,
  Check,
  FileText,
  Gavel,
  Hospital,
  Layers,
  MessageCircle,
  Package,
  Printer,
  QrCode,
  ShieldCheck,
  Trophy,
  Users,
  Video,
} from 'lucide-react';
import type { ProductRecord } from '../../types/cms.ts';

interface Props {
  product: ProductRecord;
}

export default function ProductInteractiveShowcase({ product }: Props) {
  const theme = product.showcaseTheme || product.slug;

  if (theme === 'erp' || product.slug === 'erp') {
    return <ErpShowcase product={product} />;
  }
  if (theme === 'hms' || product.slug === 'hms') {
    return <HmsShowcase product={product} />;
  }
  if (theme === 'billing' || product.slug === 'billing') {
    return <BillingShowcase />;
  }
  if (theme === 'cricket' || product.slug === 'cricket-auction') {
    return <CricketAuctionShowcase product={product} />;
  }

  return <GenericProductShowcase product={product} />;
}

function ErpShowcase({ product }: { product: ProductRecord }) {
  const modules = [
    {
      id: 'inventory',
      label: 'Inventory & Barcode',
      title: 'Unified Inventory & Warehouse Control',
      columns: ['SKU Code', 'Item Category', 'Tracking Mode', 'Reorder Alert'],
      rows: [
        ['SKU-1042', 'Industrial Packaging', 'Barcode + QR', 'Active'],
        ['SKU-2088', 'Electronics Assembly', 'Batch + Serial', 'Active'],
        ['SKU-3190', 'Retail Consumables', 'Multi-Warehouse', 'Threshold Set'],
      ],
    },
    {
      id: 'sales_gst',
      label: 'Sales & GST Billing',
      title: 'Sales Pipeline, Invoicing & GST Compliance',
      columns: ['Document Type', 'Tax Engine', 'Dispatch Link', 'Export'],
      rows: [
        ['Tax Invoice (B2B)', 'CGST / SGST / IGST', 'Auto Stock Deduct', 'PDF / WhatsApp'],
        ['Sales Quotation', 'HSN Tax Mapping', '1-Click Convert', 'PDF Share'],
        ['Credit / Debit Note', 'GST Ledger Sync', 'Audit Logged', 'Ledger Ready'],
      ],
    },
    {
      id: 'purchase',
      label: 'Purchase & Suppliers',
      title: 'Procurement, GRN & Payables',
      columns: ['Workflow', 'Verification', 'Inventory Impact', 'Accounting'],
      rows: [
        ['Purchase Order', 'Approval Flow', 'Pending Inbound', 'Vendor Ledger'],
        ['Goods Receipt (GRN)', 'Barcode Scan Match', 'Stock Incremented', 'Bill Matched'],
        ['Vendor Statement', 'Due Date Tracker', 'Multi-Branch', 'Payment Ready'],
      ],
    },
    {
      id: 'crm_hr',
      label: 'CRM & HR',
      title: 'Customer Pipelines & Team Operations',
      columns: ['Module', 'Core Capability', 'Access Scope', 'Automation'],
      rows: [
        ['Lead & CRM Pipeline', 'Follow-ups & Quotes', 'Sales Team Role', 'Task Reminders'],
        ['Employee Directory', 'Attendance & Shifts', 'HR Admin Role', 'Policy Logs'],
        ['Business Reports', 'P&L, Stock & Tax', 'Executive Role', 'Scheduled Export'],
      ],
    },
  ];

  const [active, setActive] = useState(modules[0].id);
  const current = modules.find((m) => m.id === active) ?? modules[0];

  return (
    <div className="rounded-2xl bg-[#020B2D] text-white border border-[#12D9FF]/25 overflow-hidden shadow-xl">
      <div className="px-6 py-4 border-b border-white/10 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-[#12D9FF]/15 text-[#00E5FF] flex items-center justify-center">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <p className="text-sm font-semibold text-white">{product.name} Workspace Preview</p>
            <p className="text-xs text-slate-300">Interactive module preview · Multi-industry workflows</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-1.5 bg-white/5 p-1 rounded-lg">
          {modules.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setActive(m.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                active === m.id
                  ? 'bg-[#12D9FF] text-[#020B2D]'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      <div className="p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-lg font-semibold text-white">{current.title}</h3>
          <span className="text-xs font-mono-tabular text-[#00E5FF]">
            Module: {current.label}
          </span>
        </div>

        <div className="overflow-x-auto rounded-xl border border-white/10 bg-[#041242]">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-white/10 text-xs text-slate-300">
                {current.columns.map((col) => (
                  <th key={col} className="px-4 py-3 font-medium">
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {current.rows.map((row, idx) => (
                <tr key={idx} className="hover:bg-white/5 transition-colors">
                  {row.map((cell, cIdx) => (
                    <td
                      key={cIdx}
                      className={`px-4 py-3 ${cIdx === 0 ? 'font-mono-tabular text-[#00E5FF]' : 'text-slate-200'}`}
                    >
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function HmsShowcase({ product }: { product: ProductRecord }) {
  const panels = product.panels.length > 0
    ? product.panels
    : [
        {
          id: 'admin',
          title: 'Hospital Administration',
          role: 'Medical Director & Admin',
          description: 'Govern departments, doctor schedules, hospital-specific access control, and billing.',
          workflows: ['Department Management', 'Doctor Rosters', 'Hospital Access Control'],
        },
      ];

  const [selectedId, setSelectedId] = useState(panels[0].id);
  const current = panels.find((p) => p.id === selectedId) ?? panels[0];

  return (
    <div className="rounded-2xl bg-[#020B2D] text-white border border-[#12D9FF]/25 overflow-hidden shadow-xl">
      <div className="px-6 py-4 border-b border-white/10 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-[#12D9FF]/15 text-[#00E5FF] flex items-center justify-center">
            <Hospital className="w-5 h-5" />
          </div>
          <div>
            <p className="text-sm font-semibold text-white">Departmental Operations Console</p>
            <p className="text-xs text-slate-300">Role-isolated clinical, diagnostic, and administrative panels</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-white/10 p-4 space-y-2 bg-[#030F3A]">
          {panels.map((panel) => {
            const active = panel.id === current.id;
            return (
              <button
                key={panel.id}
                type="button"
                onClick={() => setSelectedId(panel.id)}
                className={`w-full text-left px-4 py-3 rounded-xl transition-colors border ${
                  active
                    ? 'bg-[#12D9FF]/15 border-[#00E5FF] text-white'
                    : 'bg-transparent border-transparent text-slate-300 hover:bg-white/5'
                }`}
              >
                <p className="text-sm font-semibold">{panel.title}</p>
                {panel.role && <p className="text-xs text-slate-400 mt-0.5">{panel.role}</p>}
              </button>
            );
          })}
        </div>

        <div className="lg:col-span-8 p-6 space-y-6">
          <div>
            <p className="text-xs font-medium text-[#00E5FF]">Active Department View</p>
            <h3 className="text-xl font-bold text-white mt-1">{current.title}</h3>
            <p className="text-sm text-slate-300 mt-2 leading-relaxed">{current.description}</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {current.workflows.map((wf) => (
              <div
                key={wf}
                className="p-3.5 rounded-xl bg-[#041242] border border-white/10 flex items-center gap-3"
              >
                <Check className="w-4 h-4 text-[#00E5FF] shrink-0" />
                <span className="text-sm text-slate-100">{wf}</span>
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-white/10 flex flex-wrap gap-4 text-xs text-slate-300">
            <span className="inline-flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-[#12D9FF]" /> PDF Diagnostic Reports
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MessageCircle className="w-4 h-4 text-[#12D9FF]" /> WhatsApp Report Sharing
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Video className="w-4 h-4 text-[#12D9FF]" /> Video Consultations
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#12D9FF]" /> Hospital Access Control
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

function BillingShowcase() {
  const [format, setFormat] = useState<'A4' | 'A5' | 'Thermal'>('A4');
  const [labelItem, setLabelItem] = useState('Wireless Thermal Scanner');
  const [labelSku, setLabelSku] = useState('TQ-8042-BL');
  const [labelPrice, setLabelPrice] = useState('2,499');

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Invoice Format Previewer */}
      <div className="lg:col-span-7 rounded-2xl bg-[#020B2D] text-white border border-[#12D9FF]/25 p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold">Invoice Format Switcher</h3>
            <p className="text-xs text-slate-300">Preview A4, A5, and 80mm thermal output layouts</p>
          </div>
          <div className="flex gap-1 p-1 bg-white/10 rounded-lg">
            {(['A4', 'A5', 'Thermal'] as const).map((fmt) => (
              <button
                key={fmt}
                type="button"
                onClick={() => setFormat(fmt)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                  format === fmt ? 'bg-[#12D9FF] text-[#020B2D]' : 'text-slate-200 hover:text-white'
                }`}
              >
                {fmt}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-white text-slate-900 rounded-xl p-5 shadow-inner flex justify-center">
          <div
            className={`border border-slate-200 rounded-lg p-4 transition-all ${
              format === 'Thermal'
                ? 'w-64 font-mono text-xs'
                : format === 'A5'
                  ? 'w-full max-w-md text-xs'
                  : 'w-full text-sm'
            }`}
          >
            <div className="flex items-start justify-between border-b border-slate-200 pb-3">
              <div>
                <p className="font-bold text-[#020B2D]">TAX INVOICE · {format}</p>
                <p className="text-xs text-slate-500">GSTIN Ready · Custom Format</p>
              </div>
              <div className="text-right font-mono-tabular text-xs text-slate-600">
                <p>INV-2026-0104</p>
                <p>Format: {format}</p>
              </div>
            </div>

            <div className="py-3 space-y-1.5 border-b border-slate-200">
              <div className="flex justify-between font-medium">
                <span>{labelItem || 'Sample Inventory SKU'}</span>
                <span className="font-mono-tabular">1 × {labelPrice || '0'}</span>
              </div>
              <div className="flex justify-between text-xs text-slate-500">
                <span>SKU: {labelSku || 'SKU-001'} · GST Included</span>
                <span className="font-mono-tabular">Verified</span>
              </div>
            </div>

            <div className="pt-3 flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1.5 text-slate-600">
                <Printer className="w-3.5 h-3.5 text-[#020B2D]" />
                Bluetooth &amp; Wired Print Ready
              </span>
              <span className="font-bold text-[#020B2D]">Total: {labelPrice || '0'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Live Barcode & QR Product Label Builder */}
      <div className="lg:col-span-5 rounded-2xl bg-white border border-slate-200 p-6 space-y-4">
        <div className="flex items-center gap-2.5">
          <Barcode className="w-5 h-5 text-[#020B2D]" />
          <div>
            <h3 className="text-base font-semibold text-[#020B2D]">Barcode &amp; QR Label Preview</h3>
            <p className="text-xs text-slate-500">Customize label fields for thermal sticker printing</p>
          </div>
        </div>

        <div className="space-y-2.5">
          <input
            type="text"
            value={labelItem}
            onChange={(e) => setLabelItem(e.target.value)}
            placeholder="Product name"
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 text-slate-900"
          />
          <div className="grid grid-cols-2 gap-2.5">
            <input
              type="text"
              value={labelSku}
              onChange={(e) => setLabelSku(e.target.value)}
              placeholder="SKU / Barcode"
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 font-mono text-slate-900"
            />
            <input
              type="text"
              value={labelPrice}
              onChange={(e) => setLabelPrice(e.target.value)}
              placeholder="MRP"
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 font-mono text-slate-900"
            />
          </div>
        </div>

        {/* Visual Barcode & QR Sticker Preview */}
        <div className="p-4 rounded-xl border border-dashed border-slate-300 bg-[#F5F7FA] flex items-center justify-between gap-4">
          <div className="space-y-2 min-w-0">
            <p className="text-xs font-bold text-[#020B2D] truncate">{labelItem || 'Product Title'}</p>
            <div className="flex items-end gap-[2px] h-9" aria-hidden="true">
              {[3, 1, 2, 4, 1, 2, 1, 3, 2, 1, 4, 2, 1, 3, 1, 2, 3, 1, 2].map((w, i) => (
                <span
                  key={i}
                  className="bg-[#020B2D] inline-block h-full"
                  style={{ width: `${w * 1.5}px` }}
                />
              ))}
            </div>
            <div className="flex items-center gap-3 text-xs font-mono-tabular text-slate-700">
              <span>{labelSku || 'SKU-000'}</span>
              <span>MRP {labelPrice || '0'}</span>
            </div>
          </div>
          <div className="w-16 h-16 rounded-lg bg-white border border-slate-200 flex items-center justify-center shrink-0">
            <QrCode className="w-11 h-11 text-[#020B2D]" />
          </div>
        </div>
      </div>
    </div>
  );
}

function CricketAuctionShowcase({ product }: { product: ProductRecord }) {
  const panels = product.panels;
  const [activePanel, setActivePanel] = useState(panels[0]?.id || 'auctioneer');
  const [bidAmount, setBidAmount] = useState(50000);
  const [leadingTeam, setLeadingTeam] = useState('Squad A');
  const [tournamentFormat, setTournamentFormat] = useState<'Round-robin' | 'Second-leg' | 'Knockout'>('Round-robin');

  const currentPanel = panels.find((p) => p.id === activePanel) ?? panels[0];

  const placeBid = (team: string, increment: number) => {
    setBidAmount((prev) => prev + increment);
    setLeadingTeam(team);
  };

  return (
    <div className="rounded-2xl bg-[#020B2D] text-white border border-[#12D9FF]/30 overflow-hidden shadow-2xl">
      {/* Stadium-Inspired Top Stage */}
      <div className="p-6 border-b border-white/10 bg-gradient-to-b from-[#071952] to-[#020B2D]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#12D9FF]/15 border border-[#00E5FF]/40 text-[#00E5FF] flex items-center justify-center">
              <Trophy className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-white">Interactive Auction Stage Simulation</p>
              <p className="text-xs text-slate-300">
                Test real-time bid increments across Auctioneer &amp; Team Owner consoles
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5 bg-white/5 p-1 rounded-lg">
            {(['Round-robin', 'Second-leg', 'Knockout'] as const).map((fmt) => (
              <button
                key={fmt}
                type="button"
                onClick={() => setTournamentFormat(fmt)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                  tournamentFormat === fmt
                    ? 'bg-[#12D9FF] text-[#020B2D]'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {fmt}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl bg-[#041242] border border-white/10">
            <p className="text-xs text-slate-300">Current Spotlight Lot</p>
            <p className="text-lg font-bold text-white mt-1">All-Rounder · Category A</p>
            <p className="text-xs text-[#00E5FF] mt-1">Format: {tournamentFormat} Tournament</p>
          </div>
          <div className="p-4 rounded-xl bg-[#041242] border border-[#00E5FF]/40">
            <p className="text-xs text-slate-300">Live Current Bid</p>
            <p className="text-2xl font-bold font-mono-tabular text-[#00E5FF] mt-1">
              {bidAmount.toLocaleString()} pts
            </p>
            <p className="text-xs text-slate-300 mt-1">Leading Bidder: {leadingTeam}</p>
          </div>
          <div className="p-4 rounded-xl bg-[#041242] border border-white/10 flex flex-col justify-between gap-2">
            <p className="text-xs text-slate-300">Simulate Team Bid</p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => placeBid('Squad A', 5000)}
                className="px-3 py-1.5 text-xs font-semibold rounded-md bg-[#12D9FF] text-[#020B2D] hover:bg-[#00E5FF]"
              >
                Squad A +5,000
              </button>
              <button
                type="button"
                onClick={() => placeBid('Squad B', 10000)}
                className="px-3 py-1.5 text-xs font-semibold rounded-md bg-white/10 text-white hover:bg-white/20"
              >
                Squad B +10,000
              </button>
              <button
                type="button"
                onClick={() => {
                  setBidAmount(50000);
                  setLeadingTeam('Squad A');
                }}
                className="px-2.5 py-1.5 text-xs text-slate-300 hover:text-white"
              >
                Reset
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Role Dashboards Switcher */}
      <div className="p-6 space-y-4">
        <div className="flex flex-wrap gap-2">
          {panels.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setActivePanel(p.id)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors ${
                activePanel === p.id
                  ? 'bg-[#12D9FF]/15 border-[#00E5FF] text-[#00E5FF]'
                  : 'border-white/10 text-slate-300 hover:text-white'
              }`}
            >
              <Gavel className="w-3.5 h-3.5" />
              {p.title}
            </button>
          ))}
        </div>

        {currentPanel && (
          <div className="p-5 rounded-xl bg-[#041242] border border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1.5 max-w-2xl">
              <p className="text-xs text-[#00E5FF]">{currentPanel.role}</p>
              <h4 className="text-lg font-bold text-white">{currentPanel.title}</h4>
              <p className="text-sm text-slate-300">{currentPanel.description}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {currentPanel.workflows.map((wf) => (
                <span
                  key={wf}
                  className="text-xs px-3 py-1.5 rounded-md bg-[#020B2D] border border-white/10 text-slate-200"
                >
                  {wf}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function GenericProductShowcase({ product }: { product: ProductRecord }) {
  return (
    <div className="rounded-2xl bg-[#020B2D] text-white border border-[#12D9FF]/25 p-6 space-y-4">
      <div className="flex items-center gap-3">
        <Package className="w-5 h-5 text-[#00E5FF]" />
        <h3 className="text-lg font-semibold">{product.name} Capabilities</h3>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {product.features.map((f, idx) => (
          <div key={idx} className="p-4 rounded-xl bg-[#041242] border border-white/10 space-y-1">
            <p className="text-sm font-semibold text-white">{f.title}</p>
            <p className="text-xs text-slate-300">{f.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
