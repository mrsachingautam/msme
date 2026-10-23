"use client";

import React, { useState, useEffect } from "react";
import { 
  Award, 
  CheckCircle2, 
  ShieldCheck, 
  PhoneCall, 
  Mail, 
  Sparkles, 
  CreditCard, 
  Truck, 
  ChevronDown, 
  Trophy, 
  ScrollText, 
  BadgeCheck, 
  Globe, 
  Layers, 
  Clock,
  ArrowRight,
  Menu,
  X
} from "lucide-react";

export default function Home() {
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    termsAccepted: false,
  });

  const [loading, setLoading] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [timeLeft, setTimeLeft] = useState({ hours: 9, minutes: 24, seconds: 12 });

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 };
        if (prev.minutes > 0) return { ...prev, minutes: 59, seconds: 59 };
        if (prev.hours > 0) return { hours: prev.hours - 1, minutes: 59, seconds: 59 };
        return prev;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData({ ...formData, [name]: type === "checkbox" ? checked : value });
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.termsAccepted) {
      alert("Kripya terms acknowledge checkbox ko tick karein.");
      return;
    }
    setLoading(true);
    setTimeout(() => {
      alert(`Nomination details submitted for: ${formData.fullName}\nProceeding to PayU checkout...`);
      setLoading(false);
    }, 800);
  };

  const toggleFaq = (index: number) => {
    setOpenFaq(openFaq === index ? null : index);
  };

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  const carouselPosters = [
    {
      img: "https://images.unsplash.com/photo-1578269174936-2709b6aeb913?auto=format&fit=crop&w=800&q=85",
      title: "Recognising India's Business Heroes",
      badge: "Ceremony Presentation"
    },
    {
      img: "https://images.unsplash.com/photo-1567427017947-545c5f8d16ad?auto=format&fit=crop&w=800&q=85",
      title: "India's MSMEs Deserve Recognition",
      badge: "Gold Trophy Plaque"
    },
    {
      img: "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=800&q=85",
      title: "Celebrate Your Enterprise Journey",
      badge: "National Stage"
    },
    {
      img: "https://images.unsplash.com/photo-1606326608606-aa0b62935f2b?auto=format&fit=crop&w=800&q=85",
      title: "Your Business Deserves Recognition",
      badge: "Framed Memento"
    },
    {
      img: "https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=800&q=85",
      title: "Excellence in Enterprise & Innovation",
      badge: "Verified Dispatch"
    }
  ];

  return (
    <div className="min-h-screen bg-[#fafaf9] text-slate-800 font-sans selection:bg-amber-400 selection:text-slate-900 overflow-x-hidden">
      
      {/* 1. TOP SCARCITY / DATE BAR */}
      <div className="bg-[#f59e0b] text-slate-950 px-3 sm:px-4 py-2 text-[11px] sm:text-xs font-medium flex flex-wrap justify-between items-center gap-1.5 border-b border-amber-600/20 shadow-sm">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="font-semibold">MSME Day: 27 June 2026</span>
          <span className="hidden sm:inline text-amber-900">•</span>
          <span className="hidden sm:inline">Celebrating Business Growth in India</span>
        </div>
        <div className="flex items-center gap-2 font-semibold text-[10px] sm:text-xs">
          <span className="bg-amber-950 text-amber-300 px-2 py-0.5 rounded-full font-bold">
            8 left
          </span>
          <div className="flex items-center gap-1 font-mono text-[10px] bg-amber-400/80 px-1.5 py-0.5 rounded">
            <Clock className="w-3 h-3 text-slate-900" />
            <span>{String(timeLeft.hours).padStart(2, "0")}h</span>:
            <span>{String(timeLeft.minutes).padStart(2, "0")}m</span>:
            <span>{String(timeLeft.seconds).padStart(2, "0")}s</span>
          </div>
        </div>
      </div>

      {/* 2. NAVBAR WITH MOBILE 3-LINE (HAMBURGER) BUTTON */}
      <header className="sticky top-0 z-50 bg-[#071329] text-white border-b border-slate-800 shadow-md">
        <div className="max-w-7xl mx-auto px-4 h-16 sm:h-20 flex items-center justify-between">
          <div className="flex items-center gap-2.5 cursor-pointer group" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
            <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-lg sm:rounded-xl bg-gradient-to-tr from-amber-500 via-amber-400 to-amber-200 flex items-center justify-center text-slate-950 font-black text-sm sm:text-lg shadow-md ring-1 ring-amber-300/40">
              MEA
            </div>
            <div>
              <span className="font-extrabold tracking-tight text-white block text-xs sm:text-base uppercase">
                MSME Awards 2026
              </span>
              <span className="text-[8px] sm:text-[10px] tracking-wider text-slate-400 block uppercase font-medium">
                Independent Platform
              </span>
            </div>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-8 text-xs font-semibold text-slate-300 uppercase tracking-wider">
            <button onClick={() => scrollToSection("process-flow")} className="hover:text-amber-400 transition-colors">Process</button>
            <button onClick={() => scrollToSection("award-kit")} className="hover:text-amber-400 transition-colors">Award Kit</button>
            <button onClick={() => scrollToSection("pricing-section")} className="hover:text-amber-400 transition-colors">Pricing</button>
            <button onClick={() => scrollToSection("faq-section")} className="hover:text-amber-400 transition-colors">FAQ</button>
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={() => scrollToSection("nomination-card")}
              className="bg-[#f59e0b] hover:bg-amber-400 text-slate-950 font-bold px-3.5 py-1.5 sm:px-6 sm:py-2.5 rounded-md sm:rounded-lg text-xs sm:text-sm transition-all shadow-md active:scale-95 uppercase tracking-wider"
            >
              Nominate
            </button>

            {/* Mobile 3-Line Menu Button */}
            <button 
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition-colors focus:outline-none"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6 text-amber-400" /> : <Menu className="w-6 h-6 text-amber-400" />}
            </button>
          </div>
        </div>
      </header>

      {/* MOBILE TRANSPARENT FROSTED POPUP MENU */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-40 bg-slate-950/80 backdrop-blur-xl flex flex-col justify-between pt-24 pb-8 px-6 transition-all duration-300 animate-fadeIn">
          <div className="space-y-4">
            <span className="text-[10px] font-bold text-amber-400 uppercase tracking-widest block">QUICK NAVIGATION</span>
            <div className="flex flex-col space-y-3">
              <button 
                onClick={() => scrollToSection("process-flow")}
                className="text-left py-2.5 text-base font-semibold text-slate-200 border-b border-slate-800/80 hover:text-amber-400 transition-colors flex justify-between items-center"
              >
                <span>Process Flow</span>
                <ArrowRight className="w-4 h-4 text-slate-500" />
              </button>
              <button 
                onClick={() => scrollToSection("award-kit")}
                className="text-left py-2.5 text-base font-semibold text-slate-200 border-b border-slate-800/80 hover:text-amber-400 transition-colors flex justify-between items-center"
              >
                <span>Award Kit Deliverables</span>
                <ArrowRight className="w-4 h-4 text-slate-500" />
              </button>
              <button 
                onClick={() => scrollToSection("pricing-section")}
                className="text-left py-2.5 text-base font-semibold text-slate-200 border-b border-slate-800/80 hover:text-amber-400 transition-colors flex justify-between items-center"
              >
                <span>Transparent Pricing (₹499 vs ₹3,999)</span>
                <ArrowRight className="w-4 h-4 text-slate-500" />
              </button>
              <button 
                onClick={() => scrollToSection("faq-section")}
                className="text-left py-2.5 text-base font-semibold text-slate-200 border-b border-slate-800/80 hover:text-amber-400 transition-colors flex justify-between items-center"
              >
                <span>Frequently Asked Questions</span>
                <ArrowRight className="w-4 h-4 text-slate-500" />
              </button>
            </div>

            <button
              onClick={() => scrollToSection("nomination-card")}
              className="w-full mt-4 bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-bold py-3 rounded-xl text-sm shadow-lg shadow-amber-500/20 active:scale-95 uppercase tracking-wider"
            >
              Pay ₹499 & Nominate Now
            </button>
          </div>

          <div className="pt-6 border-t border-slate-800 flex justify-between items-center text-xs text-slate-400">
            <span>Helpline: 07971900008</span>
            <button onClick={() => setMobileMenuOpen(false)} className="text-amber-400 underline font-medium">Close</button>
          </div>
        </div>
      )}

      {/* 3. HERO SECTION */}
      <section className="relative bg-[#071329] text-white py-12 sm:py-20 px-4 overflow-hidden border-b border-slate-800">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#f59e0b_1px,transparent_1px)] [background-size:18px_18px] pointer-events-none" />

        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10 w-full">
          
          <div className="lg:col-span-7 space-y-4 sm:space-y-6 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-amber-500/40 bg-amber-500/10 text-amber-300 text-[11px] sm:text-xs font-semibold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" /> Indian MSME Day • 27 June 2026
            </div>

            <h1 className="text-2xl sm:text-5xl lg:text-6xl font-serif font-bold text-white leading-tight tracking-tight">
              India’s Trusted Recognition Platform for MSMEs & Entrepreneurs
            </h1>

            <p className="text-slate-300 text-sm sm:text-lg leading-relaxed max-w-2xl font-light mx-auto lg:mx-0">
              Nominate your business and be recognized for your growth, hard work and contribution.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 pt-2 justify-center lg:justify-start">
              <button
                onClick={() => scrollToSection("nomination-card")}
                className="bg-[#f59e0b] hover:bg-amber-400 text-slate-950 font-bold px-6 py-3 rounded-lg text-xs sm:text-sm transition-all shadow-xl shadow-amber-500/20 active:scale-95"
              >
                Pay ₹499 & Nominate Now
              </button>
              <button
                onClick={() => scrollToSection("process-flow")}
                className="bg-transparent hover:bg-slate-800/80 text-white border border-slate-600 font-semibold px-5 py-3 rounded-lg text-xs sm:text-sm transition-all"
              >
                Explore transparent process
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 pt-3 text-[11px] sm:text-xs text-slate-300 font-medium">
              <span className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-amber-400" /> Neutral initiative</span>
              <span className="flex items-center gap-1.5"><ShieldCheck className="w-3.5 h-3.5 text-amber-400" /> Secure PayU checkout</span>
              <span className="flex items-center gap-1.5"><Award className="w-3.5 h-3.5 text-amber-400" /> ₹3,999 Kit optional</span>
            </div>
          </div>

          {/* Right Column: Layered Ceremony Picture + Transparent ₹499 Glass Card */}
          <div className="lg:col-span-5 relative flex items-center justify-center min-h-[360px] sm:min-h-[440px] mt-4 lg:mt-0">
            
            {/* Background Slanted Image */}
            <div className="absolute right-2 top-0 w-60 sm:w-72 h-72 sm:h-96 rounded-2xl overflow-hidden border border-slate-700 shadow-2xl rotate-6 opacity-60 pointer-events-none bg-slate-900">
              <img 
                src="https://images.unsplash.com/photo-1578269174936-2709b6aeb913?auto=format&fit=crop&w=800&q=85" 
                alt="Ceremony setup" 
                className="w-full h-full object-cover brightness-75"
              />
            </div>

            {/* Front Real Display Image */}
            <div className="relative w-64 sm:w-80 h-80 sm:h-[420px] rounded-2xl overflow-hidden border-2 sm:border-4 border-amber-500/40 shadow-2xl -rotate-2 group bg-slate-900">
              <img 
                src="https://images.unsplash.com/photo-1567427017947-545c5f8d16ad?auto=format&fit=crop&w=800&q=85" 
                alt="MSME Excellence Awards" 
                className="w-full h-full object-cover brightness-95"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent p-4 flex flex-col justify-end">
                <span className="text-[9px] uppercase tracking-widest text-amber-400 font-bold">CEREMONY ASSETS</span>
                <h4 className="text-xs sm:text-sm font-serif font-bold text-white">MSME Excellence 2026</h4>
              </div>
            </div>

            {/* Frosted Transparent Glass ₹499 Card */}
            <div className="absolute z-20 w-56 sm:w-64 bg-slate-900/85 backdrop-blur-xl border border-white/20 p-4 sm:p-5 rounded-xl shadow-2xl text-center right-0 bottom-0 ring-1 ring-amber-400/40">
              <div className="text-[9px] font-extrabold uppercase tracking-widest text-amber-300">
                NOMINATION FEE
              </div>
              <div className="text-3xl sm:text-4xl font-black text-amber-400 my-0.5">
                ₹499
              </div>
              <p className="text-slate-200 text-[10px] sm:text-xs leading-tight mb-2.5">
                Initial application review & eligibility check.
              </p>
              <button
                onClick={() => scrollToSection("nomination-card")}
                className="inline-flex items-center gap-1 text-amber-300 font-bold text-[11px] uppercase tracking-wider"
              >
                Start nomination <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

          </div>

        </div>
      </section>

      {/* 4. PROCESS STEPPER STRIP */}
      <div id="process-flow" className="bg-white border-b border-slate-200 py-3 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-2 text-center">
          {[
            { n: "01", t: "Easy payment" },
            { n: "02", t: "Complete profile" },
            { n: "03", t: "Eligibility status" },
            { n: "04", t: "Confirm kit (Optional)" }
          ].map((item, idx) => (
            <div key={idx} className="text-[11px] sm:text-xs font-semibold text-slate-700 flex items-center justify-center gap-1.5 p-1">
              <span className="w-5 h-5 rounded-full bg-amber-500/20 text-amber-800 flex items-center justify-center font-bold text-[10px] shrink-0">
                {item.n}
              </span>
              <span>{item.t}</span>
            </div>
          ))}
        </div>
      </div>

      {/* 5. MSME DAY BANNER CARD */}
      <section className="py-8 sm:py-12 px-4 max-w-5xl mx-auto">
        <div className="bg-[#fffdfa] border border-amber-200/90 rounded-2xl p-5 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-4 sm:gap-6 shadow-sm">
          <div className="flex items-start gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-[#071329] text-amber-400 flex flex-col items-center justify-center font-bold shrink-0 shadow-md">
              <span className="text-base leading-none">27</span>
              <span className="text-[8px] uppercase tracking-wider text-slate-300">JUNE</span>
            </div>
            <div>
              <span className="text-[10px] font-bold text-amber-600 uppercase tracking-widest block mb-0.5">
                World MSME Day
              </span>
              <h2 className="text-base sm:text-2xl font-bold font-serif text-slate-900 mb-1 leading-snug">
                Honoring the businesses that move India forward.
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-light">
                Celebrated worldwide on 27 June, MSME Day highlights small enterprises. MSME Excellence Awards 2026 is an independent recognition initiative built to honor this thriving community.
              </p>
            </div>
          </div>
          <button
            onClick={() => scrollToSection("nomination-card")}
            className="w-full md:w-auto shrink-0 bg-[#071329] hover:bg-slate-800 text-white font-semibold px-6 py-2.5 rounded-lg text-xs tracking-wider transition-all shadow-md active:scale-95 text-center"
          >
            Nominate at ₹499
          </button>
        </div>
      </section>

      {/* 6. TWO-TONE SPLIT NOMINATION FORM CARD */}
      <section id="nomination-card" className="py-6 sm:py-8 px-4 max-w-5xl mx-auto">
        <div className="bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden grid grid-cols-1 md:grid-cols-12">
          <div className="md:col-span-5 bg-[#071329] p-6 sm:p-8 text-white flex flex-col justify-between">
            <div>
              <span className="text-[10px] uppercase tracking-widest text-amber-400 font-bold block mb-1.5">
                START YOUR NOMINATION
              </span>
              <h3 className="text-xl sm:text-2xl font-serif font-bold text-white mb-2">
                Your recognition starts with one simple step.
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed mb-4 font-light">
                Pay the ₹499 nomination fee with your basic contact details. Once payment is complete, submit your detailed business profile to view your eligibility result.
              </p>

              <div className="space-y-2 text-xs text-slate-200">
                <div className="flex items-center gap-2">
                  <span className="w-4 h-4 rounded-full bg-amber-500 text-slate-950 flex items-center justify-center font-bold text-[9px]">1</span>
                  <span>Enter name, email and mobile</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-4 h-4 rounded-full bg-amber-500 text-slate-950 flex items-center justify-center font-bold text-[9px]">2</span>
                  <span>Pay securely through PayU</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-4 h-4 rounded-full bg-amber-500 text-slate-950 flex items-center justify-center font-bold text-[9px]">3</span>
                  <span>Complete business details</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-4 h-4 rounded-full bg-amber-500 text-slate-950 flex items-center justify-center font-bold text-[9px]">4</span>
                  <span>View eligibility result</span>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-800 text-[10px] text-amber-200/90 font-light">
              Transparent Pricing: Optional Kit & Recognition Package is ₹3,999, payable only after eligibility confirmation.
            </div>
          </div>

          <div className="md:col-span-7 p-6 sm:p-8 bg-white">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-5">
              <div>
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">SECURE NOMINATION FORM</span>
                <h4 className="text-lg sm:text-xl font-bold text-slate-900">Pay ₹499 & Apply</h4>
              </div>
              <div className="w-7 h-7 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                <CheckCircle2 className="w-4 h-4" />
              </div>
            </div>

            <form onSubmit={handleFormSubmit} className="space-y-3.5">
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Full Name *</label>
                <input
                  type="text"
                  name="fullName"
                  required
                  placeholder="Enter your full name"
                  value={formData.fullName}
                  onChange={handleInputChange}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Email Address *</label>
                  <input
                    type="email"
                    name="email"
                    required
                    placeholder="you@example.com"
                    value={formData.email}
                    onChange={handleInputChange}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Contact Number *</label>
                  <input
                    type="tel"
                    name="phone"
                    required
                    placeholder="10-digit mobile number"
                    value={formData.phone}
                    onChange={handleInputChange}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div className="pt-1 flex items-start gap-2">
                <input
                  type="checkbox"
                  name="termsAccepted"
                  id="terms"
                  checked={formData.termsAccepted}
                  onChange={handleInputChange}
                  className="mt-1 accent-amber-500 cursor-pointer w-3.5 h-3.5 shrink-0"
                />
                <label htmlFor="terms" className="text-[10px] text-slate-500 leading-snug cursor-pointer select-none">
                  I understand that the ₹499 fee covers application submission and initial profile review. The optional Award Kit is billed separately at ₹3,999 only upon confirmed eligibility.
                </label>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-bold py-3 rounded-lg text-xs sm:text-sm flex items-center justify-center gap-2 shadow-md active:scale-[0.99] mt-2"
              >
                <CreditCard className="w-4 h-4" />
                {loading ? "Processing..." : "Pay ₹499 & Submit Nomination →"}
              </button>

              <p className="text-[9px] text-center text-slate-400 leading-tight">
                Redirecting to PayU secure checkout. Independent initiative, not affiliated with government portals.
              </p>
            </form>
          </div>
        </div>
      </section>

      {/* 7. RECOGNITION WORKFLOW */}
      <section className="py-12 sm:py-20 px-4 max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 sm:mb-12 gap-4">
          <div>
            <span className="text-[10px] font-bold text-amber-600 uppercase tracking-widest block mb-0.5">
              INSIDE THE WORKFLOW
            </span>
            <h2 className="text-xl sm:text-3xl font-serif font-bold text-slate-900">
              Recognition journey from nomination to presentation.
            </h2>
          </div>
          <p className="text-xs text-slate-600 max-w-md leading-relaxed font-light">
            Application moves through structured payment confirmation, profile completion, initial check, verification, and dispatch.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {[
            {
              num: "01",
              img: "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=800&q=85",
              title: "Nomination Review Desk",
              badge: "Verification",
              desc: "Business details and preliminary records are systematically indexed for council verification."
            },
            {
              num: "02",
              img: "https://images.unsplash.com/photo-1578269174936-2709b6aeb913?auto=format&fit=crop&w=800&q=85",
              title: "Profile Review Workflow",
              badge: "Jury Assessment",
              desc: "Submitted operational metrics are organized for final panel eligibility scoring."
            },
            {
              num: "03",
              img: "https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=800&q=85",
              title: "Award Kit Preparation",
              badge: "Cushioned Packing",
              desc: "Confirmed award kits move to certificate authentication, custom packaging, and dispatch."
            },
            {
              num: "04",
              img: "https://images.unsplash.com/photo-1567427017947-545c5f8d16ad?auto=format&fit=crop&w=800&q=85",
              title: "Recognition Kit Preview",
              badge: "Trophy & Plaque",
              desc: "A premium ensemble of bespoke gold trophy, framed certificate, medal, and digital assets."
            },
            {
              num: "05",
              img: "https://images.unsplash.com/photo-1606326608606-aa0b62935f2b?auto=format&fit=crop&w=800&q=85",
              title: "Recognition Showcase",
              badge: "Office Display",
              desc: "Distinguished awards crafted for office display, brand credibility, and client trust."
            },
            {
              num: "06",
              img: "https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=800&q=85",
              title: "Celebrating Achievement",
              badge: "Felicitation",
              desc: "An enduring physical milestone honoring founders, business leadership, and growing teams."
            }
          ].map((item, idx) => (
            <div 
              key={idx} 
              className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm flex flex-col"
            >
              <div className="h-44 sm:h-52 w-full overflow-hidden bg-slate-900 relative">
                <img 
                  src={item.img} 
                  alt={item.title} 
                  className="w-full h-full object-cover brightness-95" 
                />
                <div className="absolute top-2.5 left-2.5 bg-slate-950/80 backdrop-blur-md text-amber-400 text-[9px] font-bold px-2 py-0.5 rounded border border-amber-500/30">
                  {item.badge}
                </div>
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between bg-white">
                <div>
                  <span className="text-[9px] font-bold text-amber-600 uppercase tracking-widest block mb-0.5">STAGE {item.num}</span>
                  <h3 className="text-sm font-bold text-slate-900 mb-1">{item.title}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed font-light">{item.desc}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 8. AWARD KIT & RECOGNITION PACKAGE SECTION */}
      <section id="award-kit" className="py-12 sm:py-20 bg-white border-y border-slate-200 px-4">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          
          <div className="lg:col-span-5 relative">
            <div className="h-72 sm:h-96 w-full rounded-2xl overflow-hidden shadow-xl border border-slate-200 bg-slate-950 relative">
              <img 
                src="https://images.unsplash.com/photo-1567427017947-545c5f8d16ad?auto=format&fit=crop&w=900&q=85" 
                alt="Award Kit showcase" 
                className="w-full h-full object-cover brightness-95" 
              />
              <div className="absolute top-3 right-3 bg-amber-500 text-slate-950 font-black text-center p-2.5 rounded-full shadow-lg border-2 border-white ring-2 ring-amber-400">
                <div className="text-xs sm:text-sm leading-none">₹3999</div>
                <div className="text-[8px] uppercase font-bold tracking-tighter">OPTIONAL</div>
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent flex items-end p-4">
                <div>
                  <span className="text-amber-400 text-[10px] font-bold uppercase tracking-widest">COMPLETE PHYSICAL + DIGITAL SET</span>
                  <h4 className="text-white text-sm sm:text-base font-serif font-bold">Custom Laser Trophy & Certificate Frame</h4>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-4 sm:space-y-6">
            <div>
              <span className="text-[10px] font-bold text-amber-600 uppercase tracking-widest block mb-0.5">
                OFFICIAL RECOGNITION PACKAGE
              </span>
              <h2 className="text-xl sm:text-3xl font-serif font-bold text-slate-900 leading-tight">
                Crafted to make your recognition truly meaningful.
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-light mt-2">
                Eligible nominees can opt for the complete recognition package after receiving their eligibility result. Separate from the ₹499 nomination fee.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { icon: Trophy, title: "Trophy / Medal", desc: "Physical recognition asset for office & reception display." },
                { icon: ScrollText, title: "Certificate of Recognition", desc: "Laminated gold-foil credential prepared with verified business name." },
                { icon: BadgeCheck, title: "Digital Winner Badge", desc: "For enterprise website, email signature, and social profiles." },
                { icon: Globe, title: "Online Winner Listing", desc: "Permanent searchable recognition record hosted on the platform portal." },
                { icon: Truck, title: "Packaging & Delivery", desc: "Insured cushioned box dispatch with tracking updates on WhatsApp." },
                { icon: Layers, title: "Social Media Creative", desc: "Branded digital announcements ready for LinkedIn & Instagram." }
              ].map((item, idx) => (
                <div 
                  key={idx} 
                  className="p-3 sm:p-3.5 bg-slate-50 border border-slate-200 rounded-xl flex items-start gap-2.5 shadow-xs"
                >
                  <div className="p-2 rounded-lg bg-amber-500/10 text-amber-600 shrink-0">
                    <item.icon className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900">{item.title}</h4>
                    <p className="text-[10px] sm:text-[11px] text-slate-500 leading-snug mt-0.5">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <button
              onClick={() => scrollToSection("nomination-card")}
              className="w-full sm:w-auto bg-[#071329] hover:bg-slate-800 text-white font-bold px-6 py-3 rounded-lg text-xs sm:text-sm tracking-wider uppercase shadow-md active:scale-95"
            >
              Begin with ₹499 nomination
            </button>
          </div>
        </div>
      </section>

      {/* 9. CLEAR & TRANSPARENT PROCESS */}
      <section className="py-12 sm:py-20 px-4 max-w-7xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-14">
          <span className="text-[10px] font-bold text-amber-600 uppercase tracking-widest block mb-0.5">
            TRANSPARENT PROCESS
          </span>
          <h2 className="text-xl sm:text-3xl font-serif font-bold text-slate-900 mb-2">
            Know exactly what happens after you apply.
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 font-light">
            No hidden category selection and no complicated first form. Your journey starts with basic details and secure payment.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3">
          {[
            { num: "01", title: "Pay ₹499", desc: "Submit name, email & contact, then complete payment through PayU." },
            { num: "02", title: "Complete profile", desc: "Provide business, shipping, certificate & trophy name details." },
            { num: "03", title: "Eligibility result", desc: "Payment & completeness verified before displaying result." },
            { num: "04", title: "Confirm award kit", desc: "Eligible nominees can pay ₹3,999 to confirm complete package." },
            { num: "05", title: "Verification & dispatch", desc: "Certificate details verified before packaging & doorstep dispatch." }
          ].map((step, idx) => (
            <div 
              key={idx} 
              className="bg-white border-t-2 sm:border-t-4 border-t-amber-500 border border-slate-200 p-4 rounded-xl shadow-xs flex flex-col justify-between"
            >
              <div>
                <div className="w-7 h-7 rounded-full bg-[#071329] text-white flex items-center justify-center font-bold text-xs mb-2">
                  {step.num}
                </div>
                <h3 className="text-xs sm:text-sm font-bold text-slate-900 mb-1">{step.title}</h3>
                <p className="text-[11px] text-slate-600 leading-relaxed font-light">
                  {step.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 10. CAMPAIGN POSTERS CAROUSEL */}
      <section className="py-12 sm:py-20 bg-slate-100/70 border-t border-slate-200 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="text-[10px] font-bold text-amber-600 uppercase tracking-widest block mb-0.5">
              CAMPAIGN PRESENTATION
            </span>
            <h2 className="text-xl sm:text-3xl font-serif font-bold text-slate-900 max-w-xl">
              Visuals designed to communicate recognition instantly.
            </h2>
          </div>
          <p className="text-xs text-slate-600 max-w-md font-light">
            Artwork displayed as a focused carousel. Manageable directly from admin panel.
          </p>
        </div>

        <div className="relative w-full overflow-hidden">
          <style jsx>{`
            @keyframes marquee {
              0% { transform: translateX(0%); }
              100% { transform: translateX(-50%); }
            }
            .animate-marquee {
              display: flex;
              width: 200%;
              animation: marquee 25s linear infinite;
            }
            .animate-marquee:hover {
              animation-play-state: paused;
            }
          `}</style>

          <div className="animate-marquee gap-4 py-2">
            {[...carouselPosters, ...carouselPosters].map((card, idx) => (
              <div 
                key={idx} 
                className="w-64 sm:w-72 shrink-0 bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs flex flex-col justify-between"
              >
                <div className="h-72 sm:h-80 w-full relative overflow-hidden bg-slate-950">
                  <img 
                    src={card.img} 
                    alt={card.title} 
                    className="w-full h-full object-cover brightness-95" 
                  />
                  <div className="absolute top-2.5 right-2.5 bg-amber-500 text-slate-950 font-black text-[9px] px-2 py-0.5 rounded shadow">
                    ₹499 NOMINATION
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent flex items-end p-3">
                    <span className="text-[10px] font-medium text-amber-300">{card.badge}</span>
                  </div>
                </div>
                <div className="p-3 bg-white text-center">
                  <span className="text-[9px] uppercase font-bold text-amber-600 tracking-wider block mb-0.5">MSME EXCELLENCE 2026</span>
                  <h4 className="text-xs font-bold text-slate-900 truncate">{card.title}</h4>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 11. TRANSPARENT PRICING */}
      <section id="pricing-section" className="py-12 sm:py-20 bg-[#071329] text-white px-4">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8 sm:mb-14">
            <span className="text-[10px] font-bold text-amber-400 uppercase tracking-widest block mb-0.5">
              TRANSPARENT PRICING
            </span>
            <h2 className="text-xl sm:text-3xl font-serif font-bold text-white mb-2">
              Two clearly defined steps.
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 font-light max-w-lg mx-auto">
              Nomination fee and award kit package are separate. Award kit is available only after eligibility confirmation.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
            {/* Step 1 Card */}
            <div className="bg-white text-slate-900 rounded-2xl p-6 sm:p-8 shadow-xl flex flex-col justify-between border-2 border-amber-400">
              <div>
                <span className="bg-amber-100 text-amber-800 text-[9px] font-extrabold uppercase px-2 py-0.5 rounded tracking-wider">
                  STEP 1
                </span>
                <h3 className="text-lg sm:text-xl font-bold text-slate-900 mt-2">Nomination & Eligibility Review</h3>
                <div className="text-3xl sm:text-4xl font-black text-slate-900 mt-1">₹499</div>
                <p className="text-xs text-slate-500 mt-1 mb-4 font-light">
                  Required to submit nomination and unlock full business profile.
                </p>

                <ul className="space-y-2.5 text-xs text-slate-700">
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> Application submission</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> Payment confirmation receipt</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> Comprehensive profile questionnaire</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> Verification & eligibility assessment</li>
                </ul>
              </div>

              <button
                onClick={() => scrollToSection("nomination-card")}
                className="w-full mt-6 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold py-3 rounded-lg text-xs uppercase tracking-wider transition-all shadow-md active:scale-95"
              >
                Nominate Now
              </button>
            </div>

            {/* Step 2 Card */}
            <div className="bg-slate-900/90 text-white border border-slate-700 rounded-2xl p-6 sm:p-8 shadow-xl flex flex-col justify-between">
              <div>
                <span className="bg-slate-800 text-slate-300 text-[9px] font-extrabold uppercase px-2 py-0.5 rounded tracking-wider">
                  STEP 2 • OPTIONAL
                </span>
                <h3 className="text-lg sm:text-xl font-bold text-white mt-2">Award Kit & Recognition Package</h3>
                <div className="text-3xl sm:text-4xl font-black text-amber-400 mt-1">₹3999</div>
                <p className="text-xs text-slate-400 mt-1 mb-4 font-light">
                  Available upon eligibility confirmation for nominees opting for full package.
                </p>

                <ul className="space-y-2.5 text-xs text-slate-300">
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" /> Trophy / bespoke memento plaque</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" /> Official Certificate of Recognition</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" /> High-res digital winner badge & portal listing</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" /> Secure packaging & doorstep delivery</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" /> Social media promotional PR kit</li>
                </ul>
              </div>

              <div className="w-full mt-6 py-3 text-center border border-slate-700 rounded-lg text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Available after eligibility
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 12. FAQ ACCORDION SECTION */}
      <section id="faq-section" className="py-12 sm:py-20 px-4 max-w-4xl mx-auto">
        <div className="text-center mb-8 sm:mb-12">
          <span className="text-[10px] font-bold text-amber-600 uppercase tracking-widest block mb-0.5">
            FREQUENTLY ASKED QUESTIONS
          </span>
          <h2 className="text-xl sm:text-3xl font-serif font-bold text-slate-900">
            Important details before you nominate.
          </h2>
        </div>

        <div className="space-y-3">
          {[
            {
              q: "Is this a government award?",
              a: "No. MSME Excellence Awards 2026 is an independent recognition initiative and is neither a government award nor affiliated with any government scheme."
            },
            {
              q: "What does the ₹499 nomination fee cover?",
              a: "It covers application submission, payment processing and a basic review of the completed business profile."
            },
            {
              q: "Is there an additional fee?",
              a: "Eligible nominees can opt for the Award Kit & Recognition Package for ₹3,999. It includes a trophy/medal, official certificate, digital badge, online listing, packaging, doorstep delivery, and social media creatives."
            },
            {
              q: "Is the ₹3,999 package compulsory?",
              a: "No. It is entirely optional and available only after your eligibility result is declared."
            },
            {
              q: "Will the award kit be delivered to my address?",
              a: "Yes. Confirmed packages proceed to certificate detail verification, packaging, and doorstep dispatch."
            },
            {
              q: "Can I use the certificate and badge for marketing?",
              a: "Approved recognition assets may be displayed across your website, social media channels, office premises, and marketing materials, subject to platform terms."
            }
          ].map((item, idx) => (
            <div key={idx} className="border border-slate-200 bg-white rounded-xl overflow-hidden shadow-xs">
              <button
                onClick={() => toggleFaq(idx)}
                className="w-full text-left px-4 sm:px-6 py-3.5 flex items-center justify-between text-xs sm:text-sm font-bold text-slate-800 hover:text-amber-600 transition-colors"
              >
                <span>{item.q}</span>
                <ChevronDown className={`w-4 h-4 text-slate-500 transition-transform duration-200 ${openFaq === idx ? "rotate-180 text-amber-600" : ""}`} />
              </button>
              {openFaq === idx && (
                <div className="px-4 sm:px-6 pb-4 text-xs text-slate-600 leading-relaxed border-t border-slate-100 pt-2.5 font-light">
                  {item.a}
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="mt-10 sm:mt-16 bg-[#071329] text-white rounded-2xl p-6 sm:p-10 flex flex-col md:flex-row items-center justify-between gap-5 shadow-xl">
          <div className="space-y-1.5 text-center md:text-left">
            <span className="text-[9px] font-bold text-amber-400 uppercase tracking-widest block">MSME EXCELLENCE AWARDS 2026</span>
            <h3 className="text-lg sm:text-2xl font-serif font-bold text-white">Your business journey deserves recognition.</h3>
            <p className="text-xs text-slate-300 font-light">Begin with the ₹499 nomination and complete your business profile after secure checkout.</p>
          </div>
          <button
            onClick={() => scrollToSection("nomination-card")}
            className="w-full md:w-auto shrink-0 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-7 py-3 rounded-lg text-xs uppercase tracking-wider transition-all shadow-md active:scale-95 text-center"
          >
            Nominate Now
          </button>
        </div>
      </section>

      {/* 13. FOOTER */}
      <footer className="bg-[#050e1f] text-slate-400 pt-12 pb-10 px-4 border-t border-slate-800 text-xs">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-8 pb-8 border-b border-slate-800/80">
          <div className="md:col-span-5 space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-amber-500 to-amber-200 flex items-center justify-center text-slate-950 font-black text-sm shadow">
                MEA
              </div>
              <div>
                <span className="font-extrabold tracking-tight text-white block text-xs sm:text-sm uppercase">
                  MSME Excellence Awards 2026
                </span>
                <span className="text-[8px] sm:text-[9px] tracking-wider text-slate-400 block uppercase">
                  INDEPENDENT BUSINESS RECOGNITION PLATFORM
                </span>
              </div>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed font-light max-w-sm">
              Built for MSMEs, entrepreneurs, and growing businesses seeking a premium, transparent recognition experience.
            </p>
          </div>

          <div className="md:col-span-3">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-3">Quick links</h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li><button onClick={() => scrollToSection("nomination-card")} className="hover:text-amber-400">Nominate</button></li>
              <li><button onClick={() => scrollToSection("process-flow")} className="hover:text-amber-400">Process</button></li>
              <li><button onClick={() => scrollToSection("pricing-section")} className="hover:text-amber-400">Pricing</button></li>
              <li><button onClick={() => scrollToSection("faq-section")} className="hover:text-amber-400">FAQ</button></li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-3">Policies</h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li><a href="#" className="hover:text-amber-400">Terms</a></li>
              <li><a href="#" className="hover:text-amber-400">Privacy</a></li>
              <li><a href="#" className="hover:text-amber-400">Refund Policy</a></li>
              <li className="pt-1 text-slate-300 font-mono text-[11px]">worldexcellencecouncil@gmail.com</li>
            </ul>
          </div>
        </div>

        <div className="max-w-7xl mx-auto pt-5 text-[9px] sm:text-[10px] text-slate-500 leading-relaxed font-light">
          This is an independent recognition initiative and is not a government award or government-affiliated scheme. &quot;MSME&quot; is used descriptively for the intended business audience and does not indicate affiliation with any government ministry or portal.
        </div>
      </footer>

      {/* 14. FLOATING SUPPORT BUTTONS */}
      <div className="fixed bottom-4 right-4 flex flex-col gap-2 z-30">
        <a
          href="tel:07971900008"
          className="flex items-center gap-2 bg-[#059669] hover:bg-emerald-600 text-white px-3.5 py-2 sm:px-4 sm:py-2.5 rounded-full shadow-2xl text-[11px] sm:text-xs font-bold transition-all active:scale-95"
        >
          <PhoneCall className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          <span>Call Us: 07971900008</span>
        </a>
        <a
          href="mailto:worldexcellencecouncil@gmail.com"
          className="flex items-center gap-2 bg-[#1e293b] hover:bg-slate-800 text-amber-300 border border-slate-700 px-3.5 py-2 sm:px-4 sm:py-2.5 rounded-full shadow-2xl text-[11px] sm:text-xs font-bold transition-all active:scale-95"
        >
          <Mail className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-400" />
          <span>Email Support</span>
        </a>
      </div>

    </div>
  );
}