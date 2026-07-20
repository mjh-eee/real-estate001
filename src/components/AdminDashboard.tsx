import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { api } from "../services/api";
import { AnalyticsData, Property, User, Invoice } from "../types";
import { 
  DollarSign, Users, Award, ShieldAlert, CheckCircle, XCircle, 
  Layers, ChevronRight, TrendingUp, Sparkles, RefreshCcw, Eye, FileText, Globe
} from "lucide-react";

interface AdminDashboardProps {
  onViewProperty: (id: string) => void;
  onNavigateTo: (page: string) => void;
}

export default function AdminDashboard({ onViewProperty, onNavigateTo }: AdminDashboardProps) {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [properties, setProperties] = useState<Property[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [activeTab, setActiveTab] = useState<"overview" | "approvals" | "listings" | "users" | "invoices">("overview");
  const [isLoading, setIsLoading] = useState(true);

  const fetchAdminData = async () => {
    setIsLoading(true);
    try {
      const data = await api.getAdminAnalytics();
      setAnalytics(data);

      const allProps = await api.getProperties({ status: "all" as any });
      setProperties(allProps);

      // For safety, let's fetch users if admin, else retrieve from simple state
      const agents = await api.getAgents();
      setUsers(agents);
    } catch (e) {
      console.error("Error fetching admin metrics", e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleApprove = async (id: string) => {
    try {
      await api.approveProperty(id);
      fetchAdminData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleReject = async (id: string) => {
    try {
      await api.rejectProperty(id);
      fetchAdminData();
    } catch (err) {
      console.error(err);
    }
  };

  const toggleFeatured = async (prop: Property) => {
    try {
      await api.updateProperty(prop.id, { featured: !prop.featured });
      fetchAdminData();
    } catch (err) {
      console.error(err);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-8">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-full border-4 border-slate-200 border-t-primary animate-spin" />
          <p className="text-sm font-medium text-slate-500">Retrieving system ledger...</p>
        </div>
      </div>
    );
  }

  const metrics = analytics?.metrics || {
    totalRevenue: 0,
    activeSubscriptions: 0,
    totalProperties: 0,
    totalUsers: 0,
    activeProperties: 0,
    pendingProperties: 0,
    soldProperties: 0,
    rentedProperties: 0,
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] py-12 px-6 lg:px-16">
      {/* Dashboard Top Frame */}
      <div className="max-w-7xl mx-auto mb-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="bg-primary/5 text-primary text-xs font-bold uppercase tracking-widest px-2.5 py-1 rounded-[6px]">
              Super Admin Console
            </span>
          </div>
          <h1 className="text-3xl font-extrabold text-primary tracking-tight">System Ledger & Analytics</h1>
          <p className="text-sm text-slate-500 mt-1">Real-time enterprise metrics, property verification, and subscription logs.</p>
        </div>
        <button
          onClick={fetchAdminData}
          className="flex items-center gap-2 px-5 py-2.5 rounded-[12px] bg-white border border-slate-200 hover:border-slate-300 text-slate-700 font-semibold text-xs shadow-sm cursor-pointer transition-all hover:bg-slate-50"
        >
          <RefreshCcw className="w-4 h-4" />
          <span>Sync Ledger</span>
        </button>
      </div>

      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Navigation Sidebar */}
        <div className="lg:col-span-1 space-y-2 bg-white p-5 rounded-[20px] border border-slate-150 shadow-sm h-fit">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-3 mb-3">Sections</p>
          {[
            { id: "overview", label: "Ledger Overview", icon: Layers },
            { id: "approvals", label: "Property Verification", count: properties.filter(p => p.status === "pending").length, icon: ShieldAlert },
            { id: "listings", label: "Properties Registry", count: properties.length, icon: Globe },
            { id: "users", label: "Agents & Members", count: users.length, icon: Users },
            { id: "invoices", label: "Financial Records", icon: DollarSign },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`w-full text-left py-3 px-4 rounded-[12px] text-xs font-bold transition-all duration-300 flex items-center justify-between cursor-pointer ${
                  activeTab === tab.id
                    ? "bg-primary text-white shadow-md"
                    : "text-slate-600 hover:bg-slate-50 hover:text-primary"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                </div>
                {tab.count !== undefined && (
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${activeTab === tab.id ? "bg-white/20 text-white" : "bg-slate-100 text-slate-600"}`}>
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Dashboard Panels */}
        <div className="lg:col-span-3 space-y-8">
          
          {/* OVERVIEW TAB */}
          {activeTab === "overview" && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
              {/* Quick Metrics */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                {[
                  { label: "Total Revenue", val: `$${metrics.totalRevenue.toLocaleString()}`, icon: DollarSign, color: "text-emerald-500 bg-emerald-50" },
                  { label: "Active Subs", val: metrics.activeSubscriptions, icon: Award, color: "text-blue-500 bg-blue-50" },
                  { label: "Listed Portfolios", val: metrics.totalProperties, icon: Globe, color: "text-amber-500 bg-amber-50" },
                  { label: "Agents Listed", val: metrics.totalUsers, icon: Users, color: "text-purple-500 bg-purple-50" },
                ].map((m, i) => {
                  const Icon = m.icon;
                  return (
                    <div key={i} className="bg-white p-5 rounded-[20px] border border-slate-100 shadow-sm flex items-center justify-between">
                      <div>
                        <span className="text-xs font-semibold text-slate-400 block mb-1">{m.label}</span>
                        <span className="text-xl font-bold text-primary">{m.val}</span>
                      </div>
                      <div className={`w-11 h-11 rounded-[12px] flex items-center justify-center ${m.color}`}>
                        <Icon className="w-5 h-5" />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Vector SVG Analytic Chart */}
              <div className="bg-white p-6 rounded-[20px] border border-slate-100 shadow-sm">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h3 className="text-base font-bold text-primary">Traffic & Visitor Growth</h3>
                    <p className="text-xs text-slate-400">Total metrics tracking over previous 7 cycles.</p>
                  </div>
                  <div className="flex items-center gap-1 text-xs font-bold text-emerald-500 bg-emerald-50 px-2.5 py-1 rounded-[6px]">
                    <TrendingUp className="w-4 h-4" />
                    <span>+15.4% YoY</span>
                  </div>
                </div>

                {/* SVG Graph */}
                <div className="h-64 w-full relative">
                  <svg className="w-full h-full overflow-visible" viewBox="0 0 600 200" preserveAspectRatio="none">
                    <defs>
                      <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#2563EB" stopOpacity="0.15" />
                        <stop offset="100%" stopColor="#2563EB" stopOpacity="0.0" />
                      </linearGradient>
                    </defs>
                    {/* Grid lines */}
                    <line x1="0" y1="50" x2="600" y2="50" stroke="#F1F5F9" strokeWidth="1" />
                    <line x1="0" y1="100" x2="600" y2="100" stroke="#F1F5F9" strokeWidth="1" />
                    <line x1="0" y1="150" x2="600" y2="150" stroke="#F1F5F9" strokeWidth="1" />
                    
                    {/* Dynamic Chart path */}
                    <path
                      d="M 0 160 Q 100 130 200 110 T 400 70 T 600 50 L 600 200 L 0 200 Z"
                      fill="url(#chartGrad)"
                    />
                    <path
                      d="M 0 160 Q 100 130 200 110 T 400 70 T 600 50"
                      fill="none"
                      stroke="#2563EB"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                    />
                    
                    {/* Data Points */}
                    <circle cx="200" cy="110" r="5" fill="#2563EB" stroke="#FFFFFF" strokeWidth="2" />
                    <circle cx="400" cy="70" r="5" fill="#2563EB" stroke="#FFFFFF" strokeWidth="2" />
                    <circle cx="600" cy="50" r="5" fill="#2563EB" stroke="#FFFFFF" strokeWidth="2" />
                  </svg>
                  
                  {/* Axis labels */}
                  <div className="absolute bottom-0 left-0 right-0 flex justify-between text-[10px] font-bold text-slate-400 pt-3 border-t border-slate-100">
                    <span>JAN</span>
                    <span>FEB</span>
                    <span>MAR</span>
                    <span>APR</span>
                    <span>MAY</span>
                    <span>JUN</span>
                    <span>JUL</span>
                  </div>
                </div>
              </div>

              {/* Recent Ledger Entries */}
              <div className="bg-white p-6 rounded-[20px] border border-slate-100 shadow-sm">
                <h3 className="text-base font-bold text-primary mb-4">Ledger Activity Logs</h3>
                <div className="divide-y divide-slate-100">
                  {analytics?.recentActivities.map((act) => (
                    <div key={act.id} className="py-4 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold ${act.type === "invoice" ? "bg-emerald-50 text-emerald-600" : "bg-blue-50 text-blue-600"}`}>
                          {act.type === "invoice" ? "$" : "H"}
                        </div>
                        <div>
                          <p className="text-xs font-bold text-primary">{act.title}</p>
                          <p className="text-[11px] text-slate-400">{act.desc}</p>
                        </div>
                      </div>
                      <span className="text-[10px] font-bold text-slate-400">
                        {new Date(act.time).toLocaleTimeString()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {/* PROPERTY VERIFICATION / APPROVALS TAB */}
          {activeTab === "approvals" && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-white rounded-[20px] border border-slate-100 shadow-sm overflow-hidden">
              <div className="p-6 border-b border-slate-55">
                <h3 className="text-base font-bold text-primary">Verification Auditing Queue</h3>
                <p className="text-xs text-slate-400 mt-1">Audit and approve listings proposed by independent agents.</p>
              </div>

              <div className="divide-y divide-slate-100">
                {properties.filter((p) => p.status === "pending").length === 0 ? (
                  <div className="p-8 text-center text-slate-400 text-xs">
                    No pending verification requests. The queue is fully audited.
                  </div>
                ) : (
                  properties
                    .filter((p) => p.status === "pending")
                    .map((prop) => (
                      <div key={prop.id} className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="flex items-center gap-4">
                          <img
                            src={prop.thumbnail}
                            alt={prop.title}
                            referrerPolicy="no-referrer"
                            className="w-16 h-12 object-cover rounded-[10px]"
                          />
                          <div>
                            <h4 className="text-sm font-bold text-primary hover:underline cursor-pointer" onClick={() => onViewProperty(prop.id)}>
                              {prop.title}
                            </h4>
                            <p className="text-xs text-slate-400">{prop.address}, {prop.city}</p>
                            <span className="text-[10px] text-secondary font-bold uppercase mt-1 block">
                              ${prop.price.toLocaleString()}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleApprove(prop.id)}
                            className="flex items-center gap-1.5 px-4 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-600 rounded-[10px] text-xs font-bold transition-all cursor-pointer"
                          >
                            <CheckCircle className="w-4 h-4" />
                            <span>Verify Listing</span>
                          </button>
                          <button
                            onClick={() => handleReject(prop.id)}
                            className="flex items-center gap-1.5 px-4 py-2 bg-red-50 hover:bg-red-100 text-red-500 rounded-[10px] text-xs font-bold transition-all cursor-pointer"
                          >
                            <XCircle className="w-4 h-4" />
                            <span>Reject</span>
                          </button>
                        </div>
                      </div>
                    ))
                )}
              </div>
            </motion.div>
          )}

          {/* PROPERTIES REGISTRY TAB */}
          {activeTab === "listings" && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-white rounded-[20px] border border-slate-100 shadow-sm overflow-hidden">
              <div className="p-6 border-b border-slate-55 flex justify-between items-center">
                <div>
                  <h3 className="text-base font-bold text-primary">Properties Portfolio Registry</h3>
                  <p className="text-xs text-slate-400">Total system listings index.</p>
                </div>
                <button
                  onClick={() => onNavigateTo("add-property" as any)}
                  className="px-4 py-2 bg-primary hover:bg-slate-800 text-white font-bold text-xs rounded-[10px]"
                >
                  Create Listing
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-100 text-slate-400 uppercase font-bold text-[10px] tracking-wider">
                      <th className="p-4">Property</th>
                      <th className="p-4">Purpose</th>
                      <th className="p-4">Value</th>
                      <th className="p-4">Featured</th>
                      <th className="p-4">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-primary">
                    {properties.map((prop) => (
                      <tr key={prop.id} className="hover:bg-slate-50/50">
                        <td className="p-4 flex items-center gap-3">
                          <img src={prop.thumbnail} alt="" referrerPolicy="no-referrer" className="w-10 h-8 object-cover rounded-[6px]" />
                          <div>
                            <span className="font-bold block line-clamp-1">{prop.title}</span>
                            <span className="text-[10px] text-slate-400">{prop.city}, {prop.country}</span>
                          </div>
                        </td>
                        <td className="p-4 capitalize">{prop.purpose}</td>
                        <td className="p-4 font-bold">${prop.price.toLocaleString()}</td>
                        <td className="p-4">
                          <button
                            onClick={() => toggleFeatured(prop)}
                            className={`px-2.5 py-1 rounded-[6px] text-[10px] font-bold uppercase ${prop.featured ? "bg-amber-50 text-amber-600 border border-amber-200" : "bg-slate-100 text-slate-400"}`}
                          >
                            {prop.featured ? "Yes" : "No"}
                          </button>
                        </td>
                        <td className="p-4">
                          <button
                            onClick={() => onViewProperty(prop.id)}
                            className="text-secondary hover:underline font-bold"
                          >
                            View Details
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}

          {/* USERS REGISTRY */}
          {activeTab === "users" && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-white rounded-[20px] border border-slate-100 shadow-sm overflow-hidden">
              <div className="p-6 border-b border-slate-100">
                <h3 className="text-base font-bold text-primary">Agents & Staff Roster</h3>
                <p className="text-xs text-slate-400">Total verified brokerage team profiles.</p>
              </div>

              <div className="divide-y divide-slate-100">
                {users.map((user) => (
                  <div key={user.id} className="p-6 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <img src={user.avatar} alt={user.name} referrerPolicy="no-referrer" className="w-11 h-11 rounded-full object-cover" />
                      <div>
                        <h4 className="text-xs font-bold text-primary">{user.name}</h4>
                        <p className="text-[11px] text-slate-400">{user.email}</p>
                        <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-[4px] bg-slate-100 text-slate-600 mt-1 inline-block">
                          {user.role}
                        </span>
                      </div>
                    </div>
                    <button
                      onClick={() => onNavigateTo("contact")}
                      className="px-3.5 py-1.5 border border-slate-200 hover:border-slate-300 rounded-[10px] text-xs font-bold text-slate-600 hover:text-primary transition-all cursor-pointer"
                    >
                      Audit Bio
                    </button>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* FINANCIAL INVOICES TAB */}
          {activeTab === "invoices" && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-white rounded-[20px] border border-slate-100 shadow-sm overflow-hidden">
              <div className="p-6 border-b border-slate-100">
                <h3 className="text-base font-bold text-primary">Financial Invoices Ledger</h3>
                <p className="text-xs text-slate-400">Audited Stripe transaction receipts.</p>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-100 text-slate-400 uppercase font-bold text-[10px] tracking-wider">
                      <th className="p-4">Transaction Code</th>
                      <th className="p-4">Subscriber</th>
                      <th className="p-4">Billing Plan</th>
                      <th className="p-4">Amount</th>
                      <th className="p-4">Date</th>
                      <th className="p-4">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-primary">
                    {analytics?.recentActivities.filter(a => a.type === "invoice").map((inv: any) => (
                      <tr key={inv.id}>
                        <td className="p-4 font-mono font-medium text-slate-500">{inv.id}</td>
                        <td className="p-4 font-bold">{inv.desc.split(" bought ")[0]}</td>
                        <td className="p-4">{inv.desc.split(" bought ")[1]?.split(" - ")[0] || "Premium Sub"}</td>
                        <td className="p-4 font-extrabold text-emerald-600">{inv.desc.split(" - $")[1] ? `$${inv.desc.split(" - $")[1]}` : "$890"}</td>
                        <td className="p-4">{new Date(inv.time).toLocaleDateString()}</td>
                        <td className="p-4">
                          <span className="bg-emerald-50 border border-emerald-200 text-emerald-600 px-2 py-0.5 rounded-[4px] text-[10px] font-bold uppercase">
                            Paid
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}

        </div>
      </div>
    </div>
  );
}
