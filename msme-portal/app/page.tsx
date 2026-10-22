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
  ArrowRight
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
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  // High Quality Clean Award Posters (No ugly borders)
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
    <div className="min-h-screen bg-[#fafaf9] text-slate-800 font-sans selection:bg-amber-400 selection:text-slate-900">
      
      {/* 1. TOP SCARCITY / DATE BAR */}
      <div className="bg-[#f59e0b] text-slate-950 px-4 py-2.5 text-xs sm:text-sm font-medium flex flex-wrap justify-between items-center gap-2 border-b border-amber-600/20 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-semibold">Observing Micro, Small & Medium-sized Enterprises Day: 27 June 2026</span>
          <span className="hidden md:inline text-amber-900">•</span>
          <span className="hidden md:inline">Celebrating Business, New Ideas & Success in India</span>
        </div>
        <div className="flex items-center gap-3 font-semibold text-xs">
          <span className="bg-amber-950 text-amber-300 px-2.5 py-0.5 rounded-full font-bold">
            8 nominations left
          </span>
          <div className="flex items-center gap-1 font-mono text-[11px] bg-amber-400/80 px-2 py-0.5 rounded">
            <Clock className="w-3 h-3 text-slate-900" />
            <span>{String(timeLeft.hours).padStart(2, "0")}h</span>:
            <span>{String(timeLeft.minutes).padStart(2, "0")}m</span>:
            <span>{String(timeLeft.seconds).padStart(2, "0")}s</span>
          </div>
        </div>
      </div>

      {/* 2. NAVBAR */}
      <header className="sticky top-0 z-50 bg-[#071329] text-white border-b border-slate-800 shadow-md">
        <div className="max-w-7xl mx-auto px-4 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer group" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
            <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-amber-500 via-amber-400 to-amber-200 flex items-center justify-center text-slate-950 font-black text-lg shadow-md ring-1 ring-amber-300/40 group-hover:scale-105 transition-transform">
              MEA
            </div>
            <div>
              <span className="font-extrabold tracking-tight text-white block text-sm sm:text-base uppercase group-hover:text-amber-400 transition-colors">
                MSME Excellence Awards 2026
              </span>
              <span className="text-[10px] tracking-wider text-slate-400 block uppercase font-medium">
                Independent Business Recognition Platform
              </span>
            </div>
          </div>

          <nav className="hidden lg:flex items-center gap-8 text-xs font-semibold text-slate-300 uppercase tracking-wider">
            <button onClick={() => scrollToSection("process-flow")} className="hover:text-amber-400 transition-colors">Process</button>
            <button onClick={() => scrollToSection("award-kit")} className="hover:text-amber-400 transition-colors">Award Kit</button>
            <button onClick={() => scrollToSection("pricing-section")} className="hover:text-amber-400 transition-colors">Pricing</button>
            <button onClick={() => scrollToSection("faq-section")} className="hover:text-amber-400 transition-colors">FAQ</button>
          </nav>

          <button
            onClick={() => scrollToSection("nomination-card")}
            className="bg-[#f59e0b] hover:bg-amber-400 text-slate-950 font-bold px-6 py-2.5 rounded-lg text-xs sm:text-sm transition-all shadow-md active:scale-95 uppercase tracking-wider"
          >
            Nominate Now
          </button>
        </div>
      </header>

      {/* 3. HERO SECTION */}
      <section className="relative bg-[#071329] text-white py-16 md:py-24 px-4 overflow-hidden border-b border-slate-800 min-h-[620px] flex items-center">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#f59e0b_1px,transparent_1px)] [background-size:18px_18px] pointer-events-none" />

        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center relative z-10 w-full">
          
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-amber-500/40 bg-amber-500/10 text-amber-300 text-xs font-semibold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" /> Indian MSME Day • 27 June 2026
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-serif font-bold text-white leading-tight tracking-tight">
              India’s Trusted Recognition Platform for MSMEs & Entrepreneurs
            </h1>

            <p className="text-slate-300 text-base sm:text-lg leading-relaxed max-w-2xl font-light">
              Nominate your business and be recognized for your growth, hard work and contribution.
            </p>

            <div className="flex flex-wrap gap-4 pt-2">
              <button
                onClick={() => scrollToSection("nomination-card")}
                className="bg-[#f59e0b] hover:bg-amber-400 text-slate-950 font-bold px-7 py-3.5 rounded-lg text-sm transition-all shadow-xl shadow-amber-500/20 active:scale-95 hover:-translate-y-0.5"
              >
                Pay ₹499 & Nominate Now
              </button>
              <button
                onClick={() => scrollToSection("process-flow")}
                className="bg-transparent hover:bg-slate-800/80 text-white border border-slate-600 hover:border-slate-400 font-semibold px-6 py-3.5 rounded-lg text-sm transition-all"
              >
                Explore our transparent process
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-6 pt-4 text-xs text-slate-300 font-medium">
              <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-amber-400" /> A neutral initiative</span>
              <span className="flex items-center gap-1.5"><ShieldCheck className="w-4 h-4 text-amber-400" /> Secure PayU checkout</span>
              <span className="flex items-center gap-1.5"><Award className="w-4 h-4 text-amber-400" /> ₹3,999 Kit — only upon eligibility</span>
            </div>
          </div>

          {/* Right Column: Layered Ceremony Picture + Transparent ₹499 Glass Card */}
          <div className="lg:col-span-5 relative flex items-center justify-center min-h-[480px]">
            
            {/* Background Slanted Image */}
            <div className="absolute right-2 top-2 w-72 h-[410px] rounded-2xl overflow-hidden border-2 border-slate-700 shadow-2xl rotate-6 opacity-60 transition-transform duration-500 hover:rotate-2 hover:scale-105 pointer-events-none bg-slate-900">
              <img 
                src="https://images.unsplash.com/photo-1578269174936-2709b6aeb913?auto=format&fit=crop&w=800&q=85" 
                alt="Ceremony setup" 
                className="w-full h-full object-cover brightness-75"
              />
            </div>

            {/* Front Real Display Image */}
            <div className="relative w-80 h-[440px] rounded-2xl overflow-hidden border-4 border-amber-500/30 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.9)] -rotate-3 transition-all duration-500 hover:rotate-0 hover:scale-[1.03] group bg-slate-900">
              <img 
                src="https://images.unsplash.com/photo-1567427017947-545c5f8d16ad?auto=format&fit=crop&w=800&q=85" 
                alt="MSME Excellence Awards" 
                className="w-full h-full object-cover brightness-95 group-hover:scale-110 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent p-5 flex flex-col justify-end">
                <span className="text-[10px] uppercase tracking-widest text-amber-400 font-bold">AUTHENTIC CEREMONY ASSETS</span>
                <h4 className="text-sm font-serif font-bold text-white">MSME Excellence Awards 2026</h4>
              </div>
            </div>

            {/* Frosted Transparent Glass ₹499 Card */}
            <div className="absolute z-20 w-64 sm:w-72 bg-slate-900/85 backdrop-blur-xl border border-white/20 p-6 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.85)] text-center ring-1 ring-amber-400/40 right-1 sm:right-4 bottom-2 transition-all duration-300 hover:-translate-y-2 hover:shadow-amber-500/20 hover:border-amber-400 group">
              <div className="text-[10px] font-extrabold uppercase tracking-widest text-amber-300 mb-1">
                NOMINATION FEE
              </div>
              <div className="text-4xl sm:text-5xl font-black text-amber-400 tracking-tight my-1 drop-shadow-md group-hover:scale-105 transition-transform">
                ₹499
              </div>
              <p className="text-slate-200 text-xs leading-relaxed mb-4 font-normal">
                Application submission and basic profile review.
              </p>
              <button
                onClick={() => scrollToSection("nomination-card")}
                className="inline-flex items-center gap-1.5 text-amber-300 group-hover:text-white font-bold text-xs uppercase tracking-wider transition-colors"
              >
                Start nomination <ArrowRight className="w-4 h-4 group-hover:translate-x-1.5 transition-transform" />
              </button>
            </div>

          </div>

        </div>
      </section>

      {/* 4. PROCESS STEPPER STRIP */}
      <div id="process-flow" className="bg-white border-b border-slate-200 py-4 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
          {[
            { n: "01", t: "Easy nomination payment" },
            { n: "02", t: "Complete business profile" },
            { n: "03", t: "Basic eligibility status" },
            { n: "04", t: "Optional: Confirm your award kit" }
          ].map((item, idx) => (
            <div key={idx} className="text-xs font-semibold text-slate-700 flex items-center justify-center gap-2 p-1 hover:text-amber-600 transition-colors cursor-pointer">
              <span className="w-6 h-6 rounded-full bg-amber-500/20 text-amber-800 flex items-center justify-center font-bold text-[11px] shrink-0">
                {item.n}
              </span>
              <span>{item.t}</span>
            </div>
          ))}
        </div>
      </div>

      {/* 5. MSME DAY BANNER CARD */}
      <section className="py-12 px-4 max-w-5xl mx-auto">
        <div className="bg-[#fffdfa] border border-amber-200/90 rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-2xl bg-[#071329] text-amber-400 flex flex-col items-center justify-center font-bold shrink-0 shadow-md">
              <span className="text-lg leading-none">27</span>
              <span className="text-[9px] uppercase tracking-wider text-slate-300">JUNE</span>
            </div>
            <div>
              <span className="text-[11px] font-bold text-amber-600 uppercase tracking-widest block mb-1">
                World Micro, Small & Medium Enterprises (MSME) Day
              </span>
              <h2 className="text-xl sm:text-2xl font-bold font-serif text-slate-900 mb-2">
                Honoring the businesses that move India forward.
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-light">
                Celebrated worldwide on 27 June, MSME Day highlights the vital contribution of small enterprises to jobs, innovation, and local growth. MSME Excellence Awards 2026 is an independent recognition initiative built to honor this thriving community.
              </p>
            </div>
          </div>
          <button
            onClick={() => scrollToSection("nomination-card")}
            className="shrink-0 bg-[#071329] hover:bg-slate-800 text-white font-semibold px-6 py-3 rounded-lg text-xs tracking-wider transition-all shadow-md active:scale-95"
          >
            Nominate at ₹499
          </button>
        </div>
      </section>

      {/* 6. TWO-TONE SPLIT NOMINATION FORM CARD */}
      <section id="nomination-card" className="py-8 px-4 max-w-5xl mx-auto">
        <div className="bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden grid grid-cols-1 md:grid-cols-12 transition-all hover:shadow-2xl">
          <div className="md:col-span-5 bg-[#071329] p-8 text-white flex flex-col justify-between">
            <div>
              <span className="text-[11px] uppercase tracking-widest text-amber-400 font-bold block mb-2">
                START YOUR NOMINATION
              </span>
              <h3 className="text-2xl font-serif font-bold text-white mb-3">
                Your recognition starts with one simple step.
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed mb-6 font-light">
                Pay the ₹499 nomination fee with your basic contact details. Once payment is complete, submit your detailed business profile to view your eligibility result.
              </p>

              <div className="space-y-3 text-xs text-slate-200">
                <div className="flex items-center gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-amber-500 text-slate-950 flex items-center justify-center font-bold text-[10px]">1</span>
                  <span>Enter name, email and mobile</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-amber-500 text-slate-950 flex items-center justify-center font-bold text-[10px]">2</span>
                  <span>Pay securely through PayU</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-amber-500 text-slate-950 flex items-center justify-center font-bold text-[10px]">3</span>
                  <span>Complete business details</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-amber-500 text-slate-950 flex items-center justify-center font-bold text-[10px]">4</span>
                  <span>View eligibility result</span>
                </div>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-slate-800 text-[11px] text-amber-200/90 font-light leading-relaxed">
              Transparent Pricing: The optional Award Kit & Recognition Package is ₹3,999, payable only after eligibility confirmation.
            </div>
          </div>

          <div className="md:col-span-7 p-8 bg-white">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-6">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">SECURE NOMINATION FORM</span>
                <h4 className="text-xl font-bold text-slate-900">Pay ₹499 & Apply</h4>
              </div>
              <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5" />
              </div>
            </div>

            <form onSubmit={handleFormSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Full Name *</label>
                <input
                  type="text"
                  name="fullName"
                  required
                  placeholder="Enter your full name"
                  value={formData.fullName}
                  onChange={handleInputChange}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3.5 py-2.5 text-xs text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-white transition-all"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Email Address *</label>
                  <input
                    type="email"
                    name="email"
                    required
                    placeholder="you@example.com"
                    value={formData.email}
                    onChange={handleInputChange}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3.5 py-2.5 text-xs text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-white transition-all"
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
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3.5 py-2.5 text-xs text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-white transition-all"
                  />
                </div>
              </div>

              <div className="pt-2 flex items-start gap-2.5">
                <input
                  type="checkbox"
                  name="termsAccepted"
                  id="terms"
                  checked={formData.termsAccepted}
                  onChange={handleInputChange}
                  className="mt-1 accent-amber-500 cursor-pointer w-4 h-4"
                />
                <label htmlFor="terms" className="text-[11px] text-slate-500 leading-snug cursor-pointer select-none">
                  I understand that the ₹499 fee covers application submission and initial profile review. The optional Award Kit & Recognition Package is billed separately at ₹3,999 only upon confirmed eligibility.
                </label>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold py-3.5 rounded-lg text-xs sm:text-sm flex items-center justify-center gap-2 transition-all shadow-md active:scale-[0.99] mt-3 hover:shadow-lg hover:shadow-amber-500/20"
              >
                <CreditCard className="w-4 h-4" />
                {loading ? "Redirecting to PayU..." : "Pay ₹499 & Submit Nomination →"}
              </button>

              <p className="text-[10px] text-center text-slate-400 leading-tight">
                You will be redirected to PayU’s secure checkout. This is an independent recognition initiative and is not affiliated with any government department or scheme.
              </p>
            </form>
          </div>
        </div>
      </section>

      {/* 7. INSIDE THE RECOGNITION WORKFLOW (CLEAN FULL-WIDTH IMAGES) */}
      <section className="py-20 px-4 max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
          <div>
            <span className="text-[11px] font-bold text-amber-600 uppercase tracking-widest block mb-1">
              INSIDE THE RECOGNITION WORKFLOW
            </span>
            <h2 className="text-2xl sm:text-4xl font-serif font-bold text-slate-900">
              Your recognition journey from nomination to presentation.
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 max-w-md leading-relaxed font-light">
            Your application moves through a structured process: payment confirmation, profile completion, initial eligibility check, verification, and award kit processing.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            {
              num: "01",
              img: "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=800&q=85",
              title: "Nomination Review Desk",
              badge: "Document Verification",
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
              badge: "Gold Trophy & Plaque",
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
              title: "Celebrating Enterprise Achievement",
              badge: "National Felicitation",
              desc: "An enduring physical milestone honoring founders, business leadership, and growing teams."
            }
          ].map((item, idx) => (
            <div 
              key={idx} 
              className="group bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl hover:border-amber-400 flex flex-col cursor-pointer"
            >
              <div className="h-56 w-full overflow-hidden bg-slate-900 relative">
                <img 
                  src={item.img} 
                  alt={item.title} 
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 brightness-95 group-hover:brightness-100" 
                />
                <div className="absolute top-3 left-3 bg-slate-950/80 backdrop-blur-md text-amber-400 text-[10px] font-bold px-2.5 py-1 rounded-md border border-amber-500/30">
                  {item.badge}
                </div>
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between bg-white">
                <div>
                  <span className="text-[10px] font-bold text-amber-600 uppercase tracking-widest block mb-1">STAGE {item.num}</span>
                  <h3 className="text-base font-bold text-slate-900 mb-1.5 group-hover:text-amber-600 transition-colors">{item.title}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed font-light">{item.desc}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 8. AWARD KIT & RECOGNITION PACKAGE SECTION */}
      <section id="award-kit" className="py-20 bg-white border-y border-slate-200 px-4">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          <div className="lg:col-span-5 relative group">
            <div className="h-96 w-full rounded-2xl overflow-hidden shadow-2xl border-2 border-slate-200 bg-slate-950 relative transition-transform duration-500 group-hover:scale-[1.02]">
              <img 
                src="https://images.unsplash.com/photo-1567427017947-545c5f8d16ad?auto=format&fit=crop&w=900&q=85" 
                alt="Award Kit showcase" 
                className="w-full h-full object-cover brightness-95 group-hover:scale-105 transition-transform duration-700" 
              />
              <div className="absolute top-4 right-4 bg-amber-500 text-slate-950 font-black text-center p-3 rounded-full shadow-xl border-2 border-white ring-2 ring-amber-400 z-10 animate-bounce">
                <div className="text-base leading-none">₹3999</div>
                <div className="text-[9px] uppercase font-bold tracking-tighter">OPTIONAL</div>
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent flex items-end p-6">
                <div>
                  <span className="text-amber-400 text-xs font-bold uppercase tracking-widest">COMPLETE PHYSICAL + DIGITAL SET</span>
                  <h4 className="text-white text-lg font-serif font-bold">Custom Laser Trophy & Certificate Frame</h4>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-6">
            <div>
              <span className="text-[11px] font-bold text-amber-600 uppercase tracking-widest block mb-1">
                AWARD KIT & RECOGNITION PACKAGE
              </span>
              <h2 className="text-2xl sm:text-4xl font-serif font-bold text-slate-900 leading-tight">
                Crafted to make your recognition truly meaningful.
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-light mt-3">
                Eligible nominees can opt for the complete recognition package after receiving their eligibility result. This package is separate from the ₹499 nomination fee.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                { icon: Trophy, title: "Trophy / Medal", desc: "Physical recognition asset for office & reception display." },
                { icon: ScrollText, title: "Certificate of Recognition", desc: "Laminated gold-foil credential prepared with verified business name." },
                { icon: BadgeCheck, title: "Digital Winner Badge", desc: "For enterprise website, corporate email signature, and social profiles." },
                { icon: Globe, title: "Online Winner Listing", desc: "Permanent searchable recognition record hosted on the platform portal." },
                { icon: Truck, title: "Packaging & Doorstep Delivery", desc: "Insured, cushioned box dispatch with tracking updates on WhatsApp." },
                { icon: Layers, title: "Social Media Creative", desc: "Branded digital announcements ready for LinkedIn, Instagram and WhatsApp." }
              ].map((item, idx) => (
                <div 
                  key={idx} 
                  className="p-4 bg-slate-50 border border-slate-200 rounded-xl flex items-start gap-3 shadow-xs hover:border-amber-400 hover:bg-white hover:-translate-y-1 hover:shadow-md transition-all duration-300"
                >
                  <div className="p-2.5 rounded-lg bg-amber-500/10 text-amber-600 shrink-0">
                    <item.icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900">{item.title}</h4>
                    <p className="text-[11px] text-slate-500 leading-snug mt-0.5">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-2">
              <button
                onClick={() => scrollToSection("nomination-card")}
                className="bg-[#071329] hover:bg-slate-800 text-white font-bold px-7 py-3.5 rounded-lg text-xs sm:text-sm tracking-wider uppercase transition-all shadow-md active:scale-95 hover:shadow-slate-900/20"
              >
                Begin with ₹499 nomination
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 9. CLEAR & TRANSPARENT PROCESS */}
      <section className="py-20 px-4 max-w-7xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="text-[11px] font-bold text-amber-600 uppercase tracking-widest block mb-1">
            CLEAR AND TRANSPARENT PROCESS
          </span>
          <h2 className="text-2xl sm:text-4xl font-serif font-bold text-slate-900 mb-3">
            Know exactly what happens after you apply.
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 font-light">
            No hidden category selection and no complicated first form. Your journey starts with basic details and secure payment.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          {[
            {
              num: "01",
              title: "Pay ₹499",
              desc: "Submit your name, email and contact number, then complete payment through PayU."
            },
            {
              num: "02",
              title: "Complete profile",
              desc: "Provide your business, shipping, certificate, and trophy name details once payment is complete."
            },
            {
              num: "03",
              title: "Eligibility result",
              desc: "Payment and profile completeness are verified before displaying your eligibility result."
            },
            {
              num: "04",
              title: "Confirm award kit",
              desc: "Eligible nominees can pay ₹3,999 to confirm the complete recognition package."
            },
            {
              num: "05",
              title: "Verification & dispatch",
              desc: "Certificate details are verified before packaging and doorstep dispatch."
            }
          ].map((step, idx) => (
            <div 
              key={idx} 
              className="bg-white border-t-4 border-t-amber-500 border border-slate-200 p-5 rounded-xl shadow-xs flex flex-col justify-between transition-all duration-300 hover:-translate-y-2 hover:shadow-xl hover:border-amber-400 group"
            >
              <div>
                <div className="w-8 h-8 rounded-full bg-[#071329] group-hover:bg-amber-500 group-hover:text-slate-950 text-white flex items-center justify-center font-bold text-xs mb-3 transition-colors">
                  {step.num}
                </div>
                <h3 className="text-sm font-bold text-slate-900 mb-2 group-hover:text-amber-600 transition-colors">{step.title}</h3>
                <p className="text-xs text-slate-600 leading-relaxed font-light">
                  {step.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 10. CAMPAIGN POSTERS CAROUSEL (CLEAN REALISTIC IMAGES) */}
      <section className="py-20 bg-slate-100/70 border-t border-slate-200 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 mb-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <span className="text-[11px] font-bold text-amber-600 uppercase tracking-widest block mb-1">
              CAMPAIGN & BRAND PRESENTATION
            </span>
            <h2 className="text-2xl sm:text-4xl font-serif font-bold text-slate-900 max-w-xl">
              Premium visuals designed to communicate recognition instantly.
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 max-w-md font-light leading-relaxed">
            Selected campaign artwork is displayed as a focused carousel rather than filling the entire website. Creative images, titles and visibility remain manageable from the admin panel.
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
              animation: marquee 28s linear infinite;
            }
            .animate-marquee:hover {
              animation-play-state: paused;
            }
          `}</style>

          <div className="animate-marquee gap-6 py-4">
            {[...carouselPosters, ...carouselPosters].map((card, idx) => (
              <div 
                key={idx} 
                className="w-72 sm:w-80 shrink-0 bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm flex flex-col justify-between transition-all duration-500 hover:-translate-y-3 hover:scale-105 hover:shadow-2xl hover:border-amber-400 group cursor-pointer"
              >
                <div className="h-96 w-full relative overflow-hidden bg-slate-950">
                  <img 
                    src={card.img} 
                    alt={card.title} 
                    className="w-full h-full object-cover brightness-95 group-hover:scale-110 transition-transform duration-700" 
                  />
                  <div className="absolute top-3 right-3 bg-amber-500 text-slate-950 font-black text-[10px] px-2.5 py-1 rounded-md shadow-md">
                    ₹499 NOMINATION
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent flex items-end p-4">
                    <span className="text-[11px] font-medium text-amber-300 drop-shadow">{card.badge}</span>
                  </div>
                </div>
                <div className="p-4 bg-white text-center">
                  <span className="text-[10px] uppercase font-bold text-amber-600 tracking-wider block mb-1">MSME EXCELLENCE 2026</span>
                  <h4 className="text-xs sm:text-sm font-bold text-slate-900 group-hover:text-amber-600 transition-colors">{card.title}</h4>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 11. TRANSPARENT PRICING */}
      <section id="pricing-section" className="py-20 bg-[#071329] text-white px-4">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-14">
            <span className="text-[11px] font-bold text-amber-400 uppercase tracking-widest block mb-1">
              TRANSPARENT PRICING
            </span>
            <h2 className="text-2xl sm:text-4xl font-serif font-bold text-white mb-3">
              Two clearly defined steps.
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 font-light max-w-lg mx-auto">
              The nomination fee and award kit package are completely separate. The award kit is available only after eligibility confirmation.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch">
            <div className="bg-white text-slate-900 rounded-2xl p-8 shadow-xl flex flex-col justify-between relative border-2 border-amber-400 hover:-translate-y-2 hover:shadow-2xl hover:shadow-amber-500/20 transition-all duration-300">
              <div>
                <span className="bg-amber-100 text-amber-800 text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded tracking-wider">
                  STEP 1
                </span>
                <h3 className="text-xl font-bold text-slate-900 mt-3">Nomination & Eligibility Review</h3>
                <div className="text-4xl font-black text-slate-900 mt-2">₹499</div>
                <p className="text-xs text-slate-500 mt-1 mb-6 font-light">
                  Required to submit your nomination and unlock the full business profile.
                </p>

                <ul className="space-y-3 text-xs text-slate-700">
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> Application submission</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> Payment confirmation receipt</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> Comprehensive business profile questionnaire</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> Verification & basic eligibility assessment</li>
                </ul>
              </div>

              <button
                onClick={() => scrollToSection("nomination-card")}
                className="w-full mt-8 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold py-3.5 rounded-lg text-xs uppercase tracking-wider transition-all shadow-md active:scale-95"
              >
                Nominate Now
              </button>
            </div>

            <div className="bg-slate-900/90 text-white border border-slate-700 rounded-2xl p-8 shadow-xl flex flex-col justify-between relative hover:-translate-y-2 hover:shadow-2xl transition-all duration-300">
              <div>
                <span className="bg-slate-800 text-slate-300 text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded tracking-wider">
                  STEP 2 • OPTIONAL
                </span>
                <h3 className="text-xl font-bold text-white mt-3">Award Kit & Recognition Package</h3>
                <div className="text-4xl font-black text-amber-400 mt-2">₹3999</div>
                <p className="text-xs text-slate-400 mt-1 mb-6 font-light">
                  Available upon eligibility confirmation for nominees opting for the complete physical and digital package.
                </p>

                <ul className="space-y-3 text-xs text-slate-300">
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" /> Trophy / bespoke memento plaque</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" /> Official Certificate of Recognition</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" /> High-res digital winner badge & public directory listing</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" /> Secure packaging and insured doorstep delivery</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" /> Social media promotional PR kit</li>
                </ul>
              </div>

              <div className="w-full mt-8 py-3.5 text-center border border-slate-700 rounded-lg text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Available after eligibility
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 12. FAQ ACCORDION SECTION */}
      <section id="faq-section" className="py-20 px-4 max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <span className="text-[11px] font-bold text-amber-600 uppercase tracking-widest block mb-1">
            FREQUENTLY ASKED QUESTIONS
          </span>
          <h2 className="text-2xl sm:text-4xl font-serif font-bold text-slate-900">
            Important details before you nominate.
          </h2>
        </div>

        <div className="space-y-4">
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
            <div key={idx} className="border border-slate-200 bg-white rounded-xl overflow-hidden shadow-xs hover:border-amber-400 transition-colors">
              <button
                onClick={() => toggleFaq(idx)}
                className="w-full text-left px-6 py-4 flex items-center justify-between text-xs sm:text-sm font-bold text-slate-800 hover:text-amber-600 transition-colors"
              >
                <span>{item.q}</span>
                <ChevronDown className={`w-4 h-4 text-slate-500 transition-transform duration-200 ${openFaq === idx ? "rotate-180 text-amber-600" : ""}`} />
              </button>
              {openFaq === idx && (
                <div className="px-6 pb-5 text-xs text-slate-600 leading-relaxed border-t border-slate-100 pt-3 font-light">
                  {item.a}
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="mt-16 bg-[#071329] text-white rounded-2xl p-8 sm:p-10 flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl relative overflow-hidden group hover:shadow-2xl transition-all">
          <div className="space-y-2">
            <span className="text-[10px] font-bold text-amber-400 uppercase tracking-widest block">MSME EXCELLENCE AWARDS 2026</span>
            <h3 className="text-xl sm:text-3xl font-serif font-bold text-white">Your business journey deserves recognition.</h3>
            <p className="text-xs text-slate-300 font-light">Begin with the ₹499 nomination and complete your business profile after secure checkout.</p>
          </div>
          <button
            onClick={() => scrollToSection("nomination-card")}
            className="shrink-0 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-8 py-3.5 rounded-lg text-xs sm:text-sm uppercase tracking-wider transition-all shadow-md active:scale-95 hover:shadow-amber-500/20"
          >
            Nominate Now
          </button>
        </div>
      </section>

      {/* 13. EXACT FOOTER WITH DISCLAIMER */}
      <footer className="bg-[#050e1f] text-slate-400 pt-16 pb-12 px-4 border-t border-slate-800 text-xs">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-slate-800/80">
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 to-amber-200 flex items-center justify-center text-slate-950 font-black text-base shadow">
                MEA
              </div>
              <div>
                <span className="font-extrabold tracking-tight text-white block text-sm uppercase">
                  MSME Excellence Awards 2026
                </span>
                <span className="text-[9px] tracking-wider text-slate-400 block uppercase">
                  INDEPENDENT BUSINESS RECOGNITION PLATFORM
                </span>
              </div>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed font-light max-w-sm">
              Built for MSMEs, entrepreneurs, and growing businesses seeking a premium, transparent recognition experience.
            </p>
          </div>

          <div className="md:col-span-3">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-4">Quick links</h4>
            <ul className="space-y-2.5 text-xs text-slate-400">
              <li><button onClick={() => scrollToSection("nomination-card")} className="hover:text-amber-400 transition-colors">Nominate</button></li>
              <li><button onClick={() => scrollToSection("process-flow")} className="hover:text-amber-400 transition-colors">Process</button></li>
              <li><button onClick={() => scrollToSection("pricing-section")} className="hover:text-amber-400 transition-colors">Pricing</button></li>
              <li><button onClick={() => scrollToSection("faq-section")} className="hover:text-amber-400 transition-colors">FAQ</button></li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-4">Policies</h4>
            <ul className="space-y-2.5 text-xs text-slate-400">
              <li><a href="#" className="hover:text-amber-400 transition-colors">Terms</a></li>
              <li><a href="#" className="hover:text-amber-400 transition-colors">Privacy</a></li>
              <li><a href="#" className="hover:text-amber-400 transition-colors">Refund Policy</a></li>
              <li className="pt-2 text-slate-300 font-mono text-[11px]">worldexcellencecouncil@gmail.com</li>
            </ul>
          </div>
        </div>

        <div className="max-w-7xl mx-auto pt-6 text-[10px] text-slate-500 leading-relaxed font-light">
          This is an independent recognition initiative and is not a government award or government-affiliated scheme. &quot;MSME&quot; is used descriptively for the intended business audience and does not indicate affiliation with any government ministry or portal.
        </div>
      </footer>

      {/* 14. FLOATING SUPPORT BUTTONS */}
      <div className="fixed bottom-6 right-6 flex flex-col gap-2.5 z-50">
        <a
          href="tel:07971900008"
          className="flex items-center gap-2.5 bg-[#059669] hover:bg-emerald-600 text-white px-4 py-2.5 rounded-full shadow-2xl text-xs font-bold transition-all hover:scale-105 active:scale-95"
        >
          <PhoneCall className="w-4 h-4" />
          <span>Call Us: 07971900008</span>
        </a>
        <a
          href="mailto:worldexcellencecouncil@gmail.com"
          className="flex items-center gap-2.5 bg-[#1e293b] hover:bg-slate-800 text-amber-300 border border-slate-700 px-4 py-2.5 rounded-full shadow-2xl text-xs font-bold transition-all hover:scale-105 active:scale-95"
        >
          <Mail className="w-4 h-4 text-amber-400" />
          <span>Email Support</span>
        </a>
      </div>

    </div>
  );
}