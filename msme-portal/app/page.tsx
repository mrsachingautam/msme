"use client";

import React, { useState } from "react";
import { 
  Award, 
  CheckCircle2, 
  ShieldCheck, 
  PhoneCall, 
  Mail, 
  Sparkles, 
  CreditCard,
  Package,
  FileCheck,
  Truck,
  HelpCircle,
  ChevronDown
} from "lucide-react";

export default function Home() {
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    businessName: "",
    selectedDate: new Date().toISOString().split("T")[0],
  });

  const [loading, setLoading] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handlePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    alert(`Nomination details submitted for: ${formData.fullName}\nProceeding to ₹499 payment gateway...`);
    setLoading(false);
  };

  const toggleFaq = (index: number) => {
    setOpenFaq(openFaq === index ? null : index);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-amber-500 selection:text-black">
      {/* 1. TOP ANNOUNCEMENT BAR */}
      <div className="bg-gradient-to-r from-amber-600 via-amber-500 to-amber-600 text-slate-950 px-4 py-2 text-xs md:text-sm font-semibold flex flex-wrap justify-between items-center tracking-wide">
        <span>🏆 Micro, Small & Medium-sized Enterprises Day • 27 June 2026</span>
        <span className="bg-slate-950 text-amber-400 px-2 py-0.5 rounded-full text-xs animate-pulse">
          ⚡ Only 7 nominations left
        </span>
      </div>

      {/* 2. NAVBAR */}
      <header className="border-b border-slate-800 bg-slate-950/80 backdrop-blur sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center text-slate-950 font-black text-lg shadow-lg shadow-amber-500/20">
              MEA
            </div>
            <div>
              <span className="font-bold tracking-tight text-white block text-sm sm:text-base">
                MSME Excellence Awards 2026
              </span>
              <span className="text-[10px] text-slate-400 block -mt-0.5">
                Independent Business Recognition Platform
              </span>
            </div>
          </div>
          <div className="hidden md:flex items-center gap-6 text-xs font-medium text-slate-300">
            <a href="#process" className="hover:text-amber-400 transition-colors">Process</a>
            <a href="#kit" className="hover:text-amber-400 transition-colors">Award Kit</a>
            <a href="#pricing" className="hover:text-amber-400 transition-colors">Pricing</a>
            <a href="#faq" className="hover:text-amber-400 transition-colors">FAQ</a>
          </div>
          <a
            href="#payment-form"
            className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-4 py-2 rounded-lg text-sm transition-all shadow-md shadow-amber-500/10"
          >
            Nominate Now
          </a>
        </div>
      </header>

      {/* 3. HERO SECTION & NOMINATION FORM */}
      <section className="relative py-12 md:py-20 px-4 max-w-6xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-amber-500/30 bg-amber-500/10 text-amber-400 text-xs font-medium">
              <Sparkles className="w-3.5 h-3.5" /> India’s Premium Business Recognition
            </div>

            <h1 className="text-3xl sm:text-5xl font-black text-white leading-tight tracking-tight">
              India’s Premium Recognition Platform for{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-amber-200 to-amber-500">
                MSMEs & Entrepreneurs
              </span>
            </h1>

            <p className="text-slate-400 text-base sm:text-lg leading-relaxed">
              Nominate your enterprise and showcase your dedication, growth, and contribution to India&apos;s business ecosystem.
            </p>

            <div className="flex flex-wrap gap-4 pt-2 text-xs sm:text-sm text-slate-300">
              <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> Independent initiative</span>
              <span className="flex items-center gap-1.5"><ShieldCheck className="w-4 h-4 text-emerald-400" /> Secure Checkout</span>
              <span className="flex items-center gap-1.5"><Award className="w-4 h-4 text-emerald-400" /> Optional ₹3999 kit post-eligibility</span>
            </div>
          </div>

          <div id="payment-form" className="lg:col-span-5">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 rounded-full blur-2xl -mr-16 -mt-16 pointer-events-none" />
              
              <div className="flex justify-between items-start mb-6 border-b border-slate-800 pb-4">
                <div>
                  <span className="text-xs uppercase tracking-wider text-slate-400 font-semibold block">Entry Submission</span>
                  <h3 className="text-xl font-bold text-white">Nomination Form</h3>
                </div>
                <div className="text-right">
                  <span className="text-2xl font-black text-amber-400">₹499</span>
                  <span className="text-[10px] text-slate-500 block">Nomination Fee</span>
                </div>
              </div>

              <form onSubmit={handlePayment} className="space-y-4">
                <div>
                  <label className="text-xs font-medium text-slate-300 block mb-1.5">Full Name *</label>
                  <input
                    type="text"
                    name="fullName"
                    required
                    placeholder="e.g. Rahul Sharma"
                    value={formData.fullName}
                    onChange={handleInputChange}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-amber-500 transition-colors"
                  />
                </div>

                <div>
                  <label className="text-xs font-medium text-slate-300 block mb-1.5">Email Address *</label>
                  <input
                    type="email"
                    name="email"
                    required
                    placeholder="rahul@example.com"
                    value={formData.email}
                    onChange={handleInputChange}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-amber-500 transition-colors"
                  />
                </div>

                <div>
                  <label className="text-xs font-medium text-slate-300 block mb-1.5">Mobile Number (WhatsApp) *</label>
                  <input
                    type="tel"
                    name="phone"
                    required
                    placeholder="9876543210"
                    value={formData.phone}
                    onChange={handleInputChange}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-amber-500 transition-colors"
                  />
                </div>

                <div>
                  <label className="text-xs font-medium text-slate-300 block mb-1.5">Company / Business Name *</label>
                  <input
                    type="text"
                    name="businessName"
                    required
                    placeholder="e.g. Apex Enterprises"
                    value={formData.businessName}
                    onChange={handleInputChange}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-amber-500 transition-colors"
                  />
                </div>

                <div>
                  <label className="text-xs font-medium text-slate-300 block mb-1.5">Application Date</label>
                  <input
                    type="date"
                    name="selectedDate"
                    value={formData.selectedDate}
                    onChange={handleInputChange}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-amber-500 transition-colors"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full mt-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold py-3 rounded-lg text-sm flex items-center justify-center gap-2 transition-all shadow-lg shadow-amber-500/20 active:scale-[0.98]"
                >
                  <CreditCard className="w-4 h-4" />
                  {loading ? "Processing..." : "Pay ₹499 & Proceed"}
                </button>

                <p className="text-[11px] text-center text-slate-500">
                  After payment, complete business certificate & kit delivery details.
                </p>
              </form>
            </div>
          </div>

        </div>
      </section>

      {/* 4. SELECTION PROCESS SECTION */}
      <section id="process" className="py-16 border-t border-slate-900 bg-slate-900/40 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-xl mx-auto mb-12">
            <span className="text-xs uppercase tracking-wider text-amber-400 font-semibold">Evaluation Steps</span>
            <h2 className="text-2xl sm:text-3xl font-bold text-white mt-1">Simple 4-Step Recognition Process</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { step: "01", title: "Submit ₹499 Entry", desc: "Fill basic enterprise details and pay nomination processing fee." },
              { step: "02", title: "Provide Enterprise Details", desc: "Submit your business profile and key operational highlights." },
              { step: "03", title: "Evaluation & Selection", desc: "Council reviews details for industry eligibility & recognition criteria." },
              { step: "04", title: "Claim Award Kit", desc: "Selected finalists can optionally order official ₹3999 kit with trophy." }
            ].map((item, idx) => (
              <div key={idx} className="bg-slate-900/80 border border-slate-800 p-6 rounded-xl relative group hover:border-amber-500/50 transition-colors">
                <span className="text-3xl font-black text-amber-500/20 group-hover:text-amber-500/40 transition-colors block mb-2">{item.step}</span>
                <h3 className="text-base font-bold text-white mb-2">{item.title}</h3>
                <p className="text-xs text-slate-400 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. AWARD KIT SHOWCASE */}
      <section id="kit" className="py-16 px-4 max-w-6xl mx-auto">
        <div className="text-center max-w-xl mx-auto mb-12">
          <span className="text-xs uppercase tracking-wider text-amber-400 font-semibold">Deliverables</span>
          <h2 className="text-2xl sm:text-3xl font-bold text-white mt-1">What Winner&apos;s Kit Includes</h2>
          <p className="text-xs text-slate-400 mt-2">Optional ₹3999 physical & digital recognition package for selected applicants.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl flex flex-col items-center text-center">
            <div className="w-12 h-12 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center mb-4">
              <Award className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white mb-1">Custom Trophy & Plaque</h3>
            <p className="text-xs text-slate-400 leading-relaxed">Engraved with your company name, recognition title and year of excellence.</p>
          </div>

          <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl flex flex-col items-center text-center">
            <div className="w-12 h-12 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center mb-4">
              <FileCheck className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white mb-1">Framed Certificate & Badges</h3>
            <p className="text-xs text-slate-400 leading-relaxed">Official certificate of excellence along with high-res digital winner badges for marketing.</p>
          </div>

          <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl flex flex-col items-center text-center">
            <div className="w-12 h-12 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center mb-4">
              <Truck className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white mb-1">Doorstep Insured Delivery</h3>
            <p className="text-xs text-slate-400 leading-relaxed">Secure shipping across all Indian PIN codes with tracking updates directly on WhatsApp.</p>
          </div>
        </div>
      </section>

      {/* 6. PRICING TABLE */}
      <section id="pricing" className="py-16 border-t border-slate-900 bg-slate-900/30 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <span className="text-xs uppercase tracking-wider text-amber-400 font-semibold">Clear Transparency</span>
            <h2 className="text-2xl sm:text-3xl font-bold text-white mt-1">Nomination vs Winner Kit Fee</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-slate-900 border-2 border-amber-500/40 rounded-2xl p-6 relative">
              <div className="text-xs font-semibold text-amber-400 uppercase tracking-wider">Step 1 • Initial Entry</div>
              <h3 className="text-2xl font-black text-white mt-1">₹499 <span className="text-xs text-slate-400 font-normal">/ nomination</span></h3>
              <ul className="mt-6 space-y-3 text-xs text-slate-300">
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> Preliminary enterprise profile review</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> Eligibility verification for MSME Day</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> Digital acknowledgement receipt</li>
              </ul>
              <a href="#payment-form" className="mt-8 block text-center w-full bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold py-2.5 rounded-lg text-xs transition-all">
                Submit Nomination (₹499)
              </a>
            </div>

            <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 relative">
              <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Step 2 • Post Selection</div>
              <h3 className="text-2xl font-black text-white mt-1">₹3,999 <span className="text-xs text-slate-400 font-normal">/ kit (optional)</span></h3>
              <ul className="mt-6 space-y-3 text-xs text-slate-300">
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> Physical customized trophy & medal</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> Premium laminated certificate</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> Free insured doorstep courier delivery</li>
              </ul>
              <div className="mt-8 text-center py-2.5 text-xs text-slate-500 border border-slate-800 rounded-lg">
                Payable only after qualification
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. FAQ ACCORDION */}
      <section id="faq" className="py-16 px-4 max-w-3xl mx-auto">
        <div className="text-center mb-10">
          <span className="text-xs uppercase tracking-wider text-amber-400 font-semibold">Got Questions?</span>
          <h2 className="text-2xl sm:text-3xl font-bold text-white mt-1">Frequently Asked Questions</h2>
        </div>

        <div className="space-y-3">
          {[
            { q: "Is this nomination open to all MSMEs in India?", a: "Yes, any registered Micro, Small, or Medium enterprise across manufacturing, retail, trading, or service sectors can apply." },
            { q: "Is the ₹3999 Award Kit mandatory?", a: "No. The nomination review is ₹499. The physical kit with trophy and frame is an optional purchase available only to selected finalists." },
            { q: "How will I be informed about my selection?", a: "You will receive updates via email and WhatsApp within 3 to 5 business days after submitting your enterprise details." },
            { q: "Can I get an invoice for the ₹499 payment?", a: "Yes, automated GST-ready digital payment receipts are issued immediately upon successful transaction." }
          ].map((item, idx) => (
            <div key={idx} className="border border-slate-800 bg-slate-900 rounded-xl overflow-hidden">
              <button
                onClick={() => toggleFaq(idx)}
                className="w-full text-left px-5 py-4 flex items-center justify-between text-sm font-semibold text-white hover:text-amber-400 transition-colors"
              >
                <span>{item.q}</span>
                <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${openFaq === idx ? "rotate-180 text-amber-400" : "text-slate-400"}`} />
              </button>
              {openFaq === idx && (
                <div className="px-5 pb-4 text-xs text-slate-400 leading-relaxed border-t border-slate-800/60 pt-3">
                  {item.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* 8. FOOTER */}
      <footer className="border-t border-slate-900 bg-slate-950 py-10 px-4 text-xs text-slate-500">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <div>
            <span className="font-bold text-slate-300">MSME Excellence Awards 2026</span>
            <p className="mt-1">An independent business recognition initiative. All trademarks belong to their respective owners.</p>
          </div>
          <div className="flex gap-4">
            <a href="#" className="hover:text-slate-400">Terms of Service</a>
            <a href="#" className="hover:text-slate-400">Privacy Policy</a>
            <a href="#" className="hover:text-slate-400">Refund Policy</a>
          </div>
        </div>
      </footer>

      {/* 9. FLOATING SUPPORT BUTTONS */}
      <div className="fixed bottom-6 right-6 flex flex-col gap-3 z-50">
        <a
          href="tel:07971900008"
          className="flex items-center gap-2 bg-slate-900 border border-slate-700 hover:border-amber-500 text-white px-4 py-2.5 rounded-full shadow-xl text-xs font-medium transition-all hover:scale-105"
        >
          <PhoneCall className="w-4 h-4 text-emerald-400" />
          <span>Call Us: 07971900008</span>
        </a>
        <a
          href="mailto:contact@worldexcellencecouncil.com"
          className="flex items-center gap-2 bg-slate-900 border border-slate-700 hover:border-amber-500 text-white px-4 py-2.5 rounded-full shadow-xl text-xs font-medium transition-all hover:scale-105"
        >
          <Mail className="w-4 h-4 text-amber-400" />
          <span>Email Support</span>
        </a>
      </div>
    </div>
  );
}