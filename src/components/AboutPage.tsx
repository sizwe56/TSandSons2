import React from 'react';
import { ArrowLeft, ShieldCheck, Clock, MapPin, Wrench } from 'lucide-react';
import Logo from './Logo';
// @ts-ignore
import founderSolderingImg from '../assets/images/founder_soldering_boots_1798700290572.jpg';
// @ts-ignore
import founderTeamImg from '../assets/images/founder_team_clean_1798700293156.jpg';
// @ts-ignore
import founderToiletImg from '../assets/images/founder_toilet_clean_1798700287404.jpg';

interface AboutPageProps {
  onBack: () => void;
}

const STORY_CHAPTERS = [
  {
    number: '01',
    eyebrow: '30+ Years on the Tools',
    title: 'Mastery Built One Pipe at a Time',
    image: founderSolderingImg,
    alt: 'Founder wearing black safety work boots soldering copper pipes beneath a wall-mounted gas geyser',
    imagePosition: 'object-center',
    paragraphs: [
      'Before founding his own company, he spent years mastering every side of the trade—from soldering copper hot-water lines and installing gas geysers to diagnosing leaks behind walls and floors.',
      'With more than 30 years of practical plumbing experience, there are very few faults he has not seen and solved firsthand. That depth of skill shows in neat pipework, lasting repairs, and doing the job properly the first time.',
    ],
  },
  {
    number: '02',
    eyebrow: 'Established in 2000',
    title: 'Building a Company & Passing on the Craft',
    image: founderTeamImg,
    alt: 'Founder wearing black safety work boots supervising and mentoring a team member on an outdoor plumbing job',
    imagePosition: 'object-center',
    paragraphs: [
      'In 2000, he turned that hard-earned expertise into Plumb TS & Sons with a straightforward goal: give families and businesses in Pretoria dependable plumbing service backed by honest advice and fair work.',
      'Over more than two decades in business, he has guided younger plumbers and supervised crew members right on site—teaching the same patience, precision, and safety standards he expects on every single job.',
    ],
  },
  {
    number: '03',
    eyebrow: 'Today & Every Day',
    title: 'Hands-On Accountability You Can Count On',
    image: founderToiletImg,
    alt: 'Founder inspecting and fitting a bathroom toilet cistern',
    imagePosition: 'object-top',
    paragraphs: [
      'Even after starting the company in 2000 and building a capable team around him, he still believes in being present where the work happens—checking fittings, testing pressure, and making sure every customer is satisfied before leaving.',
      'From urgent late-night leaks and blocked drains to bathroom installations and geyser work, Plumb TS & Sons remains rooted in the same pride and work ethic that started it all more than 30 years ago.',
    ],
  },
];

export default function AboutPage({ onBack }: AboutPageProps) {
  return (
    <div className="space-y-12 py-2">
      {/* Top Back Navigation */}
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
          Est. 2000 • Pretoria, Gauteng
        </span>
      </div>

      {/* Editorial Hero Section */}
      <section className="bg-slate-900 text-white rounded-3xl border-2 border-slate-800 shadow-2xl p-8 sm:p-12 lg:p-16 relative overflow-hidden">
        <div className="max-w-3xl space-y-5 relative z-10">
          <div className="flex items-center gap-3">
            <Logo size="sm" className="text-white bg-slate-800 p-1.5 rounded-xl border border-slate-700 shrink-0" />
            <span className="bg-red-600 text-white font-mono text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded">
              About Plumb TS &amp; Sons
            </span>
          </div>

          <h1 className="font-display font-black text-3xl sm:text-5xl tracking-tight leading-tight">
            Three Decades of Skill.
            <br />
            <span className="text-red-500">Serving You Since 2000.</span>
          </h1>

          <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
            Every pipe fitted, leak sealed, and geyser installed carries the experience of a craftsman who started Plumb TS &amp; Sons in 2000 and brings more than 30 years of hands-on plumbing knowledge to every home and business we visit.
          </p>

          <div className="grid grid-cols-3 gap-4 sm:gap-6 pt-4 border-t border-slate-800 max-w-lg">
            <div>
              <span className="block font-display font-black text-2xl sm:text-3xl text-white">2000</span>
              <span className="text-[11px] text-slate-400 uppercase tracking-wider font-semibold">Year Founded</span>
            </div>
            <div>
              <span className="block font-display font-black text-2xl sm:text-3xl text-red-500">30+</span>
              <span className="text-[11px] text-slate-400 uppercase tracking-wider font-semibold">Years Experience</span>
            </div>
            <div>
              <span className="block font-display font-black text-2xl sm:text-3xl text-white">24/7</span>
              <span className="text-[11px] text-slate-400 uppercase tracking-wider font-semibold">Response</span>
            </div>
          </div>
        </div>
      </section>

      {/* Three-Chapter Photo Story */}
      <section className="space-y-10 sm:space-y-14">
        {STORY_CHAPTERS.map((chapter, index) => {
          const isReversed = index % 2 === 1;
          return (
            <article
              key={chapter.number}
              className="bg-white rounded-3xl border-2 border-slate-200 shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch"
            >
              <div
                className={`lg:col-span-5 bg-slate-950/5 overflow-hidden flex items-center justify-center ${
                  isReversed ? 'lg:order-2' : 'lg:order-1'
                }`}
              >
                <img
                  src={chapter.image}
                  alt={chapter.alt}
                  referrerPolicy="no-referrer"
                  className={`w-full h-full max-h-[620px] object-contain ${chapter.imagePosition}`}
                />
              </div>

              <div
                className={`lg:col-span-7 p-6 sm:p-10 lg:p-12 flex flex-col justify-center space-y-4 ${
                  isReversed ? 'lg:order-1' : 'lg:order-2'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="font-mono text-xs font-black text-red-600 bg-red-50 border border-red-200 px-2.5 py-1 rounded">
                    {chapter.number}
                  </span>
                  <span className="text-xs font-bold uppercase tracking-widest text-slate-500">
                    {chapter.eyebrow}
                  </span>
                </div>

                <h2 className="font-display font-black text-2xl sm:text-3xl text-slate-900 tracking-tight leading-snug">
                  {chapter.title}
                </h2>

                <div className="space-y-3 text-sm sm:text-base text-slate-600 leading-relaxed">
                  {chapter.paragraphs.map((text, pIdx) => (
                    <p key={pIdx}>{text}</p>
                  ))}
                </div>
              </div>
            </article>
          );
        })}
      </section>

      {/* Core Promises */}
      <section className="space-y-6">
        <div className="text-center space-y-1">
          <h2 className="font-display font-black text-2xl text-slate-900">
            What We Stand For
          </h2>
          <p className="text-sm text-slate-500">
            Built on honest workmanship, rapid response, and respect for your property.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white border-2 border-slate-200 rounded-2xl p-5 space-y-2 shadow-sm">
            <div className="w-9 h-9 rounded-xl bg-red-50 border border-red-100 flex items-center justify-center">
              <Clock className="h-5 w-5 text-red-600" />
            </div>
            <h3 className="font-display font-bold text-sm text-slate-900">24/7 Emergency Call-Outs</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Rapid response around the clock for bursts, leaks, blockages, and urgent geyser faults.
            </p>
          </div>

          <div className="bg-white border-2 border-slate-200 rounded-2xl p-5 space-y-2 shadow-sm">
            <div className="w-9 h-9 rounded-xl bg-red-50 border border-red-100 flex items-center justify-center">
              <MapPin className="h-5 w-5 text-red-600" />
            </div>
            <h3 className="font-display font-bold text-sm text-slate-900">Pretoria &amp; Nationwide</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Flat R1,000 call-out in Pretoria, Gauteng, with national dispatch available across South Africa.
            </p>
          </div>

          <div className="bg-white border-2 border-slate-200 rounded-2xl p-5 space-y-2 shadow-sm">
            <div className="w-9 h-9 rounded-xl bg-red-50 border border-red-100 flex items-center justify-center">
              <ShieldCheck className="h-5 w-5 text-red-600" />
            </div>
            <h3 className="font-display font-bold text-sm text-slate-900">Verified &amp; POPIA Compliant</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Client details remain protected until dispatch acceptance, with clear invoicing and documentation.
            </p>
          </div>

          <div className="bg-white border-2 border-slate-200 rounded-2xl p-5 space-y-2 shadow-sm">
            <div className="w-9 h-9 rounded-xl bg-red-50 border border-red-100 flex items-center justify-center">
              <Wrench className="h-5 w-5 text-red-600" />
            </div>
            <h3 className="font-display font-bold text-sm text-slate-900">Skilled Teams</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Active master plumbers lead supervised crews to ensure reliable workmanship on every job.
            </p>
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="bg-red-600 text-white rounded-3xl p-8 sm:p-10 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-lg">
        <div className="space-y-1 text-center sm:text-left">
          <h2 className="font-display font-black text-xl sm:text-2xl">
            Need a Trusted Plumber Today?
          </h2>
          <p className="text-sm text-red-100">
            Browse our Service Catalog and request a team backed by more than 30 years of experience.
          </p>
        </div>
        <button
          type="button"
          onClick={onBack}
          className="bg-white text-red-700 hover:bg-red-50 font-bold text-sm px-6 py-3 rounded-full transition shadow-sm shrink-0 cursor-pointer"
        >
          View Services
        </button>
      </section>
    </div>
  );
}
