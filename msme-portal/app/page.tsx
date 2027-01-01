"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { doc, setDoc, getDoc, arrayUnion, runTransaction } from "firebase/firestore";
import { db } from "@/lib/firebase";
import {
  Award,
  CheckCircle2,
  ShieldCheck,
  PhoneCall,
  Mail,
  Sparkles,
  CreditCard,
  ChevronDown,
  Trophy,
  ScrollText,
  BadgeCheck,
  Globe,
  Layers,
  SlidersHorizontal,
  ArrowRight,
  Printer,
  Home as HomeIcon,
  Menu,
  X,
  QrCode,
} from "lucide-react";

const AWARD_CATEGORIES = [
  "Prestige Business Icon Awards",
  "UDHYAM EXCELLENCE AWARDS",
  "Prestige Doctor Awards",
  "Healthcare Excellence Awards",
  "Nursing Excellence Awards",
  "Prestige Women Award",
  "Prestige Entrepreneur Awards",
  "Prestige Startup Award",
  "Content Creators Awards",
  "NGO Excellence Awards",
  "Prestige Chef Awards",
  "Prestige Restaurant Awards",
  "Astrology Excellence Awards",
  "Innovative Education Awards",
  "Literary Excellence Awards",
  "Other",
];

type PolicyTab = "terms" | "privacy" | "refund";

const POLICY_CONTENT: Record<
  PolicyTab,
  {
    tabLabel: string;
    title: string;
    items: { heading: string; body: string }[];
  }
> = {
  terms: {
    tabLabel: "Terms & Conditions",
    title: "Terms & Conditions",
    items: [
      {
        heading: "Platform Status",
        body: "UDHYAM EXCELLENCE AWARD 2027 is an independent business recognition platform and is not affiliated with any government ministry, department, or statutory scheme.",
      },
      {
        heading: "Nomination & Review Fee",
        body: "The ₹499 nomination fee covers application intake, payment processing, and initial profile review; it does not guarantee award selection or eligibility approval.",
      },
      {
        heading: "Award Kit & Detail Verification",
        body: "Eligible applicants may opt for the separate ₹3,499 Award Kit & Recognition Package and are responsible for verifying their name, business title, trophy inscription, and delivery address prior to production and dispatch.",
      },
      {
        heading: "Usage Rights",
        body: "Approved digital badges, certificates, and promotional creatives may be displayed across business websites, social media channels, and office premises in accordance with platform guidelines.",
      },
    ],
  },
  privacy: {
    tabLabel: "Privacy Policy",
    title: "Privacy Policy",
    items: [
      {
        heading: "Information Collected",
        body: "We collect name, email, phone, business details, delivery information, optional registration details (Udyam/GST), and uploaded files to process nominations, payments, verification, recognition production, and delivery.",
      },
      {
        heading: "Payments & Transaction Identifiers",
        body: "Payment card or UPI credentials are handled on PayU’s hosted checkout and are not stored by this website; we retain only the Nomination ID, Transaction ID, payment status, and reconciliation data.",
      },
      {
        heading: "Service Sharing & No Data Sale",
        body: "Information may be shared with payment processors, hosting providers, printing/production vendors, and courier partners only as reasonably necessary to fulfil the service; we do not sell personal information.",
      },
      {
        heading: "Correction & Deletion Requests",
        body: "You may contact worldexcellencecouncil@gmail.com with your Nomination ID and Transaction ID for correction or deletion requests, subject to legal, accounting, and transaction record obligations.",
      },
    ],
  },
  refund: {
    tabLabel: "Refund Policy",
    title: "Refund Policy",
    items: [
      {
        heading: "Important Refund Condition",
        body: "If an applicant is found eligible after evaluation, the ₹499 nomination and review fee remains non-refundable; eligibility does not qualify for a refund. Verified duplicate charges caused by a technical error may be refunded after verifying your Nomination ID and Transaction ID. The optional ₹3,499 Award Kit & Recognition Package is separate and follows the cancellation terms below.",
      },
      {
        heading: "Award Kit Cancellation",
        body: "The optional ₹3,499 Award Kit & Recognition Package may be cancelled for a refund only before custom trophy engraving or certificate printing starts; no refund applies after production or courier dispatch begins.",
      },
      {
        heading: "Damaged or Misprinted Kits (4 to 5 Days Window)",
        body: "If an award kit arrives damaged in transit or contains a verified printing error, a free replacement will be dispatched upon sharing your Nomination ID, Transaction ID, and photo proof within 4 to 5 days of delivery.",
      },
      {
        heading: "Refund & Replacement Support",
        body: "For refund, duplicate charge, or replacement requests, write to worldexcellencecouncil@gmail.com with your Nomination ID and Transaction ID.",
      },
    ],
  },
};

function getTodayYYMMDD(): string {
  const istNow = new Date(
    new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" })
  );
  const yy = String(istNow.getFullYear()).slice(-2);
  const mm = String(istNow.getMonth() + 1).padStart(2, "0");
  const dd = String(istNow.getDate()).padStart(2, "0");
  return `${yy}${mm}${dd}`;
}

async function generateNextNominationId(): Promise<string> {
  const datePrefix = getTodayYYMMDD();
  const counterRef = doc(db, "counters", "nominations");
  const nextSerial = await runTransaction(db, async (transaction) => {
    const counterSnapshot = await transaction.get(counterRef);
    const currentCount = counterSnapshot.exists()
      ? Number(counterSnapshot.data().count ?? 0)
      : 0;

    if (!Number.isSafeInteger(currentCount) || currentCount < 0) {
      throw new Error("Nomination serial counter is invalid.");
    }

    const updatedCount = currentCount + 1;
    if (!Number.isSafeInteger(updatedCount)) {
      throw new Error("Nomination serial counter has reached its limit.");
    }

    transaction.set(
      counterRef,
      {
        datePrefix,
        count: updatedCount,
        updatedAt: new Date().toISOString(),
      },
      { merge: true }
    );
    return updatedCount;
  });

  return `${datePrefix}-${String(nextSerial).padStart(3, "0")}`;
}

function isNominationPaid(data: any): boolean {
  if (!data) return false;
  const raw = String(data.status || "").toLowerCase();
  const amt = Number(data.paidAmount || 0);
  return (
    raw === "499_paid" ||
    raw === "paid" ||
    raw === "completed" ||
    raw === "eligible" ||
    raw === "kit_paid" ||
    raw === "award_kit_paid" ||
    data.kitPaid === true ||
    amt >= 499
  );
}

function isKitAlreadyPaid(data: any): boolean {
  if (!data) return false;
  const raw = String(data.status || "").toLowerCase();
  const amt = Number(data.paidAmount || 0);
  return (
    raw === "kit_paid" ||
    raw === "award_kit_paid" ||
    data.kitPaid === true ||
    amt >= 3499
  );
}

function submitToPayU(actionUrl: string, params: Record<string, string>) {
  const form = document.createElement("form");
  form.method = "POST";
  form.action = actionUrl;

  Object.entries(params).forEach(([key, value]) => {
    const input = document.createElement("input");
    input.type = "hidden";
    input.name = key;
    input.value = value ?? "";
    form.appendChild(input);
  });

  document.body.appendChild(form);
  form.submit();
}

function UdhyamBrandBadge({
  compact = false,
  tagline = "PRESTIGE EXCELLENCE FORUM",
}: {
  compact?: boolean;
  tagline?: string;
}) {
  return (
    <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-0">
      <div
        className={`relative flex items-center justify-center rounded-full border border-amber-300/60 bg-gradient-to-b from-[#3a2a0d] via-[#1c1a15] to-[#071329] text-[#f5c451] shadow-[0_0_24px_rgba(245,196,81,0.32)] shrink-0 ${
          compact ? "h-9 w-9" : "h-10 w-10 sm:h-12 sm:w-12"
        }`}
      >
        <span
          className={`font-black leading-none tracking-[0.04em] ${
            compact ? "text-[11px]" : "text-[13px] sm:text-base"
          }`}
        >
          <span className="text-[#ff9933]">U</span>
          <span className="text-white">E</span>
          <span className="text-[#138808]">A</span>
        </span>
      </div>
      <div className="min-w-0">
        <div className="flex items-baseline gap-1.5 flex-wrap leading-none">
          <span
            className={`font-black tracking-tight uppercase bg-gradient-to-b from-[#fff0b3] via-[#e6b33c] to-[#a97517] bg-clip-text text-transparent drop-shadow-[0_1px_8px_rgba(230,179,60,0.35)] ${
              compact ? "text-xs" : "text-xs sm:text-lg"
            }`}
          >
            UDHYAM
          </span>
          <span
            className={`font-extrabold tracking-tight uppercase text-white drop-shadow-[0_1px_10px_rgba(255,255,255,0.2)] ${
              compact ? "text-xs" : "text-xs sm:text-lg"
            }`}
          >
            EXCELLENCE AWARD 2027
          </span>
        </div>
        <span
          className={`block uppercase tracking-[0.26em] text-[#e6d7b0] font-semibold mt-0.5 ${
            compact ? "text-[7px]" : "text-[7.5px] sm:text-[10px]"
          }`}
        >
          {tagline}
        </span>
      </div>
    </div>
  );
}

export default function Home() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    termsAccepted: false,
  });

  const [customerId, setCustomerId] = useState<string>("");

  const [step2Data, setStep2Data] = useState({
    businessName: "",
    category: "Udhyam Excellence Award",
    customCategory: "",
    designation: "",
    experience: "2–5 years",
    trophyText: "",
    gstUdyam: "",
    journeyNotes: "",
    achievementsNotes: "",
    pincode: "",
    flatHouse: "",
    areaStreet: "",
    landmark: "",
    city: "",
    state: "",
    declarationAccepted: false,
  });
  const [isLocating, setIsLocating] = useState(false);

  const [payState, setPayState] = useState<
    "form1" | "redirecting" | "payu" | "form2" | "kit_payment" | "completed"
  >("form1");
  const [paymentStage, setPaymentStage] = useState<
    "nomination_499" | "kit_3499"
  >("nomination_499");
  const [kitCompleted, setKitCompleted] = useState<boolean>(false);
  const [kitPaymentTxnId, setKitPaymentTxnId] = useState("");
  const [formSubmittedCardVisible, setFormSubmittedCardVisible] =
    useState<boolean>(false);
  const [payuTab, setPayuTab] = useState<
    "upi" | "cards" | "wallets" | "netbanking"
  >("upi");
  const [loading, setLoading] = useState(false);
  const [payuData, setPayuData] = useState<any>(null);

  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [policyModalTab, setPolicyModalTab] = useState<PolicyTab | null>(null);
  const [activeRecognitionStage, setActiveRecognitionStage] = useState(0);
  const recognitionStageTrackRef = useRef<HTMLDivElement>(null);

  const activeAmount = paymentStage === "kit_3499" ? 3499 : 499;
  const nominationProgress =
    payState === "completed"
      ? 100
      : payState === "kit_payment"
      ? 75
      : payState === "form2"
      ? 50
      : 25;

  const ensureActiveId = async (): Promise<string> => {
    if (customerId) return customerId;
    const newId = await generateNextNominationId();
    setCustomerId(newId);
    return newId;
  };

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const urlId = (params.get("id") || "").trim().toUpperCase();
      const returnedTxnId = (params.get("txnid") || "").trim();
      const returnedStage = (params.get("stage") || "").trim();
      if (urlId) {
        setCustomerId(urlId);
      }

      if (params.get("payment") === "success") {
        const el = document.getElementById("nomination-card");
        if (el) el.scrollIntoView({ behavior: "smooth" });

        if (!urlId) {
          setPayState("form1");
          alert("₹499 payment is not verified for this application yet.");
          return;
        }

        const nowIso = new Date().toISOString();

        getDoc(doc(db, "nominations", urlId))
          .then(async (snap) => {
            const snapData = snap.exists() ? snap.data() : null;

            if (snapData) {
              setFormData((previous) => ({
                ...previous,
                fullName: String(snapData.name || previous.fullName),
                phone: String(snapData.contact || previous.phone),
                email: String(snapData.email || previous.email),
              }));
              setStep2Data((previous) => ({
                ...previous,
                businessName: String(snapData.brandName || previous.businessName),
                category: String(
                  snapData.categoryOption || snapData.category || previous.category
                ),
                customCategory: String(
                  snapData.customCategory || previous.customCategory
                ),
                designation: String(snapData.designation || previous.designation),
                experience: String(snapData.experience || previous.experience),
                trophyText: String(
                  snapData.trophyInscription || previous.trophyText
                ),
                gstUdyam: String(snapData.gstUdyam || previous.gstUdyam),
                journeyNotes: String(snapData.journeyNotes || previous.journeyNotes),
                achievementsNotes: String(
                  snapData.achievementsNotes || previous.achievementsNotes
                ),
                flatHouse: String(snapData.flatHouse || previous.flatHouse),
                areaStreet: String(snapData.areaStreet || previous.areaStreet),
                landmark: String(snapData.landmark || previous.landmark),
                city: String(snapData.city || previous.city),
                state: String(snapData.state || previous.state),
                pincode: String(snapData.pincode || previous.pincode),
                declarationAccepted: Boolean(
                  snapData.declarationAccepted || previous.declarationAccepted
                ),
              }));
            }

            if (
              returnedStage === "kit_3499" ||
              returnedTxnId.startsWith("KIT_") ||
              isKitAlreadyPaid(snapData)
            ) {
              const finalKitTxn =
                returnedTxnId ||
                String(snapData?.kitTxnId || snapData?.kitPaymentId || "");

              if (!isKitAlreadyPaid(snapData) && finalKitTxn) {
                await setDoc(
                  doc(db, "nominations", urlId),
                  {
                    id: urlId,
                    status: "kit_paid",
                    paidAmount: 3998,
                    kitPaid: true,
                    kitAmount: 3499,
                    kitTxnId: finalKitTxn,
                    kitPaidAt: nowIso,
                    activityLog: arrayUnion({
                      step: "Step 4",
                      title: "₹3,499 Award Kit Paid",
                      detail: `Kit Txn ID: ${finalKitTxn} • PayU Verified`,
                      timestamp: nowIso,
                      amount: 3499,
                      txnid: finalKitTxn,
                    }),
                  },
                  { merge: true }
                );
              }

              setKitPaymentTxnId(finalKitTxn);
              setKitCompleted(true);
              setPayState("completed");
              return;
            }

            if (
              returnedStage === "nomination_499" ||
              returnedTxnId.startsWith("MSME_") ||
              isNominationPaid(snapData)
            ) {
              const finalTxn =
                returnedTxnId || String(snapData?.txnid || "");

              if (!isNominationPaid(snapData) && finalTxn) {
                await setDoc(
                  doc(db, "nominations", urlId),
                  {
                    id: urlId,
                    status: "499_paid",
                    paidAmount: 499,
                    txnid: finalTxn,
                    paidAt: nowIso,
                    activityLog: arrayUnion({
                      step: "Step 2",
                      title: "₹499 Nomination Fee Paid",
                      detail: `Txn ID: ${finalTxn} • PayU Checkout Verified`,
                      timestamp: nowIso,
                      amount: 499,
                      txnid: finalTxn,
                    }),
                  },
                  { merge: true }
                );
              }

              setFormSubmittedCardVisible(false);
              setPayState("form2");
              return;
            }

            setPayState("form1");
            alert(
              "₹499 payment has not been completed yet. Please complete payment first."
            );
          })
          .catch((error) => {
            setPayState("form1");
            alert(
              `Unable to verify payment status: ${
                error instanceof Error ? error.message : "Please try again."
              }`
            );
          });
      } else if (params.get("payment") === "failed") {
        if (returnedStage === "kit_3499" || returnedTxnId.startsWith("KIT_")) {
          setPayState("kit_payment");
        }
        alert("Payment could not be completed or was cancelled. Please try again.");
      }
    }
  }, []);

  useEffect(() => {
    const root = document.querySelector<HTMLElement>(".public-home");
    if (!root || !("IntersectionObserver" in window)) return;

    const revealItems = root.querySelectorAll<HTMLElement>(
      "section > div, .glow-card, .mobile-card-motion, .hero-mobile-visual, #process-flow > div > div"
    );
    revealItems.forEach((item) => {
      if (
        item.closest("#nomination-card") ||
        item.querySelector("#nomination-card")
      )
        return;
      if (item.matches("section > div") && !item.querySelector("h1, h2, h3"))
        return;
      item.classList.add("scroll-reveal");
      if (item.matches("section > div"))
        item.classList.add("mobile-section-motion");
    });

    root.classList.add("scroll-reveal-ready");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          entry.target.classList.toggle("is-visible", entry.isIntersecting);
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -5% 0px" }
    );
    revealItems.forEach((item) => {
      if (item.classList.contains("scroll-reveal")) observer.observe(item);
    });

    return () => {
      observer.disconnect();
      root.classList.remove("scroll-reveal-ready");
    };
  }, []);

  useEffect(() => {
    const track = recognitionStageTrackRef.current;
    if (!track) return;

    let updateFrame = 0;
    const updateActiveStage = () => {
      window.cancelAnimationFrame(updateFrame);
      updateFrame = window.requestAnimationFrame(() => {
        const cards = Array.from(
          track.querySelectorAll<HTMLElement>(".recognition-stage-card")
        );
        if (cards.length === 0) return;

        const trackCenter =
          track.getBoundingClientRect().left + track.clientWidth / 2;
        const nearestIndex = cards.reduce((nearest, card, index) => {
          const currentBounds = card.getBoundingClientRect();
          const nearestBounds = cards[nearest].getBoundingClientRect();
          return Math.abs(
            currentBounds.left + currentBounds.width / 2 - trackCenter
          ) < Math.abs(nearestBounds.left + nearestBounds.width / 2 - trackCenter)
            ? index
            : nearest;
        }, 0);
        setActiveRecognitionStage(nearestIndex);
      });
    };

    track.addEventListener("scroll", updateActiveStage, { passive: true });
    updateActiveStage();
    return () => {
      track.removeEventListener("scroll", updateActiveStage);
      window.cancelAnimationFrame(updateFrame);
    };
  }, []);

  useEffect(() => {
    const track = document.querySelector<HTMLElement>(
      ".recognition-stage-track"
    );
    const mobileViewport = window.matchMedia("(max-width: 639px)");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!track || reducedMotion.matches) return;

    const cards = Array.from(
      track.querySelectorAll<HTMLElement>(".recognition-stage-card")
    );
    if (cards.length < 2) return;

    let pointerPaused = false;
    let touchPaused = false;
    let focusPaused = false;
    let touchResumeTimeout: number | undefined;

    const pauseOnTouch = () => {
      touchPaused = true;
      if (touchResumeTimeout !== undefined)
        window.clearTimeout(touchResumeTimeout);
    };
    const resumeAfterTouch = () => {
      if (touchResumeTimeout !== undefined)
        window.clearTimeout(touchResumeTimeout);
      touchResumeTimeout = window.setTimeout(() => {
        touchPaused = false;
      }, 4000);
    };

    const advanceCarousel = () => {
      if (
        !mobileViewport.matches ||
        reducedMotion.matches ||
        pointerPaused ||
        touchPaused ||
        focusPaused ||
        document.hidden
      )
        return;

      const trackRect = track.getBoundingClientRect();
      if (trackRect.bottom <= 0 || trackRect.top >= window.innerHeight) return;

      const viewportCenter = trackRect.left + track.clientWidth / 2;
      const currentIndex = cards.reduce((nearestIndex, card, index) => {
        const cardRect = card.getBoundingClientRect();
        const nearestRect = cards[nearestIndex].getBoundingClientRect();
        return Math.abs(cardRect.left + cardRect.width / 2 - viewportCenter) <
          Math.abs(nearestRect.left + nearestRect.width / 2 - viewportCenter)
          ? index
          : nearestIndex;
      }, 0);
      const nextIndex = (currentIndex + 1) % cards.length;
      const nextCardRect = cards[nextIndex].getBoundingClientRect();
      const targetLeft =
        track.scrollLeft + nextCardRect.left + nextCardRect.width / 2 - viewportCenter;

      track.scrollTo({
        left: Math.max(
          0,
          Math.min(targetLeft, track.scrollWidth - track.clientWidth)
        ),
        behavior: "smooth",
      });
    };

    const interval = window.setInterval(advanceCarousel, 3600);
    const onPointerEnter = () => {
      pointerPaused = true;
    };
    const onPointerLeave = () => {
      pointerPaused = false;
    };
    const onFocusIn = () => {
      focusPaused = true;
    };
    const onFocusOut = () => {
      focusPaused = false;
    };

    track.addEventListener("pointerenter", onPointerEnter);
    track.addEventListener("pointerleave", onPointerLeave);
    track.addEventListener("focusin", onFocusIn);
    track.addEventListener("focusout", onFocusOut);
    track.addEventListener("touchstart", pauseOnTouch, { passive: true });
    track.addEventListener("touchend", resumeAfterTouch, { passive: true });
    track.addEventListener("touchcancel", resumeAfterTouch, { passive: true });

    return () => {
      window.clearInterval(interval);
      if (touchResumeTimeout !== undefined)
        window.clearTimeout(touchResumeTimeout);
      track.removeEventListener("pointerenter", onPointerEnter);
      track.removeEventListener("pointerleave", onPointerLeave);
      track.removeEventListener("focusin", onFocusIn);
      track.removeEventListener("focusout", onFocusOut);
      track.removeEventListener("touchstart", pauseOnTouch);
      track.removeEventListener("touchend", resumeAfterTouch);
      track.removeEventListener("touchcancel", resumeAfterTouch);
    };
  }, []);

  const goToRecognitionStage = (index: number) => {
    const track = recognitionStageTrackRef.current;
    const card = track?.querySelectorAll<HTMLElement>(
      ".recognition-stage-card"
    )[index];
    if (!track || !card) return;

    const trackCenter =
      track.getBoundingClientRect().left + track.clientWidth / 2;
    const cardBounds = card.getBoundingClientRect();
    track.scrollTo({
      left: Math.max(
        0,
        Math.min(
          track.scrollLeft + cardBounds.left + cardBounds.width / 2 - trackCenter,
          track.scrollWidth - track.clientWidth
        )
      ),
      behavior: "smooth",
    });
  };

  useEffect(() => {
    if (!mobileMenuOpen && !policyModalTab) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileMenuOpen(false);
        setPolicyModalTab(null);
      }
    };
    window.addEventListener("keydown", closeOnEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [mobileMenuOpen, policyModalTab]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    if (name === "phone") {
      const cleaned = value.replace(/\D/g, "").slice(0, 10);
      setFormData({ ...formData, phone: cleaned });
      return;
    }
    setFormData({
      ...formData,
      [name]: type === "checkbox" ? checked : value,
    });
  };

  const handleStep2Change = async (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    const target = e.target as HTMLInputElement;
    const { name, value, type, checked } = target;

    if (name === "pincode") {
      const cleanedPin = value.replace(/\D/g, "").slice(0, 6);
      setStep2Data((prev) => ({ ...prev, pincode: cleanedPin }));

      if (cleanedPin.length === 6) {
        try {
          const res = await fetch(
            `https://api.postalpincode.in/pincode/${cleanedPin}`
          );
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

    setStep2Data((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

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
            pincode: (addr.postcode || prev.pincode)
              .replace(/\D/g, "")
              .slice(0, 6),
            areaStreet:
              [addr.road, addr.suburb, addr.neighbourhood]
                .filter(Boolean)
                .join(", ") || prev.areaStreet,
            city: addr.city || addr.town || addr.state_district || prev.city,
            state: addr.state || prev.state,
          }));
        } catch {
          alert(
            "Unable to fetch your location. Please enter your address manually."
          );
        } finally {
          setIsLocating(false);
        }
      },
      () => {
        alert(
          "Location permission denied. Please enter your address manually."
        );
        setIsLocating(false);
      }
    );
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setLoading(true);
    setPaymentStage("nomination_499");
    setKitCompleted(false);
    setFormSubmittedCardVisible(false);
    setPayState("redirecting");

    try {
      const generatedId = await generateNextNominationId();
      setCustomerId(generatedId);
      await setDoc(
        doc(db, "nominations", generatedId),
        {
          id: generatedId,
          name: formData.fullName.trim(),
          contact: formData.phone.trim(),
          email: formData.email.trim(),
          status: "pending",
          paidAmount: 0,
          createdAt: new Date().toISOString(),
          activityLog: arrayUnion({
            step: "Step 1",
            title: "Nomination Form Submitted",
            detail: `${formData.fullName.trim()} • ${formData.phone.trim()} • ${formData.email.trim()}`,
            timestamp: new Date().toISOString(),
          }),
        },
        { merge: true }
      );

      const res = await fetch("/api/payu", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          customerId: generatedId,
          nominationId: generatedId,
          firstname: formData.fullName.trim(),
          productinfo: "Udhyam Excellence Award 2027 Nomination",
          amount: 499,
          stage: "nomination_499",
        }),
      });

      const data = await res.json();

      if (!res.ok || data.error || !data.actionUrl || !data.params) {
        alert(
          data.error ||
            "Unable to load the payment gateway. Please try again."
        );
        setPayState("form1");
        setLoading(false);
        return;
      }

      setPayuData(data);
      submitToPayU(data.actionUrl, data.params);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Please check your internet and try again.";
      alert(`Unable to start nomination: ${message}`);
      setPayState("form1");
      setLoading(false);
    }
  };

  const handleStartKitPayment = async () => {
    if (kitCompleted) {
      setPayState("completed");
      return;
    }

    setLoading(true);
    setPaymentStage("kit_3499");
    setPayState("redirecting");

    try {
      const activeId = await ensureActiveId();
      const res = await fetch("/api/payu", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          customerId: activeId,
          nominationId: activeId,
          firstname: formData.fullName.trim(),
          productinfo: "Udhyam Excellence Award 2027 Award Kit",
          amount: 3499,
          stage: "kit_3499",
        }),
      });

      const data = await res.json();
      if (!res.ok || data.error || !data.actionUrl || !data.params) {
        alert(
          data.error ||
            "Unable to load the payment gateway. Please try again."
        );
        setLoading(false);
        setPayState("kit_payment");
        return;
      }

      setPayuData(data);
      submitToPayU(data.actionUrl, data.params);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Please try again.";
      alert(`Unable to start Award Kit payment: ${message}`);
      setLoading(false);
      setPayState("kit_payment");
    }
  };

  const handlePayuPaymentSuccess = async () => {
    setLoading(true);
    const nowIso = new Date().toISOString();

    try {
      const activeId = await ensureActiveId();
      const generatedTxn =
        payuData?.txnid ||
        (paymentStage === "kit_3499"
          ? `KIT_${activeId}_${Date.now().toString().slice(-6)}`
          : `TXN_${activeId}_${Date.now().toString().slice(-6)}`);
      if (paymentStage === "kit_3499") {
        await setDoc(
          doc(db, "nominations", activeId),
          {
            id: activeId,
            ...(formData.fullName ? { name: formData.fullName.trim() } : {}),
            ...(formData.phone ? { contact: formData.phone.trim() } : {}),
            ...(formData.email ? { email: formData.email.trim() } : {}),
            status: "kit_paid",
            paidAmount: 3998,
            kitPaid: true,
            kitAmount: 3499,
            kitTxnId: generatedTxn,
            kitPaidAt: nowIso,
            activityLog: arrayUnion({
              step: "Step 4",
              title: "₹3,499 Award Kit Paid",
              detail: `Kit Txn ID: ${generatedTxn} • Award Kit Confirmed`,
              timestamp: nowIso,
              amount: 3499,
              txnid: generatedTxn,
            }),
          },
          { merge: true }
        );
        setKitCompleted(true);
        setKitPaymentTxnId(generatedTxn);
        setTimeout(() => {
          setLoading(false);
          setPayState("completed");
          scrollToSection("nomination-card");
        }, 500);
      } else {
        await setDoc(
          doc(db, "nominations", activeId),
          {
            id: activeId,
            ...(formData.fullName ? { name: formData.fullName.trim() } : {}),
            ...(formData.phone ? { contact: formData.phone.trim() } : {}),
            ...(formData.email ? { email: formData.email.trim() } : {}),
            status: "499_paid",
            paidAmount: 499,
            txnid: generatedTxn,
            paidAt: nowIso,
            activityLog: arrayUnion({
              step: "Step 2",
              title: "₹499 Nomination Fee Paid",
              detail: `Txn ID: ${generatedTxn} • PayU Checkout Verified`,
              timestamp: nowIso,
              amount: 499,
              txnid: generatedTxn,
            }),
          },
          { merge: true }
        );
        setFormSubmittedCardVisible(false);
        setTimeout(() => {
          setLoading(false);
          setPayState("form2");
          scrollToSection("nomination-card");
        }, 500);
      }
    } catch (err: any) {
      alert("Payment status update error: " + err.message);
      setLoading(false);
      setPayState(paymentStage === "kit_3499" ? "completed" : "form2");
    }
  };

  const handlePrintReceipt = () => {
    const receipt = document.querySelector<HTMLElement>(".receipt-print-target");
    if (!receipt) {
      alert("The payment receipt is not available to print.");
      return;
    }

    const printWindow = window.open("", "_blank", "width=900,height=900");
    if (!printWindow) {
      alert("Please allow pop-ups to print your receipt.");
      return;
    }

    const stylesheetMarkup = Array.from(
      document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]')
    )
      .map((link) => `<link rel="stylesheet" href="${link.href}">`)
      .join("");
    const embeddedStyles = Array.from(document.querySelectorAll("style"))
      .map((style) => style.outerHTML)
      .join("");

    printWindow.addEventListener("afterprint", () => printWindow.close(), {
      once: true,
    });

    printWindow.document.open();
    printWindow.document.write(`<!doctype html>
      <html lang="en">
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1">
          <title>Award Kit Payment Receipt</title>
          <base href="${window.location.origin}/">
          ${stylesheetMarkup}
          ${embeddedStyles}
          <style>
            html, body { min-height: 0 !important; background: #fff !important; }
            body { margin: 0 !important; padding: 20px !important; }
            .receipt-print-target { position: static !important; width: 100% !important; max-width: 760px !important; margin: 0 auto !important; }
            .receipt-print-actions { display: none !important; }
            @media print {
              @page { margin: 12mm; }
              body { padding: 0 !important; }
              .receipt-print-target { position: static !important; max-width: none !important; margin: 0 !important; }
            }
          </style>
        </head>
        <body>${receipt.outerHTML}</body>
      </html>`);
    printWindow.document.close();

    const stylesheetLoads = Array.from(
      printWindow.document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]')
    ).map(
      (link) =>
        new Promise<void>((resolve) => {
          if (link.sheet) {
            resolve();
            return;
          }

          const finish = () => {
            printWindow.clearTimeout(timeoutId);
            resolve();
          };
          const timeoutId = printWindow.setTimeout(finish, 3000);
          link.addEventListener("load", finish, { once: true });
          link.addEventListener("error", finish, { once: true });
        })
    );

    void Promise.all([
      Promise.all(stylesheetLoads),
      printWindow.document.fonts.ready,
    ]).then(() => {
      if (printWindow.closed) return;
      printWindow.focus();
      printWindow.print();
    });
  };

  const handleBackToHome = () => {
    setFormData({ fullName: "", email: "", phone: "", termsAccepted: false });
    setCustomerId("");
    setStep2Data({
      businessName: "",
      category: "Udhyam Excellence Award",
      customCategory: "",
      designation: "",
      experience: "2–5 years",
      trophyText: "",
      gstUdyam: "",
      journeyNotes: "",
      achievementsNotes: "",
      pincode: "",
      flatHouse: "",
      areaStreet: "",
      landmark: "",
      city: "",
      state: "",
      declarationAccepted: false,
    });
    setPayState("form1");
    setPaymentStage("nomination_499");
    setKitCompleted(false);
    setKitPaymentTxnId("");
    setFormSubmittedCardVisible(false);
    setPayuData(null);
    setPayuTab("upi");
    router.push("/");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleStep2Submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const nowIso = new Date().toISOString();

    const finalCategory =
      step2Data.category === "Other"
        ? step2Data.customCategory.trim() || "Other"
        : step2Data.category;

    const formattedAddress = [
      step2Data.flatHouse.trim(),
      step2Data.areaStreet.trim(),
      step2Data.landmark.trim() ? `Landmark: ${step2Data.landmark.trim()}` : "",
      [step2Data.city.trim(), step2Data.state.trim()].filter(Boolean).join(", "),
    ]
      .filter(Boolean)
      .join(", ");

    try {
      const activeId = await ensureActiveId();
      let alreadyKitPaid = kitCompleted;
      if (!alreadyKitPaid && activeId) {
        try {
          const snap = await getDoc(doc(db, "nominations", activeId));
          if (snap.exists() && isKitAlreadyPaid(snap.data())) {
            alreadyKitPaid = true;
            setKitCompleted(true);
          }
        } catch {}
      }

      const payload: Record<string, any> = {
        id: activeId,
        ...(formData.fullName ? { name: formData.fullName.trim() } : {}),
        ...(formData.phone ? { contact: formData.phone.trim() } : {}),
        ...(formData.email ? { email: formData.email.trim() } : {}),
        brandName: step2Data.businessName.trim(),
        category: finalCategory,
        categoryOption: step2Data.category,
        customCategory: step2Data.customCategory.trim(),
        designation: step2Data.designation.trim(),
        experience: step2Data.experience,
        trophyInscription: step2Data.trophyText.trim(),
        gstUdyam: step2Data.gstUdyam.trim(),
        journeyNotes: step2Data.journeyNotes.trim(),
        achievementsNotes: step2Data.achievementsNotes.trim(),
        address: formattedAddress,
        flatHouse: step2Data.flatHouse.trim(),
        areaStreet: step2Data.areaStreet.trim(),
        landmark: step2Data.landmark.trim(),
        city: step2Data.city.trim(),
        state: step2Data.state.trim(),
        pincode: step2Data.pincode.trim(),
        declarationAccepted: step2Data.declarationAccepted,
        completedAt: nowIso,
        createdAt: nowIso,
        activityLog: arrayUnion({
          step: alreadyKitPaid ? "Step 3 (Updated)" : "Step 3",
          title: alreadyKitPaid
            ? "Address & Trophy Details Updated (Kit Already Paid)"
            : "Business & Assessment Profile Submitted",
          detail: `${step2Data.businessName.trim()} • ${finalCategory} • Trophy: ${step2Data.trophyText.trim()}`,
          timestamp: nowIso,
        }),
      };

      if (!alreadyKitPaid) {
        payload.status = "completed";
        payload.paidAmount = 499;
      }

      await setDoc(doc(db, "nominations", activeId), payload, { merge: true });

      setFormSubmittedCardVisible(true);

      if (alreadyKitPaid) {
        setPayState("completed");
      } else {
        setPayState("kit_payment");
      }
      scrollToSection("nomination-card");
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
      img: "/Campaign/Campaign1-150kb.jpeg",
      title: "Recognising India's Business Heroes",
      badge: "Ceremony Presentation",
    },
    {
      img: "/Campaign/Campaign2-150kb.jpeg",
      title: "India's MSMEs Deserve Recognition",
      badge: "Gold Trophy Plaque",
    },
    {
      img: "/Campaign/Campaign3-155kb.jpeg",
      title: "Celebrate Your Enterprise Journey",
      badge: "National Stage",
    },
    {
      img: "/Campaign/Campaign4-155kb (1).jpeg",
      title: "Your Business Deserves Recognition",
      badge: "Framed Memento",
    },
    {
      img: "/Campaign/Campaign5-150kb.jpeg",
      title: "Excellence in Enterprise & Innovation",
      badge: "Verified Dispatch",
    },
  ];

  const activeStep2CategoryLabel =
    step2Data.category === "Other"
      ? step2Data.customCategory.trim() || "Other"
      : step2Data.category;

  const activePolicy = policyModalTab ? POLICY_CONTENT[policyModalTab] : null;

  return (
    <div className="public-home min-h-screen bg-[#fafaf9] text-slate-800 font-sans selection:bg-amber-400 selection:text-slate-900 overflow-x-hidden">
      <style jsx global>{`
        .announcement-track {
          display: flex;
          width: max-content;
          animation: announcementMarquee 22s linear infinite;
        }
        .announcement-copy {
          flex: 0 0 auto;
          margin: 0;
          padding: 0 24px;
          white-space: nowrap;
        }
        .announcement-copy--duplicate {
          display: block;
        }
        .industry-marquee-track {
          display: flex;
          width: max-content;
          animation: industryMarquee 32s linear infinite;
        }
        .industry-marquee-track--values {
          animation-duration: 26s;
        }
        @keyframes industryMarquee {
          from {
            transform: translateX(0);
          }
          to {
            transform: translateX(-50%);
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .industry-marquee-track {
            animation: none;
          }
        }
        @keyframes announcementMarquee {
          from {
            transform: translateX(0);
          }
          to {
            transform: translateX(-50%);
          }
        }
        @keyframes nominationProgressShimmer {
          from {
            background-position: 100% 0;
          }
          to {
            background-position: -100% 0;
          }
        }
        .nomination-progress-fill {
          background-image: linear-gradient(
            90deg,
            #f59e0b 0%,
            #fde68a 48%,
            #f59e0b 100%
          );
          background-size: 200% 100%;
          transition: width 700ms cubic-bezier(0.2, 0.7, 0.2, 1);
        }
        .nomination-progress-fill.is-loading {
          animation: nominationProgressShimmer 1.4s linear infinite;
        }
        @keyframes nominationStatusPulse {
          0%,
          100% {
            opacity: 1;
            transform: scale(1);
            box-shadow: 0 0 0 0 rgba(251, 191, 36, 0.65);
          }
          50% {
            opacity: 0.68;
            transform: scale(0.84);
            box-shadow: 0 0 0 5px rgba(251, 191, 36, 0);
          }
        }
        .nomination-status-light {
          animation: nominationStatusPulse 1.2s ease-in-out infinite;
        }
        @keyframes msmeBannerPulse {
          0%,
          100% {
            border-color: rgba(245, 158, 11, 0.48);
            box-shadow: 0 8px 24px rgba(245, 158, 11, 0.16);
          }
          50% {
            border-color: rgba(245, 158, 11, 0.82);
            box-shadow: 0 12px 32px rgba(245, 158, 11, 0.28);
          }
        }
        .msme-day-banner {
          border-color: rgba(245, 158, 11, 0.58);
          background: linear-gradient(
            110deg,
            #fffdf5 0%,
            #fbfcf9 52%,
            #f1f8f8 100%
          );
          box-shadow: 0 8px 24px rgba(245, 158, 11, 0.16);
          transition: transform 300ms ease, box-shadow 300ms ease,
            border-color 300ms ease;
        }
        .recognition-stage-track {
          scrollbar-width: none;
          -ms-overflow-style: none;
        }
        .recognition-stage-track::-webkit-scrollbar {
          display: none;
        }
        @media (prefers-reduced-motion: reduce) {
          .recognition-stage-track {
            scroll-behavior: auto;
          }
        }
        @keyframes mobileHeroPhotoBreath {
          0%,
          100% {
            transform: scale(1);
          }
          50% {
            transform: scale(1.045);
          }
        }
        .mobile-hero-photo {
          transform-origin: 50% 28%;
        }
        .glow-card {
          position: relative;
          transition: transform 0.4s cubic-bezier(0.16, 1, 0.3, 1),
            box-shadow 0.4s ease, border-color 0.4s ease;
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
            box-shadow: 0 16px 36px -8px rgba(245, 158, 11, 0.4),
              0 0 25px rgba(245, 158, 11, 0.22) !important;
            border-color: rgba(245, 158, 11, 0.9) !important;
          }
        }

        @keyframes marquee {
          0% {
            transform: translateX(0%);
          }
          100% {
            transform: translateX(-50%);
          }
        }
        .animate-marquee {
          display: flex;
          width: 200%;
          animation: marquee 28s linear infinite;
        }
        .animate-marquee:hover {
          animation-play-state: paused;
        }
        @keyframes mobileCardFloat {
          from {
            transform: translateY(8px) scale(0.99);
          }
          to {
            transform: translateY(0) scale(1);
          }
        }
        @keyframes mobileSectionReveal {
          from {
            opacity: 0.35;
            transform: translateY(24px) scale(0.985);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
        @keyframes faqAnswerIn {
          from {
            opacity: 0;
            transform: translateY(-5px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        @keyframes mobileMenuPopupIn {
          from {
            opacity: 0;
            transform: translateY(-8px) scale(0.985);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
        .mobile-menu-popup {
          animation: mobileMenuPopupIn 180ms ease-out both;
        }
        .faq-answer {
          animation: faqAnswerIn 280ms ease-out both;
        }
        .scroll-reveal {
          transition: opacity 650ms ease,
            transform 650ms cubic-bezier(0.2, 0.7, 0.2, 1);
        }
        .scroll-reveal-ready .scroll-reveal {
          opacity: 0;
          transform: translateY(28px) scale(0.985);
        }
        .scroll-reveal-ready .scroll-reveal.is-visible {
          opacity: 1;
          transform: translateY(0) scale(1);
        }
        @media (max-width: 640px) {
          .mobile-hero-photo {
            animation: mobileHeroPhotoBreath 4.5s ease-in-out infinite;
          }
          .msme-day-banner {
            animation: msmeBannerPulse 3.6s ease-in-out infinite;
          }
          .announcement-track {
            animation-duration: 18s;
          }
          .announcement-copy {
            padding: 0 18px;
          }
          .mobile-section-motion.is-visible {
            animation: mobileSectionReveal 700ms cubic-bezier(0.2, 0.7, 0.2, 1)
              both;
          }
          .msme-day-banner.mobile-section-motion.is-visible {
            animation: mobileSectionReveal 700ms cubic-bezier(0.2, 0.7, 0.2, 1)
                both,
              msmeBannerPulse 3.6s ease-in-out 700ms infinite;
          }
          .scroll-reveal.is-visible .mobile-card-motion,
          .mobile-card-motion.is-visible {
            animation: mobileCardFloat 650ms cubic-bezier(0.2, 0.7, 0.2, 1)
              both;
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .announcement-track,
          .scroll-reveal,
          .scroll-reveal-ready .scroll-reveal,
          .mobile-section-motion,
          .mobile-card-motion,
          .scroll-reveal.is-visible .mobile-card-motion,
          .mobile-card-motion.is-visible,
          .faq-answer,
          .mobile-menu-popup,
          .mobile-hero-photo,
          .msme-day-banner,
          .msme-day-banner.mobile-section-motion.is-visible,
          .nomination-progress-fill,
          .nomination-status-light,
          .animate-marquee {
            animation: none;
            opacity: 1;
            transform: none;
            transition: none;
          }
          .announcement-track {
            width: 100%;
            justify-content: center;
            animation: none;
          }
          .announcement-copy {
            padding: 0 8px;
            text-align: center;
            white-space: normal;
          }
          .announcement-copy--duplicate {
            display: none;
          }
        }
        @media (min-width: 641px) {
          .msme-day-banner:hover,
          .msme-day-banner:focus-within {
            transform: translateY(-3px);
            border-color: rgba(245, 158, 11, 0.98);
            box-shadow: 0 0 0 1px rgba(245, 158, 11, 0.65),
              0 0 28px rgba(245, 158, 11, 0.4),
              0 16px 38px rgba(245, 158, 11, 0.22);
          }
        }
      `}</style>

      {/* 1. AWARDS ANNOUNCEMENT BAR */}
      <div className="overflow-hidden border-b border-amber-400/30 bg-gradient-to-r from-[#071329] via-[#132642] to-[#2a2112] px-3 py-2 text-[10px] font-bold tracking-[0.12em] text-[#e6d7b0] shadow-xs sm:text-xs">
        <div className="announcement-track">
          <p className="announcement-copy">
            <span className="bg-gradient-to-b from-[#fff0b3] via-[#e6b33c] to-[#a97517] bg-clip-text font-black text-transparent">
              Recognizing Excellence.
            </span>{" "}
            <span className="text-white">
              Honoring Achievements across India.
            </span>
          </p>
          <p
            aria-hidden="true"
            className="announcement-copy announcement-copy--duplicate"
          >
            <span className="bg-gradient-to-b from-[#fff0b3] via-[#e6b33c] to-[#a97517] bg-clip-text font-black text-transparent">
              Recognizing Excellence.
            </span>{" "}
            <span className="text-white">
              Honoring Achievements across India.
            </span>
          </p>
        </div>
      </div>

      {/* 2. NAVBAR */}
      <header className="sticky top-0 z-50 bg-gradient-to-r from-[#071329] via-[#0c1d36] to-[#1a1814] text-white border-b border-amber-400/25 shadow-md">
        <div className="max-w-7xl mx-auto px-3.5 sm:px-4 h-14 sm:h-20 flex items-center justify-between gap-3">
          <div
            className="cursor-pointer min-w-0"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          >
            <UdhyamBrandBadge />
          </div>

          <nav className="hidden lg:flex items-center gap-8 text-xs font-semibold text-slate-300 uppercase tracking-wider shrink-0">
            <button
              onClick={() => scrollToSection("process-flow")}
              className="hover:text-amber-400 transition-colors"
            >
              Process
            </button>
            <button
              onClick={() => scrollToSection("award-kit")}
              className="hover:text-amber-400 transition-colors"
            >
              Award Kit
            </button>
            <button
              onClick={() => scrollToSection("pricing-section")}
              className="hover:text-amber-400 transition-colors"
            >
              Pricing
            </button>
            <button
              onClick={() => scrollToSection("faq-section")}
              className="hover:text-amber-400 transition-colors"
            >
              FAQ
            </button>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => scrollToSection("nomination-card")}
              className="hidden sm:inline-block bg-[#f59e0b] hover:bg-amber-400 text-slate-950 font-bold px-5 py-2 rounded-lg text-xs sm:text-sm transition-all shadow-md active:scale-95 uppercase tracking-wider hover:shadow-amber-500/30"
            >
              Nominate Now
            </button>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="rounded-lg p-2 text-slate-200 transition-colors hover:bg-white/10 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 lg:hidden"
              aria-label={
                mobileMenuOpen
                  ? "Close navigation menu"
                  : "Open navigation menu"
              }
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation-dialog"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5 text-amber-400" />
              ) : (
                <Menu className="w-5 h-5 text-amber-400" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* MOBILE TRANSPARENT FROSTED-GLASS POPUP */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-[60] flex items-start justify-center overflow-y-auto bg-slate-950/65 px-3 pb-4 pt-12 backdrop-blur-sm lg:hidden sm:pt-24"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setMobileMenuOpen(false);
          }}
        >
          <div
            id="mobile-navigation-dialog"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
            className="mobile-menu-popup max-h-[calc(100vh-4rem)] w-full max-w-md overflow-y-auto overscroll-contain rounded-[22px] border border-amber-300/25 bg-gradient-to-b from-[#101d37] via-[#111a31] to-[#071329] text-white shadow-[0_24px_80px_rgba(2,6,23,0.65)] ring-1 ring-white/10"
          >
            <div className="space-y-4 p-5">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <UdhyamBrandBadge compact />
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-sm text-slate-400 transition-colors hover:text-white shrink-0"
                >
                  Close
                </button>
              </div>

              <div className="flex flex-col">
                <button
                  onClick={() => scrollToSection("process-flow")}
                  className="flex items-center justify-between border-b border-white/10 py-3.5 text-left text-sm font-medium text-slate-100 transition-colors hover:text-amber-400"
                >
                  <span>How It Works</span>
                  <ArrowRight className="h-4 w-4 text-slate-400" />
                </button>
                <button
                  onClick={() => scrollToSection("award-kit")}
                  className="flex items-center justify-between border-b border-white/10 py-3.5 text-left text-sm font-medium text-slate-100 transition-colors hover:text-amber-400"
                >
                  <span>Award Kit</span>
                  <ArrowRight className="h-4 w-4 text-slate-400" />
                </button>
                <button
                  onClick={() => scrollToSection("pricing-section")}
                  className="flex items-center justify-between border-b border-white/10 py-3.5 text-left text-sm font-medium text-slate-100 transition-colors hover:text-amber-400"
                >
                  <span>Pricing</span>
                  <ArrowRight className="h-4 w-4 text-slate-400" />
                </button>
                <button
                  onClick={() => scrollToSection("faq-section")}
                  className="flex items-center justify-between border-b border-white/10 py-3.5 text-left text-sm font-medium text-slate-100 transition-colors hover:text-amber-400"
                >
                  <span>FAQs</span>
                  <ArrowRight className="h-4 w-4 text-slate-400" />
                </button>
              </div>

              <button
                onClick={() => scrollToSection("nomination-card")}
                className="mt-1 w-full rounded-lg bg-gradient-to-r from-[#ff9800] to-[#f57c00] py-3.5 text-sm font-bold uppercase tracking-wider text-slate-950 shadow-lg shadow-amber-500/25 transition active:scale-[0.98]"
              >
                Start Nomination · ₹499
              </button>
            </div>
            <div className="flex items-center justify-between border-t border-white/10 px-5 py-4 text-xs text-slate-400">
              <a
                href="tel:07971900008"
                className="transition hover:text-amber-300"
              >
                Call: 07971900008
              </a>
              <span className="text-amber-300/80">PRESTIGE EXCELLENCE FORUM</span>
            </div>
          </div>
        </div>
      )}

      {/* 3. IMAGE-LED HERO */}
      <section className="relative isolate overflow-hidden bg-[#071329] text-white sm:min-h-[620px]">
        <Image
          src="/Photo/Desctop-200kb.jpeg"
          alt="Business owners holding their recognition award"
          fill
          priority
          sizes="100vw"
          className="absolute inset-0 hidden h-full w-full object-cover object-[62%_38%] sm:block"
        />
        <div className="absolute inset-0 hidden bg-gradient-to-r from-[#071329] via-[#071329]/95 to-[#071329]/20 sm:block" />
        <div className="absolute inset-0 hidden bg-[radial-gradient(#fbbf24_0.7px,transparent_0.7px)] [background-size:20px_20px] opacity-[0.12] sm:block" />

        <div className="relative h-[340px] overflow-hidden sm:hidden">
          <Image
            src="/Photo/phone-view2-200kb.jpeg"
            alt="Award winners at a recognition ceremony"
            fill
            priority
            sizes="100vw"
            className="mobile-hero-photo object-cover object-[50%_24%]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#071329] via-[#071329]/10 to-[#071329]/10" />
          <div className="absolute left-5 top-5 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.16em] text-amber-200">
            <Trophy className="h-4 w-4" />
            Illustrative award moment
          </div>
        </div>

        <div className="relative mx-auto flex max-w-7xl items-center px-5 py-8 sm:min-h-[620px] sm:px-8 sm:py-14 lg:px-10">
          <div className="max-w-2xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-amber-400/25 bg-amber-400/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-amber-300 sm:text-xs">
              <Sparkles className="h-3.5 w-3.5" />
              UDHYAM EXCELLENCE AWARD 2027
            </div>
            <h1 className="max-w-xl font-serif text-4xl font-bold leading-[1.04] tracking-tight text-white sm:text-6xl lg:text-7xl">
              Celebrating the people behind India’s growing businesses.
            </h1>
            <p className="mt-6 max-w-xl text-sm leading-7 text-slate-200 sm:text-base">
              Share your business journey and explore an independent recognition platform created for MSMEs and entrepreneurs.
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <button
                onClick={() => scrollToSection("nomination-card")}
                className="w-full rounded-lg bg-amber-400 px-5 py-3 text-sm font-extrabold text-[#071329] shadow-lg shadow-amber-400/20 transition hover:-translate-y-0.5 hover:bg-amber-300 sm:w-auto"
              >
                Start nomination · ₹499
              </button>
              <button
                onClick={() => scrollToSection("process-flow")}
                className="w-full rounded-lg border border-white/25 bg-white/5 px-5 py-3 text-sm font-bold text-white transition hover:border-amber-300/70 hover:bg-white/10 sm:w-auto"
              >
                See how it works
              </button>
            </div>
            <div className="mt-4 flex items-center gap-2 rounded-lg border border-amber-300/20 bg-amber-400/5 px-3 py-2 text-xs text-amber-100 sm:hidden">
              <ShieldCheck className="h-4 w-4 shrink-0 text-amber-300" />
              ₹499 includes application &amp; basic profile review.
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2 text-[9px] font-medium text-slate-200 sm:mt-6 sm:flex sm:flex-wrap sm:gap-x-5 sm:gap-y-2 sm:text-xs">
              <span className="flex min-h-[64px] flex-col items-center justify-center gap-1 rounded-xl border border-white/10 bg-white/5 px-1.5 py-2 text-center leading-tight sm:min-h-0 sm:flex-row sm:justify-start sm:gap-2 sm:rounded-none sm:border-0 sm:bg-transparent sm:px-0 sm:py-0 sm:text-left">
                <ShieldCheck className="h-4 w-4 shrink-0 text-amber-300" />{" "}
                Independent initiative
              </span>
              <span className="flex min-h-[64px] flex-col items-center justify-center gap-1 rounded-xl border border-white/10 bg-white/5 px-1.5 py-2 text-center leading-tight sm:min-h-0 sm:flex-row sm:justify-start sm:gap-2 sm:rounded-none sm:border-0 sm:bg-transparent sm:px-0 sm:py-0 sm:text-left">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-amber-300" />{" "}
                Secure checkout
              </span>
              <span className="flex min-h-[64px] flex-col items-center justify-center gap-1 rounded-xl border border-white/10 bg-white/5 px-1.5 py-2 text-center leading-tight sm:min-h-0 sm:flex-row sm:justify-start sm:gap-2 sm:rounded-none sm:border-0 sm:bg-transparent sm:px-0 sm:py-0 sm:text-left">
                <SlidersHorizontal className="h-4 w-4 shrink-0 text-amber-300" />{" "}
                Custom open categories
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 4. INDUSTRY AND VALUES MARQUEE */}
      <div className="relative z-10 overflow-hidden border-y border-amber-400/20 bg-[#071329] py-3 text-amber-100 sm:py-4">
        <div
          aria-label="Industries served"
          className="overflow-hidden whitespace-nowrap"
        >
          <div className="industry-marquee-track">
            {[0, 1].map((copy) => (
              <div
                key={copy}
                aria-hidden={copy === 1}
                className="flex shrink-0 items-center gap-5 px-3 text-[10px] font-extrabold tracking-[0.16em] sm:gap-8 sm:px-5 sm:text-xs sm:tracking-[0.2em]"
              >
                {[
                  "MANUFACTURING",
                  "TECHNOLOGY",
                  "RETAIL",
                  "EXPORTS",
                  "SERVICES",
                  "D2C",
                  "TEXTILES",
                  "FOOD",
                  "LOGISTICS",
                ].map((industry) => (
                  <span key={industry} className="flex items-center gap-5 sm:gap-8">
                    {industry}
                    <span aria-hidden="true" className="text-amber-400">
                      ✦
                    </span>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 5. RECOGNITION SNAPSHOT */}
      <section className="bg-[#fafaf9] px-2 py-4 text-white sm:px-0 sm:py-0">
        <div className="relative isolate mx-auto min-h-[400px] overflow-hidden rounded-[28px] bg-[#071329] px-3 pb-12 pt-16 sm:min-h-[480px] sm:rounded-none sm:px-6 sm:pb-16 sm:pt-24">
          <Image
            src="/Photo/Recognition1.jpeg"
            alt=""
            fill
            sizes="(max-width: 640px) 100vw, 1280px"
            className="absolute inset-0 -z-20 object-cover object-center"
          />
          <div className="absolute inset-0 -z-10 bg-[#071329]/65" />
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 z-10 h-14 w-full sm:h-16"
            viewBox="0 0 1440 90"
            preserveAspectRatio="none"
          >
            <path
              fill="#fafaf9"
              d="M0 0H1440V34C1320 68 1240 20 1100 38S850 68 700 40 430 13 280 39 80 66 0 38Z"
            />
          </svg>
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-14 w-full sm:h-16"
            viewBox="0 0 1440 90"
            preserveAspectRatio="none"
          >
            <path
              fill="#fafaf9"
              d="M0 90V54C140 27 230 70 380 51S650 26 800 52 1080 74 1230 49 1370 37 1440 54V90Z"
            />
          </svg>
          <div className="relative z-0 mx-auto max-w-5xl text-center">
            <span className="text-[9px] font-black uppercase tracking-[0.24em] text-amber-300 sm:text-xs sm:tracking-[0.3em]">
              UDHYAM EXCELLENCE AWARD 2027
            </span>
            <h2 className="mx-auto mt-3 max-w-3xl text-[26px] font-bold leading-tight text-white sm:text-5xl">
              Recognition, made clear from the start.
            </h2>
            <div className="mt-6 grid grid-cols-3 gap-2 sm:mt-8 sm:gap-6">
              {[
                {
                  icon: SlidersHorizontal,
                  value: "Custom",
                  label: "Open categories",
                },
                { icon: Layers, value: "5", label: "Clear process stages" },
                { icon: CreditCard, value: "₹499", label: "Nomination fee" },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl border border-white/15 bg-slate-950/35 px-1.5 py-3 shadow-xl backdrop-blur-md sm:rounded-2xl sm:px-5 sm:py-5"
                >
                  <item.icon className="mx-auto h-5 w-5 text-amber-300 sm:h-7 sm:w-7" />
                  <div className="mt-2 text-2xl font-black text-white sm:mt-3 sm:text-4xl">
                    {item.value}
                  </div>
                  <div className="mt-1 text-[9px] font-semibold leading-tight text-slate-200 sm:text-sm">
                    {item.label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <div className="relative z-10 overflow-hidden border-y border-amber-400/20 bg-[#071329] py-3 sm:py-4">
        <div
          aria-label="Business growth, leadership, innovation, and entrepreneurship"
          className="overflow-hidden whitespace-nowrap"
        >
          <div className="industry-marquee-track industry-marquee-track--values">
            {[0, 1].map((copy) => (
              <div
                key={copy}
                aria-hidden={copy === 1}
                className="flex shrink-0 items-center gap-5 px-3 text-[9px] font-bold tracking-[0.18em] text-amber-300 sm:gap-8 sm:px-5 sm:text-[11px] sm:tracking-[0.22em]"
              >
                {[
                  "BUSINESS GROWTH",
                  "LEADERSHIP",
                  "INNOVATION",
                  "ENTREPRENEURSHIP",
                ].map((value) => (
                  <span key={value} className="flex items-center gap-5 sm:gap-8">
                    {value}
                    <span aria-hidden="true" className="text-white/70">
                      ✦
                    </span>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 6. MSME DAY BANNER CARD */}
      <section className="mx-auto max-w-7xl px-3 py-6 sm:px-4 sm:py-12">
        <div className="msme-day-banner flex flex-col items-center justify-between gap-4 rounded-2xl border p-4 sm:flex-row sm:gap-6 sm:rounded-[20px] sm:p-10">
          <div className="flex w-full items-start gap-3 sm:gap-5">
            <div className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-lg bg-[#071329] font-bold text-amber-400 shadow-md sm:h-[68px] sm:w-[68px] sm:rounded-[20px]">
              <span className="text-base leading-none sm:text-2xl">27</span>
              <span className="text-[8px] uppercase tracking-wider text-slate-300 sm:text-[10px]">
                JUNE
              </span>
            </div>
            <div>
              <h2 className="mb-1 font-serif text-lg font-bold leading-snug text-slate-900 sm:mb-2 sm:text-3xl">
                Honoring the businesses that move India forward.
              </h2>
              <p className="text-xs font-light leading-relaxed text-slate-600 sm:text-base">
                Celebrated worldwide on 27 June, MSME Day highlights small
                enterprises. UDHYAM EXCELLENCE AWARD 2027 is an independent
                recognition initiative built to honor this thriving community.
              </p>
            </div>
          </div>
          <button
            onClick={() => scrollToSection("nomination-card")}
            className="w-full shrink-0 rounded-lg bg-gradient-to-r from-[#071329] to-[#173c5c] px-4 py-3 text-center text-[13px] font-semibold tracking-wider text-white shadow-md transition-all active:scale-95 hover:shadow-lg sm:px-6 sm:py-4 sm:text-base md:w-auto md:min-w-[200px]"
          >
            Nominate at ₹499
          </button>
        </div>
      </section>

      {/* 7. BUSINESS RECOGNITION INTRODUCTION */}
      <section className="px-4 py-10 sm:px-6 sm:py-16">
        <div className="mx-auto grid max-w-7xl items-center gap-8 lg:grid-cols-2 lg:gap-16">
          <div className="relative mx-auto grid h-[310px] w-full max-w-[500px] grid-cols-2 items-center justify-items-center sm:h-[390px]">
            <Image
              src="/Circule/cercule-1-150kb.jpeg"
              alt="Business team celebrating an award"
              width={224}
              height={224}
              sizes="(max-width: 640px) 160px, 224px"
              className="h-40 w-40 rounded-full border-4 border-white object-cover shadow-xl sm:h-56 sm:w-56"
            />
            <Image
              src="/Circule/cercule-2-150kb.jpeg"
              alt="Recognition trophy on display"
              width={160}
              height={160}
              sizes="(max-width: 640px) 112px, 160px"
              className="-ml-8 mt-8 h-28 w-28 rounded-full border-4 border-white object-cover shadow-xl sm:-ml-12 sm:h-40 sm:w-40"
            />
            <Image
              src="/Circule/cercule-3-150kb.jpeg"
              alt="Entrepreneurs holding their award"
              width={160}
              height={160}
              sizes="(max-width: 640px) 112px, 160px"
              className="ml-3 -mt-7 h-28 w-28 rounded-full border-4 border-white object-cover shadow-xl sm:h-40 sm:w-40"
            />
            <Image
              src="/Circule/cercule-4-150kb.jpeg"
              alt="Award trophy and certificate set"
              width={208}
              height={208}
              sizes="(max-width: 640px) 144px, 208px"
              className="-ml-8 -mt-2 h-36 w-36 rounded-full border-4 border-white object-cover shadow-xl sm:-ml-12 sm:h-52 sm:w-52"
            />
          </div>
          <div className="max-w-xl">
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-amber-700 sm:text-xs">
              A platform for growing businesses
            </span>
            <h2 className="mt-3 font-sans text-3xl font-bold leading-tight text-[#071329] sm:text-5xl">
              Your business journey deserves to be recognised.
            </h2>
            <p className="mt-4 text-sm leading-7 text-slate-600 sm:text-base">
              UDHYAM EXCELLENCE AWARD 2027 is an independent recognition
              initiative for entrepreneurs and businesses. Explore the award
              categories, share your journey, and understand each step before you
              nominate.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {[
                "Business growth",
                "Entrepreneurship",
                "Innovation",
                "Leadership",
              ].map((item) => (
                <span
                  key={item}
                  className="rounded-full border border-amber-200 bg-amber-50/70 px-3 py-1.5 text-xs font-semibold text-slate-700"
                >
                  {item}
                </span>
              ))}
            </div>
            <button
              onClick={() => scrollToSection("nomination-card")}
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#d70852] px-5 py-3 text-sm font-bold text-white shadow-lg transition hover:-translate-y-0.5 hover:bg-[#bd0648]"
            >
              Explore nomination <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>

      {/* 8. TWO-TONE SPLIT NOMINATION FORM CARD */}
      <section
        id="nomination-card"
        className={`py-5 sm:py-8 px-3 sm:px-4 mx-auto ${
          payState === "completed" ? "max-w-4xl" : "max-w-5xl"
        }`}
      >
        <div
          className={`glow-card bg-white rounded-xl sm:rounded-2xl shadow-xl border border-slate-200 overflow-hidden ${
            payState === "completed" ? "block" : "grid grid-cols-1 md:grid-cols-12"
          }`}
        >
          <div
            className={`${
              payState === "completed"
                ? "hidden"
                : "md:col-span-5 bg-[#071329] p-4 sm:p-8 text-white flex flex-col justify-between"
            }`}
          >
            <div>
              <span className="text-[9px] sm:text-[11px] uppercase tracking-widest text-amber-400 font-bold block mb-1">
                {payState === "form2"
                  ? "STEP 2 UNLOCKED"
                  : payState === "kit_payment"
                  ? "STEP 4 • AWARD KIT CHECKOUT"
                  : "START YOUR NOMINATION"}
              </span>
              <h3 className="text-base sm:text-2xl font-serif font-bold text-white mb-1.5 sm:mb-3">
                {payState === "form2"
                  ? "₹499 Paid! Enter Business & Trophy Details."
                  : payState === "kit_payment"
                  ? "Complete ₹3,499 Award Kit Payment."
                  : "Your recognition starts with one simple step."}
              </h3>
              <p className="text-[10.5px] sm:text-xs text-slate-300 leading-relaxed mb-3 sm:mb-6 font-light">
                {payState === "form2"
                  ? "Your ₹499 nomination fee has been successfully received. Please complete your award category, business profile, trophy inscription, courier dispatch address, and declaration below."
                  : payState === "kit_payment"
                  ? "Your nomination dossier has been saved. Proceed to Step 4 to complete the ₹3,499 Award Kit & Recognition Package payment via PayU."
                  : "Pay the ₹499 nomination fee with your basic contact details. Once payment is complete, submit your detailed business profile to proceed."}
              </p>

              <div className="mb-3 sm:mb-5">
                <div className="mb-1.5 flex items-center justify-between text-[8px] font-bold uppercase tracking-[0.14em] text-slate-300 sm:text-[10px]">
                  <span>Nomination progress</span>
                  <span className="text-amber-300">{nominationProgress}%</span>
                </div>
                <div
                  role="progressbar"
                  aria-label="Nomination progress"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={nominationProgress}
                  className="h-1.5 overflow-hidden rounded-full bg-slate-700 sm:h-2"
                >
                  <div
                    className={`nomination-progress-fill h-full rounded-full ${
                      loading || payState === "redirecting" || payState === "payu"
                        ? "is-loading"
                        : ""
                    }`}
                    style={{ width: `${nominationProgress}%` }}
                  />
                </div>
              </div>

              {payState === "form1" && (
                <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-amber-300/25 bg-amber-400/10 px-2.5 py-1 text-[8px] font-bold uppercase tracking-wide text-amber-100 sm:mb-5 sm:text-[10px]">
                  <span
                    className="nomination-status-light h-2 w-2 rounded-full bg-amber-300"
                    aria-hidden="true"
                  />
                  Limited slots · Nominations close soon
                </div>
              )}

              <div className="space-y-1.5 sm:space-y-3 text-[10px] sm:text-xs text-slate-200">
                <div
                  className={`flex items-center gap-2 ${
                    payState === "form2" ||
                    payState === "kit_payment" ||
                    payState === "completed"
                      ? "text-emerald-400 font-semibold"
                      : ""
                  }`}
                >
                  <span
                    className={`w-4 h-4 rounded-full flex items-center justify-center font-bold text-[8.5px] ${
                      payState === "form2" ||
                      payState === "kit_payment" ||
                      payState === "completed"
                        ? "bg-emerald-500 text-white"
                        : "bg-amber-500 text-slate-950"
                    }`}
                  >
                    {payState === "form2" ||
                    payState === "kit_payment" ||
                    payState === "completed"
                      ? "✓"
                      : "1"}
                  </span>
                  <span>Enter name, email and mobile</span>
                </div>
                <div
                  className={`flex items-center gap-2 ${
                    payState === "form2" ||
                    payState === "kit_payment" ||
                    payState === "completed"
                      ? "text-emerald-400 font-semibold"
                      : ""
                  }`}
                >
                  <span
                    className={`w-4 h-4 rounded-full flex items-center justify-center font-bold text-[8.5px] ${
                      payState === "form2" ||
                      payState === "kit_payment" ||
                      payState === "completed"
                        ? "bg-emerald-500 text-white"
                        : "bg-amber-500 text-slate-950"
                    }`}
                  >
                    {payState === "form2" ||
                    payState === "kit_payment" ||
                    payState === "completed"
                      ? "✓"
                      : "2"}
                  </span>
                  <span>Pay ₹499 securely through PayU</span>
                </div>
                <div
                  className={`flex items-center gap-2 ${
                    payState === "form2"
                      ? "text-amber-300 font-bold"
                      : payState === "kit_payment" || payState === "completed"
                      ? "text-emerald-400 font-semibold"
                      : "text-slate-400"
                  }`}
                >
                  <span
                    className={`w-4 h-4 rounded-full flex items-center justify-center font-bold text-[8.5px] ${
                      payState === "kit_payment" || payState === "completed"
                        ? "bg-emerald-500 text-white"
                        : "bg-amber-500 text-slate-950"
                    }`}
                  >
                    {payState === "kit_payment" || payState === "completed"
                      ? "✓"
                      : "3"}
                  </span>
                  <span>
                    Complete business details {payState === "form2" ? "(Active)" : ""}
                  </span>
                </div>
              </div>
            </div>

          </div>

          <div
            className={`${
              payState === "completed"
                ? "w-full bg-white p-3 sm:p-6"
                : "md:col-span-7 bg-white p-4 sm:p-8"
            }`}
          >
            {(payState === "form1" ||
              payState === "redirecting" ||
              payState === "payu") && (
              <>
                <div className="flex items-center justify-between border-b border-slate-100 pb-2.5 sm:pb-4 mb-3 sm:mb-6">
                  <div>
                    <span className="text-[8.5px] sm:text-[10px] font-bold text-slate-400 uppercase tracking-widest block">
                      SECURE NOMINATION FORM (STEP 1)
                    </span>
                    <h4 className="text-base sm:text-xl font-bold text-slate-900">
                      Pay ₹499 &amp; Apply
                    </h4>
                  </div>
                  <div className="w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                    <CheckCircle2 className="w-3.5 h-3.5 sm:w-5 sm:h-5" />
                  </div>
                </div>

                <form onSubmit={handleFormSubmit} className="space-y-2.5 sm:space-y-4">
                  <div>
                    <label className="text-[10.5px] sm:text-xs font-semibold text-slate-700 block mb-0.5 sm:mb-1">
                      Full Name *
                    </label>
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
                      <label className="text-[10.5px] sm:text-xs font-semibold text-slate-700 block mb-0.5 sm:mb-1">
                        Email Address *
                      </label>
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
                      <label className="text-[10.5px] sm:text-xs font-semibold text-slate-700 block mb-0.5 sm:mb-1">
                        Contact Number *
                      </label>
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
                    <label
                      htmlFor="terms"
                      className="text-[9px] sm:text-[11px] text-slate-500 leading-snug cursor-pointer select-none"
                    >
                      I understand that the ₹499 fee covers application submission
                      and initial profile review. Nomination does not guarantee
                      selection. The optional Award Kit is separate.
                    </label>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold py-2.5 sm:py-3.5 rounded-lg text-xs sm:text-sm flex items-center justify-center gap-2 transition-all shadow-md active:scale-[0.99] mt-1.5 sm:mt-3 hover:shadow-lg hover:shadow-amber-500/30"
                  >
                    <CreditCard className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    {loading
                      ? "Connecting to PayU..."
                      : "Pay ₹499 & Submit Nomination →"}
                  </button>

                  <p className="text-[8.5px] sm:text-[10px] text-center text-slate-400 leading-tight">
                    You will be redirected to PayU’s secure checkout. This is an
                    independent recognition initiative and is not affiliated with
                    any government department or scheme.
                  </p>
                </form>
              </>
            )}

            {payState === "form2" && (
              <>
                <div className="flex items-center justify-between border-b border-emerald-100 pb-2.5 sm:pb-3 mb-3 bg-emerald-50/60 p-2.5 rounded-lg border">
                  <div>
                    <span className="text-[8.5px] sm:text-[9.5px] font-bold text-emerald-700 uppercase tracking-widest block">
                      PAYU PAYMENT VERIFIED (₹499) • ID: {customerId}
                    </span>
                    <h4 className="text-sm sm:text-base font-bold text-slate-900">
                      Step 2: Eligibility Assessment, Profile &amp; Courier
                      Address
                    </h4>
                  </div>
                  <div className="w-6 h-6 rounded-full bg-emerald-500 text-white flex items-center justify-center font-bold text-xs">
                    ✓
                  </div>
                </div>

                <div className="bg-amber-50/80 border border-amber-200 rounded-xl p-2.5 sm:p-3 mb-2.5 sm:mb-3 text-[10px] sm:text-[11px] text-slate-700 leading-relaxed space-y-1">
                  <div className="font-bold text-slate-900 uppercase tracking-wider text-[9px]">
                    Award Eligibility &amp; Recognition Assessment (₹499
                    Registration Confirmed)
                  </div>
                  <p>
                    Thank you for completing your ₹499 nomination registration.
                    This assessment helps the review team examine your
                    professional journey, achievements, and eligibility.
                  </p>
                  <p className="text-slate-600">
                    {kitCompleted
                      ? "Your ₹3,499 Award Kit payment is already confirmed. Saving updates below will keep your confirmation intact without asking for payment again."
                      : "After saving your dossier below, you will proceed directly to Step 4 to pay ₹3,499 for the Award Kit & Recognition Package."}
                  </p>
                </div>

                <form
                  noValidate
                  onSubmit={handleStep2Submit}
                  className="space-y-2.5 sm:space-y-3"
                >
                  <div className="bg-slate-50/90 border border-slate-200 rounded-xl p-2.5 sm:p-3 space-y-2">
                    <div className="text-[9.5px] font-bold uppercase tracking-wider text-amber-700">
1. Nomination Verification &amp; Award Programme
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
                      <div>
                        <label className="text-[10px] sm:text-xs font-semibold text-slate-700 block mb-0.5">
                          Award Programme / Category
                        </label>
                        <select
                          name="category"
                          value={step2Data.category}
                          onChange={handleStep2Change}
                          className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-[11px] sm:text-xs text-slate-900 focus:outline-none focus:border-amber-500"
                        >
                          {AWARD_CATEGORIES.map((award) => (
                            <option key={award} value={award}>
                              {award}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="text-[10px] sm:text-xs font-semibold text-slate-700 block mb-0.5">
                          Name on Trophy / Certificate
                        </label>
                        <input
                          type="text"
                          name="trophyText"
                          placeholder="Exact name for certificate & trophy"
                          value={step2Data.trophyText}
                          onChange={handleStep2Change}
                          className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-[11px] sm:text-xs text-slate-900 focus:outline-none focus:border-amber-500"
                        />
                      </div>
                    </div>

                    {step2Data.category === "Other" && (
                      <div>
                        <label className="text-[10px] sm:text-xs font-semibold text-slate-700 block mb-0.5">
                          Specify Other Award / Category
                        </label>
                        <input
                          type="text"
                          name="customCategory"
                          placeholder="Enter your custom award or category name"
                          value={step2Data.customCategory}
                          onChange={handleStep2Change}
                          className="w-full bg-white border border-amber-400 rounded-lg px-2.5 py-1.5 text-[11px] sm:text-xs text-slate-900 focus:outline-none focus:border-amber-500"
                        />
                      </div>
                    )}
                  </div>

                  <div className="bg-slate-50/90 border border-slate-200 rounded-xl p-2.5 sm:p-3 space-y-2">
                    <div className="text-[9.5px] font-bold uppercase tracking-wider text-amber-700">
2. Professional Profile &amp; Eligibility
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
                      <div>
                        <label className="text-[10px] sm:text-xs font-semibold text-slate-700 block mb-0.5">
                          Organisation / Business Name
                        </label>
                        <input
                          type="text"
                          name="businessName"
                          placeholder="Company/business name or Independent"
                          value={step2Data.businessName}
                          onChange={handleStep2Change}
                          className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-[11px] sm:text-xs text-slate-900 focus:outline-none focus:border-amber-500"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] sm:text-xs font-semibold text-slate-700 block mb-0.5">
                          Current Profession / Designation
                        </label>
                        <input
                          type="text"
                          name="designation"
                          placeholder="e.g. Founder, MD, Doctor, Consultant"
                          value={step2Data.designation}
                          onChange={handleStep2Change}
                          className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-[11px] sm:text-xs text-slate-900 focus:outline-none focus:border-amber-500"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
                      <div>
                        <label className="text-[10px] sm:text-xs font-semibold text-slate-700 block mb-0.5">
                          Relevant Professional Experience
                        </label>
                        <select
                          name="experience"
                          value={step2Data.experience}
                          onChange={handleStep2Change}
                          className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-[11px] sm:text-xs text-slate-900 focus:outline-none focus:border-amber-500"
                        >
                          <option>Less than 2 years</option>
                          <option>2–5 years</option>
                          <option>6–10 years</option>
                          <option>11–20 years</option>
                          <option>More than 20 years</option>
                        </select>
                      </div>
                      <div>
                        <label className="text-[10px] sm:text-xs font-semibold text-slate-700 block mb-0.5">
                          Registration / Udyam / GST (Optional)
                        </label>
                        <input
                          type="text"
                          name="gstUdyam"
                          placeholder="e.g. UDYAM-UP-00-XXXX or Not Applicable"
                          value={step2Data.gstUdyam}
                          onChange={handleStep2Change}
                          className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-[11px] sm:text-xs text-slate-900 focus:outline-none focus:border-amber-500"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
                      <div>
                        <label className="text-[10px] sm:text-xs font-semibold text-slate-700 block mb-0.5">
                          Professional Journey (60–80 words summary)
                        </label>
                        <input
                          type="text"
                          name="journeyNotes"
                          placeholder="Work, area of expertise & responsibilities"
                          value={step2Data.journeyNotes}
                          onChange={handleStep2Change}
                          className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-[11px] sm:text-xs text-slate-900 focus:outline-none focus:border-amber-500"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] sm:text-xs font-semibold text-slate-700 block mb-0.5">
                          Two Significant Achievements (Max 120 words)
                        </label>
                        <input
                          type="text"
                          name="achievementsNotes"
                          placeholder="Awards, projects, growth or milestones"
                          value={step2Data.achievementsNotes}
                          onChange={handleStep2Change}
                          className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-[11px] sm:text-xs text-slate-900 focus:outline-none focus:border-amber-500"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="bg-slate-50/90 border border-slate-200 rounded-xl p-2.5 sm:p-3 space-y-2">
                    <div className="text-[9.5px] font-bold uppercase tracking-wider text-amber-700">
3. Courier Delivery Address
                    </div>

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

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
                      <div>
                        <label className="text-[10px] sm:text-xs font-semibold text-slate-700 block mb-0.5">
                          Pincode
                        </label>
                        <input
                          type="text"
                          name="pincode"
                          pattern="[0-9]{6}"
                          maxLength={6}
                          title="Please enter a valid 6-digit PIN code"
                          placeholder="6 digits [0-9] PIN code"
                          value={step2Data.pincode}
                          onChange={handleStep2Change}
                          className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-[11px] sm:text-xs text-slate-900 font-mono focus:outline-none focus:border-amber-500"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] sm:text-xs font-semibold text-slate-700 block mb-0.5">
                          Flat, House no., Building, Company
                        </label>
                        <input
                          type="text"
                          name="flatHouse"
                          placeholder="Shop/Plot/Office No. & Building"
                          value={step2Data.flatHouse}
                          onChange={handleStep2Change}
                          className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-[11px] sm:text-xs text-slate-900 focus:outline-none focus:border-amber-500"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
                      <div>
                        <label className="text-[10px] sm:text-xs font-semibold text-slate-700 block mb-0.5">
                          Area, Street, Sector, Village
                        </label>
                        <input
                          type="text"
                          name="areaStreet"
                          placeholder="Colony, Road, Sector or Village"
                          value={step2Data.areaStreet}
                          onChange={handleStep2Change}
                          className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-[11px] sm:text-xs text-slate-900 focus:outline-none focus:border-amber-500"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] sm:text-xs font-semibold text-slate-700 block mb-0.5">
                          Landmark
                        </label>
                        <input
                          type="text"
                          name="landmark"
                          placeholder="E.g. near apollo hospital"
                          value={step2Data.landmark}
                          onChange={handleStep2Change}
                          className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-[11px] sm:text-xs text-slate-900 focus:outline-none focus:border-amber-500"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 sm:gap-3">
                      <div>
                        <label className="text-[10px] sm:text-xs font-semibold text-slate-700 block mb-0.5">
                          Town/City
                        </label>
                        <input
                          type="text"
                          name="city"
                          placeholder="e.g. Greater Noida"
                          value={step2Data.city}
                          onChange={handleStep2Change}
                          className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-[11px] sm:text-xs text-slate-900 focus:outline-none focus:border-amber-500"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] sm:text-xs font-semibold text-slate-700 block mb-0.5">
                          State
                        </label>
                        <select
                          name="state"
                          value={step2Data.state}
                          onChange={handleStep2Change}
                          className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-[11px] sm:text-xs text-slate-900 focus:outline-none focus:border-amber-500"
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
                  </div>

                  <div className="bg-slate-50/90 border border-slate-200 rounded-xl p-2.5 sm:p-3 space-y-2">
                    <div className="text-[9.5px] font-bold uppercase tracking-wider text-amber-700">
4. Applicant Declaration
                    </div>
                    <p className="text-[9.5px] sm:text-[10.5px] text-slate-600 leading-relaxed">
                      I confirm that the information provided is accurate and may
                      be verified. I understand that ₹499 registration does not
                      guarantee selection, Award Kit details are shared separately
                      only if selected, and I authorize contact via phone,
                      WhatsApp, or email regarding this application.
                    </p>
                    <label className="flex items-start gap-2 cursor-pointer select-none pt-0.5">
                      <input
                        type="checkbox"
                        name="declarationAccepted"
                        checked={step2Data.declarationAccepted}
                        onChange={handleStep2Change}
                        className="mt-0.5 accent-amber-500 w-3.5 h-3.5 shrink-0"
                      />
                      <span className="text-[10px] sm:text-xs font-semibold text-slate-800">
                        I agree to the Applicant Declaration &amp; Submission
                        Confirmation terms.
                      </span>
                    </label>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-[#071329] hover:bg-slate-800 text-white font-bold py-2.5 sm:py-3 rounded-lg text-xs sm:text-sm flex items-center justify-center gap-2 transition-all shadow-md active:scale-95 mt-1"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    {loading
                      ? "Saving Dossier..."
                      : kitCompleted
                      ? "Save Updated Details →"
                      : "Save & Proceed to ₹3,499 Kit Payment →"}
                  </button>
                </form>
              </>
            )}

            {payState === "kit_payment" && (
              <div className="min-w-0 space-y-2.5 sm:space-y-4">
                <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-emerald-950 shadow-2xs sm:px-4 sm:py-3">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 sm:h-5 sm:w-5" />
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-extrabold leading-snug text-emerald-900 sm:text-sm">
                      ₹499 Payment Successful • Verified
                    </div>
                    <p className="mt-0.5 break-words text-[10px] leading-snug text-emerald-800 sm:text-xs">
                      Your ₹499 nomination fee has been received
                      {customerId ? ` (ID: ${customerId})` : ""}.
                    </p>
                  </div>
                </div>

                {formSubmittedCardVisible && (
                  <div className="flex flex-col gap-2 rounded-xl border border-blue-400/25 bg-gradient-to-r from-[#0b2545] to-[#071329] px-3 py-2.5 text-white shadow-sm sm:flex-row sm:items-center sm:justify-between sm:px-4 sm:py-3">
                    <div className="min-w-0">
                      <div className="text-[9px] font-bold uppercase tracking-widest text-amber-300 sm:text-[10px]">
                        NOMINATION ID: {customerId || "ACTIVE"} • DOSSIER SAVED
                      </div>
                      <p className="mt-0.5 text-[10.5px] leading-snug text-blue-100/90 sm:text-xs">
                        Proceed to Step 4 for the optional ₹3,499 Award Kit &amp;
                        dispatch bundle.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleStartKitPayment}
                      disabled={loading}
                      className="shrink-0 rounded-lg bg-gradient-to-r from-amber-300 via-amber-400 to-amber-500 px-3 py-1.5 text-[10.5px] font-extrabold text-slate-950 shadow-xs transition hover:from-amber-200 hover:to-amber-400 active:scale-[0.99] sm:text-xs"
                    >
                      {loading ? "Opening PayU..." : "Kit Checkout →"}
                    </button>
                  </div>
                )}

                <div className="flex items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50/80 px-3 py-2.5 sm:px-4 sm:py-3">
                  <div className="min-w-0">
                    <span className="block truncate text-[8.5px] font-bold uppercase tracking-widest text-amber-700 sm:text-[9.5px]">
                      STEP 4 • AWARD KIT &amp; RECOGNITION PACKAGE
                      {customerId ? ` • ID: ${customerId}` : ""}
                    </span>
                    <h4 className="mt-0.5 text-sm font-bold leading-snug text-slate-900 sm:text-lg">
                      Pay ₹3,499 for Complete Award Kit
                    </h4>
                  </div>
                  <div className="shrink-0 rounded-lg bg-amber-100 px-2.5 py-1 text-base font-black text-slate-950 sm:text-xl">
                    ₹3,499
                  </div>
                </div>

                <div className="divide-y divide-slate-200/80 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1 text-[10.5px] sm:px-4 sm:text-xs">
                  <div className="flex items-start justify-between gap-3 py-2">
                    <span className="shrink-0 text-slate-500">Nominee Name:</span>
                    <span className="min-w-0 break-words text-right font-bold text-slate-900">
                      {formData.fullName || "Applicant"}
                    </span>
                  </div>
                  <div className="flex items-start justify-between gap-3 py-2">
                    <span className="shrink-0 text-slate-500">
                      Organisation / Business:
                    </span>
                    <span className="min-w-0 break-words text-right font-bold text-slate-900">
                      {step2Data.businessName || "—"}
                    </span>
                  </div>
                  <div className="flex items-start justify-between gap-3 py-2">
                    <span className="shrink-0 text-slate-500">
                      Award Programme:
                    </span>
                    <span className="min-w-0 break-words text-right font-semibold text-amber-700">
                      {activeStep2CategoryLabel}
                    </span>
                  </div>
                  <div className="flex items-start justify-between gap-3 py-2">
                    <span className="shrink-0 text-slate-500">
                      Trophy / Certificate Name:
                    </span>
                    <span className="min-w-0 break-words text-right font-semibold text-slate-800">
                      {step2Data.trophyText || "—"}
                    </span>
                  </div>
                  <div className="flex items-start justify-between gap-3 py-2">
                    <span className="shrink-0 text-slate-500">
                      Delivery Address:
                    </span>
                    <span className="min-w-0 break-words text-right font-medium text-slate-800">
                      {[
                        step2Data.flatHouse,
                        step2Data.areaStreet,
                        step2Data.city,
                        step2Data.state,
                        step2Data.pincode,
                      ]
                        .filter(Boolean)
                        .join(", ") || "—"}
                    </span>
                  </div>
                </div>

                <div className="space-y-1.5 rounded-xl bg-[#071329] px-3 py-2.5 text-[10px] text-white sm:px-4 sm:py-3 sm:text-[11px]">
                  <div className="text-[8.5px] font-bold uppercase tracking-wider text-amber-400 sm:text-[9.5px]">
                    Included in ₹3,499 Recognition Kit
                  </div>
                  <div className="grid grid-cols-1 gap-1 text-slate-200 sm:grid-cols-2 sm:gap-1.5">
                    <div>• Custom Trophy / Memento Plaque</div>
                    <div>• Official Gold-Foil Certificate</div>
                    <div>• Digital Winner Badge &amp; Listing</div>
                    <div>• Insured Courier Dispatch</div>
                  </div>
                </div>

                <div className="pt-0.5 sm:pt-1">
                  <button
                    type="button"
                    onClick={handleStartKitPayment}
                    disabled={loading}
                    className="flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-amber-500 to-amber-600 py-2.5 text-xs font-bold text-slate-950 shadow-md transition-all hover:from-amber-400 hover:to-amber-500 active:scale-[0.99] sm:py-3 sm:text-sm"
                  >
                    <CreditCard className="h-4 w-4 shrink-0" />
                    <span>
                      {loading ? "Opening PayU..." : "Pay ₹3,499 via PayU →"}
                    </span>
                  </button>
                </div>
              </div>
            )}

            {payState === "completed" && (
              <div className="receipt-print-target mx-auto max-w-2xl overflow-hidden rounded-3xl border border-slate-200 bg-gradient-to-br from-[#102b50] via-[#183b66] to-[#071329] text-white shadow-xl">
                <div className="receipt-print-header px-5 py-7 text-center sm:px-8 sm:py-9">
                  <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500 text-white shadow-[0_0_0_9px_rgba(16,185,129,0.16)] sm:h-20 sm:w-20">
                    <CheckCircle2 className="h-9 w-9" />
                  </div>
                  <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-emerald-300 sm:text-xs">
                    Payment successful
                  </p>
                  <h4 className="font-serif text-3xl font-bold leading-tight sm:text-4xl">
                    Your Award Kit &amp; Recognition Package is confirmed.
                  </h4>
                  <p className="mx-auto mt-4 max-w-lg text-sm leading-relaxed text-blue-100 sm:text-base">
                    Thank you, {formData.fullName || "applicant"}. Our team will
                    verify the certificate and trophy details before dispatch
                    processing.
                  </p>
                </div>

                <div className="px-4 pb-5 sm:px-7 sm:pb-7">
                  <div className="receipt-print-summary rounded-2xl border border-slate-200 bg-white p-4 text-slate-900 sm:p-6">
                    <div className="mb-4 flex items-center justify-between gap-3 border-b border-slate-200 pb-3">
                      <div>
                        <h5 className="text-lg font-bold text-slate-900 sm:text-xl">
                          Order Summary
                        </h5>
                        <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500 sm:text-xs">
                          Application ID: {customerId || "—"}
                        </p>
                      </div>
                      <span className="shrink-0 rounded-full bg-emerald-100 px-2.5 py-1 text-[10px] font-bold text-emerald-800 sm:text-xs">
                        Confirmed
                      </span>
                    </div>

                    <dl className="space-y-3.5 text-sm sm:text-base">
                      <div className="grid grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] items-start gap-3">
                        <dt className="min-w-0 text-slate-500">Nominee</dt>
                        <dd className="min-w-0 break-words text-right font-semibold text-slate-900">
                          {formData.fullName || "—"}
                        </dd>
                      </div>
                      <div className="grid grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] items-start gap-3">
                        <dt className="min-w-0 text-slate-500">Business</dt>
                        <dd className="min-w-0 break-words text-right font-semibold text-slate-900">
                          {step2Data.businessName || "—"}
                        </dd>
                      </div>
                      <div className="grid grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] items-start gap-3">
                        <dt className="min-w-0 text-slate-500">
                          Certificate name
                        </dt>
                        <dd className="min-w-0 break-words text-right font-semibold text-slate-900">
                          {step2Data.trophyText || formData.fullName || "—"}
                        </dd>
                      </div>
                      <div className="grid grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] items-start gap-3">
                        <dt className="min-w-0 text-slate-500">
                          Award category
                        </dt>
                        <dd className="min-w-0 break-words text-right font-semibold text-slate-900">
                          {activeStep2CategoryLabel}
                        </dd>
                      </div>
                      <div className="grid grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] items-start gap-3">
                        <dt className="min-w-0 text-slate-500">Order type</dt>
                        <dd className="min-w-0 break-words text-right font-semibold text-slate-900">
                          Award Kit &amp; Recognition Package
                        </dd>
                      </div>
                      <div className="grid grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] items-start gap-3">
                        <dt className="min-w-0 text-slate-500">Amount paid</dt>
                        <dd className="min-w-0 text-right font-bold text-slate-900">
                          ₹3,499
                        </dd>
                      </div>
                      <div className="grid grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] items-start gap-3">
                        <dt className="min-w-0 text-slate-500">
                          Transaction ID
                        </dt>
                        <dd className="min-w-0 break-all text-right font-semibold text-slate-900">
                          {kitPaymentTxnId || "—"}
                        </dd>
                      </div>
                      <div className="grid grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] items-start gap-3">
                        <dt className="min-w-0 text-slate-500">Status</dt>
                        <dd className="min-w-0 text-right font-semibold text-emerald-700">
                          Confirmed
                        </dd>
                      </div>
                    </dl>

                    <div className="receipt-print-next mt-5 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs leading-relaxed text-slate-700 sm:text-sm">
                      <strong className="text-slate-900">
                        Expected timeline:
                      </strong>{" "}
                      Dispatch processing begins after final detail verification.
                      Updates will be sent to{" "}
                      {formData.phone || "your registered phone number"}.
                    </div>
                  </div>

                  <p className="mt-4 px-2 text-center text-[10px] leading-relaxed text-blue-100/80 sm:text-xs">
                    This receipt confirms your payment for the Award Kit &amp;
                    Recognition Package.
                  </p>

                  <div className="receipt-print-actions mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={handlePrintReceipt}
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-300 to-amber-500 px-4 py-3 text-sm font-bold text-slate-950 shadow-md transition hover:from-amber-200 hover:to-amber-400 active:scale-[0.99]"
                    >
                      <Printer className="h-4 w-4" />
                      Print Receipt
                    </button>
                    <button
                      type="button"
                      onClick={handleBackToHome}
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-700 px-4 py-3 text-sm font-bold text-white shadow-md transition hover:bg-blue-600 active:scale-[0.99]"
                    >
                      <HomeIcon className="h-4 w-4" />
                      Back to Home
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {payState === "redirecting" && (
        <div className="fixed inset-0 z-50 bg-[#071329] flex flex-col items-center justify-center text-center px-4 animate-fadeIn">
          <div className="w-14 h-14 rounded-full border-4 border-amber-500/20 border-t-amber-400 animate-spin mb-6" />
          <h3 className="text-xl sm:text-2xl font-serif font-bold text-white mb-2">
            Redirecting to secure PayU checkout (₹{activeAmount})...
          </h3>
          <p className="text-xs sm:text-sm text-slate-400">
            Please do not close this window.
          </p>
        </div>
      )}

      {payState === "payu" && (
        <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-fadeIn">
          <div className="bg-white rounded-2xl max-w-md w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-slate-200 text-slate-800 my-auto">
            <div className="bg-[#f8fafc] border-b border-slate-200 px-3.5 py-2.5 sm:px-5 sm:py-3 flex items-center justify-between sticky top-0 z-10">
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] sm:text-[11px] font-medium text-slate-500">
                  pay securely with
                </span>
                <div className="flex items-center gap-0.5 font-black text-slate-900 text-xs sm:text-sm tracking-tighter">
                  <span className="text-emerald-600 text-sm sm:text-base">
                    pay
                  </span>
                  <span>U</span>
                </div>
              </div>
              <button
                onClick={() =>
                  setPayState(
                    paymentStage === "kit_3499" ? "kit_payment" : "form1"
                  )
                }
                className="text-slate-400 hover:text-slate-700 text-xs px-2 py-0.5 rounded font-medium"
              >
                ✕ Cancel
              </button>
            </div>

            <div className="bg-white px-3.5 py-2 sm:px-5 sm:py-2.5 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-[11px] shrink-0">
                  U
                </div>
                <div>
                  <h4 className="text-[11px] sm:text-xs font-bold text-slate-900 leading-tight">
                    UDHYAM EXCELLENCE AWARD 2027
                  </h4>
                  <span className="text-[9.5px] sm:text-[10.5px] text-slate-500">
                    Order Summary{" "}
                    <strong className="text-slate-900 font-bold">
                      ₹{activeAmount}
                    </strong>
                  </span>
                </div>
              </div>
              <button className="text-[9.5px] sm:text-[10.5px] text-emerald-600 font-semibold hover:underline">
                Breakup
              </button>
            </div>

            <div className="bg-slate-50 border-b border-slate-200 p-1.5 flex gap-1 overflow-x-auto">
              <button
                onClick={() => setPayuTab("upi")}
                className={`shrink-0 px-2.5 py-1.5 rounded-lg text-[10.5px] font-bold flex items-center gap-1 transition-colors ${
                  payuTab === "upi"
                    ? "bg-white text-emerald-700 shadow-xs border border-slate-200"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                <span>⚡</span>
                <span>UPI</span>
              </button>

              <button
                onClick={() => setPayuTab("cards")}
                className={`shrink-0 px-2.5 py-1.5 rounded-lg text-[10.5px] font-bold flex items-center gap-1 transition-colors ${
                  payuTab === "cards"
                    ? "bg-white text-emerald-700 shadow-xs border border-slate-200"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                <span>💳</span>
                <span>Cards</span>
              </button>

              <button
                onClick={() => setPayuTab("wallets")}
                className={`shrink-0 px-2.5 py-1.5 rounded-lg text-[10.5px] font-bold flex items-center gap-1 transition-colors ${
                  payuTab === "wallets"
                    ? "bg-white text-emerald-700 shadow-xs border border-slate-200"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                <span>👛</span>
                <span>Wallets</span>
              </button>

              <button
                onClick={() => setPayuTab("netbanking")}
                className={`shrink-0 px-2.5 py-1.5 rounded-lg text-[10.5px] font-bold flex items-center gap-1 transition-colors ${
                  payuTab === "netbanking"
                    ? "bg-white text-emerald-700 shadow-xs border border-slate-200"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                <span>🏦</span>
                <span>NetBanking</span>
              </button>
            </div>

            <div className="p-3 sm:p-4">
              {payuTab === "upi" && (
                <div className="space-y-2.5">
                  <div className="border border-slate-200 rounded-xl p-2.5 text-center bg-slate-50/60">
                    <span className="text-[10.5px] font-bold text-slate-800 block mb-1.5">
                      Scan with any UPI App
                    </span>

                    <div
                      className="w-24 h-24 bg-white border border-slate-800 rounded-xl mx-auto flex items-center justify-center p-1.5 shadow-xs cursor-pointer active:scale-95 transition-transform"
                      onClick={handlePayuPaymentSuccess}
                    >
                      <QrCode className="w-18 h-18 text-slate-900" />
                    </div>

                    <span className="text-[9px] text-slate-500 mt-1.5 block">
                      Tap QR to simulate direct payment
                    </span>

                    <button
                      onClick={handlePayuPaymentSuccess}
                      disabled={loading}
                      className="mt-2 w-full bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold py-2 rounded-lg shadow-sm active:scale-98 transition-all"
                    >
                      {loading
                        ? "Updating Payment..."
                        : `Proceed to Pay ₹${activeAmount} →`}
                    </button>
                  </div>

                  <div className="grid grid-cols-4 gap-1.5 text-center text-[9.5px]">
                    <div
                      className="p-1.5 border border-slate-200 rounded-lg bg-white shadow-xs cursor-pointer active:scale-95"
                      onClick={handlePayuPaymentSuccess}
                    >
                      <span className="font-bold text-slate-900 block">
                        GPay
                      </span>
                    </div>
                    <div
                      className="p-1.5 border border-slate-200 rounded-lg bg-white shadow-xs cursor-pointer active:scale-95"
                      onClick={handlePayuPaymentSuccess}
                    >
                      <span className="font-bold text-purple-700 block">
                        PhonePe
                      </span>
                    </div>
                    <div
                      className="p-1.5 border border-slate-200 rounded-lg bg-white shadow-xs cursor-pointer active:scale-95"
                      onClick={handlePayuPaymentSuccess}
                    >
                      <span className="font-bold text-sky-600 block">
                        Paytm
                      </span>
                    </div>
                    <div
                      className="p-1.5 border border-slate-200 rounded-lg bg-white shadow-xs cursor-pointer active:scale-95"
                      onClick={handlePayuPaymentSuccess}
                    >
                      <span className="font-bold text-amber-600 block">
                        BHIM
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {payuTab === "cards" && (
                <div className="space-y-2">
                  <span className="text-[11px] font-bold text-slate-800 block">
                    Card Details
                  </span>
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
                    disabled={loading}
                    className="w-full bg-[#059669] hover:bg-emerald-600 text-white font-bold py-2 rounded-lg text-[11px] mt-1 shadow-sm active:scale-98"
                  >
                    {loading
                      ? "Updating Payment..."
                      : `Pay ₹${activeAmount}`}
                  </button>
                </div>
              )}

              {payuTab === "wallets" && (
                <div className="space-y-1.5 text-[11px]">
                  <div
                    className="p-2 border border-slate-200 rounded-lg flex items-center justify-between cursor-pointer active:scale-98"
                    onClick={handlePayuPaymentSuccess}
                  >
                    <span>PhonePe Wallet</span>
                    <span className="text-emerald-600 font-bold">Pay ›</span>
                  </div>
                  <div
                    className="p-2 border border-slate-200 rounded-lg flex items-center justify-between cursor-pointer active:scale-98"
                    onClick={handlePayuPaymentSuccess}
                  >
                    <span>Mobikwik Wallet</span>
                    <span className="text-emerald-600 font-bold">Pay ›</span>
                  </div>
                </div>
              )}

              {payuTab === "netbanking" && (
                <div className="grid grid-cols-2 gap-1.5 text-[10.5px]">
                  {["HDFC", "ICICI", "SBI", "Axis", "Kotak", "Yes Bank"].map(
                    (b, idx) => (
                      <div
                        key={idx}
                        onClick={handlePayuPaymentSuccess}
                        className="p-1.5 border border-slate-200 rounded-lg text-slate-700 hover:border-emerald-500 cursor-pointer flex items-center justify-between active:scale-98"
                      >
                        <span>{b}</span>
                        <span className="text-emerald-600 font-bold">›</span>
                      </div>
                    )
                  )}
                </div>
              )}

              <div className="border-t border-slate-100 pt-2 mt-2.5 text-[8.5px] text-slate-400 flex items-center justify-between">
                <span>256-Bit SSL Protection</span>
                <span className="font-semibold text-slate-600">
                  Secured by payU
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 9. AWARD CATEGORIES */}
      <section
        id="award-categories"
        className="bg-[#f5f4e9] px-4 py-6 sm:px-6 sm:py-16"
      >
        <div className="mx-auto max-w-7xl">
          <div className="mb-4 flex flex-col gap-3 sm:mb-10 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-amber-700 sm:text-xs">
                Find your place
              </span>
              <h2 className="mt-2 text-3xl font-bold text-[#071329] sm:text-4xl">
                Explore award categories.
              </h2>
            </div>
            <p className="max-w-lg text-sm leading-6 text-slate-600">
              Select a featured category or choose &quot;Other&quot; to submit
              your own custom award title in your profile.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-1.5 sm:gap-3 lg:grid-cols-3">
            {AWARD_CATEGORIES.map((category, index) => (
              <div
                key={category}
                className="mobile-card-motion group flex min-h-[68px] items-center gap-2 rounded-xl border border-slate-200 bg-white px-2 py-2 shadow-sm transition hover:-translate-y-0.5 hover:border-amber-300 hover:shadow-md sm:min-h-14 sm:gap-3 sm:px-4 sm:py-3"
                style={{
                  animationDelay: `${index * 40}ms`,
                  transitionDelay: `${index * 40}ms`,
                }}
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#071329] text-amber-300">
                  {category === "Other" ? (
                    <SlidersHorizontal className="h-4 w-4" />
                  ) : (
                    <Trophy className="h-4 w-4" />
                  )}
                </span>
                <span className="text-xs font-bold leading-tight text-slate-800 sm:text-sm">
                  {category}
                </span>
              </div>
            ))}
          </div>
          <button
            onClick={() => scrollToSection("nomination-card")}
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#071329] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#173c61]"
          >
            Start your nomination <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </section>

      {/* 10. RECOGNITION JOURNEY */}
      <section
        id="process-flow"
        className="bg-[#fafaf9] px-4 py-10 sm:px-6 sm:py-16"
      >
        <div className="mx-auto max-w-7xl">
          <div className="mb-7 grid gap-3 sm:mb-10 sm:grid-cols-2 sm:items-end">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-amber-700 sm:text-xs">
                Inside the recognition workflow
              </span>
              <h2 className="mt-2 max-w-3xl font-serif text-2xl font-bold leading-tight text-[#071329] sm:text-4xl">
                Your recognition journey from nomination to presentation.
              </h2>
            </div>
            <p className="text-sm leading-6 text-slate-600">
              Your application moves through a structured process: payment
              confirmation, profile completion, initial eligibility check,
              verification, and award kit processing.
            </p>
          </div>
          <div
            aria-label="Recognition journey stages"
            className="recognition-stage-track -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth px-4 pb-4 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 sm:pb-0 sm:snap-none lg:grid-cols-3"
            role="region"
            ref={recognitionStageTrackRef}
            tabIndex={0}
          >
            {[
              {
                badge: "Document Verification",
                title: "Nomination Review Desk",
                description:
                  "Business details and preliminary records are systematically indexed for council verification.",
                image: "/Workflow/Nomination Review Desk1.jpeg",
                alt: "Business team reviewing nomination documents and records",
              },
              {
                badge: "Jury Assessment",
                title: "Profile Review Workflow",
                description:
                  "Submitted operational metrics are organized for final panel eligibility scoring.",
                image: "/Workflow/Profile Review Workflow1.jpeg",
                alt: "Review team assessing a business profile",
              },
              {
                badge: "Cushioned Packing",
                title: "Award Kit Preparation",
                description:
                  "Confirmed award kits move to certificate authentication, custom packaging, and dispatch.",
                image: "/Workflow/Award Kit Preparation1.jpeg",
                alt: "Team preparing an award kit and certificates for dispatch",
              },
              {
                badge: "Gold Trophy & Plaque",
                title: "Recognition Kit Preview",
                description:
                  "A premium ensemble of bespoke gold trophy, framed certificate, medal, and digital assets.",
                image: "/Workflow/Recognition Kit Preview1.jpeg",
                alt: "Trophy, medal, and framed certificate in a recognition kit",
              },
              {
                badge: "Office Display",
                title: "Recognition Showcase",
                description:
                  "Distinguished awards crafted for office display, brand credibility, and client trust.",
                image: "/Workflow/Recognition Showcase1.jpeg",
                alt: "Recognition award kit displayed in a showcase",
              },
              {
                badge: "National Felicitation",
                title: "Celebrating Enterprise Achievement",
                description:
                  "An enduring physical milestone honoring founders, business leadership, and growing teams.",
                image: "/Workflow/Celebrating Enterprise Achievement1.jpeg",
                alt: "Entrepreneur celebrating an award on stage",
              },
            ].map((stage, index) => (
              <article
                key={stage.title}
                className="recognition-stage-card mobile-card-motion group w-[88%] max-w-[390px] shrink-0 snap-center overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:border-amber-300 hover:shadow-lg sm:w-auto sm:max-w-none sm:shrink"
                style={{
                  animationDelay: `${index * 80}ms`,
                  transitionDelay: `${index * 80}ms`,
                }}
              >
                <div className="relative aspect-[16/9] overflow-hidden bg-slate-100">
                  <Image
                    src={stage.image}
                    alt={stage.alt}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <span className="absolute left-3 top-3 rounded bg-slate-950/90 px-2.5 py-1 text-[9px] font-bold text-amber-400 shadow-sm">
                    {stage.badge}
                  </span>
                </div>
                <div className="p-4 sm:p-5">
                  <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-amber-700">
                    Stage {String(index + 1).padStart(2, "0")}
                  </span>
                  <h3 className="mt-1 text-base font-bold leading-snug text-[#071329] sm:text-lg">
                    {stage.title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    {stage.description}
                  </p>
                </div>
              </article>
            ))}
          </div>
          <div
            className="mt-2 flex justify-center gap-2 sm:hidden"
            role="group"
            aria-label="Choose a recognition stage"
          >
            {Array.from({ length: 6 }, (_, index) => (
              <button
                key={index}
                type="button"
                aria-label={`Go to recognition stage ${index + 1}`}
                aria-current={
                  activeRecognitionStage === index ? "step" : undefined
                }
                onClick={() => goToRecognitionStage(index)}
                className={`h-2.5 rounded-full transition-all duration-300 ${
                  activeRecognitionStage === index
                    ? "w-6 bg-amber-500"
                    : "w-2.5 bg-slate-300 hover:bg-amber-300"
                }`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 11. BUSINESS PROFILE DETAILS */}
      <section className="border-y border-slate-200 bg-[#f3f5f7] px-4 py-10 sm:px-6 sm:py-16">
        <div className="mx-auto max-w-7xl">
          <div className="mb-7 grid gap-3 sm:mb-10 sm:grid-cols-2 sm:items-end">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-amber-700 sm:text-xs">
                Before you begin
              </span>
              <h2 className="mt-2 max-w-xl text-3xl font-bold leading-tight text-[#071329] sm:text-4xl">
                Details that help tell your business story.
              </h2>
            </div>
            <p className="text-sm leading-6 text-slate-600">
              The nomination form collects the following information in stages.
              Registration details are optional; the form itself remains the
              source for required fields.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                icon: BadgeCheck,
                title: "Nominee details",
                desc: "Applicant name, email address and contact number.",
              },
              {
                icon: Award,
                title: "Business & category",
                desc: "Business name and the award category you are applying for.",
              },
              {
                icon: Layers,
                title: "Role & experience",
                desc: "Your designation and relevant professional experience.",
              },
              {
                icon: ShieldCheck,
                title: "Registration details",
                desc: "Udyam or GST information, if you wish to provide it.",
              },
              {
                icon: CreditCard,
                title: "Confirm award kit",
                desc: "Eligible nominees may pay ₹3,499 to confirm the complete recognition package.",
              },
              {
                icon: Sparkles,
                title: "Journey & achievements",
                desc: "A short professional journey and significant milestones.",
              },
            ].map((item, index) => (
              <div
                key={item.title}
                className="mobile-card-motion relative min-h-36 rounded-2xl border border-amber-200/80 bg-gradient-to-br from-white to-[#f7f9f8] p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-md"
                style={{
                  animationDelay: `${index * 70}ms`,
                  transitionDelay: `${index * 70}ms`,
                }}
              >
                <span className="absolute right-4 top-3 text-3xl font-black text-amber-500/25">
                  0{index + 1}
                </span>
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#071329] text-amber-300">
                    <item.icon className="h-5 w-5" />
                  </span>
                  <h3 className="max-w-[72%] text-base font-bold text-slate-900">
                    {item.title}
                  </h3>
                </div>
                <p className="mt-4 text-sm leading-6 text-slate-600">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 12. AWARD KIT & RECOGNITION PACKAGE SECTION */}
      <section
        id="award-kit"
        className="py-8 sm:py-20 bg-white border-y border-slate-200 px-3 sm:px-4"
      >
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-12 items-center">
          <div className="lg:col-span-5 relative group">
            <div className="glow-card h-60 sm:h-96 w-full rounded-xl sm:rounded-2xl overflow-hidden shadow-xl sm:shadow-2xl border border-slate-200 bg-slate-950 relative">
              <img
                src="/Photo/COMPLETE1.jpeg"
                alt="Award Kit showcase"
                className="w-full h-full object-cover brightness-95 group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute top-2.5 sm:top-4 right-2.5 sm:right-4 bg-amber-500 text-slate-950 font-black text-center p-2 sm:p-3 rounded-full shadow-lg border-2 border-white ring-2 ring-amber-400 z-10">
                <div className="text-xs sm:text-base leading-none">₹3499</div>
                <div className="text-[7.5px] sm:text-[9px] uppercase font-bold tracking-tighter">
                  OPTIONAL
                </div>
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent flex items-end p-3 sm:p-6">
                <div>
                  <span className="text-amber-400 text-[8.5px] sm:text-xs font-bold uppercase tracking-widest">
                    COMPLETE PHYSICAL + DIGITAL SET
                  </span>
                  <h4 className="text-white text-xs sm:text-lg font-serif font-bold">
                    Custom Laser Trophy &amp; Certificate Frame
                  </h4>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-3.5 sm:space-y-6">
            <div>
              <span className="text-[9px] sm:text-[11px] font-bold text-amber-600 uppercase tracking-widest block mb-0.5">
                AWARD KIT &amp; RECOGNITION PACKAGE
              </span>
              <h2 className="text-lg sm:text-4xl font-serif font-bold text-slate-900 leading-tight">
                Crafted to make your recognition truly meaningful.
              </h2>
              <p className="text-[11px] sm:text-sm text-slate-600 leading-relaxed font-light mt-1 sm:mt-3">
                Eligible nominees can opt for the complete recognition package
                after receiving their eligibility result. This package is
                separate from the ₹499 nomination fee.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-4">
              {[
                {
                  icon: Trophy,
                  title: "Trophy / Medal",
                  desc: "Physical recognition asset for office & reception display.",
                },
                {
                  icon: ScrollText,
                  title: "Certificate of Recognition",
                  desc: "Laminated gold-foil credential prepared with verified business name.",
                },
                {
                  icon: BadgeCheck,
                  title: "Digital Winner Badge",
                  desc: "For enterprise website, corporate email signature, and social profiles.",
                },
                {
                  icon: Layers,
                  title: "Social Media Creative",
                  desc: "Branded digital announcements ready for LinkedIn, Instagram and WhatsApp.",
                },
              ].map((item, idx) => (
                <div
                  key={idx}
                  className="glow-card p-2.5 sm:p-4 bg-slate-50 border border-slate-200 rounded-lg sm:rounded-xl flex items-start gap-2 sm:gap-3 shadow-xs cursor-pointer"
                >
                  <div className="p-1.5 sm:p-2.5 rounded-md sm:rounded-lg bg-amber-500/10 text-amber-600 shrink-0">
                    <item.icon className="w-3.5 h-3.5 sm:w-5 sm:h-5" />
                  </div>
                  <div>
                    <h4 className="text-[11px] sm:text-xs font-bold text-slate-900">
                      {item.title}
                    </h4>
                    <p className="text-[9.5px] sm:text-[11px] text-slate-500 leading-snug mt-0.5">
                      {item.desc}
                    </p>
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

      {/* 13. CAMPAIGN POSTERS CAROUSEL */}
      <section className="py-8 sm:py-20 bg-slate-100/70 border-t border-slate-200 overflow-hidden">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 mb-5 sm:mb-10 flex flex-col md:flex-row md:items-end justify-between gap-3 sm:gap-6">
          <div>
            <span className="text-[9px] sm:text-[11px] font-bold text-amber-600 uppercase tracking-widest block mb-0.5">
              CAMPAIGN &amp; BRAND PRESENTATION
            </span>
            <h2 className="text-lg sm:text-4xl font-serif font-bold text-slate-900 max-w-xl">
              Premium visuals designed to communicate recognition instantly.
            </h2>
          </div>
          <p className="text-[11px] sm:text-sm text-slate-600 max-w-md font-light leading-relaxed">
            Selected campaign artwork is displayed as a focused carousel rather
            than filling the entire website. Creative images, titles and
            visibility remain manageable from the admin panel.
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
                  <Image
                    src={card.img}
                    alt={card.title}
                    fill
                    loading="lazy"
                    quality={75}
                    sizes="(max-width: 639px) 224px, 320px"
                    className="object-cover brightness-95 transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className="absolute top-2 sm:top-3 right-2 sm:right-3 bg-amber-500 text-slate-950 font-black text-[8.5px] sm:text-[10px] px-2 py-0.5 rounded shadow-md">
                    ₹499 NOMINATION
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent flex items-end p-2.5 sm:p-4">
                    <span className="text-[9.5px] sm:text-[11px] font-medium text-amber-300 drop-shadow">
                      {card.badge}
                    </span>
                  </div>
                </div>
                <div className="p-2.5 sm:p-4 bg-white text-center">
                  <span className="text-[8.5px] sm:text-[10px] uppercase font-bold text-amber-600 tracking-wider block mb-0.5">
                    UDHYAM EXCELLENCE AWARD 2027
                  </span>
                  <h4 className="text-[11px] sm:text-sm font-bold text-slate-900 group-hover:text-amber-600 transition-colors truncate">
                    {card.title}
                  </h4>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 14. TRANSPARENT PRICING */}
      <section
        id="pricing-section"
        className="py-8 sm:py-20 bg-[#071329] text-white px-3 sm:px-4"
      >
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-6 sm:mb-14">
            <span className="text-[9px] sm:text-[11px] font-bold text-amber-400 uppercase tracking-widest block mb-0.5">
              TRANSPARENT PRICING
            </span>
            <h2 className="text-lg sm:text-4xl font-serif font-bold text-white mb-1.5 sm:mb-3">
              Two clearly defined steps.
            </h2>
            <p className="text-[10.5px] sm:text-sm text-slate-300 font-light max-w-lg mx-auto">
              The nomination fee and award kit package are completely separate.
              The award kit is available only after eligibility confirmation.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-8 items-stretch">
            <div className="glow-card bg-white text-slate-900 rounded-xl sm:rounded-2xl p-4 sm:p-8 shadow-xl flex flex-col justify-between border-2 border-amber-400">
              <div>
                <span className="bg-amber-100 text-amber-800 text-[8.5px] sm:text-[10px] font-extrabold uppercase px-2 py-0.5 rounded tracking-wider">
                  STEP 1
                </span>
                <h3 className="text-base sm:text-xl font-bold text-slate-900 mt-1.5 sm:mt-3">
                  Nomination &amp; Eligibility Review
                </h3>
                <div className="text-2xl sm:text-4xl font-black text-slate-900 mt-1 sm:mt-2">
                  ₹499
                </div>
                <p className="text-[10.5px] sm:text-xs text-slate-500 mt-0.5 mb-3 sm:mb-6 font-light">
                  Required to submit your nomination and unlock the full business
                  profile.
                </p>

                <ul className="space-y-1.5 sm:space-y-3 text-[10.5px] sm:text-xs text-slate-700">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-600 shrink-0" />{" "}
                    Application submission
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-600 shrink-0" />{" "}
                    Payment confirmation receipt
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-600 shrink-0" />{" "}
                    Comprehensive business profile questionnaire
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-600 shrink-0" />{" "}
                    Verification &amp; basic eligibility assessment
                  </li>
                </ul>
              </div>

              <button
                onClick={() => scrollToSection("nomination-card")}
                className="w-full mt-4 sm:mt-8 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold py-2.5 sm:py-3.5 rounded-lg text-xs uppercase tracking-wider transition-all shadow-md active:scale-95"
              >
                Nominate Now
              </button>
            </div>

            <div className="glow-card bg-slate-900/90 text-white border border-slate-700 rounded-xl sm:rounded-2xl p-4 sm:p-8 shadow-xl flex flex-col justify-between">
              <div>
                <span className="bg-slate-800 text-slate-300 text-[8.5px] sm:text-[10px] font-extrabold uppercase px-2 py-0.5 rounded tracking-wider">
                  STEP 2 • OPTIONAL
                </span>
                <h3 className="text-base sm:text-xl font-bold text-white mt-1.5 sm:mt-3">
                  Award Kit &amp; Recognition Package
                </h3>
                <div className="text-2xl sm:text-4xl font-black text-amber-400 mt-1 sm:mt-2">
                  ₹3499
                </div>
                <p className="text-[10.5px] sm:text-xs text-slate-400 mt-0.5 mb-3 sm:mb-6 font-light">
                  Available upon eligibility confirmation for nominees opting for
                  the complete physical and digital package.
                </p>

                <ul className="space-y-1.5 sm:space-y-3 text-[10.5px] sm:text-xs text-slate-300">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-400 shrink-0" />{" "}
                    Trophy / bespoke memento plaque
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-400 shrink-0" />{" "}
                    Official Certificate of Recognition
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-400 shrink-0" />{" "}
                    High-res digital winner badge &amp; public directory listing
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-400 shrink-0" />{" "}
                    Secure packaging and insured doorstep delivery
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-400 shrink-0" />{" "}
                    Social media promotional PR kit
                  </li>
                </ul>
              </div>

              <div className="w-full mt-4 sm:mt-8 py-2.5 sm:py-3.5 text-center border border-slate-700 rounded-lg text-[10px] sm:text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Available after eligibility
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 15. FAQ ACCORDION SECTION */}
      <section
        id="faq-section"
        className="py-8 sm:py-20 px-3 sm:px-4 max-w-4xl mx-auto"
      >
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
              a: "No. UDHYAM EXCELLENCE AWARD 2027 is an independent recognition initiative and is neither a government award nor affiliated with any government scheme.",
            },
            {
              q: "What does the ₹499 nomination fee cover?",
              a: "It covers application submission, payment processing and a basic review of the completed business profile.",
            },
            {
              q: "Is there an additional fee?",
              a: "Eligible nominees can opt for the Award Kit & Recognition Package for ₹3,499. It includes a trophy/medal, official certificate, digital badge, online listing, packaging, doorstep delivery, and social media creatives.",
            },
            {
              q: "Is the ₹3,499 package compulsory?",
              a: "No. It is entirely optional and available only after your eligibility result is declared.",
            },
            {
              q: "Will the award kit be delivered to my address?",
              a: "Yes. Confirmed packages proceed to certificate detail verification, packaging, and doorstep dispatch.",
            },
            {
              q: "Can I use the certificate and badge for marketing?",
              a: "Approved recognition assets may be displayed across your website, social media channels, office premises, and marketing materials, subject to platform terms.",
            },
          ].map((item, idx) => (
            <div
              key={idx}
              className="rounded-xl border border-amber-200/90 bg-gradient-to-r from-[#fffef8] to-[#f2f8f8] overflow-hidden shadow-sm transition hover:border-amber-400 hover:shadow-[0_8px_24px_rgba(245,158,11,0.2)] sm:rounded-2xl"
            >
              <button
                onClick={() => toggleFaq(idx)}
                className="w-full text-left px-4 sm:px-6 py-3.5 sm:py-4 flex items-center justify-between text-xs sm:text-sm font-bold text-slate-800 hover:text-amber-700 transition-colors"
              >
                <span>{item.q}</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-500 transition-transform duration-200 ${
                    openFaq === idx ? "rotate-180 text-amber-600" : ""
                  }`}
                />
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
            <span className="text-[8.5px] sm:text-[10px] font-bold text-amber-400 uppercase tracking-widest block">
              UDHYAM EXCELLENCE AWARD 2027
            </span>
            <h3 className="text-base sm:text-3xl font-serif font-bold text-white">
              Your business journey deserves recognition.
            </h3>
            <p className="text-[10px] sm:text-xs text-slate-300 font-light">
              Begin with the ₹499 nomination and complete your business profile
              after secure checkout.
            </p>
          </div>
          <button
            onClick={() => scrollToSection("nomination-card")}
            className="w-full md:w-auto shrink-0 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-6 sm:px-8 py-2.5 sm:py-3.5 rounded-lg text-xs sm:text-sm uppercase tracking-wider transition-all shadow-md active:scale-95 text-center"
          >
            Nominate Now
          </button>
        </div>
      </section>

      {/* 16. COMPACT CLEAN FOOTER */}
      <footer className="bg-[#050e1f] text-slate-400 pt-8 sm:pt-16 pb-8 sm:pb-12 px-3 sm:px-4 border-t border-slate-800 text-xs">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-5 sm:gap-10 pb-6 sm:pb-12 border-b border-slate-800/80">
          <div className="md:col-span-5 space-y-2 sm:space-y-4">
            <UdhyamBrandBadge tagline="INDEPENDENT PLATFORM" />
            <p className="text-[10px] sm:text-xs text-slate-400 leading-relaxed font-light max-w-sm">
              Built for MSMEs, entrepreneurs, and growing businesses seeking a
              premium, transparent recognition experience.
            </p>
          </div>

          <div className="md:col-span-3">
            <h4 className="text-[11px] sm:text-xs font-bold text-white uppercase tracking-wider mb-2 sm:mb-4">
              Quick links
            </h4>
            <ul className="space-y-1.5 sm:space-y-2.5 text-[10px] sm:text-xs text-slate-400">
              <li>
                <button
                  onClick={() => scrollToSection("nomination-card")}
                  className="hover:text-amber-400 transition-colors"
                >
                  Nominate
                </button>
              </li>
              <li>
                <button
                  onClick={() => scrollToSection("process-flow")}
                  className="hover:text-amber-400 transition-colors"
                >
                  Process
                </button>
              </li>
              <li>
                <button
                  onClick={() => scrollToSection("pricing-section")}
                  className="hover:text-amber-400 transition-colors"
                >
                  Pricing
                </button>
              </li>
              <li>
                <button
                  onClick={() => scrollToSection("faq-section")}
                  className="hover:text-amber-400 transition-colors"
                >
                  FAQ
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <h4 className="text-[11px] sm:text-xs font-bold text-white uppercase tracking-wider mb-2 sm:mb-4">
              Policies
            </h4>
            <ul className="space-y-1.5 sm:space-y-2.5 text-[10px] sm:text-xs text-slate-400">
              <li>
                <button
                  type="button"
                  onClick={() => setPolicyModalTab("terms")}
                  className="hover:text-amber-400 transition-colors text-left"
                >
                  Terms
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setPolicyModalTab("privacy")}
                  className="hover:text-amber-400 transition-colors text-left"
                >
                  Privacy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setPolicyModalTab("refund")}
                  className="hover:text-amber-400 transition-colors text-left"
                >
                  Refund Policy
                </button>
              </li>
              <li className="pt-1 text-slate-300 font-mono text-[9.5px] sm:text-[11px]">
                worldexcellencecouncil@gmail.com
              </li>
            </ul>
          </div>
        </div>

        <div className="max-w-7xl mx-auto pt-4 sm:pt-6 text-[8.5px] sm:text-[10px] text-slate-500 leading-relaxed font-light">
          This is an independent recognition initiative and is not a government
          award or government-affiliated scheme. &quot;UDHYAM EXCELLENCE AWARD
          2027&quot; is used descriptively for the intended business audience
          and does not indicate affiliation with any government ministry or
          portal.
        </div>
      </footer>

      {activePolicy && policyModalTab && (
        <div
          className="fixed inset-0 z-[70] flex items-end justify-center bg-slate-950/75 p-2 sm:items-center sm:p-5 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setPolicyModalTab(null);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="policy-modal-title"
            className="mobile-menu-popup flex max-h-[92dvh] w-full max-w-2xl min-h-0 flex-col overflow-hidden rounded-t-2xl sm:rounded-2xl border border-amber-400/30 bg-white text-slate-800 shadow-2xl"
          >
            <div className="flex shrink-0 items-center justify-between gap-3 border-b border-slate-200 bg-[#071329] px-4 py-3 text-white sm:px-6 sm:py-3.5">
              <div className="min-w-0">
                <span className="block truncate text-[8.5px] font-bold uppercase tracking-[0.2em] text-amber-300 sm:text-[9px]">
                  UDHYAM EXCELLENCE AWARD 2027
                </span>
                <h3
                  id="policy-modal-title"
                  className="mt-0.5 truncate text-sm font-bold text-white sm:text-lg"
                >
                  Policies &amp; Guidelines
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPolicyModalTab(null)}
                aria-label="Close policies modal"
                className="shrink-0 rounded-lg p-1.5 text-slate-300 transition hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid shrink-0 grid-cols-3 border-b border-slate-200 bg-slate-50 px-1.5 sm:flex sm:gap-1 sm:px-6">
              {(["terms", "privacy", "refund"] as PolicyTab[]).map((tabKey) => {
                const isActive = policyModalTab === tabKey;
                const shortLabel =
                  tabKey === "terms"
                    ? "Terms"
                    : tabKey === "privacy"
                    ? "Privacy"
                    : "Refund";
                return (
                  <button
                    key={tabKey}
                    type="button"
                    onClick={() => setPolicyModalTab(tabKey)}
                    className={`border-b-2 px-2 py-2.5 text-[11px] font-bold transition-colors sm:shrink-0 sm:px-4 sm:text-sm ${
                      isActive
                        ? "border-amber-500 bg-white text-[#071329] sm:bg-transparent"
                        : "border-transparent text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    <span className="sm:hidden">{shortLabel}</span>
                    <span className="hidden sm:inline">
                      {POLICY_CONTENT[tabKey].tabLabel}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3.5 py-3.5 sm:px-6 sm:py-5 space-y-3 sm:space-y-4">
              <h4 className="font-serif text-base font-bold text-[#071329] sm:text-xl">
                {activePolicy.title}
              </h4>
              <div className="space-y-2.5 sm:space-y-3">
                {activePolicy.items.map((section) => (
                  <div
                    key={section.heading}
                    className="rounded-xl border border-slate-200/90 bg-slate-50/70 p-3 sm:p-4"
                  >
                    <div className="text-[11px] font-bold uppercase tracking-wider text-amber-700 sm:text-[13px]">
                      {section.heading}
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-700 sm:text-sm">
                      {section.body}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex shrink-0 flex-col gap-2 border-t border-slate-200 bg-slate-50 px-3.5 py-3 text-xs text-slate-600 sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 sm:justify-start">
                <a
                  href="mailto:worldexcellencecouncil@gmail.com"
                  className="break-all font-medium text-slate-800 hover:text-amber-700 sm:break-normal"
                >
                  worldexcellencecouncil@gmail.com
                </a>
                <a
                  href="tel:07971900008"
                  className="font-medium text-slate-800 hover:text-amber-700"
                >
                  07971900008
                </a>
              </div>
              <button
                type="button"
                onClick={() => setPolicyModalTab(null)}
                className="w-full rounded-lg bg-amber-500 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-slate-950 shadow-xs transition hover:bg-amber-400 sm:w-auto sm:py-2"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 17. FLOATING SUPPORT BUTTONS */}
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