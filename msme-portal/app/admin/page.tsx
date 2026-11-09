"use client";

import React, { useState, useEffect, useMemo } from "react";
import { 
  collection, 
  onSnapshot, 
  doc, 
  deleteDoc, 
  setDoc,
  query, 
  orderBy 
} from "firebase/firestore";
import { db } from "@/lib/firebase";

interface Lead {
  id: string;
  name?: string;
  contact?: string;
  email?: string;
  status?: string;
  category?: string;
  brandName?: string;
  trophyInscription?: string;
  address?: string;
  pincode?: string;
}

export default function AdminDashboard() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [passwordInput, setPasswordInput] = useState<string>("");
  const [activeTab, setActiveTab] = useState<"all" | "completed" | "pending" | "settings">("all");
  const [leads, setLeads] = useState<Lead[]>([]);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isAddingDummy, setIsAddingDummy] = useState<boolean>(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordInput === "admin@msme2026") {
      setIsAuthenticated(true);
    } else {
      alert("Galat password! Sahi master password enter karein.");
    }
  };

  useEffect(() => {
    if (!isAuthenticated) return;

    try {
      const q = query(collection(db, "nominations"), orderBy("createdAt", "desc"));
      const unsubscribe = onSnapshot(q, (snapshot) => {
        const data = snapshot.docs.map((d) => ({
          id: d.id,
          ...d.data(),
        })) as Lead[];
        setLeads(data);
      });
      return () => unsubscribe();
    } catch (e) {
      console.error(e);
    }
  }, [isAuthenticated]);

  // Dummy customer inject karne ka function
  const handleAddDummyLeads = async () => {
    setIsAddingDummy(true);
    const demoData = [
      {
        id: "MSME-2026-001",
        name: "Rajesh Sharma",
        contact: "9876543210",
        email: "rajesh@sharmatech.in",
        status: "completed",
        category: "Manufacturing",
        brandName: "Sharma Agro Tools",
        trophyInscription: "Sharma Agro Precision Tools",
        address: "Plot 42, Ecotech 3, Udyog Kendra, Greater Noida, UP",
        pincode: "201306",
        createdAt: new Date().toISOString()
      },
      {
        id: "MSME-2026-002",
        name: "Pooja Verma",
        contact: "9811223344",
        email: "pooja.v@luxeorganics.com",
        status: "completed",
        category: "Retail",
        brandName: "Luxe Organics",
        trophyInscription: "Luxe Organic Beauty Solutions",
        address: "Shop 12, Alpha Commercial Belt, Greater Noida, UP",
        pincode: "201308",
        createdAt: new Date(Date.now() - 3600000).toISOString()
      },
      {
        id: "MSME-2026-003",
        name: "Amit Singhal",
        contact: "9988776655",
        email: "amit@singhalconsultancy.in",
        status: "pending",
        category: "Services",
        brandName: "Singhal Cloud Support",
        trophyInscription: "Singhal Cloud Support",
        address: "Sector 62, Noida, Gautam Buddha Nagar, UP",
        pincode: "201309",
        createdAt: new Date(Date.now() - 7200000).toISOString()
      },
      {
        id: "MSME-2026-004",
        name: "Vikram Chauhan",
        contact: "9123456780",
        email: "vikram@chauhanlogistics.in",
        status: "pending",
        category: "Logistics",
        brandName: "Chauhan Speed Cargo",
        trophyInscription: "Chauhan Speed Cargo",
        address: "Site 4, Kasna Road, Industrial Area, Greater Noida, UP",
        pincode: "201310",
        createdAt: new Date(Date.now() - 10800000).toISOString()
      }
    ];

    try {
      for (const item of demoData) {
        await setDoc(doc(db, "nominations", item.id), item);
      }
      alert("4 Demo Customers successfully add ho gaye!");
    } catch (err: any) {
      alert("Data insert error: " + err.message);
    } finally {
      setIsAddingDummy(false);
    }
  };

  const handleDelete = async (id: string, name?: string) => {
    if (!window.confirm(`Kya aap ${name || "is lead"} ko permanently delete karna chahte hain?`)) return;

    try {
      await deleteDoc(doc(db, "nominations", id));
      if (selectedLead?.id === id) setSelectedLead(null);
    } catch (err: any) {
      alert("Delete error: " + err.message);
    }
  };

  const handleCopyLink = (lead: Lead) => {
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    const url = `${origin}/step2?id=${lead.id}&phone=${lead.contact || ""}`;
    navigator.clipboard.writeText(url);
    setCopiedId(lead.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const exportToCSV = () => {
    if (leads.length === 0) return alert("Export ke liye koi data nahi hai!");
    const headers = ["ID,Name,Contact,Email,Status,Category,Brand,TrophyInscription,Address,Pincode"];
    const rows = leads.map(l => 
      `"${l.id}","${l.name || ""}","${l.contact || ""}","${l.email || ""}","${l.status || ""}","${l.category || ""}","${l.brandName || ""}","${l.trophyInscription || ""}","${(l.address || "").replace(/"/g, '""')}","${l.pincode || ""}"`
    );
    const blob = new Blob([[headers, ...rows].join("\n")], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `MSME_Leads_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
  };

  const totalCount = leads.length;
  const completedCount = leads.filter(l => l.status === "completed").length;
  const pendingCount = leads.filter(l => l.status === "pending").length;

  const categoryStats = useMemo(() => {
    const palette = ["#10b981", "#3b82f6", "#f59e0b", "#8b5cf6", "#ec4899", "#14b8a6", "#6366f1"];
    const counts: Record<string, number> = {};

    leads.forEach((l) => {
      const cat = l.category?.trim() || "Others";
      counts[cat] = (counts[cat] || 0) + 1;
    });

    const entries = Object.entries(counts);
    const total = entries.reduce((acc, [, val]) => acc + val, 0) || 1;

    let cumulativePercent = 0;
    return entries.map(([category, count], idx) => {
      const percent = (count / total) * 100;
      const strokeDashoffset = 100 - cumulativePercent;
      cumulativePercent += percent;
      return {
        category,
        count,
        percent: Math.round(percent),
        color: palette[idx % palette.length],
        strokeDasharray: `${percent} ${100 - percent}`,
        strokeDashoffset,
      };
    });
  }, [leads]);

  const filteredLeads = leads
    .filter(l => {
      if (activeTab === "completed") return l.status === "completed";
      if (activeTab === "pending") return l.status === "pending";
      return true;
    })
    .filter(l => {
      const q = searchTerm.toLowerCase();
      return (
        l.id?.toLowerCase().includes(q) ||
        l.name?.toLowerCase().includes(q) ||
        l.contact?.includes(q) ||
        l.email?.toLowerCase().includes(q)
      );
    });

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#f4f6fa] flex items-center justify-center p-4">
        <form onSubmit={handleLogin} className="bg-white border border-slate-200/80 p-8 rounded-2xl shadow-xl shadow-slate-200/50 w-full max-w-sm text-center">
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center text-2xl mx-auto mb-4 border border-emerald-100 font-bold">
            🔒
          </div>
          <h2 className="text-xl font-extrabold text-slate-800 mb-1 tracking-tight">MSME Admin Desk</h2>
          <p className="text-xs text-slate-400 mb-6">Enter master password to access console</p>
          <input
            type="password"
            placeholder="Master Password"
            value={passwordInput}
            onChange={(e) => setPasswordInput(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 text-sm mb-4 outline-none focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition"
            autoFocus
          />
          <button type="submit" className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-sm transition shadow-sm">
            Unlock Console
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f4f6fa] text-slate-800 flex font-sans antialiased">
      {/* 1. Deep Slate Sidebar */}
      <aside className="w-64 bg-[#182232] text-slate-300 flex flex-col justify-between shrink-0 min-h-screen sticky top-0 z-20">
        <div>
          <div className="h-16 px-6 flex items-center gap-3 border-b border-white/5 bg-[#141d2b]">
            <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center text-white font-black text-sm shadow-sm">
              M
            </div>
            <div className="leading-tight">
              <span className="font-extrabold text-white text-sm tracking-wide">MSME Portal</span>
              <span className="text-[10px] text-emerald-400 font-bold ml-1.5 px-1.5 py-0.5 rounded bg-emerald-500/10">v2.0</span>
            </div>
          </div>

          <div className="px-5 pt-6 pb-2 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
            General
          </div>

          <nav className="px-3 space-y-1 text-xs font-semibold">
            <button
              onClick={() => setActiveTab("all")}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition ${
                activeTab === "all"
                  ? "bg-emerald-500/15 text-emerald-400 font-bold"
                  : "text-slate-400 hover:bg-white/5 hover:text-slate-200"
              }`}
            >
              <div className="flex items-center gap-3">
                <span className="text-sm">▦</span>
                <span>Dashboard</span>
              </div>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-300">{totalCount}</span>
            </button>

            <button
              onClick={() => setActiveTab("completed")}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition ${
                activeTab === "completed"
                  ? "bg-emerald-500/15 text-emerald-400 font-bold"
                  : "text-slate-400 hover:bg-white/5 hover:text-slate-200"
              }`}
            >
              <div className="flex items-center gap-3">
                <span className="text-sm">✓</span>
                <span>Completed (₹499)</span>
              </div>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300">{completedCount}</span>
            </button>

            <button
              onClick={() => setActiveTab("pending")}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition ${
                activeTab === "pending"
                  ? "bg-amber-500/15 text-amber-400 font-bold"
                  : "text-slate-400 hover:bg-white/5 hover:text-slate-200"
              }`}
            >
              <div className="flex items-center gap-3">
                <span className="text-sm">◷</span>
                <span>Pending Drop-offs</span>
              </div>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300">{pendingCount}</span>
            </button>

            <button
              onClick={() => setActiveTab("settings")}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition ${
                activeTab === "settings"
                  ? "bg-white/10 text-white font-bold"
                  : "text-slate-400 hover:bg-white/5 hover:text-slate-200"
              }`}
            >
              <span className="text-sm">⚙</span>
              <span>Settings</span>
            </button>
          </nav>
        </div>

        <div className="p-4 border-t border-white/5 bg-[#141d2b]/60 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-xs">
              A
            </div>
            <div className="leading-tight text-left">
              <p className="text-xs font-bold text-white">Admin</p>
              <p className="text-[10px] text-slate-400">Security Active</p>
            </div>
          </div>
          <button
            onClick={() => setIsAuthenticated(false)}
            className="text-slate-400 hover:text-rose-400 transition text-xs p-1"
            title="Logout"
          >
            ✕
          </button>
        </div>
      </aside>

      {/* 2. Main Surface */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-slate-200/80 px-8 flex items-center justify-between sticky top-0 z-10 shadow-xs">
          <div className="flex items-center gap-3">
            <span className="text-xs font-semibold text-slate-400">Home</span>
            <span className="text-slate-300">/</span>
            <span className="text-xs font-bold text-slate-700 capitalize">
              {activeTab === "all" ? "Dashboard" : activeTab}
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Direct Add Demo Button */}
            <button
              onClick={handleAddDummyLeads}
              disabled={isAddingDummy}
              className="px-3.5 py-1.5 bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-white text-xs font-bold rounded-lg transition shadow-xs flex items-center gap-1.5"
            >
              <span>{isAddingDummy ? "Adding..." : "+ Add Demo Leads"}</span>
            </button>

            <button
              onClick={exportToCSV}
              className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg transition shadow-xs flex items-center gap-1.5"
            >
              <span>📊 Export CSV</span>
            </button>
          </div>
        </header>

        <main className="p-8 space-y-6">
          {activeTab === "settings" ? (
            <div className="bg-white border border-slate-200/80 rounded-2xl p-6 max-w-md shadow-xs space-y-3">
              <h3 className="text-sm font-bold text-slate-800">Admin Settings</h3>
              <p className="text-xs text-slate-500">Master password: <span className="font-mono font-bold text-slate-700">admin@msme2026</span></p>
              <p className="text-xs text-slate-500">Database collection: <span className="font-mono text-emerald-600">nominations</span></p>
            </div>
          ) : (
            <>
              {/* Stat Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                <div 
                  onClick={() => setActiveTab("all")}
                  className={`bg-white border rounded-2xl p-5 shadow-xs cursor-pointer transition relative overflow-hidden ${
                    activeTab === "all" ? "border-emerald-500 ring-2 ring-emerald-500/10" : "border-slate-200/80 hover:border-slate-300"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">Total Leads</p>
                      <p className="text-2xl font-black text-slate-900 mt-1">{totalCount}</p>
                      <p className="text-[10px] text-emerald-600 font-semibold mt-1">Live Firestore sync</p>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center text-lg font-bold">
                      👥
                    </div>
                  </div>
                  <div className="w-full bg-slate-100 h-1 rounded-full mt-4 overflow-hidden">
                    <div className="bg-emerald-500 h-full w-full" />
                  </div>
                </div>

                <div 
                  onClick={() => setActiveTab("completed")}
                  className={`bg-white border rounded-2xl p-5 shadow-xs cursor-pointer transition relative overflow-hidden ${
                    activeTab === "completed" ? "border-blue-500 ring-2 ring-blue-500/10" : "border-slate-200/80 hover:border-slate-300"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">Completed (₹499)</p>
                      <p className="text-2xl font-black text-slate-900 mt-1">{completedCount}</p>
                      <p className="text-[10px] text-blue-600 font-semibold mt-1">Ready for verification</p>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center text-lg font-bold">
                      ✓
                    </div>
                  </div>
                  <div className="w-full bg-slate-100 h-1 rounded-full mt-4 overflow-hidden">
                    <div 
                      className="bg-blue-500 h-full" 
                      style={{ width: `${totalCount ? (completedCount / totalCount) * 100 : 0}%` }} 
                    />
                  </div>
                </div>

                <div 
                  onClick={() => setActiveTab("pending")}
                  className={`bg-white border rounded-2xl p-5 shadow-xs cursor-pointer transition relative overflow-hidden ${
                    activeTab === "pending" ? "border-amber-500 ring-2 ring-amber-500/10" : "border-slate-200/80 hover:border-slate-300"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">Pending Drop-offs</p>
                      <p className="text-2xl font-black text-slate-900 mt-1">{pendingCount}</p>
                      <p className="text-[10px] text-amber-600 font-semibold mt-1">Requires follow-up</p>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center text-lg font-bold">
                      ◷
                    </div>
                  </div>
                  <div className="w-full bg-slate-100 h-1 rounded-full mt-4 overflow-hidden">
                    <div 
                      className="bg-amber-500 h-full" 
                      style={{ width: `${totalCount ? (pendingCount / totalCount) * 100 : 0}%` }} 
                    />
                  </div>
                </div>
              </div>

              {/* Donut Chart */}
              <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-xs flex flex-col md:flex-row items-center justify-between gap-6">
                <div>
                  <h3 className="text-sm font-extrabold text-slate-800 tracking-tight">Category Distribution</h3>
                  <p className="text-xs text-slate-400 mt-0.5">Live sector distribution calculated across applicants</p>
                </div>

                <div className="flex items-center gap-8">
                  <div className="relative w-28 h-28 shrink-0 flex items-center justify-center">
                    <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                      <circle cx="18" cy="18" r="15.9155" fill="transparent" stroke="#f1f5f9" strokeWidth="4" />
                      {categoryStats.map((item, i) => (
                        <circle
                          key={i}
                          cx="18"
                          cy="18"
                          r="15.9155"
                          fill="transparent"
                          stroke={item.color}
                          strokeWidth="4"
                          strokeDasharray={item.strokeDasharray}
                          strokeDashoffset={item.strokeDashoffset}
                        />
                      ))}
                    </svg>
                    <div className="absolute text-center leading-tight">
                      <span className="text-lg font-black text-slate-800">{totalCount}</span>
                      <span className="block text-[8px] font-bold uppercase text-slate-400">Total</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-x-6 gap-y-1.5 text-xs">
                    {categoryStats.length === 0 ? (
                      <p className="text-slate-400 text-xs col-span-2">No category data yet.</p>
                    ) : (
                      categoryStats.map((cat, i) => (
                        <div key={i} className="flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full" style={{ backgroundColor: cat.color }} />
                          <span className="text-slate-600 font-medium text-[11px] truncate max-w-[110px]">{cat.category}</span>
                          <span className="text-slate-400 text-[10px] font-mono">({cat.count})</span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>

              {/* Data Table */}
              <div className="bg-white border border-slate-200/80 rounded-2xl shadow-xs overflow-hidden">
                <div className="p-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3 bg-white">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-800">Nomination Records</span>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-slate-100 text-slate-600 font-semibold font-mono">
                      {filteredLeads.length} leads
                    </span>
                  </div>

                  <div className="relative">
                    <input
                      type="text"
                      placeholder="Search ID, Name, Phone..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-64 pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-800 outline-none focus:bg-white focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/20 transition"
                    />
                    <span className="absolute left-2.5 top-2 text-slate-400 text-xs">🔍</span>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50/75 text-slate-500 uppercase font-bold text-[10px] border-b border-slate-100 tracking-wider">
                      <tr>
                        <th className="py-3 px-4">ID</th>
                        <th className="py-3 px-4">Applicant</th>
                        <th className="py-3 px-4">Contact</th>
                        <th className="py-3 px-4">Email</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4 text-center">Action</th>
                        <th className="py-3 px-3 text-center">Del</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-slate-600">
                      {filteredLeads.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="text-center py-12 text-slate-400 font-medium">
                            Koi record nahi hai. Upar <strong className="text-amber-600">"+ Add Demo Leads"</strong> par click kijiye demo data daalne ke liye.
                          </td>
                        </tr>
                      ) : (
                        filteredLeads.map((lead) => {
                          const isCompleted = lead.status === "completed";
                          const origin = typeof window !== "undefined" ? window.location.origin : "";
                          const waText = encodeURIComponent(
                            `Namaste ${lead.name || ""}, aapka MSME Awards form adhura hai. Kripya yahan se complete karein: ${origin}/step2?id=${lead.id}`
                          );

                          return (
                            <tr key={lead.id} className="hover:bg-slate-50/60 transition">
                              <td className="py-3 px-4 font-mono font-bold text-slate-900">{lead.id}</td>
                              <td className="py-3 px-4 font-semibold text-slate-800">{lead.name || "—"}</td>
                              <td className="py-3 px-4 font-mono text-slate-600">{lead.contact || "—"}</td>
                              <td className="py-3 px-4 text-slate-500">{lead.email || "—"}</td>
                              <td className="py-3 px-4">
                                {isCompleted ? (
                                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                    Completed (₹499)
                                  </span>
                                ) : (
                                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                                    Pending (Step 1)
                                  </span>
                                )}
                              </td>
                              <td className="py-3 px-4 text-center">
                                {isCompleted ? (
                                  <button
                                    onClick={() => setSelectedLead(lead)}
                                    className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg text-[11px] transition shadow-xs"
                                  >
                                    View Detail
                                  </button>
                                ) : (
                                  <div className="flex items-center justify-center gap-1.5">
                                    <button
                                      onClick={() => handleCopyLink(lead)}
                                      className="px-2.5 py-1 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 rounded-lg text-[11px] font-semibold transition shadow-xs"
                                    >
                                      {copiedId === lead.id ? "Copied!" : "🔗 Copy Link"}
                                    </button>
                                    {lead.contact && (
                                      <a
                                        href={`https://wa.me/${lead.contact.replace(/\D/g, "")}?text=${waText}`}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="p-1 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg text-xs"
                                        title="WhatsApp follow-up"
                                      >
                                        💬
                                      </a>
                                    )}
                                  </div>
                                )}
                              </td>
                              <td className="py-3 px-3 text-center">
                                <button
                                  onClick={() => handleDelete(lead.id, lead.name)}
                                  className="text-slate-400 hover:text-rose-600 text-sm p-1 transition"
                                  title="Delete permanently"
                                >
                                  🗑️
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
            </>
          )}
        </main>
      </div>

      {/* View Detail Modal */}
      {selectedLead && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col">
            <div className="p-4 bg-[#182232] text-white flex items-center justify-between">
              <div>
                <p className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider">Candidate Dossier</p>
                <h3 className="text-sm font-bold text-white">Application ID: {selectedLead.id}</h3>
              </div>
              <button
                onClick={() => setSelectedLead(null)}
                className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-slate-300 font-bold text-xs"
              >
                ✕
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs text-slate-700">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <p className="text-base font-bold text-slate-900">{selectedLead.name || "N/A"}</p>
                <p className="text-slate-500 mt-1">📞 Phone: <span className="text-slate-800 font-semibold">{selectedLead.contact || "N/A"}</span></p>
                <p className="text-slate-500">✉️ Email: <span className="text-slate-800 font-semibold">{selectedLead.email || "N/A"}</span></p>
              </div>

              <div className="p-3 border border-slate-200/80 rounded-xl space-y-1">
                <p className="font-bold text-emerald-600 uppercase text-[10px]">Business & Award Information</p>
                <p><span className="text-slate-400">Category:</span> {selectedLead.category || "—"}</p>
                <p><span className="text-slate-400">Brand Name:</span> {selectedLead.brandName || "—"}</p>
                <p><span className="text-slate-400">Trophy Inscription:</span> <span className="font-bold text-slate-900">"{selectedLead.trophyInscription || selectedLead.name}"</span></p>
              </div>

              <div className="p-3 border border-slate-200/80 rounded-xl space-y-1">
                <p className="font-bold text-slate-500 uppercase text-[10px]">Courier Delivery Address</p>
                <p className="text-slate-800 whitespace-pre-wrap">{selectedLead.address || "No address provided"}</p>
                <p><span className="text-slate-400">Pincode:</span> {selectedLead.pincode || "—"}</p>
              </div>
            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-2">
              <button
                onClick={() => window.print()}
                className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold rounded-lg transition"
              >
                🖨️ Print PDF
              </button>
              <button
                onClick={() => {
                  const origin = typeof window !== "undefined" ? window.location.origin : "";
                  const payUrl = `${origin}/pay-final?id=${selectedLead.id}&amount=3999`;
                  navigator.clipboard.writeText(payUrl);
                  alert(`₹3,999 Link Copied:\n${payUrl}`);
                }}
                className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg transition shadow-xs"
              >
                🔗 Send ₹3999 Payment Link
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}