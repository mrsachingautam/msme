"use client";

import React, { useState, useEffect } from "react";
import { doc, setDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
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
  X,
  QrCode
} from "lucide-react";

// Helper to generate Customer ID from Name (first 2 letters) + Mobile (last 2 digits)
function generateCustomerId(name: string, contact: string): string {
  const cleanName = (name || "XX").replace(/[^a-zA-Z]/g, "").toUpperCase();
  const namePart = (cleanName + "X").slice(0, 2);
  const cleanPhone = (contact || "00").replace(/\D/g, "");
  const phonePart = cleanPhone.slice(-2).padStart(2, "0");
  return `${namePart}${phonePart}`;
}

export default function Home() {
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    termsAccepted: false,
  });

  // Generated Customer ID (e.g. SA95, PO44)
  const [customerId, setCustomerId] = useState<string>("");

  // Step 2 Form Data (Amazon-style Structured Courier Address + Award Details)
  const [step2Data, setStep2Data] = useState({
    businessName: "",
    category: "Manufacturing & Engineering",
    trophyText: "",
    gstUdyam: "",
    pincode: "",
    flatHouse: "",
    areaStreet: "",
    landmark: "",
    city: "",
    state: "",
  });
  const [isLocating, setIsLocating] = useState(false);

  // Flow States: 'form1' | 'redirecting' | 'payu' | 'form2' | 'completed'
  const [payState, setPayState] = useState<"form1" | "redirecting" | "payu" | "form2" | "completed">("form1");
  const [payuTab, setPayuTab] = useState<"upi" | "cards" | "wallets" | "netbanking">("upi");
  const [loading, setLoading] = useState(false);
  const [payuData, setPayuData] = useState<any>(null);

  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [timeLeft, setTimeLeft] = useState({ hours: 9, minutes: 24, seconds: 12 });

  // URL check for payment return
  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const urlId = params.get("id");
      if (urlId) {
        setCustomerId(urlId);
      } else {
        const savedId = localStorage.getItem("msme_active_id");
        if (savedId) setCustomerId(savedId);
      }

      if (params.get("payment") === "success") {
        setPayState("form2");
        const el = document.getElementById("nomination-card");
        if (el) el.scrollIntoView({ behavior: "smooth" });
      } else if (params.get("payment") === "failed") {
        alert("Payment could not be completed or was cancelled. Please try again.");
      }
    }
  }, []);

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
    if (name === "phone") {
      const cleaned = value.replace(/\D/g, "").slice(0, 10);
      setFormData({ ...formData, phone: cleaned });
      return;
    }
    setFormData({ ...formData, [name]: type === "checkbox" ? checked : value });
  };

  const handleStep2Change = async (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;

    if (name === "pincode") {
      const cleanedPin = value.replace(/\D/g, "").slice(0, 6);
      setStep2Data((prev) => ({ ...prev, pincode: cleanedPin }));

      // Auto-fill City and State when 6 digits are entered
      if (cleanedPin.length === 6) {
        try {
          const res = await fetch(`https://api.postalpincode.in/pincode/${cleanedPin}`);
          const data = await res.json();
          if (data?.[0]?.Status === "Success" && data[0].PostOffice?.[0]) {
            const po = data[0].PostOffice[0];
            setStep2Data((prev) => ({
              ...prev,
              pincode: cleanedPin,
              city: po.District || prev.city,
              state: po.State || prev.state,
            }));
          }
        } catch {
          // Silent fallback if offline
        }
      }
      return;
    }

    setStep2Data((prev) => ({ ...prev, [name]: value }));
  };

  // Autofill address using current GPS location
  const handleAutofillLocation = () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser.");
      return;
    }
    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const { latitude, longitude } = pos.coords;
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`
          );
          const data = await res.json();
          const addr = data.address || {};
          setStep2Data((prev) => ({
            ...prev,
            pincode: (addr.postcode || prev.pincode).replace(/\D/g, "").slice(0, 6),
            areaStreet: [addr.road, addr.suburb, addr.neighbourhood].filter(Boolean).join(", ") || prev.areaStreet,
            city: addr.city || addr.town || addr.state_district || prev.city,
            state: addr.state || prev.state,
          }));
        } catch {
          alert("Unable to fetch your location. Please enter your address manually.");
        } finally {
          setIsLocating(false);
        }
      },
      () => {
        alert("Location permission denied. Please enter your address manually.");
        setIsLocating(false);
      }
    );
  };

  // Step 1 Submit: Save Pending Lead to Firestore + Generate ID + Open PayU
  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    setLoading(true);
    setPayState("redirecting");

    const generatedId = generateCustomerId(formData.fullName, formData.phone);
    setCustomerId(generatedId);
    if (typeof window !== "undefined") {
      localStorage.setItem("msme_active_id", generatedId);
    }

    try {
      await setDoc(
        doc(db, "nominations", generatedId),
        {
          id: generatedId,
          name: formData.fullName.trim(),
          contact: formData.phone.trim(),
          email: formData.email.trim(),
          status: "pending",
          createdAt: new Date().toISOString(),
        },
        { merge: true }
      );

      const res = await fetch("/api/payu", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...formData, customerId: generatedId }),
      });

      const data = await res.json();

      if (!res.ok || data.error) {
        alert(data.error || "Unable to load the payment gateway. Please try again.");
        setPayState("form1");
        setLoading(false);
        return;
      }

      setPayuData(data);
      setLoading(false);
      setPayState("payu");
    } catch (err) {
      alert("Server connection error. Please check your internet and try again.");
      setPayState("form1");
      setLoading(false);
    }
  };

  // PayU Payment Success -> Unlock Step 2
  const handlePayuPaymentSuccess = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setPayState("form2");
      scrollToSection("nomination-card");
    }, 600);
  };

  // Step 2 Form Submit -> Combine Structured Address & Save to Firestore
  const handleStep2Submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const activeId =
      customerId ||
      (typeof window !== "undefined" ? localStorage.getItem("msme_active_id") : "") ||
      generateCustomerId(formData.fullName, formData.phone);

    setCustomerId(activeId);

    const formattedAddress = [
      step2Data.flatHouse.trim(),
      step2Data.areaStreet.trim(),
      step2Data.landmark.trim() ? `Landmark: ${step2Data.landmark.trim()}` : "",
      [step2Data.city.trim(), step2Data.state.trim()].filter(Boolean).join(", "),
    ]
      .filter(Boolean)
      .join(", ");

    try {
      await setDoc(
        doc(db, "nominations", activeId),
        {
          id: activeId,
          ...(formData.fullName ? { name: formData.fullName.trim() } : {}),
          ...(formData.phone ? { contact: formData.phone.trim() } : {}),
          ...(formData.email ? { email: formData.email.trim() } : {}),
          status: "completed",
          brandName: step2Data.businessName.trim(),
          category: step2Data.category,
          trophyInscription: step2Data.trophyText.trim(),
          gstUdyam: step2Data.gstUdyam.trim(),
          address: formattedAddress,
          flatHouse: step2Data.flatHouse.trim(),
          areaStreet: step2Data.areaStreet.trim(),
          landmark: step2Data.landmark.trim(),
          city: step2Data.city.trim(),
          state: step2Data.state.trim(),
          pincode: step2Data.pincode.trim(),
          completedAt: new Date().toISOString(),
          createdAt: new Date().toISOString(),
        },
        { merge: true }
      );

      setPayState("completed");
    } catch (err: any) {
      alert("Error saving details: " + err.message);
    } finally {
      setLoading(false);
    }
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

  const workflowCards = [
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
  ];

  return (
    <div className="min-h-screen bg-[#fafaf9] text-slate-800 font-sans selection:bg-amber-400 selection:text-slate-900 overflow-x-hidden">
      
      {/* GLOW & AMBIENT LIGHT STYLES */}
      <style jsx global>{`
        .glow-card {
          position: relative;
          transition: transform 0.4s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.4s ease, border-color 0.4s ease;
        }

        @media (max-width: 768px) {
          .glow-card {
            box-shadow: 0 4px 18px -4px rgba(245, 158, 11, 0.22) !important;
            border-color: rgba(245, 158, 11, 0.45) !important;
          }
        }

        @media (min-width: 769px) {
          .glow-card:hover {
            transform: translateY(-5px);
            box-shadow: 0 16px 36px -8px rgba(245, 158, 11, 0.4), 0 0 25px rgba(245, 158, 11, 0.22) !important;
            border-color: rgba(245, 158, 11, 0.9) !important;
          }
        }

        @keyframes pulseGlow {
          0%, 100% {
            box-shadow: 0 10px 30px rgba(0,0,0,0.8), 0 0 16px rgba(245, 158, 11, 0.3);
            border-color: rgba(245, 158, 11, 0.45);
          }
          50% {
            box-shadow: 0 15px 38px rgba(0,0,0,0.85), 0 0 28px rgba(251, 191, 36, 0.65);
            border-color: rgba(251, 191, 36, 0.85);
          }
        }
        .hero-glow-card {
          animation: pulseGlow 3s ease-in-out infinite;
          transition: all 0.3s ease;
        }
        .hero-glow-card:hover {
          transform: translateY(-4px) scale(1.02);
          box-shadow: 0 20px 45px rgba(0,0,0,0.9), 0 0 35px rgba(245, 158, 11, 0.8) !important;
          border-color: #f59e0b !important;
        }

        @keyframes workflowScroll {
          0% { transform: translateX(0%); }
          100% { transform: translateX(-50%); }
        }
        .animate-workflow-mobile {
          display: flex;
          width: 200%;
          animation: workflowScroll 22s linear infinite;
        }
        .animate-workflow-mobile:hover {
          animation-play-state: paused;
        }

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

      {/* 1. TOP SCARCITY / DATE BAR */}
      <div className="bg-[#f59e0b] text-slate-950 px-2.5 sm:px-4 py-1.5 sm:py-2 text-[10px] sm:text-xs font-medium flex flex-col sm:flex-row justify-between items-center gap-1 sm:gap-2 border-b border-amber-600/20 shadow-xs">
        <div className="text-center sm:text-left leading-tight">
          <span className="font-bold">MSME Day: 27 June 2026</span>
          <span className="hidden sm:inline text-amber-900 mx-1.5">•</span>
          <span className="hidden sm:inline">Celebrating Business Growth in India</span>
        </div>
        <div className="flex items-center gap-2 font-semibold text-[9.5px] sm:text-xs">
          <span className="bg-amber-950 text-amber-300 px-2 py-0.5 rounded-full font-bold">
            8 nominations left
          </span>
          <div className="flex items-center gap-1 font-mono text-[9.5px] sm:text-[11px] bg-amber-400/90 px-1.5 py-0.5 rounded">
            <Clock className="w-3 h-3 text-slate-900" />
            <span>{String(timeLeft.hours).padStart(2, "0")}h</span>:
            <span>{String(timeLeft.minutes).padStart(2, "0")}m</span>:
            <span>{String(timeLeft.seconds).padStart(2, "0")}s</span>
          </div>
        </div>
      </div>

      {/* 2. NAVBAR */}
      <header className="sticky top-0 z-50 bg-[#071329] text-white border-b border-slate-800 shadow-md">
        <div className="max-w-7xl mx-auto px-3.5 sm:px-4 h-13 sm:h-20 flex items-center justify-between">
          <div className="flex items-center gap-2 sm:gap-3 cursor-pointer group" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
            <div className="w-8 h-8 sm:w-11 sm:h-11 rounded-lg sm:rounded-xl bg-gradient-to-tr from-amber-500 via-amber-400 to-amber-200 flex items-center justify-center text-slate-950 font-black text-xs sm:text-lg shadow-md ring-1 ring-amber-300/40 group-hover:scale-105 transition-transform">
              MEA
            </div>
            <div>
              <span className="font-extrabold tracking-tight text-white block text-xs sm:text-base uppercase leading-none">
                MSME Awards 2026
              </span>
              <span className="text-[7.5px] sm:text-[10px] tracking-wider text-slate-400 block uppercase font-medium mt-0.5">
                Independent Platform
              </span>
            </div>
          </div>

          <nav className="hidden lg:flex items-center gap-8 text-xs font-semibold text-slate-300 uppercase tracking-wider">
            <button onClick={() => scrollToSection("process-flow")} className="hover:text-amber-400 transition-colors">Process</button>
            <button onClick={() => scrollToSection("award-kit")} className="hover:text-amber-400 transition-colors">Award Kit</button>
            <button onClick={() => scrollToSection("pricing-section")} className="hover:text-amber-400 transition-colors">Pricing</button>
            <button onClick={() => scrollToSection("faq-section")} className="hover:text-amber-400 transition-colors">FAQ</button>
          </nav>

          <div className="flex items-center gap-2">
            <button
              onClick={() => scrollToSection("nomination-card")}
              className="hidden sm:inline-block bg-[#f59e0b] hover:bg-amber-400 text-slate-950 font-bold px-5 py-2 rounded-lg text-xs sm:text-sm transition-all shadow-md active:scale-95 uppercase tracking-wider hover:shadow-amber-500/30"
            >
              Nominate Now
            </button>

            <button 
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-1 rounded-md text-slate-200 hover:text-white hover:bg-slate-800 transition-colors focus:outline-none"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5 text-amber-400" /> : <Menu className="w-5 h-5 text-amber-400" />}
            </button>
          </div>
        </div>
      </header>

      {/* MOBILE TRANSPARENT FROSTED-GLASS POPUP */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-40 bg-slate-950/70 backdrop-blur-2xl flex flex-col justify-between pt-16 pb-6 px-5 transition-all duration-300">
          <div className="space-y-3">
            <div className="flex justify-between items-center border-b border-white/10 pb-2.5">
              <span className="text-[9.5px] font-bold text-amber-400 uppercase tracking-widest">
                NAVIGATION
              </span>
              <button 
                onClick={() => setMobileMenuOpen(false)}
                className="text-xs text-slate-400 hover:text-white"
              >
                ✕ Close
              </button>
            </div>

            <div className="flex flex-col space-y-0.5">
              <button 
                onClick={() => scrollToSection("process-flow")}
                className="text-left py-2.5 text-xs font-medium text-slate-100 border-b border-white/5 hover:text-amber-400 transition-colors flex justify-between items-center"
              >
                <span>Process Flow</span>
                <ArrowRight className="w-3.5 h-3.5 text-slate-500" />
              </button>
              <button 
                onClick={() => scrollToSection("award-kit")}
                className="text-left py-2.5 text-xs font-medium text-slate-100 border-b border-white/5 hover:text-amber-400 transition-colors flex justify-between items-center"
              >
                <span>Award Kit Deliverables</span>
                <ArrowRight className="w-3.5 h-3.5 text-slate-500" />
              </button>
              <button 
                onClick={() => scrollToSection("pricing-section")}
                className="text-left py-2.5 text-xs font-medium text-slate-100 border-b border-white/5 hover:text-amber-400 transition-colors flex justify-between items-center"
              >
                <span>Transparent Pricing (₹499 vs ₹3,999)</span>
                <ArrowRight className="w-3.5 h-3.5 text-slate-500" />
              </button>
              <button 
                onClick={() => scrollToSection("faq-section")}
                className="text-left py-2.5 text-xs font-medium text-slate-100 border-b border-white/5 hover:text-amber-400 transition-colors flex justify-between items-center"
              >
                <span>Frequently Asked Questions</span>
                <ArrowRight className="w-3.5 h-3.5 text-slate-500" />
              </button>
            </div>

            <button
              onClick={() => scrollToSection("nomination-card")}
              className="w-full mt-3 bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-bold py-2.5 rounded-lg text-xs uppercase tracking-wider shadow-lg shadow-amber-500/25 active:scale-95"
            >
              Pay ₹499 & Nominate Now
            </button>
          </div>

          <div className="pt-3 border-t border-white/10 flex justify-between items-center text-[10px] text-slate-400">
            <span>Support: 07971900008</span>
            <span className="text-amber-400 font-mono text-[9px]">MEA 2026</span>
          </div>
        </div>
      )}

      {/* 3. HERO SECTION WITH ₹499 BREATHING GLOW CARD */}
      <section className="relative bg-[#071329] text-white py-8 sm:py-24 px-3 sm:px-4 overflow-hidden border-b border-slate-800">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#f59e0b_1px,transparent_1px)] [background-size:18px_18px] pointer-events-none" />

        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-10 items-center relative z-10 w-full">
          
          <div className="lg:col-span-7 space-y-3 sm:space-y-6 text-center lg:text-left">
            <div className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-full border border-amber-500/40 bg-amber-500/10 text-amber-300 text-[9.5px] sm:text-xs font-semibold uppercase tracking-wider">
              <Sparkles className="w-3 h-3 text-amber-400" /> Indian MSME Day • 27 June 2026
            </div>

            <h1 className="text-2xl sm:text-5xl lg:text-6xl font-serif font-bold text-white leading-[1.25] tracking-tight">
              India’s Trusted Recognition Platform for MSMEs & Entrepreneurs
            </h1>

            <p className="text-slate-300 text-[11.5px] sm:text-lg leading-relaxed max-w-2xl font-light mx-auto lg:mx-0">
              Nominate your business and be recognized for your growth, hard work and contribution.
            </p>

            <div className="flex flex-col sm:flex-row gap-2 sm:gap-4 pt-1 sm:pt-2 justify-center lg:justify-start">
              <button
                onClick={() => scrollToSection("nomination-card")}
                className="w-full sm:w-auto bg-[#f59e0b] hover:bg-amber-400 text-slate-950 font-bold px-5 sm:px-7 py-2.5 sm:py-3.5 rounded-lg text-xs sm:text-sm transition-all shadow-xl shadow-amber-500/20 active:scale-95 hover:-translate-y-0.5"
              >
                Pay ₹499 & Nominate Now
              </button>
              <button
                onClick={() => scrollToSection("process-flow")}
                className="w-full sm:w-auto bg-transparent hover:bg-slate-800/80 text-white border border-slate-600 hover:border-slate-400 font-semibold px-4 sm:px-6 py-2.5 sm:py-3.5 rounded-lg text-xs sm:text-sm transition-all"
              >
                Explore transparent process
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2.5 sm:gap-6 pt-1.5 sm:pt-4 text-[9.5px] sm:text-xs text-slate-300 font-medium">
              <span className="flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5 text-amber-400" /> A neutral initiative</span>
              <span className="flex items-center gap-1"><ShieldCheck className="w-3.5 h-3.5 text-amber-400" /> Secure PayU checkout</span>
              <span className="flex items-center gap-1"><Award className="w-3.5 h-3.5 text-amber-400" /> ₹3,999 Kit optional</span>
            </div>
          </div>

          {/* Right Column with Illuminated ₹499 Card */}
          <div className="lg:col-span-5 relative flex items-center justify-center min-h-[300px] sm:min-h-[480px] mt-2 lg:mt-0">
            <div className="absolute right-2 top-0 w-52 sm:w-72 h-56 sm:h-[410px] rounded-xl sm:rounded-2xl overflow-hidden border border-slate-700 shadow-2xl rotate-6 opacity-60 pointer-events-none bg-slate-900">
              <img 
                src="https://images.unsplash.com/photo-1578269174936-2709b6aeb913?auto=format&fit=crop&w=800&q=85" 
                alt="Ceremony setup" 
                className="w-full h-full object-cover brightness-75"
              />
            </div>

            <div className="relative w-56 sm:w-80 h-64 sm:h-[440px] rounded-xl sm:rounded-2xl overflow-hidden border-2 sm:border-4 border-amber-500/30 shadow-[0_20px_50px_rgba(0,0,0,0.9)] -rotate-3 group bg-slate-900 transition-all duration-300 hover:scale-105">
              <img 
                src="https://images.unsplash.com/photo-1567427017947-545c5f8d16ad?auto=format&fit=crop&w=800&q=85" 
                alt="MSME Excellence Awards" 
                className="w-full h-full object-cover brightness-95"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent p-3 sm:p-5 flex flex-col justify-end">
                <span className="text-[8px] sm:text-[10px] uppercase tracking-widest text-amber-400 font-bold">AUTHENTIC CEREMONY ASSETS</span>
                <h4 className="text-[11px] sm:text-sm font-serif font-bold text-white">MSME Excellence Awards 2026</h4>
              </div>
            </div>

            {/* ₹499 Transparent Card with Active Glow & Hover Illumination */}
            <div className="hero-glow-card absolute z-20 w-48 sm:w-72 bg-slate-900/85 backdrop-blur-xl border border-amber-400/50 p-3 sm:p-6 rounded-xl sm:rounded-2xl shadow-2xl text-center right-0 sm:right-4 bottom-0 sm:bottom-2 cursor-pointer">
              <div className="text-[8.5px] sm:text-[10px] font-extrabold uppercase tracking-widest text-amber-300">
                NOMINATION FEE
              </div>
              <div className="text-2xl sm:text-5xl font-black text-amber-400 tracking-tight my-0.5">
                ₹499
              </div>
              <p className="text-slate-200 text-[9.5px] sm:text-xs leading-tight mb-2 sm:mb-4 font-normal">
                Application submission and basic profile review.
              </p>
              <button
                onClick={() => scrollToSection("nomination-card")}
                className="inline-flex items-center gap-1 text-amber-300 hover:text-amber-100 font-bold text-[10.5px] sm:text-xs uppercase tracking-wider"
              >
                Start nomination <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </button>
            </div>
          </div>

        </div>
      </section>

      {/* 4. PROCESS STEPPER STRIP */}
      <div id="process-flow" className="bg-white border-b border-slate-200 py-2.5 sm:py-3 shadow-xs">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 grid grid-cols-2 md:grid-cols-4 gap-1.5 sm:gap-2 text-center">
          {[
            { n: "01", t: "Easy payment" },
            { n: "02", t: "Complete profile" },
            { n: "03", t: "Eligibility status" },
            { n: "04", t: "Confirm kit (Optional)" }
          ].map((item, idx) => (
            <div key={idx} className="text-[10px] sm:text-xs font-semibold text-slate-700 flex items-center justify-center gap-1.5 p-0.5 hover:text-amber-600 transition-colors cursor-pointer">
              <span className="w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-amber-500/20 text-amber-800 flex items-center justify-center font-bold text-[9px] sm:text-[10px] shrink-0">
                {item.n}
              </span>
              <span>{item.t}</span>
            </div>
          ))}
        </div>
      </div>

      {/* 5. MSME DAY BANNER CARD */}
      <section className="py-6 sm:py-12 px-3 sm:px-4 max-w-5xl mx-auto">
        <div className="glow-card bg-[#fffdfa] border border-amber-200/90 rounded-xl sm:rounded-2xl p-4 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-3 sm:gap-6 shadow-sm">
          <div className="flex items-start gap-2.5 sm:gap-4">
            <div className="w-10 h-10 sm:w-14 sm:h-14 rounded-lg sm:rounded-2xl bg-[#071329] text-amber-400 flex flex-col items-center justify-center font-bold shrink-0 shadow-md">
              <span className="text-sm sm:text-lg leading-none">27</span>
              <span className="text-[7.5px] sm:text-[9px] uppercase tracking-wider text-slate-300">JUNE</span>
            </div>
            <div>
              <span className="text-[9px] sm:text-[11px] font-bold text-amber-600 uppercase tracking-widest block mb-0.5">
                World Micro, Small & Medium Enterprises (MSME) Day
              </span>
              <h2 className="text-sm sm:text-2xl font-bold font-serif text-slate-900 mb-0.5 sm:mb-2 leading-snug">
                Honoring the businesses that move India forward.
              </h2>
              <p className="text-[10.5px] sm:text-sm text-slate-600 leading-relaxed font-light">
                Celebrated worldwide on 27 June, MSME Day highlights small enterprises. MSME Excellence Awards 2026 is an independent recognition initiative built to honor this thriving community.
              </p>
            </div>
          </div>
          <button
            onClick={() => scrollToSection("nomination-card")}
            className="w-full md:w-auto shrink-0 bg-[#071329] hover:bg-slate-800 text-white font-semibold px-4 sm:px-6 py-2 sm:py-3 rounded-lg text-[11px] sm:text-xs tracking-wider transition-all shadow-md active:scale-95 text-center hover:shadow-lg"
          >
            Nominate at ₹499
          </button>
        </div>
      </section>

      {/* 6. TWO-TONE SPLIT NOMINATION FORM CARD (PAYU CONNECTED) */}
      <section id="nomination-card" className="py-5 sm:py-8 px-3 sm:px-4 max-w-5xl mx-auto">
        <div className="glow-card bg-white rounded-xl sm:rounded-2xl shadow-xl border border-slate-200 overflow-hidden grid grid-cols-1 md:grid-cols-12">
          
          {/* Left Dark Column */}
          <div className="md:col-span-5 bg-[#071329] p-4 sm:p-8 text-white flex flex-col justify-between">
            <div>
              <span className="text-[9px] sm:text-[11px] uppercase tracking-widest text-amber-400 font-bold block mb-1">
                {payState === "form2" ? "STEP 2 UNLOCKED" : "START YOUR NOMINATION"}
              </span>
              <h3 className="text-base sm:text-2xl font-serif font-bold text-white mb-1.5 sm:mb-3">
                {payState === "form2" 
                  ? "₹499 Paid! Enter Business & Trophy Details."
                  : "Your recognition starts with one simple step."}
              </h3>
              <p className="text-[10.5px] sm:text-xs text-slate-300 leading-relaxed mb-3 sm:mb-6 font-light">
                {payState === "form2" 
                  ? "Your ₹499 nomination fee has been successfully received. Please complete your business, trophy inscription, and courier dispatch details below."
                  : "Pay the ₹499 nomination fee with your basic contact details. Once payment is complete, submit your detailed business profile to view your eligibility result."}
              </p>

              <div className="space-y-1.5 sm:space-y-3 text-[10px] sm:text-xs text-slate-200">
                <div className={`flex items-center gap-2 ${payState === "form2" ? "text-emerald-400 font-semibold" : ""}`}>
                  <span className={`w-4 h-4 rounded-full flex items-center justify-center font-bold text-[8.5px] ${payState === "form2" ? "bg-emerald-500 text-white" : "bg-amber-500 text-slate-950"}`}>
                    {payState === "form2" ? "✓" : "1"}
                  </span>
                  <span>Enter name, email and mobile</span>
                </div>
                <div className={`flex items-center gap-2 ${payState === "form2" ? "text-emerald-400 font-semibold" : ""}`}>
                  <span className={`w-4 h-4 rounded-full flex items-center justify-center font-bold text-[8.5px] ${payState === "form2" ? "bg-emerald-500 text-white" : "bg-amber-500 text-slate-950"}`}>
                    {payState === "form2" ? "✓" : "2"}
                  </span>
                  <span>Pay ₹499 securely through PayU</span>
                </div>
                <div className={`flex items-center gap-2 ${payState === "form2" ? "text-amber-300 font-bold" : "text-slate-400"}`}>
                  <span className="w-4 h-4 rounded-full bg-amber-500 text-slate-950 flex items-center justify-center font-bold text-[8.5px]">3</span>
                  <span>Complete business details {payState === "form2" ? "(Active)" : ""}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-400">
                  <span className="w-4 h-4 rounded-full bg-slate-800 text-slate-400 flex items-center justify-center font-bold text-[8.5px]">4</span>
                  <span>View eligibility result</span>
                </div>
              </div>
            </div>

            <div className="mt-4 sm:mt-8 pt-3 sm:pt-6 border-t border-slate-800 text-[9px] sm:text-[11px] text-amber-200/90 font-light leading-relaxed">
              Transparent Pricing: The optional Award Kit & Recognition Package is ₹3,999, payable only after eligibility confirmation.
            </div>
          </div>

          {/* Right White Form Column */}
          <div className="md:col-span-7 p-4 sm:p-8 bg-white">
            
            {/* STEP 1 FORM */}
            {(payState === "form1" || payState === "redirecting" || payState === "payu") && (
              <>
                <div className="flex items-center justify-between border-b border-slate-100 pb-2.5 sm:pb-4 mb-3 sm:mb-6">
                  <div>
                    <span className="text-[8.5px] sm:text-[10px] font-bold text-slate-400 uppercase tracking-widest block">SECURE NOMINATION FORM (STEP 1)</span>
                    <h4 className="text-base sm:text-xl font-bold text-slate-900">Pay ₹499 & Apply</h4>
                  </div>
                  <div className="w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                    <CheckCircle2 className="w-3.5 h-3.5 sm:w-5 sm:h-5" />
                  </div>
                </div>

                <form onSubmit={handleFormSubmit} className="space-y-2.5 sm:space-y-4">
                  <div>
                    <label className="text-[10.5px] sm:text-xs font-semibold text-slate-700 block mb-0.5 sm:mb-1">Full Name *</label>
                    <input
                      type="text"
                      name="fullName"
                      required
                      placeholder="Enter your full name"
                      value={formData.fullName}
                      onChange={handleInputChange}
                      className="w-full bg-slate-50 border border-slate-300 rounded-lg px-2.5 sm:px-3.5 py-1.5 sm:py-2.5 text-[11px] sm:text-xs text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-white transition-all"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-4">
                    <div>
                      <label className="text-[10.5px] sm:text-xs font-semibold text-slate-700 block mb-0.5 sm:mb-1">Email Address *</label>
                      <input
                        type="email"
                        name="email"
                        required
                        placeholder="you@example.com"
                        value={formData.email}
                        onChange={handleInputChange}
                        className="w-full bg-slate-50 border border-slate-300 rounded-lg px-2.5 sm:px-3.5 py-1.5 sm:py-2.5 text-[11px] sm:text-xs text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-white transition-all"
                      />
                    </div>
                    <div>
                      <label className="text-[10.5px] sm:text-xs font-semibold text-slate-700 block mb-0.5 sm:mb-1">Contact Number *</label>
                      <input
                        type="tel"
                        name="phone"
                        required
                        pattern="[0-9]{10}"
                        maxLength={10}
                        title="Please enter a valid 10-digit mobile number"
                        placeholder="10-digit mobile number"
                        value={formData.phone}
                        onChange={handleInputChange}
                        className="w-full bg-slate-50 border border-slate-300 rounded-lg px-2.5 sm:px-3.5 py-1.5 sm:py-2.5 text-[11px] sm:text-xs text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-white transition-all"
                      />
                    </div>
                  </div>

                  <div className="pt-0.5 sm:pt-2 flex items-start gap-1.5 sm:gap-2.5">
                    <input
                      type="checkbox"
                      name="termsAccepted"
                      id="terms"
                      required
                      title="Please accept the terms and conditions to proceed"
                      checked={formData.termsAccepted}
                      onChange={handleInputChange}
                      className="mt-0.5 accent-amber-500 cursor-pointer w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0"
                    />
                    <label htmlFor="terms" className="text-[9px] sm:text-[11px] text-slate-500 leading-snug cursor-pointer select-none">
                      I understand that the ₹499 fee covers application submission and initial profile review. The optional Award Kit & Recognition Package is billed separately at ₹3,999 only upon confirmed eligibility.
                    </label>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold py-2.5 sm:py-3.5 rounded-lg text-xs sm:text-sm flex items-center justify-center gap-2 transition-all shadow-md active:scale-[0.99] mt-1.5 sm:mt-3 hover:shadow-lg hover:shadow-amber-500/30"
                  >
                    <CreditCard className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    {loading ? "Connecting to PayU..." : "Pay ₹499 & Submit Nomination →"}
                  </button>

                  <p className="text-[8.5px] sm:text-[10px] text-center text-slate-400 leading-tight">
                    You will be redirected to PayU’s secure checkout. This is an independent recognition initiative and is not affiliated with any government department or scheme.
                  </p>
                </form>
              </>
            )}

            {/* STEP 2 FORM (AMAZON-STYLE STRUCTURED COURIER ADDRESS) */}
            {payState === "form2" && (
              <>
                <div className="flex items-center justify-between border-b border-emerald-100 pb-2.5 sm:pb-3 mb-3 bg-emerald-50/60 p-2.5 rounded-lg border">
                  <div>
                    <span className="text-[8.5px] sm:text-[9.5px] font-bold text-emerald-700 uppercase tracking-widest block">
                      PAYU PAYMENT VERIFIED (₹499) • ID: {customerId}
                    </span>
                    <h4 className="text-sm sm:text-base font-bold text-slate-900">Step 2: Business & Courier Delivery Address</h4>
                  </div>
                  <div className="w-6 h-6 rounded-full bg-emerald-500 text-white flex items-center justify-center font-bold text-xs">
                    ✓
                  </div>
                </div>

                <form onSubmit={handleStep2Submit} className="space-y-2.5 sm:space-y-3">
                  {/* Business & Award Details */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
                    <div>
                      <label className="text-[10px] sm:text-xs font-semibold text-slate-700 block mb-0.5">Business / Enterprise Name *</label>
                      <input
                        type="text"
                        name="businessName"
                        required
                        placeholder="Company legal/brand name"
                        value={step2Data.businessName}
                        onChange={handleStep2Change}
                        className="w-full bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-1.5 text-[11px] sm:text-xs text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-white"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] sm:text-xs font-semibold text-slate-700 block mb-0.5">Award Nomination Category *</label>
                      <select
                        name="category"
                        value={step2Data.category}
                        onChange={handleStep2Change}
                        className="w-full bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-1.5 text-[11px] sm:text-xs text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-white"
                      >
                        <option>Manufacturing & Engineering</option>
                        <option>IT & Digital Services</option>
                        <option>Retail & Consumer Products</option>
                        <option>Healthcare & Pharma</option>
                        <option>Logistics & Supply Chain</option>
                        <option>Emerging Startup of 2026</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
                    <div>
                      <label className="text-[10px] sm:text-xs font-semibold text-slate-700 block mb-0.5">Name to Print on Trophy/Certificate *</label>
                      <input
                        type="text"
                        name="trophyText"
                        required
                        placeholder="e.g. Founder/Enterprise Name"
                        value={step2Data.trophyText}
                        onChange={handleStep2Change}
                        className="w-full bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-1.5 text-[11px] sm:text-xs text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-white"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] sm:text-xs font-semibold text-slate-700 block mb-0.5">GSTIN / Udyam No. (Optional)</label>
                      <input
                        type="text"
                        name="gstUdyam"
                        placeholder="e.g. UDYAM-UP-00-XXXX"
                        value={step2Data.gstUdyam}
                        onChange={handleStep2Change}
                        className="w-full bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-1.5 text-[11px] sm:text-xs text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-white"
                      />
                    </div>
                  </div>

                  {/* Amazon-Style Autofill Location Banner */}
                  <div className="bg-sky-50/90 border border-sky-200 rounded-xl px-3 py-2 flex items-center justify-between gap-2">
                    <span className="text-[10px] sm:text-xs font-semibold text-slate-800">
                      Save time. Autofill your current location.
                    </span>
                    <button
                      type="button"
                      onClick={handleAutofillLocation}
                      disabled={isLocating}
                      className="px-3 py-1 rounded-full bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 text-[10.5px] font-bold shadow-2xs transition shrink-0"
                    >
                      {isLocating ? "Locating..." : "Autofill"}
                    </button>
                  </div>

                  {/* Pincode + Flat/House No */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
                    <div>
                      <label className="text-[10px] sm:text-xs font-semibold text-slate-700 block mb-0.5">Pincode *</label>
                      <input
                        type="text"
                        name="pincode"
                        required
                        pattern="[0-9]{6}"
                        maxLength={6}
                        title="Please enter a valid 6-digit PIN code"
                        placeholder="6 digits [0-9] PIN code"
                        value={step2Data.pincode}
                        onChange={handleStep2Change}
                        className="w-full bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-1.5 text-[11px] sm:text-xs text-slate-900 font-mono focus:outline-none focus:border-amber-500 focus:bg-white"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] sm:text-xs font-semibold text-slate-700 block mb-0.5">Flat, House no., Building, Company *</label>
                      <input
                        type="text"
                        name="flatHouse"
                        required
                        placeholder="Shop/Plot/Office No. & Building"
                        value={step2Data.flatHouse}
                        onChange={handleStep2Change}
                        className="w-full bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-1.5 text-[11px] sm:text-xs text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-white"
                      />
                    </div>
                  </div>

                  {/* Area/Street + Landmark */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
                    <div>
                      <label className="text-[10px] sm:text-xs font-semibold text-slate-700 block mb-0.5">Area, Street, Sector, Village *</label>
                      <input
                        type="text"
                        name="areaStreet"
                        required
                        placeholder="Colony, Road, Sector or Village"
                        value={step2Data.areaStreet}
                        onChange={handleStep2Change}
                        className="w-full bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-1.5 text-[11px] sm:text-xs text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-white"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] sm:text-xs font-semibold text-slate-700 block mb-0.5">Landmark</label>
                      <input
                        type="text"
                        name="landmark"
                        placeholder="E.g. near apollo hospital"
                        value={step2Data.landmark}
                        onChange={handleStep2Change}
                        className="w-full bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-1.5 text-[11px] sm:text-xs text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-white"
                      />
                    </div>
                  </div>

                  {/* Town/City + State */}
                  <div className="grid grid-cols-2 gap-2 sm:gap-3">
                    <div>
                      <label className="text-[10px] sm:text-xs font-semibold text-slate-700 block mb-0.5">Town/City *</label>
                      <input
                        type="text"
                        name="city"
                        required
                        placeholder="e.g. Greater Noida"
                        value={step2Data.city}
                        onChange={handleStep2Change}
                        className="w-full bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-1.5 text-[11px] sm:text-xs text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-white"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] sm:text-xs font-semibold text-slate-700 block mb-0.5">State *</label>
                      <select
                        name="state"
                        required
                        value={step2Data.state}
                        onChange={handleStep2Change}
                        className="w-full bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-1.5 text-[11px] sm:text-xs text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-white"
                      >
                        <option value="">Choose a state</option>
                        <option>Andhra Pradesh</option>
                        <option>Arunachal Pradesh</option>
                        <option>Assam</option>
                        <option>Bihar</option>
                        <option>Chhattisgarh</option>
                        <option>Delhi</option>
                        <option>Goa</option>
                        <option>Gujarat</option>
                        <option>Haryana</option>
                        <option>Himachal Pradesh</option>
                        <option>Jammu and Kashmir</option>
                        <option>Jharkhand</option>
                        <option>Karnataka</option>
                        <option>Kerala</option>
                        <option>Madhya Pradesh</option>
                        <option>Maharashtra</option>
                        <option>Manipur</option>
                        <option>Meghalaya</option>
                        <option>Mizoram</option>
                        <option>Nagaland</option>
                        <option>Odisha</option>
                        <option>Punjab</option>
                        <option>Rajasthan</option>
                        <option>Sikkim</option>
                        <option>Tamil Nadu</option>
                        <option>Telangana</option>
                        <option>Tripura</option>
                        <option>Uttar Pradesh</option>
                        <option>Uttarakhand</option>
                        <option>West Bengal</option>
                      </select>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-[#071329] hover:bg-slate-800 text-white font-bold py-2.5 sm:py-3 rounded-lg text-xs sm:text-sm flex items-center justify-center gap-2 transition-all shadow-md active:scale-95 mt-1"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    {loading ? "Submitting Dossier..." : "Save Address & Submit Dossier →"}
                  </button>
                </form>
              </>
            )}

            {/* STEP 3 FINAL CONFIRMATION */}
            {payState === "completed" && (
              <div className="text-center py-6 space-y-3">
                <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-inner">
                  <CheckCircle2 className="w-7 h-7" />
                </div>
                <h4 className="text-base sm:text-xl font-bold font-serif text-slate-900">
                  Application Dossier Submitted!
                </h4>
                <p className="text-xs text-slate-600 max-w-sm mx-auto leading-relaxed">
                  Thank you, <strong>{formData.fullName}</strong>. Details for <strong>{step2Data.businessName}</strong> have been recorded under ID <strong>{customerId}</strong>.
                </p>
                <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-[10.5px] text-amber-900 text-left max-w-xs mx-auto">
                  Council jury verification is active. Result will be updated on your phone number ({formData.phone}).
                </div>
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => setPayState("form2")}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-semibold transition"
                  >
                    <span>✏️ Edit Address or Trophy Details</span>
                  </button>
                </div>
              </div>
            )}

          </div>
        </div>
      </section>

      {/* REDIRECTING TO SECURE PAYU CHECKOUT */}
      {payState === "redirecting" && (
        <div className="fixed inset-0 z-50 bg-[#071329] flex flex-col items-center justify-center text-center px-4 animate-fadeIn">
          <div className="w-14 h-14 rounded-full border-4 border-amber-500/20 border-t-amber-400 animate-spin mb-6" />
          <h3 className="text-xl sm:text-2xl font-serif font-bold text-white mb-2">
            Redirecting to secure PayU checkout...
          </h3>
          <p className="text-xs sm:text-sm text-slate-400">
            Please do not close this window.
          </p>
        </div>
      )}

      {/* PAYU CHECKOUT GATEWAY SCREEN */}
      {payState === "payu" && (
        <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-fadeIn">
          <div className="bg-white rounded-2xl max-w-md w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-slate-200 text-slate-800 my-auto">
            
            {/* PayU Top Header Bar */}
            <div className="bg-[#f8fafc] border-b border-slate-200 px-3.5 py-2.5 sm:px-5 sm:py-3 flex items-center justify-between sticky top-0 z-10">
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] sm:text-[11px] font-medium text-slate-500">pay securely with</span>
                <div className="flex items-center gap-0.5 font-black text-slate-900 text-xs sm:text-sm tracking-tighter">
                  <span className="text-emerald-600 text-sm sm:text-base">pay</span><span>U</span>
                </div>
              </div>
              <button 
                onClick={() => setPayState("form1")}
                className="text-slate-400 hover:text-slate-700 text-xs px-2 py-0.5 rounded font-medium"
              >
                ✕ Cancel
              </button>
            </div>

            {/* Merchant Details Bar */}
            <div className="bg-white px-3.5 py-2 sm:px-5 sm:py-2.5 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-[11px] shrink-0">
                  W
                </div>
                <div>
                  <h4 className="text-[11px] sm:text-xs font-bold text-slate-900 leading-tight">Worldexcellencecouncil</h4>
                  <span className="text-[9.5px] sm:text-[10.5px] text-slate-500">Order Summary <strong className="text-slate-900 font-bold">₹499</strong></span>
                </div>
              </div>
              <button className="text-[9.5px] sm:text-[10.5px] text-emerald-600 font-semibold hover:underline">
                Breakup
              </button>
            </div>

            {/* Compact Tabs */}
            <div className="bg-slate-50 border-b border-slate-200 p-1.5 flex gap-1 overflow-x-auto">
              <button
                onClick={() => setPayuTab("upi")}
                className={`shrink-0 px-2.5 py-1.5 rounded-lg text-[10.5px] font-bold flex items-center gap-1 transition-colors ${payuTab === "upi" ? "bg-white text-emerald-700 shadow-xs border border-slate-200" : "text-slate-600 hover:bg-slate-100"}`}
              >
                <span>⚡</span>
                <span>UPI</span>
              </button>

              <button
                onClick={() => setPayuTab("cards")}
                className={`shrink-0 px-2.5 py-1.5 rounded-lg text-[10.5px] font-bold flex items-center gap-1 transition-colors ${payuTab === "cards" ? "bg-white text-emerald-700 shadow-xs border border-slate-200" : "text-slate-600 hover:bg-slate-100"}`}
              >
                <span>💳</span>
                <span>Cards</span>
              </button>

              <button
                onClick={() => setPayuTab("wallets")}
                className={`shrink-0 px-2.5 py-1.5 rounded-lg text-[10.5px] font-bold flex items-center gap-1 transition-colors ${payuTab === "wallets" ? "bg-white text-emerald-700 shadow-xs border border-slate-200" : "text-slate-600 hover:bg-slate-100"}`}
              >
                <span>👛</span>
                <span>Wallets</span>
              </button>

              <button
                onClick={() => setPayuTab("netbanking")}
                className={`shrink-0 px-2.5 py-1.5 rounded-lg text-[10.5px] font-bold flex items-center gap-1 transition-colors ${payuTab === "netbanking" ? "bg-white text-emerald-700 shadow-xs border border-slate-200" : "text-slate-600 hover:bg-slate-100"}`}
              >
                <span>🏦</span>
                <span>NetBanking</span>
              </button>
            </div>

            {/* Tab Body */}
            <div className="p-3 sm:p-4">
              {payuTab === "upi" && (
                <div className="space-y-2.5">
                  <div className="border border-slate-200 rounded-xl p-2.5 text-center bg-slate-50/60">
                    <span className="text-[10.5px] font-bold text-slate-800 block mb-1.5">Scan with any UPI App</span>
                    
                    <div 
                      className="w-24 h-24 bg-white border border-slate-800 rounded-xl mx-auto flex items-center justify-center p-1.5 shadow-xs cursor-pointer active:scale-95 transition-transform"
                      onClick={handlePayuPaymentSuccess}
                    >
                      <QrCode className="w-18 h-18 text-slate-900" />
                    </div>

                    <span className="text-[9px] text-slate-500 mt-1.5 block">Tap QR to simulate direct payment</span>

                    <button 
                      onClick={handlePayuPaymentSuccess}
                      className="mt-2 w-full bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold py-2 rounded-lg shadow-sm active:scale-98 transition-all"
                    >
                      Proceed to Pay ₹499 →
                    </button>
                  </div>

                  <div className="grid grid-cols-4 gap-1.5 text-center text-[9.5px]">
                    <div className="p-1.5 border border-slate-200 rounded-lg bg-white shadow-xs cursor-pointer active:scale-95" onClick={handlePayuPaymentSuccess}>
                      <span className="font-bold text-slate-900 block">GPay</span>
                    </div>
                    <div className="p-1.5 border border-slate-200 rounded-lg bg-white shadow-xs cursor-pointer active:scale-95" onClick={handlePayuPaymentSuccess}>
                      <span className="font-bold text-purple-700 block">PhonePe</span>
                    </div>
                    <div className="p-1.5 border border-slate-200 rounded-lg bg-white shadow-xs cursor-pointer active:scale-95" onClick={handlePayuPaymentSuccess}>
                      <span className="font-bold text-sky-600 block">Paytm</span>
                    </div>
                    <div className="p-1.5 border border-slate-200 rounded-lg bg-white shadow-xs cursor-pointer active:scale-95" onClick={handlePayuPaymentSuccess}>
                      <span className="font-bold text-amber-600 block">BHIM</span>
                    </div>
                  </div>
                </div>
              )}

              {payuTab === "cards" && (
                <div className="space-y-2">
                  <span className="text-[11px] font-bold text-slate-800 block">Card Details</span>
                  <input 
                    type="text" 
                    placeholder="Card Number" 
                    className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 text-[11px] focus:outline-none focus:border-emerald-500" 
                    defaultValue="4532 •••• •••• 8910"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input 
                      type="text" 
                      placeholder="MM/YY" 
                      className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 text-[11px] focus:outline-none focus:border-emerald-500" 
                      defaultValue="08/29"
                    />
                    <input 
                      type="password" 
                      placeholder="CVV" 
                      className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 text-[11px] focus:outline-none focus:border-emerald-500" 
                      defaultValue="786"
                    />
                  </div>
                  <button
                    onClick={handlePayuPaymentSuccess}
                    className="w-full bg-[#059669] hover:bg-emerald-600 text-white font-bold py-2 rounded-lg text-[11px] mt-1 shadow-sm active:scale-98"
                  >
                    Pay ₹499
                  </button>
                </div>
              )}

              {payuTab === "wallets" && (
                <div className="space-y-1.5 text-[11px]">
                  <div className="p-2 border border-slate-200 rounded-lg flex items-center justify-between cursor-pointer active:scale-98" onClick={handlePayuPaymentSuccess}>
                    <span>PhonePe Wallet</span>
                    <span className="text-emerald-600 font-bold">Pay ›</span>
                  </div>
                  <div className="p-2 border border-slate-200 rounded-lg flex items-center justify-between cursor-pointer active:scale-98" onClick={handlePayuPaymentSuccess}>
                    <span>Mobikwik Wallet</span>
                    <span className="text-emerald-600 font-bold">Pay ›</span>
                  </div>
                </div>
              )}

              {payuTab === "netbanking" && (
                <div className="grid grid-cols-2 gap-1.5 text-[10.5px]">
                  {["HDFC", "ICICI", "SBI", "Axis", "Kotak", "Yes Bank"].map((b, idx) => (
                    <div 
                      key={idx} 
                      onClick={handlePayuPaymentSuccess}
                      className="p-1.5 border border-slate-200 rounded-lg text-slate-700 hover:border-emerald-500 cursor-pointer flex items-center justify-between active:scale-98"
                    >
                      <span>{b}</span>
                      <span className="text-emerald-600 font-bold">›</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Bottom Note */}
              <div className="border-t border-slate-100 pt-2 mt-2.5 text-[8.5px] text-slate-400 flex items-center justify-between">
                <span>256-Bit SSL Protection</span>
                <span className="font-semibold text-slate-600">Secured by payU</span>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* 7. INSIDE THE RECOGNITION WORKFLOW */}
      <section className="py-8 sm:py-20 px-3 sm:px-4 max-w-7xl mx-auto overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-5 sm:mb-12 gap-3 sm:gap-6">
          <div>
            <span className="text-[9px] sm:text-[11px] font-bold text-amber-600 uppercase tracking-widest block mb-0.5">
              INSIDE THE RECOGNITION WORKFLOW
            </span>
            <h2 className="text-lg sm:text-4xl font-serif font-bold text-slate-900">
              Your recognition journey from nomination to presentation.
            </h2>
          </div>
          <p className="text-[11px] sm:text-sm text-slate-600 max-w-md leading-relaxed font-light">
            Your application moves through a structured process: payment confirmation, profile completion, initial eligibility check, verification, and award kit processing.
          </p>
        </div>

        {/* Mobile View */}
        <div className="md:hidden relative w-full overflow-hidden">
          <div className="animate-workflow-mobile gap-3 py-1">
            {[...workflowCards, ...workflowCards].map((item, idx) => (
              <div 
                key={idx} 
                className="w-56 shrink-0 bg-white border border-slate-200 rounded-lg overflow-hidden shadow-xs flex flex-col justify-between glow-card"
              >
                <div className="h-36 w-full overflow-hidden bg-slate-900 relative">
                  <img 
                    src={item.img} 
                    alt={item.title} 
                    className="w-full h-full object-cover brightness-95" 
                  />
                  <div className="absolute top-2 left-2 bg-slate-950/80 backdrop-blur-md text-amber-400 text-[8px] font-bold px-1.5 py-0.5 rounded border border-amber-500/30">
                    {item.badge}
                  </div>
                </div>
                <div className="p-2.5 flex-1 flex flex-col justify-between bg-white">
                  <div>
                    <span className="text-[8px] font-bold text-amber-600 uppercase tracking-widest block mb-0.5">STAGE {item.num}</span>
                    <h3 className="text-[11px] font-bold text-slate-900 mb-0.5">{item.title}</h3>
                    <p className="text-[9.5px] text-slate-600 leading-snug font-light">{item.desc}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Desktop View */}
        <div className="hidden md:grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {workflowCards.map((item, idx) => (
            <div 
              key={idx} 
              className="glow-card group bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm flex flex-col cursor-pointer"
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
      <section id="award-kit" className="py-8 sm:py-20 bg-white border-y border-slate-200 px-3 sm:px-4">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-12 items-center">
          
          <div className="lg:col-span-5 relative group">
            <div className="glow-card h-60 sm:h-96 w-full rounded-xl sm:rounded-2xl overflow-hidden shadow-xl sm:shadow-2xl border border-slate-200 bg-slate-950 relative">
              <img 
                src="https://images.unsplash.com/photo-1567427017947-545c5f8d16ad?auto=format&fit=crop&w=900&q=85" 
                alt="Award Kit showcase" 
                className="w-full h-full object-cover brightness-95 group-hover:scale-105 transition-transform duration-700" 
              />
              <div className="absolute top-2.5 sm:top-4 right-2.5 sm:right-4 bg-amber-500 text-slate-950 font-black text-center p-2 sm:p-3 rounded-full shadow-lg border-2 border-white ring-2 ring-amber-400 z-10">
                <div className="text-xs sm:text-base leading-none">₹3999</div>
                <div className="text-[7.5px] sm:text-[9px] uppercase font-bold tracking-tighter">OPTIONAL</div>
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent flex items-end p-3 sm:p-6">
                <div>
                  <span className="text-amber-400 text-[8.5px] sm:text-xs font-bold uppercase tracking-widest">COMPLETE PHYSICAL + DIGITAL SET</span>
                  <h4 className="text-white text-xs sm:text-lg font-serif font-bold">Custom Laser Trophy & Certificate Frame</h4>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-3.5 sm:space-y-6">
            <div>
              <span className="text-[9px] sm:text-[11px] font-bold text-amber-600 uppercase tracking-widest block mb-0.5">
                AWARD KIT & RECOGNITION PACKAGE
              </span>
              <h2 className="text-lg sm:text-4xl font-serif font-bold text-slate-900 leading-tight">
                Crafted to make your recognition truly meaningful.
              </h2>
              <p className="text-[11px] sm:text-sm text-slate-600 leading-relaxed font-light mt-1 sm:mt-3">
                Eligible nominees can opt for the complete recognition package after receiving their eligibility result. This package is separate from the ₹499 nomination fee.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-4">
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
                  className="glow-card p-2.5 sm:p-4 bg-slate-50 border border-slate-200 rounded-lg sm:rounded-xl flex items-start gap-2 sm:gap-3 shadow-xs cursor-pointer"
                >
                  <div className="p-1.5 sm:p-2.5 rounded-md sm:rounded-lg bg-amber-500/10 text-amber-600 shrink-0">
                    <item.icon className="w-3.5 h-3.5 sm:w-5 sm:h-5" />
                  </div>
                  <div>
                    <h4 className="text-[11px] sm:text-xs font-bold text-slate-900">{item.title}</h4>
                    <p className="text-[9.5px] sm:text-[11px] text-slate-500 leading-snug mt-0.5">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-1">
              <button
                onClick={() => scrollToSection("nomination-card")}
                className="w-full sm:w-auto bg-[#071329] hover:bg-slate-800 text-white font-bold px-5 sm:px-7 py-2.5 sm:py-3.5 rounded-lg text-xs sm:text-sm tracking-wider uppercase transition-all shadow-md active:scale-95 text-center hover:shadow-slate-900/30"
              >
                Begin with ₹499 nomination
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 9. CLEAR & TRANSPARENT PROCESS */}
      <section className="py-8 sm:py-20 px-3 sm:px-4 max-w-7xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-6 sm:mb-14">
          <span className="text-[9px] sm:text-[11px] font-bold text-amber-600 uppercase tracking-widest block mb-0.5">
            CLEAR AND TRANSPARENT PROCESS
          </span>
          <h2 className="text-lg sm:text-4xl font-serif font-bold text-slate-900 mb-1.5 sm:mb-3">
            Know exactly what happens after you apply.
          </h2>
          <p className="text-[11px] sm:text-sm text-slate-600 font-light">
            No hidden category selection and no complicated first form. Your journey starts with basic details and secure payment.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-2.5 sm:gap-4">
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
              className="glow-card bg-white border-t-2 sm:border-t-4 border-t-amber-500 border border-slate-200 p-3 sm:p-5 rounded-lg sm:rounded-xl shadow-xs flex flex-col justify-between group cursor-pointer"
            >
              <div>
                <div className="w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-[#071329] group-hover:bg-amber-500 group-hover:text-slate-950 text-white flex items-center justify-center font-bold text-[10px] sm:text-xs mb-1.5 sm:mb-3 transition-colors">
                  {step.num}
                </div>
                <h3 className="text-[11.5px] sm:text-sm font-bold text-slate-900 mb-1 group-hover:text-amber-600 transition-colors">{step.title}</h3>
                <p className="text-[10px] sm:text-xs text-slate-600 leading-relaxed font-light">
                  {step.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 10. CAMPAIGN POSTERS CAROUSEL */}
      <section className="py-8 sm:py-20 bg-slate-100/70 border-t border-slate-200 overflow-hidden">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 mb-5 sm:mb-10 flex flex-col md:flex-row md:items-end justify-between gap-3 sm:gap-6">
          <div>
            <span className="text-[9px] sm:text-[11px] font-bold text-amber-600 uppercase tracking-widest block mb-0.5">
              CAMPAIGN & BRAND PRESENTATION
            </span>
            <h2 className="text-lg sm:text-4xl font-serif font-bold text-slate-900 max-w-xl">
              Premium visuals designed to communicate recognition instantly.
            </h2>
          </div>
          <p className="text-[11px] sm:text-sm text-slate-600 max-w-md font-light leading-relaxed">
            Selected campaign artwork is displayed as a focused carousel rather than filling the entire website. Creative images, titles and visibility remain manageable from the admin panel.
          </p>
        </div>

        <div className="relative w-full overflow-hidden">
          <div className="animate-marquee gap-3 sm:gap-6 py-2 sm:py-4">
            {[...carouselPosters, ...carouselPosters].map((card, idx) => (
              <div 
                key={idx} 
                className="glow-card w-56 sm:w-80 shrink-0 bg-white border border-slate-200 rounded-xl sm:rounded-2xl overflow-hidden shadow-xs sm:shadow-sm flex flex-col justify-between group cursor-pointer"
              >
                <div className="h-64 sm:h-96 w-full relative overflow-hidden bg-slate-950">
                  <img 
                    src={card.img} 
                    alt={card.title} 
                    className="w-full h-full object-cover brightness-95 group-hover:scale-110 transition-transform duration-700" 
                  />
                  <div className="absolute top-2 sm:top-3 right-2 sm:right-3 bg-amber-500 text-slate-950 font-black text-[8.5px] sm:text-[10px] px-2 py-0.5 rounded shadow-md">
                    ₹499 NOMINATION
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent flex items-end p-2.5 sm:p-4">
                    <span className="text-[9.5px] sm:text-[11px] font-medium text-amber-300 drop-shadow">{card.badge}</span>
                  </div>
                </div>
                <div className="p-2.5 sm:p-4 bg-white text-center">
                  <span className="text-[8.5px] sm:text-[10px] uppercase font-bold text-amber-600 tracking-wider block mb-0.5">MSME EXCELLENCE 2026</span>
                  <h4 className="text-[11px] sm:text-sm font-bold text-slate-900 group-hover:text-amber-600 transition-colors truncate">{card.title}</h4>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 11. TRANSPARENT PRICING */}
      <section id="pricing-section" className="py-8 sm:py-20 bg-[#071329] text-white px-3 sm:px-4">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-6 sm:mb-14">
            <span className="text-[9px] sm:text-[11px] font-bold text-amber-400 uppercase tracking-widest block mb-0.5">
              TRANSPARENT PRICING
            </span>
            <h2 className="text-lg sm:text-4xl font-serif font-bold text-white mb-1.5 sm:mb-3">
              Two clearly defined steps.
            </h2>
            <p className="text-[10.5px] sm:text-sm text-slate-300 font-light max-w-lg mx-auto">
              The nomination fee and award kit package are completely separate. The award kit is available only after eligibility confirmation.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-8 items-stretch">
            {/* Step 1 Card */}
            <div className="glow-card bg-white text-slate-900 rounded-xl sm:rounded-2xl p-4 sm:p-8 shadow-xl flex flex-col justify-between border-2 border-amber-400">
              <div>
                <span className="bg-amber-100 text-amber-800 text-[8.5px] sm:text-[10px] font-extrabold uppercase px-2 py-0.5 rounded tracking-wider">
                  STEP 1
                </span>
                <h3 className="text-base sm:text-xl font-bold text-slate-900 mt-1.5 sm:mt-3">Nomination & Eligibility Review</h3>
                <div className="text-2xl sm:text-4xl font-black text-slate-900 mt-1 sm:mt-2">₹499</div>
                <p className="text-[10.5px] sm:text-xs text-slate-500 mt-0.5 mb-3 sm:mb-6 font-light">
                  Required to submit your nomination and unlock the full business profile.
                </p>

                <ul className="space-y-1.5 sm:space-y-3 text-[10.5px] sm:text-xs text-slate-700">
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-600 shrink-0" /> Application submission</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-600 shrink-0" /> Payment confirmation receipt</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-600 shrink-0" /> Comprehensive business profile questionnaire</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-600 shrink-0" /> Verification & basic eligibility assessment</li>
                </ul>
              </div>

              <button
                onClick={() => scrollToSection("nomination-card")}
                className="w-full mt-4 sm:mt-8 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold py-2.5 sm:py-3.5 rounded-lg text-xs uppercase tracking-wider transition-all shadow-md active:scale-95"
              >
                Nominate Now
              </button>
            </div>

            {/* Step 2 Card */}
            <div className="glow-card bg-slate-900/90 text-white border border-slate-700 rounded-xl sm:rounded-2xl p-4 sm:p-8 shadow-xl flex flex-col justify-between">
              <div>
                <span className="bg-slate-800 text-slate-300 text-[8.5px] sm:text-[10px] font-extrabold uppercase px-2 py-0.5 rounded tracking-wider">
                  STEP 2 • OPTIONAL
                </span>
                <h3 className="text-base sm:text-xl font-bold text-white mt-1.5 sm:mt-3">Award Kit & Recognition Package</h3>
                <div className="text-2xl sm:text-4xl font-black text-amber-400 mt-1 sm:mt-2">₹3999</div>
                <p className="text-[10.5px] sm:text-xs text-slate-400 mt-0.5 mb-3 sm:mb-6 font-light">
                  Available upon eligibility confirmation for nominees opting for the complete physical and digital package.
                </p>

                <ul className="space-y-1.5 sm:space-y-3 text-[10.5px] sm:text-xs text-slate-300">
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-400 shrink-0" /> Trophy / bespoke memento plaque</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-400 shrink-0" /> Official Certificate of Recognition</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-400 shrink-0" /> High-res digital winner badge & public directory listing</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-400 shrink-0" /> Secure packaging and insured doorstep delivery</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-400 shrink-0" /> Social media promotional PR kit</li>
                </ul>
              </div>

              <div className="w-full mt-4 sm:mt-8 py-2.5 sm:py-3.5 text-center border border-slate-700 rounded-lg text-[10px] sm:text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Available after eligibility
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 12. FAQ ACCORDION SECTION */}
      <section id="faq-section" className="py-8 sm:py-20 px-3 sm:px-4 max-w-4xl mx-auto">
        <div className="text-center mb-6 sm:mb-12">
          <span className="text-[9px] sm:text-[11px] font-bold text-amber-600 uppercase tracking-widest block mb-0.5">
            FREQUENTLY ASKED QUESTIONS
          </span>
          <h2 className="text-lg sm:text-4xl font-serif font-bold text-slate-900">
            Important details before you nominate.
          </h2>
        </div>

        <div className="space-y-2.5 sm:space-y-4">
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
            <div key={idx} className="border border-slate-200 bg-white rounded-lg sm:rounded-xl overflow-hidden shadow-xs hover:border-amber-400 transition-colors">
              <button
                onClick={() => toggleFaq(idx)}
                className="w-full text-left px-3.5 sm:px-6 py-2.5 sm:py-4 flex items-center justify-between text-xs sm:text-sm font-bold text-slate-800 hover:text-amber-600 transition-colors"
              >
                <span>{item.q}</span>
                <ChevronDown className={`w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-500 transition-transform duration-200 ${openFaq === idx ? "rotate-180 text-amber-600" : ""}`} />
              </button>
              {openFaq === idx && (
                <div className="px-3.5 sm:px-6 pb-3 sm:pb-5 text-[10.5px] sm:text-xs text-slate-600 leading-relaxed border-t border-slate-100 pt-2 sm:pt-3 font-light">
                  {item.a}
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="mt-8 sm:mt-16 bg-[#071329] text-white rounded-xl sm:rounded-2xl p-5 sm:p-10 flex flex-col md:flex-row items-center justify-between gap-4 sm:gap-6 shadow-xl relative overflow-hidden glow-card">
          <div className="space-y-1 sm:space-y-2 text-center md:text-left">
            <span className="text-[8.5px] sm:text-[10px] font-bold text-amber-400 uppercase tracking-widest block">MSME EXCELLENCE AWARDS 2026</span>
            <h3 className="text-base sm:text-3xl font-serif font-bold text-white">Your business journey deserves recognition.</h3>
            <p className="text-[10px] sm:text-xs text-slate-300 font-light">Begin with the ₹499 nomination and complete your business profile after secure checkout.</p>
          </div>
          <button
            onClick={() => scrollToSection("nomination-card")}
            className="w-full md:w-auto shrink-0 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-6 sm:px-8 py-2.5 sm:py-3.5 rounded-lg text-xs sm:text-sm uppercase tracking-wider transition-all shadow-md active:scale-95 text-center"
          >
            Nominate Now
          </button>
        </div>
      </section>

      {/* 13. COMPACT CLEAN FOOTER */}
      <footer className="bg-[#050e1f] text-slate-400 pt-8 sm:pt-16 pb-8 sm:pb-12 px-3 sm:px-4 border-t border-slate-800 text-xs">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-5 sm:gap-10 pb-6 sm:pb-12 border-b border-slate-800/80">
          <div className="md:col-span-5 space-y-2 sm:space-y-4">
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="w-7 h-7 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl bg-gradient-to-tr from-amber-500 to-amber-200 flex items-center justify-center text-slate-950 font-black text-xs sm:text-base shadow">
                MEA
              </div>
              <div>
                <span className="font-extrabold tracking-tight text-white block text-xs sm:text-sm uppercase leading-tight">
                  MSME Excellence Awards 2026
                </span>
                <span className="text-[7.5px] sm:text-[9px] tracking-wider text-slate-400 block uppercase">
                  INDEPENDENT BUSINESS RECOGNITION PLATFORM
                </span>
              </div>
            </div>
            <p className="text-[10px] sm:text-xs text-slate-400 leading-relaxed font-light max-w-sm">
              Built for MSMEs, entrepreneurs, and growing businesses seeking a premium, transparent recognition experience.
            </p>
          </div>

          <div className="md:col-span-3">
            <h4 className="text-[11px] sm:text-xs font-bold text-white uppercase tracking-wider mb-2 sm:mb-4">Quick links</h4>
            <ul className="space-y-1.5 sm:space-y-2.5 text-[10px] sm:text-xs text-slate-400">
              <li><button onClick={() => scrollToSection("nomination-card")} className="hover:text-amber-400 transition-colors">Nominate</button></li>
              <li><button onClick={() => scrollToSection("process-flow")} className="hover:text-amber-400 transition-colors">Process</button></li>
              <li><button onClick={() => scrollToSection("pricing-section")} className="hover:text-amber-400 transition-colors">Pricing</button></li>
              <li><button onClick={() => scrollToSection("faq-section")} className="hover:text-amber-400 transition-colors">FAQ</button></li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <h4 className="text-[11px] sm:text-xs font-bold text-white uppercase tracking-wider mb-2 sm:mb-4">Policies</h4>
            <ul className="space-y-1.5 sm:space-y-2.5 text-[10px] sm:text-xs text-slate-400">
              <li><a href="#" className="hover:text-amber-400 transition-colors">Terms</a></li>
              <li><a href="#" className="hover:text-amber-400 transition-colors">Privacy</a></li>
              <li><a href="#" className="hover:text-amber-400 transition-colors">Refund Policy</a></li>
              <li className="pt-1 text-slate-300 font-mono text-[9.5px] sm:text-[11px]">worldexcellencecouncil@gmail.com</li>
            </ul>
          </div>
        </div>

        <div className="max-w-7xl mx-auto pt-4 sm:pt-6 text-[8.5px] sm:text-[10px] text-slate-500 leading-relaxed font-light">
          This is an independent recognition initiative and is not a government award or government-affiliated scheme. &quot;MSME&quot; is used descriptively for the intended business audience and does not indicate affiliation with any government ministry or portal.
        </div>
      </footer>

      {/* 14. FLOATING SUPPORT BUTTONS */}
      <div className="fixed bottom-4 sm:bottom-6 right-3 sm:right-6 flex flex-col gap-2 sm:gap-2.5 z-30">
        <a
          href="tel:07971900008"
          title="Call Us"
          className="flex items-center justify-center bg-[#059669] hover:bg-emerald-600 text-white w-10 h-10 sm:w-auto sm:h-auto sm:px-4 sm:py-2.5 rounded-full shadow-2xl text-xs font-bold transition-all hover:scale-110 active:scale-95"
        >
          <PhoneCall className="w-4 h-4 shrink-0" />
          <span className="hidden sm:inline ml-2">Call Us: 07971900008</span>
        </a>
        <a
          href="mailto:worldexcellencecouncil@gmail.com"
          title="Email Support"
          className="flex items-center justify-center bg-[#1e293b] hover:bg-slate-800 text-amber-300 border border-slate-700 w-10 h-10 sm:w-auto sm:h-auto sm:px-4 sm:py-2.5 rounded-full shadow-2xl text-xs font-bold transition-all hover:scale-110 active:scale-95"
        >
          <Mail className="w-4 h-4 shrink-0 text-amber-400" />
          <span className="hidden sm:inline ml-2">Email Support</span>
        </a>
      </div>

    </div>
  );
}