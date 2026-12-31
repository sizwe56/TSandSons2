import React, { useState, useEffect } from 'react';
import { User, CocRequest } from '../types';
import { SOUTH_AFRICAN_PROVINCES } from '../data';
import { saveCocRequest, getCocRequestsForUser } from '../lib/firebase';
import {
  ArrowLeft,
  ShieldCheck,
  Lock,
  CheckCircle,
  AlertTriangle,
  ExternalLink,
  ClipboardCheck,
  User as UserIcon,
  MapPin,
  Calendar,
} from 'lucide-react';
import Logo from './Logo';

interface CompliancePageProps {
  currentUser: User | null;
  firebaseUid: string | null;
  onBack: () => void;
  onOpenAuth: (mode: 'login' | 'register') => void;
}

const INSPECTION_SYSTEMS = [
  'Electric / Solar Geyser (SANS 10254)',
  'Gas Water Heater / LPG Installation',
  'Hot & Cold Water Supply (SANS 10252-1)',
  'Drainage & Sewer Lines (SANS 10252-2)',
  'Bathroom & Kitchen Fixtures',
  'Pressure Control / Backflow Prevention',
];

const LOCAL_COC_KEY = 'plumb_coc_requests';

export default function CompliancePage({
  currentUser,
  firebaseUid,
  onBack,
  onOpenAuth,
}: CompliancePageProps) {
  const isClient = Boolean(currentUser && (!currentUser.role || currentUser.role === 'client'));
  const isCloudSession = Boolean(currentUser && firebaseUid && firebaseUid === currentUser.id);

  // Property owner / requester details
  const [ownerFullName, setOwnerFullName] = useState('');
  const [ownerPhone, setOwnerPhone] = useState('');
  const [ownerEmail, setOwnerEmail] = useState('');
  const [ownerIdOrReg, setOwnerIdOrReg] = useState('');
  const [relationship, setRelationship] = useState<CocRequest['relationship']>('Owner');

  // Site details & requirements
  const [siteAddress, setSiteAddress] = useState('');
  const [siteSuburb, setSiteSuburb] = useState('');
  const [siteCity, setSiteCity] = useState('Pretoria');
  const [siteProvince, setSiteProvince] = useState('Gauteng');
  const [propertyType, setPropertyType] = useState<CocRequest['propertyType']>('Residential House');
  const [erfNumber, setErfNumber] = useState('');
  const [cocReason, setCocReason] = useState<CocRequest['cocReason']>('Property Sale / Transfer');
  const [systemsToInspect, setSystemsToInspect] = useState<string[]>([
    'Electric / Solar Geyser (SANS 10254)',
    'Hot & Cold Water Supply (SANS 10252-1)',
  ]);
  const [shutOffAccessible, setShutOffAccessible] = useState(true);
  const [ceilingAccessAvailable, setCeilingAccessAvailable] = useState(true);
  const [electricalIsolatorAccessible, setElectricalIsolatorAccessible] = useState(true);
  const [hasPets, setHasPets] = useState(false);
  const [accessNotes, setAccessNotes] = useState('');
  const [preferredDate, setPreferredDate] = useState('');
  const [preferredTimeSlot, setPreferredTimeSlot] = useState<CocRequest['preferredTimeSlot']>('Morning (08:00-12:00)');
  const [additionalNotes, setAdditionalNotes] = useState('');
  const [declarationAccepted, setDeclarationAccepted] = useState(false);

  // Submission & history
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [myRequests, setMyRequests] = useState<CocRequest[]>([]);

  // Pre-fill owner & property fields from logged-in user
  useEffect(() => {
    if (!currentUser) {
      setMyRequests([]);
      return;
    }
    setOwnerFullName((prev) => prev || currentUser.fullName || '');
    setOwnerPhone((prev) => prev || currentUser.phone || '');
    setOwnerEmail((prev) => prev || currentUser.email || '');
    setSiteAddress((prev) => prev || currentUser.streetAddress || '');
    setSiteSuburb((prev) => prev || currentUser.suburb || '');
    setSiteCity((prev) => prev || currentUser.city || 'Pretoria');
    setSiteProvince((prev) => prev || currentUser.province || 'Gauteng');
  }, [currentUser]);

  // Load previously submitted COC requests
  useEffect(() => {
    if (!currentUser || !isClient) return;
    let cancelled = false;

    const loadRequests = async () => {
      if (isCloudSession) {
        try {
          const remote = await getCocRequestsForUser(currentUser.id);
          if (!cancelled) {
            setMyRequests(remote);
          }
          return;
        } catch (err) {
          console.error('Error loading CoC requests:', err);
        }
      }
      try {
        const raw: CocRequest[] = JSON.parse(localStorage.getItem(LOCAL_COC_KEY) || '[]');
        if (!cancelled) {
          setMyRequests(
            raw
              .filter((r) => r.userId === currentUser.id)
              .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
          );
        }
      } catch {
        if (!cancelled) setMyRequests([]);
      }
    };

    loadRequests();
    return () => {
      cancelled = true;
    };
  }, [currentUser, isClient, isCloudSession]);

  const toggleSystem = (system: string) => {
    setSystemsToInspect((prev) =>
      prev.includes(system) ? prev.filter((item) => item !== system) : [...prev, system]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmittedRef(null);

    if (!currentUser || !isClient) {
      setError('Please log in with a client account to submit a CoC request.');
      return;
    }

    if (!ownerFullName.trim() || !ownerPhone.trim() || !ownerEmail.trim()) {
      setError('Please complete all required property owner contact details.');
      return;
    }

    if (!siteAddress.trim() || !siteSuburb.trim() || !siteCity.trim() || !siteProvince.trim()) {
      setError('Please complete the full property address for the site inspection.');
      return;
    }

    if (systemsToInspect.length === 0) {
      setError('Please select at least one plumbing system to inspect for the CoC.');
      return;
    }

    if (!declarationAccepted) {
      setError('Please accept the inspection & POPIA declaration before submitting.');
      return;
    }

    const requestId = `coc-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const referenceNumber = `COC-${new Date().getFullYear()}-${String(Date.now()).slice(-4)}`;

    const newRequest: CocRequest = {
      id: requestId,
      userId: currentUser.id,
      referenceNumber,
      status: 'SUBMITTED',
      createdAt: new Date().toISOString(),
      ownerFullName: ownerFullName.trim(),
      ownerPhone: ownerPhone.trim(),
      ownerEmail: ownerEmail.trim().toLowerCase(),
      ownerIdOrReg: ownerIdOrReg.trim() || undefined,
      relationship,
      siteAddress: siteAddress.trim(),
      siteSuburb: siteSuburb.trim(),
      siteCity: siteCity.trim(),
      siteProvince,
      propertyType,
      erfNumber: erfNumber.trim() || undefined,
      cocReason,
      systemsToInspect,
      shutOffAccessible,
      ceilingAccessAvailable,
      electricalIsolatorAccessible,
      hasPets,
      accessNotes: accessNotes.trim() || undefined,
      preferredDate: preferredDate || undefined,
      preferredTimeSlot,
      additionalNotes: additionalNotes.trim() || undefined,
      declarationAccepted: true,
    };

    setSubmitting(true);
    try {
      if (isCloudSession) {
        await saveCocRequest(newRequest);
      }

      // Mirror locally for instant offline/demo visibility
      const existing: CocRequest[] = JSON.parse(localStorage.getItem(LOCAL_COC_KEY) || '[]');
      localStorage.setItem(LOCAL_COC_KEY, JSON.stringify([newRequest, ...existing]));

      setMyRequests((prev) => [newRequest, ...prev]);
      setSubmittedRef(referenceNumber);
      setAdditionalNotes('');
      setAccessNotes('');
      setDeclarationAccepted(false);
    } catch (err: any) {
      console.error('Failed to submit CoC request:', err);
      setError('Could not submit your CoC request right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-8 py-2">
      {/* Top Navigation */}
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
          SANS &amp; PIRB Compliance
        </span>
      </div>

      {/* Hero Section */}
      <section className="bg-slate-900 text-white rounded-3xl border-2 border-slate-800 shadow-2xl p-8 sm:p-12 space-y-5">
        <div className="flex items-center gap-3">
          <Logo size="sm" className="text-white bg-slate-800 p-1.5 rounded-xl border border-slate-700 shrink-0" />
          <span className="bg-red-600 text-white font-mono text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded inline-flex items-center gap-1.5">
            <ShieldCheck className="h-3 w-3" />
            <span>Compliance &amp; CoC</span>
          </span>
        </div>

        <h1 className="font-display font-black text-3xl sm:text-4xl tracking-tight leading-tight">
          Request a Plumbing Certificate of Compliance (CoC)
        </h1>

        <p className="text-sm sm:text-base text-slate-300 max-w-3xl leading-relaxed">
          Book a certified on-site inspection covering geysers (SANS 10254), hot &amp; cold water supply (SANS 10252-1), drainage (SANS 10252-2), and safety valves for property transfers, insurance, renovations, or municipal compliance.
        </p>

        <div className="flex flex-wrap gap-3 pt-2 text-xs">
          <a
            href="https://www.iopsa.org/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 px-3.5 py-2 rounded-full font-semibold transition"
          >
            <span>IOPSA Standards</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
          <a
            href="https://www.pirb.co.za/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 px-3.5 py-2 rounded-full font-semibold transition"
          >
            <span>PIRB Information</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </section>

      {/* Login Gate vs CoC Request Form */}
      {!currentUser ? (
        <section className="bg-white rounded-3xl border-2 border-slate-200 shadow-sm p-8 sm:p-12 text-center space-y-5">
          <div className="mx-auto w-14 h-14 rounded-2xl bg-red-50 border border-red-200 flex items-center justify-center">
            <Lock className="h-7 w-7 text-red-600" />
          </div>
          <div className="space-y-2 max-w-lg mx-auto">
            <h2 className="font-display font-black text-2xl text-slate-900">
              Client Login Required
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              For property owner verification and POPIA data protection, you must be logged in to a client account to submit a Certificate of Compliance (CoC) request and view your saved requests.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => onOpenAuth('login')}
              className="px-6 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm rounded-full transition cursor-pointer"
            >
              Log In to Request CoC
            </button>
            <button
              type="button"
              onClick={() => onOpenAuth('register')}
              className="px-6 py-2.5 border-2 border-slate-800 text-slate-800 hover:bg-red-600 hover:border-red-600 hover:text-white font-bold text-sm rounded-full transition cursor-pointer"
            >
              Register Client Account
            </button>
          </div>
        </section>
      ) : !isClient ? (
        <section className="bg-amber-50 rounded-3xl border-2 border-amber-200 p-8 text-center space-y-3">
          <AlertTriangle className="h-8 w-8 text-amber-600 mx-auto" />
          <h2 className="font-display font-black text-xl text-amber-950">
            Client Account Required
          </h2>
          <p className="text-sm text-amber-900 max-w-xl mx-auto">
            You are currently signed in as a <strong className="capitalize">{currentUser.role}</strong>. Please sign in with a client account to submit a property owner CoC inspection request.
          </p>
        </section>
      ) : (
        <div className="space-y-8">
          {submittedRef && (
            <div className="p-5 bg-emerald-50 border-2 border-emerald-200 rounded-2xl flex items-start gap-3 text-emerald-950">
              <CheckCircle className="h-6 w-6 text-emerald-600 shrink-0 mt-0.5" />
              <div className="space-y-1 text-sm">
                <h3 className="font-display font-bold text-base">
                  CoC Request Submitted ({submittedRef})
                </h3>
                <p className="text-emerald-800 leading-relaxed">
                  We have saved your Certificate of Compliance inspection request for <strong>{siteAddress}, {siteCity}</strong>. Our compliance team will review the site requirements and contact <strong>{ownerPhone}</strong> to confirm your inspection slot.
                </p>
              </div>
            </div>
          )}

          {error && (
            <div className="p-4 bg-red-50 border-2 border-red-200 rounded-2xl flex items-start gap-2.5 text-sm text-red-700">
              <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-3xl border-2 border-slate-200 shadow-sm p-6 sm:p-8 space-y-8"
          >
            {/* 1. Property Owner Details */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                <UserIcon className="h-5 w-5 text-red-600" />
                <h2 className="font-display font-black text-lg text-slate-900">
                  1. Property Owner / Requester Details
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                    Owner Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={ownerFullName}
                    onChange={(e) => setOwnerFullName(e.target.value)}
                    placeholder="Full legal name of property owner"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3.5 text-sm focus:outline-none focus:border-red-500 focus:bg-white transition"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                    Contact Phone Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={ownerPhone}
                    onChange={(e) => setOwnerPhone(e.target.value)}
                    placeholder="e.g. 082 123 4567"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3.5 text-sm focus:outline-none focus:border-red-500 focus:bg-white transition"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                    Owner Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={ownerEmail}
                    onChange={(e) => setOwnerEmail(e.target.value)}
                    placeholder="owner@example.co.za"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3.5 text-sm focus:outline-none focus:border-red-500 focus:bg-white transition"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                    Relationship to Property *
                  </label>
                  <select
                    value={relationship}
                    onChange={(e) => setRelationship(e.target.value as CocRequest['relationship'])}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3.5 text-sm focus:outline-none focus:border-red-500 focus:bg-white transition"
                  >
                    <option value="Owner">Owner</option>
                    <option value="Authorized Tenant">Authorized Tenant</option>
                    <option value="Estate Agent">Estate Agent</option>
                    <option value="Body Corporate / Managing Agent">Body Corporate / Managing Agent</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                    ID / Company Registration No. <span className="text-slate-400 font-normal">(Optional, POPIA-protected)</span>
                  </label>
                  <input
                    type="text"
                    value={ownerIdOrReg}
                    onChange={(e) => setOwnerIdOrReg(e.target.value)}
                    placeholder="Used only if required on transfer/insurance certificates"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3.5 text-sm focus:outline-none focus:border-red-500 focus:bg-white transition"
                  />
                </div>
              </div>
            </div>

            {/* 2. Property & Site Details */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                <MapPin className="h-5 w-5 text-red-600" />
                <h2 className="font-display font-black text-lg text-slate-900">
                  2. Property &amp; Site Information
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                    Inspection Street Address *
                  </label>
                  <input
                    type="text"
                    required
                    value={siteAddress}
                    onChange={(e) => setSiteAddress(e.target.value)}
                    placeholder="e.g. 123 Francis Baard Street"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3.5 text-sm focus:outline-none focus:border-red-500 focus:bg-white transition"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                    Suburb *
                  </label>
                  <input
                    type="text"
                    required
                    value={siteSuburb}
                    onChange={(e) => setSiteSuburb(e.target.value)}
                    placeholder="e.g. Hatfield"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3.5 text-sm focus:outline-none focus:border-red-500 focus:bg-white transition"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                    City / Town *
                  </label>
                  <input
                    type="text"
                    required
                    value={siteCity}
                    onChange={(e) => setSiteCity(e.target.value)}
                    placeholder="e.g. Pretoria"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3.5 text-sm focus:outline-none focus:border-red-500 focus:bg-white transition"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                    Province *
                  </label>
                  <select
                    value={siteProvince}
                    onChange={(e) => setSiteProvince(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3.5 text-sm focus:outline-none focus:border-red-500 focus:bg-white transition"
                  >
                    {SOUTH_AFRICAN_PROVINCES.map((prov) => (
                      <option key={prov} value={prov}>
                        {prov}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                    Property Type *
                  </label>
                  <select
                    value={propertyType}
                    onChange={(e) => setPropertyType(e.target.value as CocRequest['propertyType'])}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3.5 text-sm focus:outline-none focus:border-red-500 focus:bg-white transition"
                  >
                    <option value="Residential House">Residential House</option>
                    <option value="Apartment / Townhouse">Apartment / Townhouse</option>
                    <option value="Commercial / Office">Commercial / Office</option>
                    <option value="Industrial / Warehouse">Industrial / Warehouse</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                    Stand / Erf Number <span className="text-slate-400 font-normal">(Optional)</span>
                  </label>
                  <input
                    type="text"
                    value={erfNumber}
                    onChange={(e) => setErfNumber(e.target.value)}
                    placeholder="e.g. Erf 412"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3.5 text-sm focus:outline-none focus:border-red-500 focus:bg-white transition"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                    Reason for CoC *
                  </label>
                  <select
                    value={cocReason}
                    onChange={(e) => setCocReason(e.target.value as CocRequest['cocReason'])}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3.5 text-sm focus:outline-none focus:border-red-500 focus:bg-white transition"
                  >
                    <option value="Property Sale / Transfer">Property Sale / Transfer</option>
                    <option value="Geyser Replacement / Repair">Geyser Replacement / Repair</option>
                    <option value="Insurance Requirement">Insurance Requirement</option>
                    <option value="New Installation / Renovation">New Installation / Renovation</option>
                    <option value="Municipal Compliance">Municipal Compliance</option>
                  </select>
                </div>
              </div>
            </div>

            {/* 3. Systems & Site Access Requirements */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                <ClipboardCheck className="h-5 w-5 text-red-600" />
                <h2 className="font-display font-black text-lg text-slate-900">
                  3. Systems &amp; Site Access Requirements
                </h2>
              </div>

              <div className="space-y-2">
                <span className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                  Plumbing Systems Requiring Inspection *
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {INSPECTION_SYSTEMS.map((system) => {
                    const checked = systemsToInspect.includes(system);
                    return (
                      <label
                        key={system}
                        className={`flex items-center gap-2.5 p-3 rounded-xl border text-xs sm:text-sm cursor-pointer transition ${
                          checked
                            ? 'bg-red-50 border-red-300 text-slate-900 font-semibold'
                            : 'bg-slate-50 border-slate-200 text-slate-600 hover:border-slate-300'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleSystem(system)}
                          className="accent-red-600 h-4 w-4 rounded shrink-0"
                        />
                        <span>{system}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2 pt-2">
                <span className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                  On-Site Readiness Checklist
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs sm:text-sm">
                  <label className="flex items-center gap-2.5 p-3 rounded-xl border border-slate-200 bg-slate-50 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={shutOffAccessible}
                      onChange={(e) => setShutOffAccessible(e.target.checked)}
                      className="accent-red-600 h-4 w-4 shrink-0"
                    />
                    <span className="text-slate-700">Main water shut-off valve accessible</span>
                  </label>

                  <label className="flex items-center gap-2.5 p-3 rounded-xl border border-slate-200 bg-slate-50 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={ceilingAccessAvailable}
                      onChange={(e) => setCeilingAccessAvailable(e.target.checked)}
                      className="accent-red-600 h-4 w-4 shrink-0"
                    />
                    <span className="text-slate-700">Safe roof / ceiling geyser access available</span>
                  </label>

                  <label className="flex items-center gap-2.5 p-3 rounded-xl border border-slate-200 bg-slate-50 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={electricalIsolatorAccessible}
                      onChange={(e) => setElectricalIsolatorAccessible(e.target.checked)}
                      className="accent-red-600 h-4 w-4 shrink-0"
                    />
                    <span className="text-slate-700">DB board / geyser isolator accessible</span>
                  </label>

                  <label className="flex items-center gap-2.5 p-3 rounded-xl border border-slate-200 bg-slate-50 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={hasPets}
                      onChange={(e) => setHasPets(e.target.checked)}
                      className="accent-red-600 h-4 w-4 shrink-0"
                    />
                    <span className="text-slate-700">Pets on premises (will be secured)</span>
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5 flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-slate-500" />
                    <span>Preferred Inspection Date</span>
                  </label>
                  <input
                    type="date"
                    value={preferredDate}
                    onChange={(e) => setPreferredDate(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3.5 text-sm focus:outline-none focus:border-red-500 focus:bg-white transition"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                    Preferred Time Slot
                  </label>
                  <select
                    value={preferredTimeSlot}
                    onChange={(e) => setPreferredTimeSlot(e.target.value as CocRequest['preferredTimeSlot'])}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3.5 text-sm focus:outline-none focus:border-red-500 focus:bg-white transition"
                  >
                    <option value="Morning (08:00-12:00)">Morning (08:00–12:00)</option>
                    <option value="Afternoon (12:00-16:00)">Afternoon (12:00–16:00)</option>
                    <option value="Flexible">Flexible</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                    Gate / Estate Access Instructions <span className="text-slate-400 font-normal">(Optional)</span>
                  </label>
                  <input
                    type="text"
                    value={accessNotes}
                    onChange={(e) => setAccessNotes(e.target.value)}
                    placeholder="e.g. Security estate gate code process, intercom unit number, parking info"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3.5 text-sm focus:outline-none focus:border-red-500 focus:bg-white transition"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                    Additional Notes or Recent Plumbing Work <span className="text-slate-400 font-normal">(Optional)</span>
                  </label>
                  <textarea
                    rows={3}
                    value={additionalNotes}
                    onChange={(e) => setAdditionalNotes(e.target.value)}
                    placeholder="Mention geyser capacity/age, known leaks, renovations, or deadline for property transfer..."
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3.5 text-sm focus:outline-none focus:border-red-500 focus:bg-white transition"
                  />
                </div>
              </div>
            </div>

            {/* 4. Declaration & Submit */}
            <div className="space-y-4 pt-2 border-t border-slate-100">
              <label className="flex items-start gap-3 p-4 rounded-2xl bg-slate-50 border border-slate-200 cursor-pointer text-xs sm:text-sm text-slate-700 leading-relaxed">
                <input
                  type="checkbox"
                  checked={declarationAccepted}
                  onChange={(e) => setDeclarationAccepted(e.target.checked)}
                  className="accent-red-600 h-4 w-4 mt-0.5 shrink-0"
                  required
                />
                <span>
                  I confirm the owner and property details above are accurate, authorize Plumb TS &amp; Sons to perform a compliance inspection on site, understand that any non-compliant faults must be rectified before a CoC can be issued, and consent to POPIA-compliant processing of these details.
                </span>
              </label>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={submitting}
                  className="bg-red-600 hover:bg-red-700 text-white font-bold text-sm px-8 py-3 rounded-full transition shadow-sm cursor-pointer disabled:opacity-60"
                >
                  {submitting ? 'Submitting Request...' : 'Submit CoC Request'}
                </button>
              </div>
            </div>
          </form>

          {/* Logged-in client's submitted CoC requests */}
          {myRequests.length > 0 && (
            <section className="bg-white rounded-3xl border-2 border-slate-200 shadow-sm p-6 sm:p-8 space-y-4">
              <h2 className="font-display font-black text-lg text-slate-900">
                Your CoC Requests
              </h2>
              <div className="space-y-3">
                {myRequests.map((req) => (
                  <div
                    key={req.id}
                    className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
                  >
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-black text-slate-900">
                          {req.referenceNumber}
                        </span>
                        <span className="bg-blue-100 text-blue-800 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded">
                          {req.status.replace(/_/g, ' ')}
                        </span>
                      </div>
                      <p className="text-sm font-semibold text-slate-800">
                        {req.cocReason} — {req.siteAddress}, {req.siteCity}
                      </p>
                      <p className="text-xs text-slate-500">
                        Owner: {req.ownerFullName} • Submitted{' '}
                        {new Date(req.createdAt).toLocaleDateString('en-ZA', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                        {req.preferredDate ? ` • Preferred: ${req.preferredDate}` : ''}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
