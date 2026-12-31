import React from 'react';
import { ArrowLeft, FileText } from 'lucide-react';
import Logo from './Logo';

interface TermsPageProps {
  onBack: () => void;
}

const TERMS_SECTIONS = [
  {
    number: '01',
    title: 'Services & Emergency Dispatch',
    content: [
      'Plumb TS & Sons provides 24/7 emergency plumbing call-outs, general plumbing maintenance, geyser repairs and replacements, drainage clearance, leak detection, and compliance inspections across Pretoria, Gauteng, and nationwide across South Africa.',
      'Dispatch requests submitted through this platform are routed to qualified, supervised plumbing teams. Estimated arrival times are indicative and depend on traffic, weather, and active emergency volume.',
    ],
  },
  {
    number: '02',
    title: 'Call-Out Fees & Travel Surcharges',
    content: [
      'A standard call-out and diagnostic fee of R1,000 applies to properties within Pretoria, Gauteng.',
      'Dispatches outside our core Pretoria, Gauteng service area carry a mandatory R3,000 national travel surcharge, bringing the total dispatch fee to R4,000 before additional parts or specialized labour.',
    ],
  },
  {
    number: '03',
    title: 'Quotes, Parts & Additional Work',
    content: [
      'The call-out fee covers attendance, initial assessment, and fault diagnosis. Any required replacement components, consumables, specialist equipment, or additional labour will be communicated transparently for approval before proceeding.',
      'Where replacement fittings or units are supplied, Plumb TS & Sons sources quality local and international plumbing products meeting applicable South African standards (SANS).',
    ],
  },
  {
    number: '04',
    title: 'Payment Terms & Tax Invoices',
    content: [
      'Tax invoices are generated upon job confirmation or completion and are payable using the approved payment options provided on the platform. Proof of payment may be required before issuing compliance certificates or signing off completed projects.',
      'Overdue balances remain payable by the instructing client or property owner.',
    ],
  },
  {
    number: '05',
    title: 'Site Access, Safety & Cancellations',
    content: [
      'Clients must ensure safe, legal access to the property, main water shut-off valve, electrical DB/geyser isolator, and relevant roof or ceiling cavities at the agreed appointment time. Pets must be safely secured prior to arrival.',
      'Cancellations should be submitted before a team is dispatched. Once a plumber is en route, call-out costs may apply.',
    ],
  },
  {
    number: '06',
    title: 'Certificates of Compliance (CoC)',
    content: [
      'Plumbing Certificates of Compliance are issued strictly after an on-site inspection confirms installations meet applicable South African standards (including SANS 10254 and SANS 10252).',
      'If non-compliant defects are discovered during an inspection, those items must be corrected before a CoC can be signed off and issued.',
    ],
  },
  {
    number: '07',
    title: 'Workmanship & Liability',
    content: [
      'We stand behind our workmanship and handle warranty queries fairly when reported promptly. Pre-existing wear, concealed pipe failures outside the scope of repair, unauthorized alterations, or customer-supplied defective parts are excluded.',
      'To the extent permitted by South African law, Plumb TS & Sons is not liable for indirect or consequential losses arising from pre-existing structural or plumbing failures.',
    ],
  },
  {
    number: '08',
    title: 'Contact & Amendments',
    content: [
      'These terms may be updated from time to time to reflect operational or legal requirements. For questions regarding these terms or any invoice, contact our dispatch desk on 0658268610.',
    ],
  },
];

export default function TermsPage({ onBack }: TermsPageProps) {
  return (
    <div className="space-y-8 py-2">
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-bold text-slate-700 hover:text-red-600 transition cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Home</span>
        </button>
        <span className="font-mono text-xs font-bold uppercase tracking-widest text-slate-400">
          Legal • South Africa
        </span>
      </div>

      <section className="bg-slate-900 text-white rounded-3xl border-2 border-slate-800 shadow-2xl p-8 sm:p-12 space-y-4">
        <div className="flex items-center gap-3">
          <Logo size="sm" className="text-white bg-slate-800 p-1.5 rounded-xl border border-slate-700 shrink-0" />
          <span className="bg-red-600 text-white font-mono text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded inline-flex items-center gap-1.5">
            <FileText className="h-3 w-3" />
            <span>Terms &amp; Conditions</span>
          </span>
        </div>
        <h1 className="font-display font-black text-3xl sm:text-4xl tracking-tight">
          Terms &amp; Conditions of Service
        </h1>
        <p className="text-sm sm:text-base text-slate-300 max-w-2xl leading-relaxed">
          These terms govern plumbing call-outs, quotes, payments, and Certificate of Compliance (CoC) requests submitted through Plumb TS &amp; Sons.
        </p>
        <p className="text-xs font-mono text-slate-400 pt-2">
          Last updated: December 2026
        </p>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {TERMS_SECTIONS.map((section) => (
          <article
            key={section.number}
            className="bg-white rounded-2xl border-2 border-slate-200 p-6 shadow-sm space-y-3"
          >
            <div className="flex items-center gap-3">
              <span className="font-mono text-xs font-black text-red-600 bg-red-50 border border-red-200 px-2 py-0.5 rounded">
                {section.number}
              </span>
              <h2 className="font-display font-extrabold text-base text-slate-900">
                {section.title}
              </h2>
            </div>
            <div className="space-y-2 text-sm text-slate-600 leading-relaxed">
              {section.content.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}
