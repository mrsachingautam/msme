"use client";

import React, { useState, useEffect, useMemo } from "react";
import { 
  collection, 
  getDocs,
  limit,
  onSnapshot, 
  doc, 
  deleteDoc, 
  updateDoc,
  query, 
  orderBy,
  startAfter,
} from "firebase/firestore";
import type { QueryDocumentSnapshot } from "firebase/firestore";
import { 
  signInWithEmailAndPassword, 
  onAuthStateChanged, 
  signOut,
  User 
} from "firebase/auth";
import { db, auth } from "@/lib/firebase";

const GOOGLE_FORM_URL = "https://forms.gle/iA5uoU9SoeoA5LiB6";
const NOMINATION_PAGE_SIZE = 50;

const AWARD_CATEGORIES = [
  "Doctor’s Pride Award",
  "MSME Excellence Award",
  "Women Excellence Award",
  "Education Excellence Award",
  "Startup Excellence Award",
  "Astrology Icon Award",
  "40 Under 40 Award",
  "Professional Awards",
  "Industry Leaders Awards",
  "India Rising Star Awards",
  "India Entrepreneur Awards",
  "AI & Emerging Technology Awards",
  "Indian Restaurant Awards",
  "Content Creator Awards",
  "Other",
];

interface ActivityEntry {
  step?: string;
  title?: string;
  detail?: string;
  timestamp?: string;
  amount?: number;
  txnid?: string;
}

interface Lead {
  id: string;
  name?: string;
  contact?: string;
  email?: string;
  status?: string; // 'pending' | '499_paid' | 'completed' | 'kit_paid'
  paidAmount?: number;
  txnid?: string;
  paymentId?: string;
  paymentMode?: string;
  kitTxnId?: string;
  kitPaymentId?: string;
  kitAmount?: number;
  kitPaid?: boolean;
  kitPaidAt?: string;
  category?: string;
  categoryOption?: string;
  customCategory?: string;
  brandName?: string;
  designation?: string;
  experience?: string;
  trophyInscription?: string;
  gstUdyam?: string;
  journeyNotes?: string;
  achievementsNotes?: string;
  declarationAccepted?: boolean;
  address?: string;
  flatHouse?: string;
  areaStreet?: string;
  landmark?: string;
  city?: string;
  state?: string;
  pincode?: string;
  createdAt?: string;
  completedAt?: string;
  activityLog?: ActivityEntry[];
}

function formatDateTimeLines(isoString?: string): { dateLine: string; timeLine: string; isoDate: string } {
  if (!isoString) return { dateLine: "—", timeLine: "", isoDate: "" };
  const d = new Date(isoString);
  if (isNaN(d.getTime())) return { dateLine: "—", timeLine: "", isoDate: "" };

  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  const hh = String(d.getHours()).padStart(2, "0");
  const min = String(d.getMinutes()).padStart(2, "0");
  const ss = String(d.getSeconds()).padStart(2, "0");

  return {
    dateLine: `${yyyy}-${mm}-${dd}`,
    timeLine: `${hh}:${min}:${ss}`,
    isoDate: `${yyyy}-${mm}-${dd}`,
  };
}

function hasStep2Profile(lead: Lead): boolean {
  return Boolean(
    (lead.brandName && lead.brandName.trim()) ||
    (lead.trophyInscription && lead.trophyInscription.trim()) ||
    (lead.address && lead.address.trim()) ||
    (lead.pincode && lead.pincode.trim())
  );
}

function getStatusInfo(lead: Lead): {
  key: "pending" | "paid_499" | "eligible" | "kit_paid";
  label: string;
  paidDisplay: string;
  numericPaid: number;
  badgeClass: string;
} {
  const raw = (lead.status || "").toLowerCase();
  if (
    raw === "kit_paid" ||
    raw === "award_kit_paid" ||
    lead.kitPaid === true ||
    (lead.paidAmount && lead.paidAmount >= 3999)
  ) {
    const amt = lead.paidAmount || 4498;
    return {
      key: "kit_paid",
      label: "Kit Paid",
      paidDisplay: `₹${amt.toLocaleString("en-IN")}`,
      numericPaid: amt,
      badgeClass: "bg-emerald-100 text-emerald-800 border border-emerald-200",
    };
  }

  if (raw === "completed" || raw === "eligible") {
    const amt = lead.paidAmount && lead.paidAmount >= 499 ? lead.paidAmount : 499;
    return {
      key: "eligible",
      label: "Eligible",
      paidDisplay: `₹${amt.toLocaleString("en-IN")}`,
      numericPaid: amt,
      badgeClass: "bg-indigo-100 text-indigo-800 border border-indigo-200",
    };
  }

  if (raw === "499_paid" || raw === "paid" || (lead.paidAmount && lead.paidAmount >= 499)) {
    const amt = lead.paidAmount || 499;
    if (hasStep2Profile(lead)) {
      return {
        key: "eligible",
        label: "Eligible",
        paidDisplay: `₹${amt.toLocaleString("en-IN")}`,
        numericPaid: amt,
        badgeClass: "bg-indigo-100 text-indigo-800 border border-indigo-200",
      };
    }
    return {
      key: "paid_499",
      label: "499 Paid",
      paidDisplay: `₹${amt.toLocaleString("en-IN")}`,
      numericPaid: amt,
      badgeClass: "bg-amber-100 text-amber-800 border border-amber-200",
    };
  }

  return {
    key: "pending",
    label: "Pending",
    paidDisplay: "₹0",
    numericPaid: 0,
    badgeClass: "bg-slate-100 text-slate-700 border border-slate-200",
  };
}

function buildStepTimeline(lead: Lead): ActivityEntry[] {
  if (Array.isArray(lead.activityLog) && lead.activityLog.length > 0) {
    return lead.activityLog;
  }

  const info = getStatusInfo(lead);
  const events: ActivityEntry[] = [];

  if (lead.createdAt) {
    events.push({
      step: "Step 1",
      title: "Nomination Initiated",
      detail: `${lead.name || "Applicant"} (${lead.contact || "No Phone"} • ${lead.email || "No Email"})`,
      timestamp: lead.createdAt,
    });
  }

  if (info.key === "paid_499" || info.key === "eligible" || info.key === "kit_paid") {
    events.push({
      step: "Step 2",
      title: "₹499 Nomination Fee Paid",
      detail: lead.txnid || lead.paymentId ? `Txn ID: ${lead.txnid || lead.paymentId}` : "PayU Checkout Verified",
      timestamp: lead.completedAt || lead.createdAt,
      amount: 499,
      txnid: lead.txnid || lead.paymentId,
    });
  }

  if (hasStep2Profile(lead) || info.key === "eligible" || info.key === "kit_paid") {
    events.push({
      step: "Step 3",
      title: "Business & Assessment Profile Submitted",
      detail: `${lead.brandName || "Business"} • ${lead.category || "Category"} • Trophy: ${lead.trophyInscription || "—"}`,
      timestamp: lead.completedAt || lead.createdAt,
    });
  }

  if (info.key === "kit_paid") {
    events.push({
      step: "Step 4",
      title: "₹3,999 Award Kit Paid",
      detail: lead.kitTxnId || lead.kitPaymentId ? `Kit Txn ID: ${lead.kitTxnId || lead.kitPaymentId}` : "Award Kit Payment Confirmed",
      timestamp: lead.kitPaidAt || lead.completedAt || lead.createdAt,
      amount: 3999,
      txnid: lead.kitTxnId || lead.kitPaymentId,
    });
  }

  return events;
}

export default function AdminDashboard() {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(true);
  const [emailInput, setEmailInput] = useState<string>("");
  const [passwordInput, setPasswordInput] = useState<string>("");
  const [loginError, setLoginError] = useState<string>("");
  const [isLoggingIn, setIsLoggingIn] = useState<boolean>(false);

  const [activeNav, setActiveNav] = useState<"dashboard" | "orders" | "creatives" | "pixel" | "settings">("orders");
  const [mobileNavOpen, setMobileNavOpen] = useState<boolean>(false);

  const [leads, setLeads] = useState<Lead[]>([]);
  const [lastLeadDoc, setLastLeadDoc] =
    useState<QueryDocumentSnapshot | null>(null);
  const [hasMoreLeads, setHasMoreLeads] = useState(false);
  const [loadingLeads, setLoadingLeads] = useState(false);
  const [loadingMoreLeads, setLoadingMoreLeads] = useState(false);
  const [leadLoadError, setLeadLoadError] = useState("");

  const [searchInput, setSearchInput] = useState<string>("");
  const [statusInput, setStatusInput] = useState<string>("all");
  const [stateInput, setStateInput] = useState<string>("");
  const [dateInput, setDateInput] = useState<string>("");

  const [appliedFilters, setAppliedFilters] = useState({
    search: "",
    status: "all",
    state: "",
    date: "",
  });

  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [isEditingLead, setIsEditingLead] = useState<boolean>(false);
  const [editForm, setEditForm] = useState<Lead | null>(null);
  const [isSavingEdit, setIsSavingEdit] = useState<boolean>(false);

  const [deleteTarget, setDeleteTarget] = useState<Lead | null>(null);
  const [deleteConfirmInput, setDeleteConfirmInput] = useState<string>("");
  const [isDeleting, setIsDeleting] = useState<boolean>(false);

  const [pixelConfig, setPixelConfig] = useState({ pixelId: "", capiToken: "" });
  const [savedNotice, setSavedNotice] = useState<string>("");

  useEffect(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("msme_pixel_config");
      if (saved) {
        try {
          setPixelConfig(JSON.parse(saved));
        } catch {}
      }
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
      if (currentUser) {
        setLoadingLeads(true);
        setLeadLoadError("");
      } else {
        setLeads([]);
        setLastLeadDoc(null);
        setHasMoreLeads(false);
        setLoadingLeads(false);
        setLoadingMoreLeads(false);
      }
    });
    return () => unsubscribe();
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    setIsLoggingIn(true);
    try {
      await signInWithEmailAndPassword(auth, emailInput.trim(), passwordInput);
    } catch (err: any) {
      if (err.code === "auth/invalid-credential" || err.code === "auth/wrong-password" || err.code === "auth/user-not-found") {
        setLoginError("Invalid Email ID or Password. Please try again.");
      } else {
        setLoginError(err.message || "Login failed. Please check credentials.");
      }
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
  };

  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, "nominations"),
      orderBy("createdAt", "desc"),
      limit(NOMINATION_PAGE_SIZE)
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map((d) => ({
        id: d.id,
        ...d.data(),
      })) as Lead[];
      const recentIds = new Set(data.map((lead) => lead.id));
      setLeads((current) => [
        ...data,
        ...current.filter((lead) => !recentIds.has(lead.id)),
      ]);
      setLastLeadDoc(
        (current) => current ?? snapshot.docs[snapshot.docs.length - 1] ?? null
      );
      setHasMoreLeads(snapshot.docs.length === NOMINATION_PAGE_SIZE);
      setLoadingLeads(false);
    }, (error) => {
      console.error("Failed to load nominations", error);
      setLeadLoadError("Unable to load nominations. Please try again.");
      setLoadingLeads(false);
    });
    return () => unsubscribe();
  }, [user]);

  const handleLoadMoreLeads = async () => {
    if (!user || !lastLeadDoc || !hasMoreLeads || loadingMoreLeads) return;

    setLoadingMoreLeads(true);
    setLeadLoadError("");
    try {
      const nextQuery = query(
        collection(db, "nominations"),
        orderBy("createdAt", "desc"),
        startAfter(lastLeadDoc),
        limit(NOMINATION_PAGE_SIZE)
      );
      const snapshot = await getDocs(nextQuery);
      const nextLeads = snapshot.docs.map((d) => ({
        id: d.id,
        ...d.data(),
      })) as Lead[];

      setLeads((current) => {
        const existingIds = new Set(current.map((lead) => lead.id));
        return [
          ...current,
          ...nextLeads.filter((lead) => !existingIds.has(lead.id)),
        ];
      });
      const lastDoc = snapshot.docs[snapshot.docs.length - 1];
      if (lastDoc) setLastLeadDoc(lastDoc);
      setHasMoreLeads(snapshot.docs.length === NOMINATION_PAGE_SIZE);
    } catch (error) {
      console.error("Failed to load older nominations", error);
      setLeadLoadError("Unable to load older nominations. Please try again.");
    } finally {
      setLoadingMoreLeads(false);
    }
  };

  const handleApplyFilter = (e: React.FormEvent) => {
    e.preventDefault();
    setAppliedFilters({
      search: searchInput.trim(),
      status: statusInput,
      state: stateInput.trim(),
      date: dateInput,
    });
  };

  const handleResetFilters = () => {
    setSearchInput("");
    setStatusInput("all");
    setStateInput("");
    setDateInput("");
    setAppliedFilters({ search: "", status: "all", state: "", date: "" });
  };

  const filteredLeads = useMemo(() => {
    return leads.filter((lead) => {
      const info = getStatusInfo(lead);

      if (appliedFilters.status !== "all" && info.key !== appliedFilters.status) {
        return false;
      }

      if (appliedFilters.state) {
        const st = (lead.state || lead.city || lead.address || "").toLowerCase();
        if (!st.includes(appliedFilters.state.toLowerCase())) return false;
      }

      if (appliedFilters.date) {
        const dt = formatDateTimeLines(lead.completedAt || lead.createdAt);
        if (dt.isoDate !== appliedFilters.date) return false;
      }

      if (appliedFilters.search) {
        const q = appliedFilters.search.toLowerCase().replace(/^#/, "");
        const match =
          (lead.id || "").toLowerCase().includes(q) ||
          (lead.name || "").toLowerCase().includes(q) ||
          (lead.contact || "").toLowerCase().includes(q) ||
          (lead.email || "").toLowerCase().includes(q) ||
          (lead.brandName || "").toLowerCase().includes(q) ||
          (lead.category || "").toLowerCase().includes(q) ||
          (lead.designation || "").toLowerCase().includes(q) ||
          (lead.gstUdyam || "").toLowerCase().includes(q) ||
          (lead.txnid || "").toLowerCase().includes(q) ||
          (lead.paymentId || "").toLowerCase().includes(q) ||
          (lead.kitTxnId || "").toLowerCase().includes(q);
        if (!match) return false;
      }

      return true;
    });
  }, [leads, appliedFilters]);

  const totalCount = leads.length;
  const pendingCount = leads.filter((l) => getStatusInfo(l).key === "pending").length;
  const paid499Count = leads.filter((l) => getStatusInfo(l).key === "paid_499").length;
  const eligibleCount = leads.filter((l) => getStatusInfo(l).key === "eligible").length;
  const kitPaidCount = leads.filter((l) => getStatusInfo(l).key === "kit_paid").length;
  const totalRevenue = leads.reduce((sum, l) => sum + getStatusInfo(l).numericPaid, 0);

  const handleOpenDossier = (lead: Lead) => {
    setSelectedLead(lead);
    setEditForm({
      ...lead,
      category: lead.category || "MSME Excellence Award",
      designation: lead.designation || "",
      experience: lead.experience || "",
      gstUdyam: lead.gstUdyam || "",
      journeyNotes: lead.journeyNotes || "",
      achievementsNotes: lead.achievementsNotes || "",
      flatHouse: lead.flatHouse || "",
      areaStreet: lead.areaStreet || lead.address || "",
      landmark: lead.landmark || "",
      city: lead.city || "",
      state: lead.state || "",
      pincode: lead.pincode || "",
    });
    setIsEditingLead(false);
  };

  const handleSaveEditedLead = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editForm || !selectedLead) return;

    setIsSavingEdit(true);
    try {
      const flatHouse = (editForm.flatHouse || "").trim();
      const areaStreet = (editForm.areaStreet || "").trim();
      const landmark = (editForm.landmark || "").trim();
      const city = (editForm.city || "").trim();
      const state = (editForm.state || "").trim();
      const pincode = (editForm.pincode || "").trim();

      const combinedAddress = [
        flatHouse,
        areaStreet,
        landmark ? `Landmark: ${landmark}` : "",
        [city, state].filter(Boolean).join(", "),
      ]
        .filter(Boolean)
        .join(", ");

      const nextLog: ActivityEntry[] = [
        ...buildStepTimeline(selectedLead),
        {
          step: "Admin Edit",
          title: "Dossier Updated",
          detail: `Edited by ${user?.email || "Admin"}`,
          timestamp: new Date().toISOString(),
        },
      ];

      const updatedFields = {
        name: (editForm.name || "").trim(),
        contact: (editForm.contact || "").trim(),
        email: (editForm.email || "").trim(),
        category: (editForm.category || "").trim(),
        brandName: (editForm.brandName || "").trim(),
        designation: (editForm.designation || "").trim(),
        experience: (editForm.experience || "").trim(),
        trophyInscription: (editForm.trophyInscription || "").trim(),
        gstUdyam: (editForm.gstUdyam || "").trim(),
        journeyNotes: (editForm.journeyNotes || "").trim(),
        achievementsNotes: (editForm.achievementsNotes || "").trim(),
        flatHouse,
        areaStreet,
        landmark,
        city,
        state,
        pincode,
        address: combinedAddress || (editForm.address || "").trim(),
        activityLog: nextLog,
      };

      await updateDoc(doc(db, "nominations", selectedLead.id), updatedFields);
      const updatedLead = { ...selectedLead, ...updatedFields };
      setSelectedLead(updatedLead);
      setEditForm(updatedLead);
      setIsEditingLead(false);
    } catch (err: any) {
      alert("Update error: " + err.message);
    } finally {
      setIsSavingEdit(false);
    }
  };

  const confirmAndDeleteLead = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!deleteTarget) return;
    if (deleteConfirmInput.trim() !== deleteTarget.id) return;

    setIsDeleting(true);
    try {
      await deleteDoc(doc(db, "nominations", deleteTarget.id));
      if (selectedLead?.id === deleteTarget.id) {
        setSelectedLead(null);
        setIsEditingLead(false);
      }
      setDeleteTarget(null);
      setDeleteConfirmInput("");
    } catch (err: any) {
      alert("Delete error: " + err.message);
    } finally {
      setIsDeleting(false);
    }
  };

  const exportFilteredCSV = () => {
    if (filteredLeads.length === 0) {
      alert("No records available to export.");
      return;
    }

    const headers = [
      "SNo,ID,NomineeName,Phone,Email,AwardCategory,BusinessName,Designation,Experience,TrophyInscription,GSTIN_Udyam,ProfessionalJourney,Achievements,FlatHouse,AreaStreet,Landmark,City,State,Pincode,DeclarationAccepted,Status,PaidAmount,TxnID_499,KitTxnID_3999,CreatedDate,CreatedTime"
    ];

    const rows = filteredLeads.map((l, i) => {
      const info = getStatusInfo(l);
      const dt = formatDateTimeLines(l.completedAt || l.createdAt);
      const cleanPhone = l.contact ? `\t${l.contact}` : "";
      const cleanDate = dt.dateLine !== "—" ? `\t${dt.dateLine}` : "";
      const cleanTime = dt.timeLine ? `\t${dt.timeLine}` : "";
      const cleanPin = l.pincode ? `\t${l.pincode}` : "";

      return [
        `"${i + 1}"`,
        `"#${l.id || ""}"`,
        `"${(l.name || "").replace(/"/g, '""')}"`,
        `"${cleanPhone}"`,
        `"${(l.email || "").replace(/"/g, '""')}"`,
        `"${(l.category || "").replace(/"/g, '""')}"`,
        `"${(l.brandName || "").replace(/"/g, '""')}"`,
        `"${(l.designation || "").replace(/"/g, '""')}"`,
        `"${(l.experience || "").replace(/"/g, '""')}"`,
        `"${(l.trophyInscription || "").replace(/"/g, '""')}"`,
        `"${(l.gstUdyam || "").replace(/"/g, '""')}"`,
        `"${(l.journeyNotes || "").replace(/"/g, '""')}"`,
        `"${(l.achievementsNotes || "").replace(/"/g, '""')}"`,
        `"${(l.flatHouse || "").replace(/"/g, '""')}"`,
        `"${(l.areaStreet || l.address || "").replace(/"/g, '""')}"`,
        `"${(l.landmark || "").replace(/"/g, '""')}"`,
        `"${(l.city || "").replace(/"/g, '""')}"`,
        `"${(l.state || "").replace(/"/g, '""')}"`,
        `"${cleanPin}"`,
        `"${l.declarationAccepted ? "Yes" : "No"}"`,
        `"${info.label}"`,
        `"${info.numericPaid}"`,
        `"${(l.txnid || l.paymentId || "").replace(/"/g, '""')}"`,
        `"${(l.kitTxnId || l.kitPaymentId || "").replace(/"/g, '""')}"`,
        `"${cleanDate}"`,
        `"${cleanTime}"`,
      ].join(",");
    });

    const csvContent = "\uFEFF" + [headers, ...rows].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `MSME_Nominations_Orders_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#f5f7fa] flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-[#0f172a] border-t-amber-500 rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#0c1629] flex items-center justify-center p-4">
        <form onSubmit={handleLogin} className="bg-white border border-slate-200 p-7 sm:p-8 rounded-2xl shadow-2xl w-full max-w-sm">
          <div className="text-center mb-6">
            <span className="text-base font-black tracking-tight text-[#0f172a] uppercase block">MSME AWARDS</span>
            <span className="text-[11px] font-extrabold tracking-widest text-amber-500 uppercase block mt-0.5">ADMIN PORTAL</span>
          </div>

          {loginError && (
            <div className="mb-4 p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 text-xs font-medium text-center">
              {loginError}
            </div>
          )}

          <div className="space-y-3.5 mb-5">
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">Admin Email</label>
              <input
                type="email"
                placeholder="admin@msme.in"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm outline-none focus:bg-white focus:border-[#0f172a] transition"
                autoFocus
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">Password</label>
              <input
                type="password"
                placeholder="••••••••••••"
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm outline-none focus:bg-white focus:border-[#0f172a] transition"
              />
            </div>
          </div>

          <button 
            type="submit" 
            disabled={isLoggingIn}
            className="w-full py-2.5 bg-[#0f172a] hover:bg-slate-800 disabled:opacity-50 text-white font-bold rounded-xl text-sm transition shadow-sm"
          >
            {isLoggingIn ? "Signing In..." : "Login to Admin Portal"}
          </button>
        </form>
      </div>
    );
  }

  const handleNavClick = (nav: "dashboard" | "orders" | "creatives" | "pixel" | "settings") => {
    setActiveNav(nav);
    setMobileNavOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#f5f7fa] text-slate-800 flex flex-col lg:flex-row font-sans antialiased overflow-x-hidden">
      
      {mobileNavOpen && (
        <div
          onClick={() => setMobileNavOpen(false)}
          className="fixed inset-0 z-30 bg-slate-950/60 backdrop-blur-xs lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 w-60 bg-[#0c1629] text-slate-300 flex flex-col justify-between shrink-0 transition-transform duration-200 ease-out lg:static lg:translate-x-0 lg:min-h-screen ${
          mobileNavOpen ? "translate-x-0 shadow-2xl" : "-translate-x-full"
        }`}
      >
        <div>
          <div className="px-6 pt-7 pb-6 flex items-start justify-between">
            <div>
              <h1 className="text-[17px] font-black tracking-tight text-white uppercase leading-none">
                MSME AWARDS
              </h1>
              <span className="text-[11px] font-extrabold tracking-widest text-[#f59e0b] uppercase block mt-1.5">
                ADMIN PORTAL
              </span>
            </div>
            <button
              type="button"
              onClick={() => setMobileNavOpen(false)}
              className="lg:hidden w-7 h-7 rounded-lg bg-white/10 text-slate-300 flex items-center justify-center text-xs font-bold"
            >
              ✕
            </button>
          </div>

          <nav className="px-3.5 space-y-1 text-[13px] font-semibold">
            <button
              onClick={() => handleNavClick("dashboard")}
              className={`w-full text-left px-4 py-2.5 rounded-xl transition ${
                activeNav === "dashboard"
                  ? "bg-white/10 text-white font-bold"
                  : "text-slate-300 hover:bg-white/5 hover:text-white"
              }`}
            >
              Dashboard
            </button>

            <button
              onClick={() => handleNavClick("orders")}
              className={`w-full text-left px-4 py-2.5 rounded-xl transition ${
                activeNav === "orders"
                  ? "bg-white/10 text-white font-bold"
                  : "text-slate-300 hover:bg-white/5 hover:text-white"
              }`}
            >
              Nominations &amp; Orders
            </button>

            <button
              onClick={() => handleNavClick("creatives")}
              className={`w-full text-left px-4 py-2.5 rounded-xl transition ${
                activeNav === "creatives"
                  ? "bg-white/10 text-white font-bold"
                  : "text-slate-300 hover:bg-white/5 hover:text-white"
              }`}
            >
              Campaign Creatives
            </button>

            <button
              onClick={() => handleNavClick("pixel")}
              className={`w-full text-left px-4 py-2.5 rounded-xl transition ${
                activeNav === "pixel"
                  ? "bg-white/10 text-white font-bold"
                  : "text-slate-300 hover:bg-white/5 hover:text-white"
              }`}
            >
              Meta Pixel &amp; CAPI
            </button>

            <button
              onClick={() => handleNavClick("settings")}
              className={`w-full text-left px-4 py-2.5 rounded-xl transition ${
                activeNav === "settings"
                  ? "bg-white/10 text-white font-bold"
                  : "text-slate-300 hover:bg-white/5 hover:text-white"
              }`}
            >
              Website Settings
            </button>

            <button
              onClick={() => {
                setMobileNavOpen(false);
                exportFilteredCSV();
              }}
              className="w-full text-left px-4 py-2.5 rounded-xl text-slate-300 hover:bg-white/5 hover:text-white transition"
            >
              Export Data
            </button>

            <a
              href="/"
              target="_blank"
              rel="noreferrer"
              className="block w-full text-left px-4 py-2.5 rounded-xl text-slate-300 hover:bg-white/5 hover:text-white transition"
            >
              View Website
            </a>

            <button
              onClick={handleLogout}
              className="w-full text-left px-4 py-2.5 rounded-xl text-slate-300 hover:bg-rose-500/15 hover:text-rose-300 transition"
            >
              Logout
            </button>
          </nav>
        </div>

        <div className="p-4 border-t border-white/10 text-[11px] text-slate-400">
          <p className="truncate font-medium text-slate-300">{user.email}</p>
          <p className="text-[10px] text-emerald-400 mt-0.5">● Live Sync Active</p>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0 w-full">
        
        <header className="lg:hidden h-14 bg-[#0c1629] text-white px-4 flex items-center justify-between sticky top-0 z-20 shadow-md">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              className="p-1.5 rounded-lg bg-white/10 text-white font-bold text-base"
              aria-label="Open Menu"
            >
              ☰
            </button>
            <div>
              <span className="font-black text-xs uppercase tracking-tight block leading-none">MSME AWARDS</span>
              <span className="text-[9px] font-bold text-amber-400 uppercase tracking-widest block mt-0.5">ADMIN PORTAL</span>
            </div>
          </div>
          <button
            onClick={exportFilteredCSV}
            className="bg-[#d99b26] hover:bg-amber-500 text-white font-bold text-[11px] px-3 py-1.5 rounded-lg shadow-xs"
          >
            Export CSV
          </button>
        </header>

        <main className="p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto space-y-6">
          
          {activeNav === "orders" && (
            <>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl sm:text-[26px] font-extrabold text-slate-900 tracking-tight leading-tight">
                    Nominations &amp; Orders
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                    Search, filter and manage all website applications, steps and payment transactions.
                  </p>
                  <p className="mt-1 text-[11px] text-slate-500">
                    Search and export include loaded records only. Load older records to include them.
                  </p>
                </div>

                <button
                  onClick={exportFilteredCSV}
                  className="self-start sm:self-auto bg-[#d99b26] hover:bg-[#c58a1d] text-white font-bold text-xs sm:text-[13px] px-4 sm:px-5 py-2.5 rounded-xl shadow-xs transition active:scale-95"
                >
                  Export Filtered CSV
                </button>
              </div>

              <form
                onSubmit={handleApplyFilter}
                className="bg-white border border-slate-200/90 rounded-2xl p-3.5 sm:p-4 shadow-2xs grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-2.5 sm:gap-3 items-center"
              >
                <div className="lg:col-span-4">
                  <input
                    type="text"
                    placeholder="Search mobile, email, name, business, award or Txn ID"
                    value={searchInput}
                    onChange={(e) => {
                      setSearchInput(e.target.value);
                      setAppliedFilters((prev) => ({ ...prev, search: e.target.value.trim() }));
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-xs sm:text-[13px] text-slate-800 placeholder:text-slate-400 outline-none focus:border-[#0c1629] transition"
                  />
                </div>

                <div className="lg:col-span-3">
                  <select
                    value={statusInput}
                    onChange={(e) => {
                      setStatusInput(e.target.value);
                      setAppliedFilters((prev) => ({ ...prev, status: e.target.value }));
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-xs sm:text-[13px] text-slate-800 outline-none focus:border-[#0c1629] transition"
                  >
                    <option value="all">All statuses</option>
                    <option value="pending">Pending (₹0)</option>
                    <option value="paid_499">499 Paid (Form Incomplete)</option>
                    <option value="eligible">Eligible (₹499)</option>
                    <option value="kit_paid">Kit Paid (₹3,999)</option>
                  </select>
                </div>

                <div className="lg:col-span-2">
                  <input
                    type="text"
                    placeholder="State"
                    value={stateInput}
                    onChange={(e) => {
                      setStateInput(e.target.value);
                      setAppliedFilters((prev) => ({ ...prev, state: e.target.value.trim() }));
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-xs sm:text-[13px] text-slate-800 placeholder:text-slate-400 outline-none focus:border-[#0c1629] transition"
                  />
                </div>

                <div className="lg:col-span-2">
                  <input
                    type="date"
                    value={dateInput}
                    onChange={(e) => {
                      setDateInput(e.target.value);
                      setAppliedFilters((prev) => ({ ...prev, date: e.target.value }));
                    }}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-xs sm:text-[13px] text-slate-800 outline-none focus:border-[#0c1629] transition"
                  />
                </div>

                <div className="lg:col-span-1 flex gap-1.5">
                  <button
                    type="submit"
                    className="w-full bg-[#0c1629] hover:bg-slate-800 text-white font-bold text-xs sm:text-[13px] py-2.5 px-3 rounded-xl transition shadow-2xs"
                  >
                    Filter
                  </button>
                  {(appliedFilters.search || appliedFilters.status !== "all" || appliedFilters.state || appliedFilters.date) && (
                    <button
                      type="button"
                      onClick={handleResetFilters}
                      title="Clear Filters"
                      className="px-2.5 py-2.5 rounded-xl border border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-600 font-bold text-xs"
                    >
                      ✕
                    </button>
                  )}
                </div>
              </form>

              <div className="bg-white border border-slate-200/90 rounded-2xl shadow-2xs overflow-hidden">
                <div className="max-h-[700px] overflow-y-auto overflow-x-auto">
                  <table className="w-full text-left border-collapse min-w-[980px]">
                    <thead className="bg-slate-50/95 border-b border-slate-200/80 text-[10.5px] font-extrabold uppercase tracking-wider text-slate-500 sticky top-0 z-10">
                      <tr>
                        <th className="py-3.5 px-4">ID</th>
                        <th className="py-3.5 px-4">NOMINEE</th>
                        <th className="py-3.5 px-4">AWARD &amp; BUSINESS</th>
                        <th className="py-3.5 px-4">LOCATION</th>
                        <th className="py-3.5 px-4">STATUS</th>
                        <th className="py-3.5 px-4">PAID &amp; TXN ID</th>
                        <th className="py-3.5 px-4">CREATED</th>
                        <th className="py-3.5 px-4 text-right">ACTION</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
                      {filteredLeads.length === 0 ? (
                        <tr>
                          <td colSpan={8} className="py-14 text-center text-slate-400 font-medium">
                            {loadingLeads
                              ? "Loading applications..."
                              : "No applications match your current filter."}
                          </td>
                        </tr>
                      ) : (
                        filteredLeads.map((lead) => {
                          const info = getStatusInfo(lead);
                          const dt = formatDateTimeLines(lead.completedAt || lead.createdAt);
                          const locationDisplay = [lead.city, lead.state].filter(Boolean).join(", ") || "—";
                          const primaryTxn = lead.kitTxnId || lead.kitPaymentId || lead.txnid || lead.paymentId;

                          return (
                            <tr key={lead.id} className="hover:bg-slate-50/80 transition align-top">
                              <td className="py-4 px-4 font-mono font-bold text-slate-800 whitespace-nowrap">
                                #{lead.id}
                              </td>

                              <td className="py-4 px-4">
                                <div className="font-bold text-slate-900 text-[13px] leading-snug">
                                  {lead.name || "—"}
                                </div>
                                <div className="text-[11.5px] text-slate-600 font-mono mt-0.5">
                                  {lead.contact || "—"}
                                </div>
                                <div className="text-[11px] text-slate-500 mt-0.5 break-all">
                                  {lead.email || "—"}
                                </div>
                              </td>

                              <td className="py-4 px-4 max-w-[230px]">
                                {lead.category && (
                                  <div className="text-[11px] font-bold text-amber-700 leading-snug">
                                    {lead.category}
                                  </div>
                                )}
                                {lead.brandName ? (
                                  <div className="font-semibold text-slate-800 uppercase text-[11.5px] leading-snug mt-0.5">
                                    {lead.brandName}
                                  </div>
                                ) : (
                                  !lead.category && <span className="text-slate-400">—</span>
                                )}
                                {lead.designation && (
                                  <div className="text-[10.5px] text-slate-500 mt-0.5">
                                    {lead.designation}{lead.experience ? ` • ${lead.experience}` : ""}
                                  </div>
                                )}
                              </td>

                              <td className="py-4 px-4 max-w-[190px]">
                                <div className="text-[12px] text-slate-700 leading-snug">
                                  {locationDisplay}
                                </div>
                                {lead.pincode && (
                                  <div className="text-[10.5px] font-mono text-slate-500 mt-0.5">
                                    PIN: {lead.pincode}
                                  </div>
                                )}
                              </td>

                              <td className="py-4 px-4 whitespace-nowrap">
                                <span className={`inline-block px-3 py-1 rounded-full text-[11px] font-bold leading-tight text-center ${info.badgeClass}`}>
                                  {info.label}
                                </span>
                              </td>

                              <td className="py-4 px-4 whitespace-nowrap">
                                <div className="font-bold text-slate-900 text-[13px]">
                                  {info.paidDisplay}
                                </div>
                                {primaryTxn && (
                                  <div className="text-[10px] font-mono text-slate-500 mt-0.5">
                                    Txn: {primaryTxn}
                                  </div>
                                )}
                              </td>

                              <td className="py-4 px-4 whitespace-nowrap font-mono text-[11.5px] text-slate-600 leading-snug">
                                <div>{dt.dateLine}</div>
                                {dt.timeLine && <div className="text-slate-500">{dt.timeLine}</div>}
                              </td>

                              <td className="py-4 px-4 text-right whitespace-nowrap">
                                <button
                                  onClick={() => handleOpenDossier(lead)}
                                  className="bg-[#0c1629] hover:bg-slate-800 text-white font-bold text-xs px-4 py-2 rounded-lg transition shadow-2xs active:scale-95"
                                >
                                  Open
                                </button>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="flex flex-col items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3 text-xs text-slate-600 sm:flex-row">
                <span>
                  {loadingLeads
                    ? "Loading recent applications..."
                    : `${leads.length} applications loaded`}
                </span>
                {hasMoreLeads && (
                  <button
                    type="button"
                    onClick={handleLoadMoreLeads}
                    disabled={loadingMoreLeads || loadingLeads}
                    className="rounded-lg bg-[#0c1629] px-4 py-2 font-bold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {loadingMoreLeads ? "Loading..." : "Load older applications"}
                  </button>
                )}
              </div>
              {leadLoadError && (
                <p role="alert" className="text-xs font-medium text-red-600">
                  {leadLoadError}
                </p>
              )}
            </>
          )}

          {activeNav === "dashboard" && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">Dashboard Overview</h2>
                <p className="text-xs sm:text-sm text-slate-500 mt-0.5">Real-time summary of website nominations and collections.</p>
                <p className="mt-1 text-[11px] text-slate-500">
                  Summary is based on the {leads.length} most recently loaded applications.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs">
                  <span className="text-[11px] font-bold uppercase text-slate-400">Loaded Leads</span>
                  <div className="text-2xl font-black text-slate-900 mt-1">{totalCount}</div>
                </div>
                <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs">
                  <span className="text-[11px] font-bold uppercase text-slate-500">Pending (₹0)</span>
                  <div className="text-2xl font-black text-slate-900 mt-1">{pendingCount}</div>
                </div>
                <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs">
                  <span className="text-[11px] font-bold uppercase text-amber-600">499 Paid</span>
                  <div className="text-2xl font-black text-amber-700 mt-1">{paid499Count}</div>
                </div>
                <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs">
                  <span className="text-[11px] font-bold uppercase text-indigo-600">Eligible (₹499)</span>
                  <div className="text-2xl font-black text-indigo-700 mt-1">{eligibleCount}</div>
                </div>
                <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs">
                  <span className="text-[11px] font-bold uppercase text-emerald-600">Kit Paid ({kitPaidCount})</span>
                  <div className="text-2xl font-black text-emerald-700 mt-1">₹{totalRevenue.toLocaleString("en-IN")}</div>
                </div>
              </div>

              <button
                onClick={() => setActiveNav("orders")}
                className="bg-[#0c1629] hover:bg-slate-800 text-white font-bold text-xs px-5 py-2.5 rounded-xl transition"
              >
                Go to Nominations &amp; Orders →
              </button>
            </div>
          )}

          {activeNav === "creatives" && (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 max-w-2xl shadow-2xs space-y-3">
              <h2 className="text-lg font-extrabold text-slate-900">Campaign Creatives</h2>
              <p className="text-xs text-slate-500 leading-relaxed">
                Active campaign banners and trophy showcase assets are live on the homepage carousel. All 5 campaign posters and 6 workflow cards are enabled.
              </p>
              <a
                href="/"
                target="_blank"
                rel="noreferrer"
                className="inline-block bg-[#0c1629] text-white font-bold text-xs px-4 py-2 rounded-lg"
              >
                Preview Live Creatives on Website ↗
              </a>
            </div>
          )}

          {activeNav === "pixel" && (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 max-w-lg shadow-2xs space-y-4">
              <div>
                <h2 className="text-lg font-extrabold text-slate-900">Meta Pixel &amp; Conversions API (CAPI)</h2>
                <p className="text-xs text-slate-500 mt-0.5">Configure tracking credentials for ad campaign attribution.</p>
              </div>
              <div className="space-y-3 text-xs">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Meta Pixel ID</label>
                  <input
                    type="text"
                    placeholder="e.g. 123456789012345"
                    value={pixelConfig.pixelId}
                    onChange={(e) => setPixelConfig({ ...pixelConfig, pixelId: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Conversions API Access Token</label>
                  <textarea
                    rows={3}
                    placeholder="EAABsbCS1iHgBA..."
                    value={pixelConfig.capiToken}
                    onChange={(e) => setPixelConfig({ ...pixelConfig, capiToken: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 font-mono"
                  />
                </div>
                {savedNotice && <p className="text-emerald-600 font-bold">{savedNotice}</p>}
                <button
                  type="button"
                  onClick={() => {
                    localStorage.setItem("msme_pixel_config", JSON.stringify(pixelConfig));
                    setSavedNotice("Pixel & CAPI settings saved.");
                    setTimeout(() => setSavedNotice(""), 2500);
                  }}
                  className="bg-[#0c1629] hover:bg-slate-800 text-white font-bold px-5 py-2 rounded-xl"
                >
                  Save Pixel Configuration
                </button>
              </div>
            </div>
          )}

          {activeNav === "settings" && (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 max-w-lg shadow-2xs space-y-4">
              <div>
                <h2 className="text-lg font-extrabold text-slate-900">Website Settings</h2>
                <p className="text-xs text-slate-500 mt-0.5">MSME Excellence Awards 2026 Portal Configuration</p>
              </div>
              <div className="space-y-2 text-xs text-slate-600">
                <p>Admin Account: <strong className="text-slate-900 font-mono">{user.email}</strong></p>
                <p>Step 1 Nomination Fee: <strong className="text-slate-900">₹499</strong></p>
                <p>Step 4 Award Kit Fee: <strong className="text-slate-900">₹3,999</strong></p>
                <p>Google Form Link: <a href={GOOGLE_FORM_URL} target="_blank" rel="noreferrer" className="text-indigo-600 font-mono underline">{GOOGLE_FORM_URL}</a></p>
                <p>Firestore Collection: <strong className="text-emerald-700 font-mono">nominations</strong></p>
              </div>
            </div>
          )}

        </main>
      </div>

      {/* CANDIDATE DOSSIER & ORDER MODAL ("Open" Button) */}
      {selectedLead && editForm && (() => {
        const statusInfo = getStatusInfo(selectedLead);

        return (
          <div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
            <div className="bg-white border border-slate-200 rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[92vh]">
              
              <div className="p-4 bg-[#0c1629] text-white flex items-center justify-between shrink-0">
                <div>
                  <span className="text-[10px] font-extrabold uppercase tracking-widest text-amber-400 block">
                    {isEditingLead ? "EDIT APPLICATION DOSSIER" : "APPLICATION, TIMELINE & PAYMENT DOSSIER"}
                  </span>
                  <h3 className="text-sm sm:text-base font-bold text-white">ID: #{selectedLead.id}</h3>
                </div>

                <div className="flex items-center gap-2">
                  {!isEditingLead && (
                    <button
                      type="button"
                      onClick={() => setIsEditingLead(true)}
                      className="px-3 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition"
                    >
                      ✏️ Edit
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedLead(null);
                      setIsEditingLead(false);
                    }}
                    className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white text-xs font-bold"
                  >
                    ✕
                  </button>
                </div>
              </div>

              {isEditingLead ? (
                <form onSubmit={handleSaveEditedLead} className="p-4 sm:p-5 space-y-3 text-xs text-slate-700 overflow-y-auto">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Nominee Name</label>
                      <input
                        type="text"
                        value={editForm.name || ""}
                        onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-slate-900 font-semibold outline-none focus:bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Phone Number</label>
                      <input
                        type="text"
                        value={editForm.contact || ""}
                        onChange={(e) => setEditForm({ ...editForm, contact: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-slate-900 font-mono outline-none focus:bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Email Address</label>
                      <input
                        type="email"
                        value={editForm.email || ""}
                        onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-slate-900 outline-none focus:bg-white"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Award Programme / Category</label>
                      <select
                        value={AWARD_CATEGORIES.includes(editForm.category || "") ? editForm.category : "Other"}
                        onChange={(e) => setEditForm({ ...editForm, category: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-slate-900 outline-none focus:bg-white"
                      >
                        {AWARD_CATEGORIES.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Organisation / Business Name</label>
                      <input
                        type="text"
                        value={editForm.brandName || ""}
                        onChange={(e) => setEditForm({ ...editForm, brandName: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-slate-900 outline-none focus:bg-white"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Profession / Designation</label>
                      <input
                        type="text"
                        value={editForm.designation || ""}
                        onChange={(e) => setEditForm({ ...editForm, designation: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-slate-900 outline-none focus:bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Relevant Experience</label>
                      <select
                        value={editForm.experience || ""}
                        onChange={(e) => setEditForm({ ...editForm, experience: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-slate-900 outline-none focus:bg-white"
                      >
                        <option value="">Select Experience</option>
                        <option>Less than 2 years</option>
                        <option>2–5 years</option>
                        <option>6–10 years</option>
                        <option>11–20 years</option>
                        <option>More than 20 years</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Trophy / Certificate Name</label>
                      <input
                        type="text"
                        value={editForm.trophyInscription || ""}
                        onChange={(e) => setEditForm({ ...editForm, trophyInscription: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-slate-900 font-bold outline-none focus:bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">GSTIN / Udyam No.</label>
                      <input
                        type="text"
                        value={editForm.gstUdyam || ""}
                        onChange={(e) => setEditForm({ ...editForm, gstUdyam: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-slate-900 font-mono outline-none focus:bg-white"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Professional Journey</label>
                      <textarea
                        rows={2}
                        value={editForm.journeyNotes || ""}
                        onChange={(e) => setEditForm({ ...editForm, journeyNotes: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-slate-900 outline-none focus:bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Two Significant Achievements</label>
                      <textarea
                        rows={2}
                        value={editForm.achievementsNotes || ""}
                        onChange={(e) => setEditForm({ ...editForm, achievementsNotes: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-slate-900 outline-none focus:bg-white"
                      />
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
                    <p className="text-[10px] font-bold text-slate-600 uppercase tracking-wider">Courier Delivery Address</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Pincode</label>
                        <input
                          type="text"
                          maxLength={6}
                          value={editForm.pincode || ""}
                          onChange={(e) => setEditForm({ ...editForm, pincode: e.target.value.replace(/\D/g, "").slice(0, 6) })}
                          className="w-full px-3 py-1.5 rounded-lg bg-white border border-slate-300 font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Flat / House / Building</label>
                        <input
                          type="text"
                          value={editForm.flatHouse || ""}
                          onChange={(e) => setEditForm({ ...editForm, flatHouse: e.target.value })}
                          className="w-full px-3 py-1.5 rounded-lg bg-white border border-slate-300"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Area / Street / Sector</label>
                        <input
                          type="text"
                          value={editForm.areaStreet || ""}
                          onChange={(e) => setEditForm({ ...editForm, areaStreet: e.target.value })}
                          className="w-full px-3 py-1.5 rounded-lg bg-white border border-slate-300"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Landmark</label>
                        <input
                          type="text"
                          value={editForm.landmark || ""}
                          onChange={(e) => setEditForm({ ...editForm, landmark: e.target.value })}
                          className="w-full px-3 py-1.5 rounded-lg bg-white border border-slate-300"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Town / City</label>
                        <input
                          type="text"
                          value={editForm.city || ""}
                          onChange={(e) => setEditForm({ ...editForm, city: e.target.value })}
                          className="w-full px-3 py-1.5 rounded-lg bg-white border border-slate-300"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">State</label>
                        <input
                          type="text"
                          value={editForm.state || ""}
                          onChange={(e) => setEditForm({ ...editForm, state: e.target.value })}
                          className="w-full px-3 py-1.5 rounded-lg bg-white border border-slate-300"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => {
                        setEditForm({ ...selectedLead });
                        setIsEditingLead(false);
                      }}
                      className="px-4 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isSavingEdit}
                      className="px-4 py-2 rounded-lg bg-[#0c1629] hover:bg-slate-800 disabled:opacity-50 text-white font-bold text-xs"
                    >
                      {isSavingEdit ? "Saving..." : "Save Changes"}
                    </button>
                  </div>
                </form>
              ) : (
                <>
                  <div className="p-4 sm:p-5 space-y-4 text-xs text-slate-700 overflow-y-auto">
                    <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <p className="text-base font-extrabold text-slate-900">{selectedLead.name || "N/A"}</p>
                        <p className="text-slate-600 mt-0.5 font-mono">📞 {selectedLead.contact || "N/A"}</p>
                        <p className="text-slate-500 break-all">✉️ {selectedLead.email || "N/A"}</p>
                      </div>
                      <div className="sm:text-right">
                        <span className={`inline-block px-3 py-1 rounded-full text-[11px] font-bold ${statusInfo.badgeClass}`}>
                          {statusInfo.label} • {statusInfo.paidDisplay}
                        </span>
                        <p className="text-[10.5px] font-mono text-slate-400 mt-1.5">
                          {formatDateTimeLines(selectedLead.completedAt || selectedLead.createdAt).dateLine}{" "}
                          {formatDateTimeLines(selectedLead.completedAt || selectedLead.createdAt).timeLine}
                        </p>
                      </div>
                    </div>

                    <div className="p-3.5 border border-slate-200/90 rounded-xl space-y-2 bg-slate-50/40">
                      <p className="font-extrabold text-[#0c1629] uppercase text-[10px] tracking-wider">
                        Payment &amp; Transaction Records
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <div className="p-2.5 rounded-lg bg-white border border-slate-200">
                          <span className="text-[10px] font-bold uppercase text-slate-400 block">Step 1 • ₹499 Nomination</span>
                          <span className="font-bold text-slate-900">
                            {statusInfo.key !== "pending" ? "Paid (₹499)" : "Unpaid (₹0)"}
                          </span>
                          <p className="text-[10.5px] font-mono text-slate-500 mt-0.5">
                            Txn ID: {selectedLead.txnid || selectedLead.paymentId || "—"}
                          </p>
                        </div>
                        <div className="p-2.5 rounded-lg bg-white border border-slate-200">
                          <span className="text-[10px] font-bold uppercase text-slate-400 block">Step 4 • ₹3,999 Award Kit</span>
                          <span className="font-bold text-slate-900">
                            {statusInfo.key === "kit_paid" ? "Paid (₹3,999)" : "Not Paid"}
                          </span>
                          <p className="text-[10.5px] font-mono text-slate-500 mt-0.5">
                            Kit Txn ID: {selectedLead.kitTxnId || selectedLead.kitPaymentId || "—"}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="p-3.5 border border-slate-200/90 rounded-xl space-y-1.5">
                      <p className="font-extrabold text-[#0c1629] uppercase text-[10px] tracking-wider">
                        Award, Business &amp; Assessment Profile
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1">
                        <p><span className="text-slate-400">Award Programme:</span> <strong className="text-amber-700">{selectedLead.category || "—"}</strong></p>
                        <p><span className="text-slate-400">Trophy Name:</span> <strong className="text-slate-900">&quot;{selectedLead.trophyInscription || selectedLead.name || "—"}&quot;</strong></p>
                        <p><span className="text-slate-400">Business / Org:</span> <strong className="text-slate-900">{selectedLead.brandName || "—"}</strong></p>
                        <p><span className="text-slate-400">Designation:</span> <span className="font-semibold text-slate-800">{selectedLead.designation || "—"}</span></p>
                        <p><span className="text-slate-400">Experience:</span> <span className="font-semibold text-slate-800">{selectedLead.experience || "—"}</span></p>
                        <p><span className="text-slate-400">GST / Udyam:</span> <span className="font-mono font-semibold text-slate-800">{selectedLead.gstUdyam || "—"}</span></p>
                      </div>
                      {selectedLead.journeyNotes && (
                        <p className="pt-1 border-t border-slate-100">
                          <span className="text-slate-400">Professional Journey:</span>{" "}
                          <span className="text-slate-800">{selectedLead.journeyNotes}</span>
                        </p>
                      )}
                      {selectedLead.achievementsNotes && (
                        <p>
                          <span className="text-slate-400">Achievements:</span>{" "}
                          <span className="text-slate-800">{selectedLead.achievementsNotes}</span>
                        </p>
                      )}
                      <p className="text-[10.5px] text-slate-500 pt-0.5">
                        Declaration Accepted: <strong>{selectedLead.declarationAccepted ? "Yes" : "No"}</strong>
                      </p>
                    </div>

                    <div className="p-3.5 border border-slate-200/90 rounded-xl space-y-1.5">
                      <p className="font-extrabold text-[#0c1629] uppercase text-[10px] tracking-wider">Courier Delivery Address</p>
                      {selectedLead.flatHouse || selectedLead.areaStreet || selectedLead.city || selectedLead.state ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1 text-slate-800">
                          <p><span className="text-slate-400">Flat / House:</span> <span className="font-semibold">{selectedLead.flatHouse || "—"}</span></p>
                          <p><span className="text-slate-400">Area / Street:</span> <span className="font-semibold">{selectedLead.areaStreet || "—"}</span></p>
                          <p><span className="text-slate-400">Landmark:</span> <span className="font-semibold">{selectedLead.landmark || "—"}</span></p>
                          <p><span className="text-slate-400">Town / City:</span> <span className="font-semibold">{selectedLead.city || "—"}</span></p>
                          <p><span className="text-slate-400">State:</span> <span className="font-semibold">{selectedLead.state || "—"}</span></p>
                          <p><span className="text-slate-400">Pincode:</span> <span className="font-mono font-bold text-slate-900">{selectedLead.pincode || "—"}</span></p>
                        </div>
                      ) : (
                        <>
                          <p className="text-slate-800 whitespace-pre-wrap">{selectedLead.address || "No address provided"}</p>
                          <p><span className="text-slate-400">Pincode:</span> <span className="font-mono font-bold text-slate-900">{selectedLead.pincode || "—"}</span></p>
                        </>
                      )}
                    </div>

                    <div className="p-3.5 border border-slate-200/90 rounded-xl space-y-2">
                      <p className="font-extrabold text-[#0c1629] uppercase text-[10px] tracking-wider">
                        Step-by-Step Activity &amp; Form History
                      </p>
                      <div className="space-y-2">
                        {buildStepTimeline(selectedLead).map((item, idx) => {
                          const dt = formatDateTimeLines(item.timestamp);
                          return (
                            <div key={idx} className="flex items-start justify-between gap-3 p-2 rounded-lg bg-slate-50 border border-slate-200/70">
                              <div>
                                <span className="inline-block px-1.5 py-0.5 rounded bg-[#0c1629] text-amber-400 font-bold text-[9.5px] mr-1.5">
                                  {item.step || `Log ${idx + 1}`}
                                </span>
                                <span className="font-bold text-slate-900">{item.title}</span>
                                {item.detail && <p className="text-[11px] text-slate-600 mt-0.5">{item.detail}</p>}
                              </div>
                              <div className="text-right font-mono text-[10px] text-slate-500 shrink-0">
                                <div>{dt.dateLine}</div>
                                {dt.timeLine && <div>{dt.timeLine}</div>}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  <div className="p-3.5 sm:p-4 bg-slate-50 border-t border-slate-200/80 flex flex-wrap items-center justify-between gap-2 shrink-0">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => window.print()}
                        className="px-3 py-1.5 bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold rounded-lg transition"
                      >
                        🖨️ Print
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setDeleteTarget(selectedLead);
                          setDeleteConfirmInput("");
                        }}
                        className="px-3 py-1.5 bg-rose-50 hover:bg-rose-600 text-rose-600 hover:text-white border border-rose-200 text-xs font-bold rounded-lg transition"
                      >
                        Delete
                      </button>
                    </div>

                  </div>
                </>
              )}
            </div>
          </div>
        );
      })()}

      {/* ID Confirmation Delete Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={confirmAndDeleteLead}
            className="bg-white border border-slate-200 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden"
          >
            <div className="p-5 pb-0 flex items-start justify-between">
              <div>
                <h3 className="text-sm font-extrabold text-slate-900">Delete Application Record</h3>
                <p className="text-[11px] text-slate-400">This action cannot be undone</p>
              </div>
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="w-7 h-7 rounded-lg text-slate-400 hover:bg-slate-100 flex items-center justify-center text-xs font-bold"
              >
                ✕
              </button>
            </div>

            <div className="p-5 space-y-3 text-xs text-slate-600">
              <p>
                Permanently delete the record for <strong className="text-slate-900">{deleteTarget.name || "this nominee"}</strong>?
              </p>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <p className="text-[11px] text-slate-500">
                  Type <span className="font-mono font-bold text-rose-600 select-all">{deleteTarget.id}</span> to confirm:
                </p>
                <input
                  type="text"
                  placeholder={`Enter ${deleteTarget.id}`}
                  value={deleteConfirmInput}
                  onChange={(e) => setDeleteConfirmInput(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-lg bg-white border border-slate-300 text-slate-900 font-mono text-sm outline-none focus:border-rose-500"
                  autoFocus
                />
              </div>
            </div>

            <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 border border-slate-200 bg-white text-slate-700 text-xs font-bold rounded-xl"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isDeleting || deleteConfirmInput.trim() !== deleteTarget.id}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 disabled:opacity-40 text-white text-xs font-bold rounded-xl"
              >
                {isDeleting ? "Deleting..." : "Delete Record"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}