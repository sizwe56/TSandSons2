import React from 'react';
import { ArrowLeft, Lock } from 'lucide-react';
import Logo from './Logo';

interface PrivacyPolicyPageProps {
  onBack: () => void;
}

const PRIVACY_SECTIONS = [
  {
    number: '01',
    title: 'POPIA Commitment',
    content: [
      'Plumb TS & Sons respects your privacy and handles personal information in accordance with South Africa’s Protection of Personal Information Act (POPIA, Act 4 of 2013).',
      'We collect only the information necessary to manage your account, dispatch qualified plumbing teams, issue invoices, and process Certificate of Compliance (CoC) requests.',
    ],
  },
  {
    number: '02',
    title: 'Information We Collect',
    content: [
      'Depending on the service you request, we may process your full name, email address, contact phone number, service property address, suburb, city, province, job history, and optional CoC details such as an erf/stand number or owner ID/registration number.',
      'We do not sell, rent, or trade your personal information to third parties for marketing.',
    ],
  },
  {
    number: '03',
    title: 'Masked Pre-Acceptance Dispatch',
    content: [
      'To protect client safety and privacy, personal details such as your name, phone number, email address, and full street address are separated and masked prior to job acceptance.',
      'Only you and the authorized plumber assigned to your active request can view full dispatch details.',
    ],
  },
  {
    number: '04',
    title: 'Public Completed-Job Banner',
    content: [
      'Completed-job summaries shown in our scrolling news banner contain strictly anonymized information—such as the plumbing category, broad city/province area, date, and duration.',
      'Customer names, phone numbers, email addresses, street addresses, invoice numbers, descriptions, and private projects are never displayed publicly.',
    ],
  },
  {
    number: '05',
    title: 'Authentication & Data Storage',
    content: [
      'User accounts and submitted records (including CoC compliance requests) are protected with authenticated access controls so that each client can only access their own personal records and submitted requests.',
      'Email verification is required for email/password registrations to prevent unauthorized account use.',
    ],
  },
  {
    number: '06',
    title: 'Your Rights Under POPIA',
    content: [
      'You have the right to request access to the personal information we hold about you, to request corrections to inaccurate details, and to ask for your account information to be deleted subject to legal invoicing and compliance record-keeping obligations.',
      'You may update your address and profile details anytime from your account section after logging in.',
    ],
  },
  {
    number: '07',
    title: 'Cookies & Local Storage',
    content: [
      'This application uses browser local storage only to preserve essential session preferences and improve page responsiveness. We do not deploy third-party advertising trackers.',
    ],
  },
  {
    number: '08',
    title: 'Privacy Contact',
    content: [
      'If you have any questions about how your personal data is processed or would like to submit a POPIA request, contact our team on 0658268610.',
    ],
  },
];

export default function PrivacyPolicyPage({ onBack }: PrivacyPolicyPageProps) {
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
          POPIA Compliant
        </span>
      </div>

      <section className="bg-slate-900 text-white rounded-3xl border-2 border-slate-800 shadow-2xl p-8 sm:p-12 space-y-4">
        <div className="flex items-center gap-3">
          <Logo size="sm" className="text-white bg-slate-800 p-1.5 rounded-xl border border-slate-700 shrink-0" />
          <span className="bg-red-600 text-white font-mono text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded inline-flex items-center gap-1.5">
            <Lock className="h-3 w-3" />
            <span>Privacy Policy</span>
          </span>
        </div>
        <h1 className="font-display font-black text-3xl sm:text-4xl tracking-tight">
          Privacy Policy &amp; Data Protection
        </h1>
        <p className="text-sm sm:text-base text-slate-300 max-w-2xl leading-relaxed">
          How Plumb TS &amp; Sons protects your personal, property, and compliance information under South Africa’s Protection of Personal Information Act (POPIA).
        </p>
        <p className="text-xs font-mono text-slate-400 pt-2">
          Last updated: December 2026
        </p>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {PRIVACY_SECTIONS.map((section) => (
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
