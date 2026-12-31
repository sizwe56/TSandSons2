import React, { useState } from 'react';
import { CalloutRequest } from '../types';
import { X, Printer, Download, Check, ShieldCheck, CreditCard, Building, Info, Calendar } from 'lucide-react';
import Logo from './Logo';

function pdfEscape(text: string): string {
  return String(text ?? '')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\u2022/g, '*')
    .replace(/[^\x20-\x7E]/g, ' ')
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

function wrapText(text: string, maxChars: number): string[] {
  const words = pdfEscape(text).split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines: string[] = [];
  let current = words[0];
  for (let i = 1; i < words.length; i++) {
    if (current.length + 1 + words[i].length <= maxChars) {
      current += ' ' + words[i];
    } else {
      lines.push(current);
      current = words[i];
    }
  }
  lines.push(current);
  return lines;
}

function formatZAR(amount: number): string {
  return `R${amount.toLocaleString('en-ZA', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function buildTaxInvoicePdfBlob(
  request: CalloutRequest,
  options: { isPaid: boolean; additionalCost: number; billingTotal: number; vatAmount: number; subtotalExclVat: number }
): Blob {
  const { isPaid, additionalCost, billingTotal, vatAmount, subtotalExclVat } = options;
  const cmds: string[] = [];
  const text = (x: number, y: number, str: string, font: 'F1' | 'F2' = 'F1', size = 10, rgb = '0.06 0.09 0.16') => {
    cmds.push(`${rgb} rg BT /${font} ${size} Tf ${x} ${y} Td (${pdfEscape(str)}) Tj ET`);
  };
  const rect = (x: number, y: number, w: number, h: number, rgb: string) => {
    cmds.push(`${rgb} rg ${x} ${y} ${w} ${h} re f`);
  };
  const line = (x1: number, y1: number, x2: number, y2: number, rgb = '0.88 0.91 0.94', width = 0.75) => {
    cmds.push(`${rgb} RG ${width} w ${x1} ${y1} m ${x2} ${y2} l S`);
  };

  // Top Header Band
  rect(0, 742, 595, 100, '0.06 0.09 0.16');
  rect(0, 738, 595, 4, '0.86 0.15 0.15');
  text(40, 800, 'PLUMB TS & SONS (PTY) LTD', 'F2', 18, '1 1 1');
  text(40, 782, '24/7 Rapid Response Emergency Plumbers', 'F1', 9.5, '0.80 0.84 0.88');
  text(40, 768, '156 Francis Baard St, Pretoria Central, 0002, Gauteng, South Africa', 'F1', 8.5, '0.70 0.74 0.80');
  text(40, 755, 'VAT Reg No: 4910293847', 'F1', 8.5, '0.70 0.74 0.80');

  text(430, 800, 'TAX INVOICE', 'F2', 14, '0.99 0.65 0.65');
  text(430, 782, request.invoiceNumber, 'F2', 11, '1 1 1');
  const invoiceDate = new Date(request.createdAt).toLocaleDateString('en-ZA', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
  text(430, 767, `Date: ${invoiceDate}`, 'F1', 8.5, '0.80 0.84 0.88');
  text(430, 754, 'Due: Immediate / C.O.D', 'F1', 8.5, '0.80 0.84 0.88');

  // Client & Dispatch Info
  let y = 708;
  text(40, y, 'BILLED TO (RESIDENT DETAILS)', 'F2', 8.5, '0.45 0.50 0.58');
  text(340, y, 'DISPATCH REGION TIER', 'F2', 8.5, '0.45 0.50 0.58');
  y -= 16;
  text(40, y, request.clientName, 'F2', 11);
  text(340, y, request.surcharge === 0 ? 'Gauteng (Pretoria Central)' : 'Out-of-Area Surcharge Tier', 'F2', 9.5);
  y -= 14;
  text(40, y, request.clientAddress, 'F1', 9.5, '0.28 0.33 0.41');
  text(340, y, `Status: ${isPaid ? `PAID via ${request.paymentMethod || 'Secure Gateway'}` : 'UNPAID / C.O.D'}`, 'F2', 9, isPaid ? '0.02 0.47 0.34' : '0.73 0.11 0.11');
  y -= 13;
  text(40, y, `${request.clientCity}, ${request.clientProvince}, South Africa`, 'F1', 9.5, '0.28 0.33 0.41');
  y -= 13;
  text(40, y, request.clientPhone, 'F1', 9, '0.39 0.45 0.55');

  y -= 20;
  line(40, y, 555, y);

  // Project Information (optional)
  if (request.projectName || request.projectDescription) {
    y -= 20;
    rect(40, y - 48, 515, 62, '0.97 0.98 0.99');
    text(52, y, 'PROJECT INFORMATION', 'F2', 8, '0.45 0.50 0.58');
    if (request.projectName) {
      text(52, y - 14, `Service: ${request.projectName}`, 'F2', 9.5);
    }
    if (request.projectDescription) {
      const descLines = wrapText(request.projectDescription, 82).slice(0, 2);
      descLines.forEach((ln, idx) => {
        text(52, y - 28 - idx * 12, ln, 'F1', 8.5, '0.35 0.40 0.48');
      });
    }
    y -= 66;
  }

  // Service Breakdown Table Header
  y -= 20;
  text(40, y, 'SERVICE BREAKDOWN', 'F2', 8.5, '0.45 0.50 0.58');
  y -= 18;
  rect(40, y - 6, 515, 22, '0.95 0.96 0.98');
  text(48, y + 2, 'DESCRIPTION OF WORKS', 'F2', 8.5, '0.28 0.33 0.41');
  text(345, y + 2, 'QTY', 'F2', 8.5, '0.28 0.33 0.41');
  text(405, y + 2, 'UNIT PRICE', 'F2', 8.5, '0.28 0.33 0.41');
  text(485, y + 2, 'TOTAL', 'F2', 8.5, '0.28 0.33 0.41');
  y -= 24;

  const drawRow = (title: string, subtitle: string, amount: number, isAccent = false) => {
    text(48, y, title, 'F2', 9.5, isAccent ? '0.86 0.15 0.15' : '0.06 0.09 0.16');
    text(350, y, '1', 'F1', 9.5);
    text(405, y, formatZAR(amount), 'F1', 9.5);
    text(485, y, formatZAR(amount), 'F2', 9.5, isAccent ? '0.86 0.15 0.15' : '0.06 0.09 0.16');
    y -= 12;
    text(48, y, subtitle, 'F1', 7.8, '0.45 0.50 0.58');
    y -= 12;
    line(40, y, 555, y, '0.92 0.94 0.96', 0.5);
    y -= 16;
  };

  drawRow(
    'Standard 24/7 Rapid Emergency Call-out Fee',
    'Crew dispatch, initial emergency assessment, and first hour diagnostics',
    1000
  );

  if (request.surcharge > 0) {
    drawRow(
      'Out-of-Province Travel Surcharge',
      `Long-distance rapid travel to ${request.clientProvince}`,
      3000,
      true
    );
  }

  if (additionalCost > 0) {
    drawRow(
      'On-Site Emergency Technical Repairs',
      request.additionalAmountDetails || 'Additional materials and technical labor on site',
      additionalCost
    );
  }

  // Totals Box
  y -= 8;
  text(340, y, 'Subtotal (Excl. VAT):', 'F1', 9.5, '0.35 0.40 0.48');
  text(475, y, formatZAR(subtotalExclVat), 'F1', 9.5);
  y -= 15;
  text(340, y, 'VAT (15% inclusive):', 'F1', 9.5, '0.35 0.40 0.48');
  text(475, y, formatZAR(vatAmount), 'F1', 9.5);
  y -= 10;
  line(340, y, 555, y, '0.20 0.25 0.33', 1);
  y -= 18;
  text(340, y, 'Grand Total (Incl. VAT):', 'F2', 11);
  text(470, y, formatZAR(billingTotal), 'F2', 11, '0.86 0.15 0.15');

  // EFT Remittance Details
  y -= 44;
  rect(40, y - 54, 515, 72, '0.96 0.97 0.98');
  text(52, y, 'EFT PAYMENT REMITTANCE DETAILS', 'F2', 9);
  y -= 18;
  text(52, y, 'Bank', 'F2', 7.5, '0.45 0.50 0.58');
  text(180, y, 'Account Number', 'F2', 7.5, '0.45 0.50 0.58');
  text(310, y, 'Branch Code', 'F2', 7.5, '0.45 0.50 0.58');
  text(430, y, 'Payment Ref', 'F2', 7.5, '0.45 0.50 0.58');
  y -= 12;
  text(52, y, 'FNB South Africa', 'F2', 9.5);
  text(180, y, '62901928374', 'F2', 9.5);
  text(310, y, '250655', 'F2', 9.5);
  text(430, y, request.invoiceNumber, 'F2', 9.5, '0.86 0.15 0.15');
  y -= 16;
  text(
    52,
    y,
    'Proof of payment can be sent to dispatch@plumb-tsandsons.co.za.',
    'F1',
    7.8,
    '0.45 0.50 0.58'
  );

  // Footer
  line(40, 56, 555, 56);
  text(40, 42, 'Plumb TS & Sons (Pty) Ltd - Pretoria, Gauteng - Your Plumbing. Our Priority.', 'F1', 8, '0.45 0.50 0.58');
  text(40, 30, 'POPIA & Consumer Protection Act (CPA) Compliant Emergency Plumbing Service.', 'F1', 7.5, '0.58 0.64 0.72');

  const stream = cmds.join('\n');
  const encoder = new TextEncoder();
  const objects = [
    `1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n`,
    `2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n`,
    `3 0 obj\n<< /Type /Page /Parent 2 0 R /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /MediaBox [0 0 595 842] /Contents 6 0 R >>\nendobj\n`,
    `4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n`,
    `5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n`,
    `6 0 obj\n<< /Length ${encoder.encode(stream).length} >>\nstream\n${stream}\nendstream\nendobj\n`,
  ];

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(encoder.encode(pdf).length);
    pdf += obj;
  }

  const xrefOffset = encoder.encode(pdf).length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i < offsets.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  return new Blob([pdf], { type: 'application/pdf' });
}

interface InvoiceDetailProps {
  isOpen: boolean;
  onClose: () => void;
  request: CalloutRequest | null;
  onPayInvoice: (requestId: string) => void;
}

export default function InvoiceDetail({
  isOpen,
  onClose,
  request,
  onPayInvoice,
}: InvoiceDetailProps) {
  const [downloaded, setDownloaded] = useState(false);

  if (!isOpen || !request) return null;

  const isPaid = request.isPaid || request.status === 'COMPLETED' || request.status === 'CLOSED';
  const additionalCost = request.additionalAmount || 0;
  const billingTotal = request.totalAmount + additionalCost;
  
  // Calculate VAT (15% in South Africa, inclusive)
  const vatAmount = (billingTotal * 15) / 115;
  const subtotalExclVat = billingTotal - vatAmount;

  const handleDownloadPdf = () => {
    const blob = buildTaxInvoicePdfBlob(request, {
      isPaid,
      additionalCost,
      billingTotal,
      vatAmount,
      subtotalExclVat,
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${request.invoiceNumber || 'Tax-Invoice'}.pdf`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setDownloaded(true);
    window.setTimeout(() => setDownloaded(false), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal Container */}
      <div className="relative bg-white rounded-3xl shadow-high w-full max-w-2xl max-h-[90vh] overflow-y-auto z-10 border-2 border-slate-200 flex flex-col">
        {/* Actions bar */}
        <div className="sticky top-0 bg-slate-50 px-6 py-3 border-b border-slate-100 flex items-center justify-between z-20">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">
            South African Tax Invoice
          </span>
          <div className="flex items-center space-x-2">
            <button
              type="button"
              onClick={handleDownloadPdf}
              className="px-4 py-1.5 bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 rounded-full text-xs font-bold flex items-center space-x-1.5 transition cursor-pointer"
            >
              {downloaded ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                  <span className="text-emerald-700">PDF Saved!</span>
                </>
              ) : (
                <>
                  <Download className="h-3.5 w-3.5" />
                  <span>Print / Save PDF</span>
                </>
              )}
            </button>
            <button 
              onClick={onClose}
              className="p-1.5 hover:bg-slate-200 rounded-full text-slate-400 hover:text-slate-600 transition"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Invoice Body (printable-invoice class for @media print) */}
        <div className="p-8 space-y-6 printable-invoice">
          {/* Header Block */}
          <div className="flex flex-col sm:flex-row justify-between items-start gap-4 border-b border-slate-200 pb-6">
            <div className="flex items-start space-x-3">
              <Logo size="md" className="text-slate-900 bg-slate-50 p-1.5 rounded-xl border border-slate-200 shrink-0" />
              <div>
                <div className="flex items-center space-x-2">
                  <span className="font-display font-black text-xl tracking-tight text-slate-900">
                    PLUMB TS &amp; SONS (PTY) LTD
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-2">
                  24/7 Rapid Response Emergency Plumbers<br />
                  156 Francis Baard St, Pretoria Central, 0002<br />
                  Gauteng, South Africa<br />
                  <span className="font-mono">VAT Reg No: 4910293847</span>
                </p>
              </div>
            </div>
            <div className="text-left sm:text-right">
              <span className="text-xs font-bold text-red-600 uppercase tracking-widest block">
                TAX INVOICE
              </span>
              <h4 className="font-mono font-bold text-lg text-slate-900 mt-1">
                {request.invoiceNumber}
              </h4>
              <p className="text-xs text-slate-500 mt-1">
                Date: {new Date(request.createdAt).toLocaleDateString('en-ZA', { year: 'numeric', month: 'long', day: 'numeric' })}<br />
                Due Date: Immediate / C.O.D
              </p>
            </div>
          </div>

          {/* Client Details Section */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs border-b border-slate-200 pb-6">
            <div>
              <span className="text-slate-400 font-bold uppercase tracking-wider block mb-2">
                Billed To (Resident Details)
              </span>
              <p className="font-semibold text-sm text-slate-900">{request.clientName}</p>
              <p className="text-slate-600 mt-1 leading-relaxed">
                {request.clientAddress}<br />
                {request.clientCity}, {request.clientProvince}<br />
                South Africa
              </p>
              <p className="text-slate-500 mt-1.5 font-mono">{request.clientPhone}</p>
            </div>
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 flex flex-col justify-between">
              <div>
                <span className="text-slate-400 font-bold uppercase tracking-wider block mb-1">
                  Dispatch Region Tier
                </span>
                <p className="font-semibold text-slate-800 flex items-center">
                  <span className={`inline-block h-2 w-2 rounded-full mr-1.5 ${request.surcharge === 0 ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                  {request.surcharge === 0 ? 'Gauteng (Pretoria Central)' : 'Out-of-Area Surcharge Tier'}
                </p>
              </div>

              <div className="mt-3 pt-3 border-t border-slate-200/60 flex justify-between items-center">
                <span className="font-bold text-slate-700">Payment Status:</span>
                <span
                  className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                    isPaid
                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                      : 'bg-red-100 text-red-800 border border-red-200'
                  }`}
                >
                  {isPaid ? `PAID via ${request.paymentMethod || 'Secure Gateway'}` : 'UNPAID / C.O.D'}
                </span>
              </div>
            </div>
          </div>

          {/* Project Details */}
          {(request.projectName || request.projectDescription) && (
            <div className="bg-slate-50 border border-slate-200/60 rounded-2xl p-4 text-xs space-y-1.5">
              <span className="text-slate-400 font-bold uppercase tracking-wider block mb-1">
                Project Information (Assigned Service)
              </span>
              {request.projectName && (
                <div>
                  <span className="font-semibold text-slate-700">Project Name:</span>
                  <span className="text-slate-800 ml-1.5 font-bold bg-slate-100 px-2 py-0.5 rounded">{request.projectName}</span>
                </div>
              )}
              {request.projectDescription && (
                <div className="pt-1">
                  <span className="font-semibold text-slate-700 block mb-0.5">Project Description / Reported Issues:</span>
                  <p className="text-slate-600 italic bg-white p-2.5 rounded-lg border border-slate-100 leading-relaxed">&ldquo;{request.projectDescription}&rdquo;</p>
                </div>
              )}
            </div>
          )}

          {/* Line Items Table */}
          <div className="space-y-4">
            <span className="text-slate-400 font-bold uppercase tracking-wider block text-xs">
              Service Breakdown
            </span>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-300 text-slate-600 uppercase font-semibold">
                    <th className="py-2.5">Description of Works</th>
                    <th className="py-2.5 text-center">Qty</th>
                    <th className="py-2.5 text-right">Unit Price</th>
                    <th className="py-2.5 text-right">Total Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  <tr>
                    <td className="py-3">
                      <span className="font-bold text-slate-900 block">Standard 24/7 Rapid Emergency Call-out Fee</span>
                      <span className="text-slate-500 text-[10px] block mt-0.5">Crew dispatch, initial emergency assessment, and first hour diagnostics</span>
                    </td>
                    <td className="py-3 text-center font-mono">1</td>
                    <td className="py-3 text-right font-mono text-slate-700">R1,000.00</td>
                    <td className="py-3 text-right font-mono text-slate-900">R1,000.00</td>
                  </tr>

                  {request.surcharge > 0 && (
                    <tr>
                      <td className="py-3">
                        <span className="font-bold text-red-600 block">Out-of-Province Travel Surcharge</span>
                        <span className="text-slate-500 text-[10px] block mt-0.5">Long-distance rapid travel to {request.clientProvince} (Calculated 1,000 + 3,000)</span>
                      </td>
                      <td className="py-3 text-center font-mono">1</td>
                      <td className="py-3 text-right font-mono text-slate-700">R3,000.00</td>
                      <td className="py-3 text-right font-mono text-red-600 font-semibold">R3,000.00</td>
                    </tr>
                  )}

                  {additionalCost > 0 && (
                    <tr>
                      <td className="py-3">
                        <span className="font-bold text-slate-900 block">On-Site Emergency Technical Repairs</span>
                        <span className="text-slate-500 text-[10px] block mt-0.5">{request.additionalAmountDetails || 'Additional materials and technical labor on site'}</span>
                      </td>
                      <td className="py-3 text-center font-mono">1</td>
                      <td className="py-3 text-right font-mono text-slate-700">R{additionalCost.toLocaleString('en-ZA', { minimumFractionDigits: 2 })}</td>
                      <td className="py-3 text-right font-mono text-slate-900 font-semibold">R{additionalCost.toLocaleString('en-ZA', { minimumFractionDigits: 2 })}</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Pricing Totals block */}
          <div className="flex flex-col items-end pt-4 border-t border-slate-200">
            <div className="w-full sm:w-1/2 space-y-1.5 text-xs text-slate-600 font-mono">
              <div className="flex justify-between">
                <span>Subtotal (Excl. VAT):</span>
                <span>R{subtotalExclVat.toLocaleString('en-ZA', { minimumFractionDigits: 2 })}</span>
              </div>
              <div className="flex justify-between">
                <span>VAT (15% inclusive):</span>
                <span>R{vatAmount.toLocaleString('en-ZA', { minimumFractionDigits: 2 })}</span>
              </div>
              <div className="flex justify-between border-t border-slate-300 pt-1.5 text-sm font-bold text-slate-900">
                <span className="font-sans">Grand Total (Incl. VAT):</span>
                <span className="text-red-600">R{billingTotal.toLocaleString('en-ZA', { minimumFractionDigits: 2 })}</span>
              </div>
            </div>
          </div>

          {/* Banking / EFT block */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/60 text-xs">
            <div className="flex items-center space-x-1.5 font-bold text-slate-800 mb-2">
              <Building className="h-4 w-4 text-slate-600" />
              <span>EFT Payment Remittance Details</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-slate-600">
              <div>
                <span className="text-[10px] uppercase font-semibold text-slate-400 block">Bank</span>
                <strong className="text-slate-700">FNB South Africa</strong>
              </div>
              <div>
                <span className="text-[10px] uppercase font-semibold text-slate-400 block">Account Number</span>
                <strong className="text-slate-700 font-mono">62901928374</strong>
              </div>
              <div>
                <span className="text-[10px] uppercase font-semibold text-slate-400 block">Branch Code</span>
                <strong className="text-slate-700 font-mono">250655</strong>
              </div>
              <div>
                <span className="text-[10px] uppercase font-semibold text-slate-400 block">Payment Ref</span>
                <strong className="text-red-600 font-mono">{request.invoiceNumber}</strong>
              </div>
            </div>
            <p className="text-[10px] text-slate-400 italic mt-2">
              * Immediate payment is required on site upon completion of emergency works. Proof of payment can be sent to dispatch@plumb-tsandsons.co.za.
            </p>
          </div>
        </div>

        {/* Footer actions */}
        {!request.isPaid && request.status !== 'CLOSED' && (
          <div className="sticky bottom-0 bg-slate-50 px-6 py-4 border-t border-slate-100 flex items-center justify-between z-20">
            <div className="flex items-center space-x-2 text-xs text-amber-800">
              <Info className="h-4 w-4 text-amber-600 shrink-0" />
              <span>Secure gateway authorization compiles immediate South African Tax Remittance.</span>
            </div>
            <button
              onClick={() => onPayInvoice(request.id)}
              className="bg-emerald-600 text-white hover:bg-emerald-700 font-bold px-5 py-2.5 rounded-full text-xs flex items-center space-x-2 transition shadow-md hover:shadow-lg hover:scale-[1.02] active:scale-95 duration-150"
            >
              <CreditCard className="h-4 w-4" />
              <span>Pay Online via Plumb-TS SecurePay</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
