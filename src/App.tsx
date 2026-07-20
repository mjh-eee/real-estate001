import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Compass, ShieldCheck, Award, MessageSquare, Calendar, ChevronRight, 
  MapPin, Check, Star, Mail, Search, Globe, ChevronLeft, HelpCircle, Sparkles
} from "lucide-react";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import PropertyCard from "./components/PropertyCard";
import AICopilot from "./components/AICopilot";
import AdminDashboard from "./components/AdminDashboard";
import UserDashboard from "./components/UserDashboard";

import { api } from "./services/api";
import { Property, Blog, User } from "./types";

export default function App() {
  const [activePage, setActivePage] = useState<
    "home" | "properties" | "property-details" | "agents" | "about" | "pricing" | "blog" | "blog-details" | "contact" | "login" | "register" | "user-dashboard" | "admin-dashboard"
  >("home");
  
  // Current logged in user state
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  
  // Property and blog list states
  const [properties, setProperties] = useState<Property[]>([]);
  const [filteredProperties, setFilteredProperties] = useState<Property[]>([]);
  const [featuredProperties, setFeaturedProperties] = useState<Property[]>([]);
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [agentsList, setAgentsList] = useState<any[]>([]);

  // Selected item states
  const [selectedPropertyId, setSelectedPropertyId] = useState<string>("");
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);
  const [selectedBlogId, setSelectedBlogId] = useState<string>("");
  const [selectedBlog, setSelectedBlog] = useState<Blog | null>(null);
  const [chatWithAgentId, setChatWithAgentId] = useState<string>("");

  // Search Filters
  const [filters, setFilters] = useState({
    city: "",
    minPrice: "",
    maxPrice: "",
    propertyType: "",
    bedrooms: "",
  });

  // Mortgage Calculator state
  const [loanAmount, setLoanAmount] = useState<number>(5000000);
  const [interestRate, setInterestRate] = useState<number>(4.5);
  const [loanTerm, setLoanTerm] = useState<number>(30);
  const [monthlyPayment, setMonthlyPayment] = useState<number>(0);

  // Visit Booking Form state
  const [visitDate, setVisitDate] = useState("");
  const [visitTime, setVisitTime] = useState("");
  const [visitName, setVisitName] = useState("");
  const [visitEmail, setVisitEmail] = useState("");
  const [isVisitBooked, setIsVisitBooked] = useState(false);

  // Auth Inputs
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");

  const [registerName, setRegisterName] = useState("");
  const [registerEmail, setRegisterEmail] = useState("");
  const [registerPassword, setRegisterPassword] = useState("");
  const [registerRole, setRegisterRole] = useState<"customer" | "agent">("customer");

  // Load initial global data
  const loadGlobalData = async () => {
    try {
      const allProps = await api.getProperties();
      setProperties(allProps);
      setFilteredProperties(allProps);
      setFeaturedProperties(allProps.filter((p) => p.featured));

      const allBlogs = await api.getBlogs();
      setBlogs(allBlogs);

      const ags = await api.getAgents();
      setAgentsList(ags);

      // Restore user session if saved
      const savedUser = localStorage.getItem("elite_user");
      if (savedUser) {
        setCurrentUser(JSON.parse(savedUser));
      }
    } catch (e) {
      console.error("Error loading app data", e);
    }
  };

  useEffect(() => {
    loadGlobalData();
  }, []);

  // Filter application
  const applySearchFilters = () => {
    let results = [...properties];
    if (filters.city) {
      results = results.filter((p) => p.city.toLowerCase() === filters.city.toLowerCase());
    }
    if (filters.propertyType) {
      results = results.filter((p) => p.propertyType === filters.propertyType);
    }
    if (filters.bedrooms) {
      results = results.filter((p) => p.bedrooms >= Number(filters.bedrooms));
    }
    if (filters.minPrice) {
      results = results.filter((p) => p.price >= Number(filters.minPrice));
    }
    if (filters.maxPrice) {
      results = results.filter((p) => p.price <= Number(filters.maxPrice));
    }
    setFilteredProperties(results);
    setActivePage("properties");
  };

  const handleClearFilters = () => {
    setFilters({ city: "", minPrice: "", maxPrice: "", propertyType: "", bedrooms: "" });
    setFilteredProperties(properties);
  };

  // View property details action
  const handleViewPropertyDetails = async (id: string) => {
    try {
      const prop = await api.getProperty(id);
      setSelectedProperty(prop);
      setSelectedPropertyId(id);
      
      // Seed default mortgage calculation based on property price
      setLoanAmount(prop.price);
      
      // Reset booking form
      setIsVisitBooked(false);
      setVisitDate("");
      setVisitTime("");

      setActivePage("property-details");
    } catch (e) {
      console.error(e);
    }
  };

  // View blog details
  const handleViewBlogDetails = async (id: string) => {
    try {
      const b = await api.getBlog(id);
      setSelectedBlog(b);
      setSelectedBlogId(id);
      setActivePage("blog-details");
    } catch (e) {
      console.error(e);
    }
  };

  // Calculate mortgage payments
  useEffect(() => {
    const principal = loanAmount;
    const monthlyRate = (interestRate / 100) / 12;
    const numberOfPayments = loanTerm * 12;

    if (monthlyRate === 0) {
      setMonthlyPayment(principal / numberOfPayments);
    } else {
      const payment = (principal * monthlyRate * Math.pow(1 + monthlyRate, numberOfPayments)) / 
                      (Math.pow(1 + monthlyRate, numberOfPayments) - 1);
      setMonthlyPayment(payment);
    }
  }, [loanAmount, interestRate, loanTerm]);

  // Auth logins
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    try {
      const res = await api.login({ email: loginEmail, password: loginPassword });
      setCurrentUser(res.user);
      setActivePage("home");
      loadGlobalData();
    } catch (err: any) {
      setLoginError(err.message || "Invalid credentials.");
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.register({
        name: registerName,
        email: registerEmail,
        password: registerPassword,
        role: registerRole,
      });
      setCurrentUser(res.user);
      setActivePage("home");
      loadGlobalData();
    } catch (err: any) {
      alert(err.message || "Registration failed.");
    }
  };

  const handleLogout = async () => {
    await api.logout();
    setCurrentUser(null);
    setActivePage("home");
  };

  const handleNavigateToDashboard = () => {
    if (!currentUser) {
      setActivePage("login");
    } else if (currentUser.role === "super_admin" || currentUser.role === "admin") {
      setActivePage("admin-dashboard");
    } else {
      setActivePage("user-dashboard");
    }
  };

  // Schedule visit tour
  const handleBookVisit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsVisitBooked(true);
  };

  return (
    <div className="flex flex-col min-h-screen text-slate-700 bg-[#F8FAFC]">
      {/* Universal Sticky Navbar */}
      <Navbar
        activePage={activePage}
        onNavigateTo={(p) => setActivePage(p as any)}
        currentUser={currentUser}
        onNavigateToDashboard={handleNavigateToDashboard}
      />

      {/* Primary Page Canvas */}
      <main className="flex-grow">
        <AnimatePresence mode="wait">
          <motion.div
            key={activePage}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.5 }}
          >
            {/* ==========================================
                VIEW: HOME / OVERVIEW
               ========================================== */}
            {activePage === "home" && (
              <div className="space-y-24 pb-24">
                
                {/* Hero section */}
                <section className="relative min-h-[85vh] bg-[#020617] flex items-center justify-center overflow-hidden py-16 px-6 lg:px-16">
                  {/* Backdrop artwork */}
                  <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-blue-950/40 via-slate-950 to-slate-950 z-0" />
                  
                  {/* Floating geometric ambient orbs */}
                  <div className="absolute top-20 right-10 w-96 h-96 bg-secondary/10 rounded-full blur-[120px]" />
                  <div className="absolute -bottom-20 left-10 w-80 h-80 bg-accent/5 rounded-full blur-[100px]" />

                  <div className="relative z-10 max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
                    
                    {/* Headings */}
                    <div className="lg:col-span-7 space-y-8 text-left">
                      <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/5 border border-white/10 rounded-full backdrop-blur-md">
                        <Sparkles className="w-4 h-4 text-accent animate-pulse" />
                        <span className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">
                          Bespoke Curation Network
                        </span>
                      </div>

                      <h1 className="text-4xl md:text-6xl font-extrabold text-white leading-tight tracking-tight">
                        Architecture of Permanent <span className="bg-gradient-to-r from-secondary to-blue-400 bg-clip-text text-transparent">Distinction</span>
                      </h1>

                      <p className="text-slate-400 text-sm md:text-base max-w-xl leading-relaxed">
                        A curated digital catalog connecting visionary collectors with high-design beachfront villas, sky penthouses, and minimal concrete retreats.
                      </p>

                      {/* QUICK FILTER BOX */}
                      <div className="p-4 bg-white/5 border border-white/10 rounded-[20px] backdrop-blur-md max-w-xl grid grid-cols-1 md:grid-cols-3 gap-3">
                        <div className="space-y-1.5">
                          <label className="text-[10px] text-slate-400 font-bold uppercase tracking-widest block">Locator</label>
                          <select
                            value={filters.city}
                            onChange={(e) => setFilters(prev => ({ ...prev, city: e.target.value }))}
                            className="w-full bg-slate-900 border border-slate-800 text-white text-xs py-2 px-3 rounded-[10px]"
                          >
                            <option value="">Any Region</option>
                            <option value="Los Angeles">Los Angeles</option>
                            <option value="Miami">Miami</option>
                            <option value="New York">New York</option>
                            <option value="Aspen">Aspen</option>
                          </select>
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-[10px] text-slate-400 font-bold uppercase tracking-widest block">Format</label>
                          <select
                            value={filters.propertyType}
                            onChange={(e) => setFilters(prev => ({ ...prev, propertyType: e.target.value }))}
                            className="w-full bg-slate-900 border border-slate-800 text-white text-xs py-2 px-3 rounded-[10px]"
                          >
                            <option value="">Any Layout</option>
                            <option value="villa">Villa</option>
                            <option value="penthouse">Penthouse</option>
                            <option value="mansion">Mansion</option>
                            <option value="chalet">Chalet</option>
                          </select>
                        </div>

                        <button
                          onClick={applySearchFilters}
                          className="px-4 bg-accent hover:bg-amber-500 text-slate-950 font-bold rounded-[12px] flex items-center justify-center gap-2 cursor-pointer transition-colors mt-auto py-2 text-xs"
                        >
                          <Search className="w-4 h-4" />
                          <span>Filter Registry</span>
                        </button>
                      </div>
                    </div>

                    {/* Premium Ambient Mock Image */}
                    <div className="lg:col-span-5 relative hidden lg:block">
                      <div className="absolute inset-0 border border-white/10 rounded-[24px] rotate-3 transform translate-x-3 translate-y-3 z-0" />
                      <div className="relative overflow-hidden rounded-[24px] border border-white/10 shadow-2xl z-10 aspect-[4/5] bg-slate-900">
                        <img
                          src="https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=600&h=800&fit=crop"
                          alt="Malibu Cliffside Concrete Residence"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover opacity-90 hover:scale-105 transition-transform duration-[1500ms]"
                        />
                        <div className="absolute bottom-6 left-6 right-6 p-4 rounded-[16px] glass bg-slate-950/60 border-white/10 flex justify-between items-center text-white text-xs backdrop-blur-md">
                          <div>
                            <span className="font-extrabold block">The Obsidian Villa</span>
                            <span className="text-[10px] text-slate-300">Malibu Coastline</span>
                          </div>
                          <span className="text-accent font-bold">$18.5M</span>
                        </div>
                      </div>
                    </div>

                  </div>
                </section>

                {/* Popular locations / Categories */}
                <section className="max-w-7xl mx-auto px-6 lg:px-16 text-center">
                  <div className="max-w-3xl mx-auto mb-16 space-y-3">
                    <span className="text-secondary text-xs font-bold uppercase tracking-widest">Global Jurisdictions</span>
                    <h2 className="text-3xl font-extrabold text-primary tracking-tight">Acquisition Sectors</h2>
                    <p className="text-sm text-slate-500">Explore architectural portfolios segmented by premium global geographic nodes.</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    {[
                      { city: "Los Angeles", count: 4, desc: "Oceanfront minimalist villas", img: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=300&h=400&fit=crop" },
                      { city: "Miami", count: 3, desc: "Sleek waterfront pavilions", img: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=300&h=400&fit=crop" },
                      { city: "New York", count: 2, desc: "Sky-high panoramic penthouses", img: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=300&h=400&fit=crop" },
                      { city: "Aspen", count: 1, desc: "Timber and slate chalets", img: "https://images.unsplash.com/photo-1518780664697-55e3ad937233?w=300&h=400&fit=crop" },
                    ].map((loc) => (
                      <div
                        key={loc.city}
                        onClick={() => {
                          setFilters(prev => ({ ...prev, city: loc.city }));
                          applySearchFilters();
                        }}
                        className="group relative aspect-[3/4] rounded-[24px] overflow-hidden border border-slate-100 shadow-sm hover:shadow-xl transition-all cursor-pointer bg-slate-900"
                      >
                        <img src={loc.img} alt="" referrerPolicy="no-referrer" className="w-full h-full object-cover opacity-80 group-hover:scale-105 transition-all duration-700" />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />
                        <div className="absolute bottom-6 left-6 text-left text-white">
                          <h3 className="text-base font-extrabold">{loc.city}</h3>
                          <p className="text-[10px] text-slate-300 mt-0.5">{loc.desc}</p>
                          <span className="text-[10px] text-accent font-semibold block mt-1.5">{loc.count} Portfolios</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>

                {/* Featured Properties list */}
                <section className="max-w-7xl mx-auto px-6 lg:px-16">
                  <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
                    <div>
                      <span className="text-secondary text-xs font-bold uppercase tracking-widest">Hand-picked curations</span>
                      <h2 className="text-3xl font-extrabold text-primary tracking-tight">Active Curated Portfolios</h2>
                    </div>
                    <button
                      onClick={() => {
                        handleClearFilters();
                        setActivePage("properties");
                      }}
                      className="text-xs font-bold text-secondary hover:underline"
                    >
                      Browse Full Registry &rarr;
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {featuredProperties.slice(0, 3).map((prop) => (
                      <PropertyCard
                        key={prop.id}
                        property={prop}
                        onViewDetails={handleViewPropertyDetails}
                      />
                    ))}
                  </div>
                </section>

                {/* Why Choose Us */}
                <section className="bg-dark text-white py-24 px-6 lg:px-16 relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(ellipse_at_bottom_left,_var(--tw-gradient-stops))] from-blue-950/20 via-transparent to-transparent z-0" />
                  
                  <div className="relative z-10 max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
                    <div className="space-y-8">
                      <div>
                        <span className="text-accent text-xs font-bold uppercase tracking-widest">Our ethos</span>
                        <h2 className="text-3xl md:text-4xl font-extrabold text-white mt-2 leading-tight">
                          Where Design Logic Meets Wealth Preservation
                        </h2>
                      </div>
                      <p className="text-xs text-slate-400 leading-relaxed max-w-lg">
                        We curate properties based on strict architectural integrity, material longevity, and asset resiliency. An EliteEstates acquisition is more than an investment—it's a commitment to architectural distinction.
                      </p>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
                        {[
                          { title: "Sovereign Ledger", desc: "Verifiable transaction histories secured by absolute private broker chains.", icon: ShieldCheck },
                          { title: "Architectural Vetting", desc: "Every portfolio is curated by a collective of structural modernists.", icon: Compass },
                        ].map((item, i) => {
                          const Icon = item.icon;
                          return (
                            <div key={i} className="space-y-3 p-5 rounded-[20px] bg-white/5 border border-white/10">
                              <div className="w-10 h-10 rounded-full bg-accent/10 border border-accent/20 flex items-center justify-center text-accent">
                                <Icon className="w-5 h-5" />
                              </div>
                              <h3 className="text-xs font-bold text-white uppercase tracking-wider">{item.title}</h3>
                              <p className="text-[11px] text-slate-400 leading-relaxed">{item.desc}</p>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Numeric stats list */}
                    <div className="grid grid-cols-2 gap-6 bg-white/5 border border-white/10 p-8 rounded-[24px] backdrop-blur-md">
                      {[
                        { num: "$45B+", label: "Ledger Volume Curated" },
                        { num: "99.4%", label: "Acquisitions Satisfaction" },
                        { num: "12+", label: "Global Regional Hubs" },
                        { num: "1.2k+", label: "Verified Modern Estates" },
                      ].map((stat, idx) => (
                        <div key={idx} className="p-6 rounded-[20px] bg-slate-900 border border-slate-800 text-center">
                          <span className="text-2xl md:text-3xl font-extrabold text-accent block">{stat.num}</span>
                          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest block mt-2">{stat.label}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </section>

                {/* Newsletter */}
                <section className="max-w-4xl mx-auto text-center p-12 bg-white rounded-[24px] border border-slate-100 shadow-sm px-6">
                  <span className="text-secondary text-xs font-bold uppercase tracking-widest block mb-2">Design briefs</span>
                  <h2 className="text-2xl font-extrabold text-primary tracking-tight">Subscribe to the Elite Brief</h2>
                  <p className="text-xs text-slate-400 mt-2 max-w-md mx-auto leading-relaxed">
                    Receive weekly intelligence on architectural modernism, global luxury acquisitions, and private ledger releases.
                  </p>
                  
                  <div className="mt-8 max-w-md mx-auto flex gap-3">
                    <input
                      type="email"
                      placeholder="Enter corporate email..."
                      className="flex-grow bg-slate-50 rounded-[12px] px-4 py-3 border border-slate-200 text-xs focus:border-primary focus:outline-none"
                    />
                    <button
                      onClick={() => alert("Corporate Brief subscription logged.")}
                      className="px-5 py-3 bg-primary hover:bg-slate-800 text-white font-bold text-xs rounded-[12px] cursor-pointer"
                    >
                      Subscribe
                    </button>
                  </div>
                </section>

              </div>
            )}

            {/* ==========================================
                VIEW: PROPERTIES CATALOGUE
               ========================================== */}
            {activePage === "properties" && (
              <div className="py-16 px-6 lg:px-16 max-w-7xl mx-auto space-y-12">
                <div>
                  <h1 className="text-3xl font-extrabold text-primary tracking-tight">The Curation Registry</h1>
                  <p className="text-sm text-slate-500 mt-1">Browse verified estates, minimal pavilions, and luxury assets.</p>
                </div>

                {/* FILTERS TOOLBAR */}
                <div className="p-6 bg-white border border-slate-100 rounded-[20px] shadow-sm grid grid-cols-1 md:grid-cols-5 gap-4 items-end">
                  <div className="space-y-1.5">
                    <label className="text-[10px] text-slate-400 font-bold uppercase tracking-widest block">Locator Region</label>
                    <select
                      value={filters.city}
                      onChange={(e) => setFilters(prev => ({ ...prev, city: e.target.value }))}
                      className="w-full bg-slate-50 border border-slate-200 text-xs py-2.5 px-3 rounded-[10px] focus:border-secondary focus:outline-none"
                    >
                      <option value="">Any City</option>
                      <option value="Los Angeles">Los Angeles</option>
                      <option value="Miami">Miami</option>
                      <option value="New York">New York</option>
                      <option value="Aspen">Aspen</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] text-slate-400 font-bold uppercase tracking-widest block">Format Vibe</label>
                    <select
                      value={filters.propertyType}
                      onChange={(e) => setFilters(prev => ({ ...prev, propertyType: e.target.value }))}
                      className="w-full bg-slate-50 border border-slate-200 text-xs py-2.5 px-3 rounded-[10px] focus:border-secondary focus:outline-none"
                    >
                      <option value="">Any Type</option>
                      <option value="villa">Villa</option>
                      <option value="penthouse">Penthouse</option>
                      <option value="mansion">Mansion</option>
                      <option value="chalet">Chalet</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] text-slate-400 font-bold uppercase tracking-widest block">Min Bedrooms</label>
                    <input
                      type="number"
                      value={filters.bedrooms}
                      onChange={(e) => setFilters(prev => ({ ...prev, bedrooms: e.target.value }))}
                      placeholder="e.g. 4"
                      className="w-full bg-slate-50 border border-slate-200 text-xs py-2.5 px-3 rounded-[10px] focus:border-secondary focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] text-slate-400 font-bold uppercase tracking-widest block">Max Price</label>
                    <input
                      type="number"
                      value={filters.maxPrice}
                      onChange={(e) => setFilters(prev => ({ ...prev, maxPrice: e.target.value }))}
                      placeholder="e.g. 20000000"
                      className="w-full bg-slate-50 border border-slate-200 text-xs py-2.5 px-3 rounded-[10px] focus:border-secondary focus:outline-none"
                    />
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={applySearchFilters}
                      className="flex-grow py-3 bg-primary hover:bg-slate-800 text-white font-bold text-xs rounded-[10px] transition-colors cursor-pointer text-center"
                    >
                      Search
                    </button>
                    <button
                      onClick={handleClearFilters}
                      className="px-4 py-3 border border-slate-200 hover:border-slate-300 rounded-[10px] text-slate-500 hover:text-primary transition-all font-bold text-xs cursor-pointer"
                    >
                      Clear
                    </button>
                  </div>
                </div>

                {/* Lists */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  {filteredProperties.length === 0 ? (
                    <div className="col-span-3 text-center py-16 text-slate-400 text-sm">
                      No curated properties matched your filter coordinates.
                    </div>
                  ) : (
                    filteredProperties.map((prop) => (
                      <PropertyCard
                        key={prop.id}
                        property={prop}
                        onViewDetails={handleViewPropertyDetails}
                      />
                    ))
                  )}
                </div>
              </div>
            )}

            {/* ==========================================
                VIEW: PROPERTY DETAILS & CALCULATOR
               ========================================== */}
            {activePage === "property-details" && selectedProperty && (
              <div className="py-16 px-6 lg:px-16 max-w-7xl mx-auto space-y-16">
                
                {/* Back button */}
                <button
                  onClick={() => setActivePage("properties")}
                  className="text-xs font-bold text-slate-500 hover:text-primary flex items-center gap-1.5 cursor-pointer"
                >
                  <ChevronLeft className="w-4.5 h-4.5" />
                  <span>Back to Curation Registry</span>
                </button>

                {/* Title & Price Header */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                  <div>
                    <span className="text-secondary text-xs font-bold uppercase tracking-widest">{selectedProperty.propertyType} • For {selectedProperty.purpose}</span>
                    <h1 className="text-3xl font-extrabold text-primary tracking-tight mt-1.5">{selectedProperty.title}</h1>
                    <p className="text-slate-400 text-xs flex items-center gap-1.5 mt-2">
                      <MapPin className="w-4 h-4" />
                      <span>{selectedProperty.address}, {selectedProperty.city}, {selectedProperty.country}</span>
                    </p>
                  </div>
                  <div className="text-left md:text-right">
                    <span className="text-xs text-slate-400 font-bold block">Exclusive Brief Value</span>
                    <span className="text-3xl font-extrabold text-primary">
                      ${selectedProperty.price.toLocaleString()}
                    </span>
                  </div>
                </div>

                {/* Large Hero Image */}
                <div className="relative overflow-hidden aspect-[16/9] rounded-[24px] shadow-lg bg-slate-900 border border-slate-100">
                  <img
                    src={selectedProperty.thumbnail}
                    alt={selectedProperty.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
                  
                  {/* Left Column: Brief details, Amenities, Calculator */}
                  <div className="lg:col-span-8 space-y-12">
                    
                    {/* Description */}
                    <div className="bg-white p-8 rounded-[24px] border border-slate-100 shadow-sm space-y-4">
                      <h3 className="text-base font-extrabold text-primary">Architectural Design Vibe</h3>
                      <p className="text-xs text-slate-500 leading-relaxed whitespace-pre-line">
                        {selectedProperty.description}
                      </p>
                    </div>

                    {/* Specifications Grid */}
                    <div className="bg-white p-8 rounded-[24px] border border-slate-100 shadow-sm space-y-6">
                      <h3 className="text-base font-extrabold text-primary">Physical Coordinates</h3>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs font-semibold">
                        <div className="p-4 bg-slate-50 rounded-[16px] text-center">
                          <span className="text-slate-400 block text-[10px] uppercase font-bold tracking-widest mb-1">Bedrooms</span>
                          <span className="text-primary text-base font-bold">{selectedProperty.bedrooms}</span>
                        </div>
                        <div className="p-4 bg-slate-50 rounded-[16px] text-center">
                          <span className="text-slate-400 block text-[10px] uppercase font-bold tracking-widest mb-1">Bathrooms</span>
                          <span className="text-primary text-base font-bold">{selectedProperty.bathrooms}</span>
                        </div>
                        <div className="p-4 bg-slate-50 rounded-[16px] text-center">
                          <span className="text-slate-400 block text-[10px] uppercase font-bold tracking-widest mb-1">Garage</span>
                          <span className="text-primary text-base font-bold">{selectedProperty.garage} Beds</span>
                        </div>
                        <div className="p-4 bg-slate-50 rounded-[16px] text-center">
                          <span className="text-slate-400 block text-[10px] uppercase font-bold tracking-widest mb-1">Area</span>
                          <span className="text-primary text-base font-bold">{selectedProperty.area.toLocaleString()} sqft</span>
                        </div>
                      </div>
                    </div>

                    {/* Amenities list */}
                    <div className="bg-white p-8 rounded-[24px] border border-slate-100 shadow-sm space-y-6">
                      <h3 className="text-base font-extrabold text-primary">Bespoke Inclusions</h3>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                        {selectedProperty.amenities.map((am) => (
                          <div key={am} className="flex items-center gap-2 p-3 bg-slate-50 rounded-[12px] text-xs font-bold text-slate-600">
                            <Check className="w-4.5 h-4.5 text-emerald-500" />
                            <span>{am}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* MORTGAGE CALCULATOR */}
                    <div className="bg-white p-8 rounded-[24px] border border-slate-100 shadow-sm space-y-8">
                      <div>
                        <h3 className="text-base font-extrabold text-primary">Sovereign Financial Mortgage Calculator</h3>
                        <p className="text-xs text-slate-400 mt-1">Estimate capital cost amortization and monthly yield outputs.</p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="space-y-2">
                          <label className="text-xs font-bold text-slate-500 block">Principal Borrowing</label>
                          <input
                            type="range"
                            min="100000"
                            max={selectedProperty.price}
                            step="50000"
                            value={loanAmount}
                            onChange={(e) => setLoanAmount(Number(e.target.value))}
                            className="w-full accent-primary"
                          />
                          <span className="text-xs font-extrabold text-primary block mt-1">
                            ${loanAmount.toLocaleString()}
                          </span>
                        </div>

                        <div className="space-y-2">
                          <label className="text-xs font-bold text-slate-500 block">Interest Index (%)</label>
                          <input
                            type="range"
                            min="2.0"
                            max="8.0"
                            step="0.1"
                            value={interestRate}
                            onChange={(e) => setInterestRate(Number(e.target.value))}
                            className="w-full accent-primary"
                          />
                          <span className="text-xs font-extrabold text-primary block mt-1">
                            {interestRate}%
                          </span>
                        </div>

                        <div className="space-y-2">
                          <label className="text-xs font-bold text-slate-500 block">Term Duration</label>
                          <select
                            value={loanTerm}
                            onChange={(e) => setLoanTerm(Number(e.target.value))}
                            className="w-full bg-slate-50 border border-slate-200 text-xs py-2 px-3 rounded-[10px]"
                          >
                            <option value={15}>15 Years (Fast Equity)</option>
                            <option value={30}>30 Years (Standard Yield)</option>
                          </select>
                        </div>
                      </div>

                      {/* Payment output breakdown */}
                      <div className="p-6 bg-slate-900 text-white rounded-[20px] flex flex-col md:flex-row justify-between items-center gap-6">
                        <div className="space-y-1 text-center md:text-left">
                          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest block">Estimated Monthly Principal</span>
                          <span className="text-2xl font-extrabold text-accent">
                            ${Math.round(monthlyPayment).toLocaleString()}
                          </span>
                        </div>
                        <div className="flex gap-4 border-t border-slate-850 pt-4 md:pt-0 md:border-t-0 text-center text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                          <div>
                            <span>Taxes</span>
                            <span className="block text-xs font-extrabold text-white mt-1">$450/mo</span>
                          </div>
                          <div>
                            <span>Maintenance</span>
                            <span className="block text-xs font-extrabold text-white mt-1">$600/mo</span>
                          </div>
                        </div>
                      </div>
                    </div>

                  </div>

                  {/* Right Column: Agent Profile & Appointment booking */}
                  <div className="lg:col-span-4 space-y-8">
                    
                    {/* Agent profile brief */}
                    {selectedProperty.agent && (
                      <div className="bg-white p-6 rounded-[24px] border border-slate-100 shadow-sm flex flex-col items-center text-center">
                        <img
                          src={selectedProperty.agent.avatar}
                          alt={selectedProperty.agent.name}
                          referrerPolicy="no-referrer"
                          className="w-16 h-16 rounded-full object-cover border-2 border-slate-100"
                        />
                        <h4 className="text-sm font-bold text-primary mt-3">{selectedProperty.agent.name}</h4>
                        <span className="text-[10px] text-slate-400 uppercase font-bold tracking-widest block mt-0.5">Verified Advisor</span>
                        
                        <p className="text-[11px] text-slate-500 mt-3 italic line-clamp-2">
                          "{selectedProperty.agent.bio || 'Direct advisor on luxury acquisitions.'}"
                        </p>
                        
                        <button
                          onClick={() => {
                            setActivePage("user-dashboard");
                            // Selected agent for message thread
                            setChatWithAgentId(selectedProperty.agent?.id || "");
                          }}
                          className="w-full mt-5 py-2.5 bg-primary hover:bg-slate-800 text-white font-bold text-xs rounded-[10px] transition-all cursor-pointer"
                        >
                          Send Message
                        </button>
                      </div>
                    )}

                    {/* BOOK TOUR VISIT */}
                    <div className="bg-white p-6 rounded-[24px] border border-slate-100 shadow-sm space-y-6">
                      <div>
                        <h3 className="text-sm font-extrabold text-primary">Schedule Private Survey</h3>
                        <p className="text-[11px] text-slate-400 mt-1">Book an exclusive sunset tour.</p>
                      </div>

                      {isVisitBooked ? (
                        <div className="p-4 bg-emerald-50 text-emerald-700 rounded-[16px] border border-emerald-150 text-center text-xs space-y-1">
                          <Check className="w-5 h-5 mx-auto text-emerald-500 mb-1" />
                          <h4 className="font-bold">Survey Request Registered</h4>
                          <p className="text-[10px] text-emerald-600 leading-relaxed">
                            Our brokerage desk is reviewing your details to authorize gated ridge entry codes. Check your notifications dashboard.
                          </p>
                        </div>
                      ) : (
                        <form onSubmit={handleBookVisit} className="space-y-4 text-xs">
                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <label className="text-[10px] font-bold text-slate-500 block mb-1">Tour Date</label>
                              <input
                                type="date"
                                value={visitDate}
                                onChange={(e) => setVisitDate(e.target.value)}
                                className="w-full bg-slate-50 border border-slate-200 rounded-[10px] px-3 py-2 focus:outline-none"
                                required
                              />
                            </div>
                            <div>
                              <label className="text-[10px] font-bold text-slate-500 block mb-1">Time Slot</label>
                              <input
                                type="time"
                                value={visitTime}
                                onChange={(e) => setVisitTime(e.target.value)}
                                className="w-full bg-slate-50 border border-slate-200 rounded-[10px] px-3 py-2 focus:outline-none"
                                required
                              />
                            </div>
                          </div>

                          <div>
                            <label className="text-[10px] font-bold text-slate-500 block mb-1">Your Full Name</label>
                            <input
                              type="text"
                              placeholder="Alexander Mercer"
                              value={visitName}
                              onChange={(e) => setVisitName(e.target.value)}
                              className="w-full bg-slate-50 border border-slate-200 rounded-[10px] px-3.5 py-2.5 focus:outline-none"
                              required
                            />
                          </div>

                          <button
                            type="submit"
                            className="w-full py-3 bg-secondary hover:bg-blue-700 text-white font-bold text-xs rounded-[10px] cursor-pointer"
                          >
                            Authorize Private Survey
                          </button>
                        </form>
                      )}
                    </div>

                  </div>

                </div>

              </div>
            )}

            {/* ==========================================
                VIEW: AGENTS ROSTER
               ========================================== */}
            {activePage === "agents" && (
              <div className="py-16 px-6 lg:px-16 max-w-7xl mx-auto space-y-12 text-center">
                <div className="max-w-3xl mx-auto space-y-3">
                  <span className="text-secondary text-xs font-bold uppercase tracking-widest">Elite Team</span>
                  <h1 className="text-3xl font-extrabold text-primary tracking-tight">Verified Broker Collective</h1>
                  <p className="text-sm text-slate-500">Connecting private portfolios to global acquisitions desks.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-left">
                  {agentsList.map((ag) => (
                    <div key={ag.id} className="bg-white p-8 rounded-[24px] border border-slate-100 shadow-sm flex flex-col items-center text-center">
                      <img src={ag.avatar} alt="" referrerPolicy="no-referrer" className="w-20 h-20 rounded-full object-cover border-4 border-slate-50" />
                      <h3 className="text-base font-bold text-primary mt-4">{ag.name}</h3>
                      <span className="text-[10px] font-bold text-secondary uppercase tracking-wider block mt-1">{ag.role}</span>
                      <p className="text-xs text-slate-500 leading-relaxed mt-4 italic">
                        "{ag.bio || 'Representing fine modernist homes globally.'}"
                      </p>
                      
                      <button
                        onClick={() => {
                          setActivePage("user-dashboard");
                          setChatWithAgentId(ag.id);
                        }}
                        className="mt-6 px-6 py-2 border border-slate-200 hover:border-slate-300 text-slate-700 font-bold text-xs rounded-[10px] cursor-pointer transition-all hover:bg-slate-50"
                      >
                        Initiate Chat Thread
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ==========================================
                VIEW: ABOUT ETCHING
               ========================================== */}
            {activePage === "about" && (
              <div className="py-16 px-6 lg:px-16 max-w-4xl mx-auto space-y-12">
                <div className="text-center space-y-3">
                  <span className="text-secondary text-xs font-bold uppercase tracking-widest">Company Ethos</span>
                  <h1 className="text-3xl font-extrabold text-primary tracking-tight">The Modernist Residence Collective</h1>
                </div>

                <div className="prose text-xs text-slate-500 leading-relaxed space-y-6">
                  <p className="font-medium text-slate-700 text-sm">
                    EliteEstates was founded in 2026 out of a profound dissatisfaction with dry, square-footage-obsessed real estate. We believe a home is a sculptural sanctuary that coordinates direct interaction with local ocean currents, forest canopy shade, and atmospheric lighting indices.
                  </p>
                  <p>
                    Every portfolio listed on our ledger has undergone rigorous vetting by modern architects. We select only residences crafted from authentic post-minimalist elements: raw reinforced concrete, brushed carbon steel, double-glazed panoramic low-iron glass, and cedar panel systems.
                  </p>
                  <p>
                    In addition to physical aesthetics, our digital ledger utilizes advanced automation proxies to calculate mortgage indexes, yield projections, and streamline broker-client chats dynamically. We are paving the path for high-design asset curation globally.
                  </p>
                </div>
              </div>
            )}

            {/* ==========================================
                VIEW: PRICING TABULAR SHEET
               ========================================== */}
            {activePage === "pricing" && (
              <div className="py-16 px-6 lg:px-16 max-w-7xl mx-auto space-y-12 text-center">
                <div className="max-w-3xl mx-auto space-y-3">
                  <span className="text-secondary text-xs font-bold uppercase tracking-widest">SaaS Subscriptions</span>
                  <h1 className="text-3xl font-extrabold text-primary tracking-tight">Brokerage & Curation Memberships</h1>
                  <p className="text-sm text-slate-500">Authorize elevated listing limits and priority AI assistant calculation cycles.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 text-left">
                  {[
                    { name: "Free", price: "0", desc: "For independent collectors reviewing available portfolios.", feats: ["Browse Active Registry", "Basic Mortgage Sliders", "Standard Web Chat"] },
                    { name: "Starter", price: "39", desc: "For new local agents registering initial properties.", feats: ["15 Property Submissions", "3 Featured Spotlights", "Weekly Ledger Reports"] },
                    { name: "Professional", price: "79", desc: "For active brokers requiring AI assistance.", feats: ["50 Property Submissions", "12 Featured Spotlights", "Real-time Analytics Desk", "AICopilot access"] },
                    { name: "Enterprise", price: "239", feats: ["Unlimited Portfolios", "Unlimited Featured spotlights", "Corporate Branding Space", "24/7 Dedicated Concierge Desk"] },
                  ].map((plan) => (
                    <div key={plan.name} className="bg-white p-6 rounded-[24px] border border-slate-100 shadow-sm flex flex-col justify-between">
                      <div>
                        <h3 className="text-sm font-bold text-primary capitalize">{plan.name} Plan</h3>
                        <div className="my-4">
                          <span className="text-3xl font-extrabold text-primary">${plan.price || "Contact"}</span>
                          {plan.price && <span className="text-slate-400 text-xs">/mo</span>}
                        </div>
                        <p className="text-[11px] text-slate-400 mb-6 leading-relaxed">
                          {plan.desc || "For major international agencies managing multi-region assets."}
                        </p>

                        <ul className="space-y-3 mb-8">
                          {plan.feats.map((f, i) => (
                            <li key={i} className="text-xs text-slate-600 flex items-center gap-2">
                              <Check className="w-4 h-4 text-emerald-500" />
                              <span>{f}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <button
                        onClick={() => {
                          if (currentUser) {
                            setActivePage("user-dashboard");
                          } else {
                            setActivePage("login");
                          }
                        }}
                        className="w-full py-2.5 bg-primary hover:bg-slate-800 text-white font-bold text-xs rounded-[10px] text-center"
                      >
                        Acquire Plan
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ==========================================
                VIEW: BLOGS ARTICLES LIST
               ========================================== */}
            {activePage === "blog" && (
              <div className="py-16 px-6 lg:px-16 max-w-7xl mx-auto space-y-12">
                <div className="max-w-3xl space-y-3">
                  <span className="text-secondary text-xs font-bold uppercase tracking-widest">Intellectual Insights</span>
                  <h1 className="text-3xl font-extrabold text-primary tracking-tight">The Modernist design brief</h1>
                  <p className="text-sm text-slate-500">Poetic briefs and architectural research written by our advisors collective.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {blogs.map((b) => (
                    <div
                      key={b.id}
                      onClick={() => handleViewBlogDetails(b.id)}
                      className="group bg-white rounded-[24px] overflow-hidden border border-slate-100 hover:border-slate-200 hover:shadow-xl transition-all cursor-pointer flex flex-col md:flex-row"
                    >
                      <img src={b.image} alt="" referrerPolicy="no-referrer" className="w-full md:w-48 aspect-video md:aspect-[4/5] object-cover bg-slate-50" />
                      <div className="p-6 flex flex-col justify-between flex-grow">
                        <div>
                          <span className="text-[10px] text-secondary font-bold uppercase">{b.category}</span>
                          <h3 className="text-base font-bold text-primary mt-1 line-clamp-2 group-hover:text-secondary transition-colors">
                            {b.title}
                          </h3>
                        </div>
                        
                        <div className="flex items-center gap-2.5 mt-4">
                          <img src={b.authorAvatar} alt="" className="w-6 h-6 rounded-full" />
                          <span className="text-[10px] font-bold text-slate-500">{b.authorName}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ==========================================
                VIEW: BLOG READS
               ========================================== */}
            {activePage === "blog-details" && selectedBlog && (
              <div className="py-16 px-6 lg:px-16 max-w-3xl mx-auto space-y-8">
                
                <button
                  onClick={() => setActivePage("blog")}
                  className="text-xs font-bold text-slate-500 hover:text-primary flex items-center gap-1.5"
                >
                  <ChevronLeft className="w-4.5 h-4.5" />
                  <span>Back to Insights</span>
                </button>

                <div>
                  <span className="text-secondary text-xs font-bold uppercase tracking-widest">{selectedBlog.category}</span>
                  <h1 className="text-3xl font-extrabold text-primary tracking-tight mt-1">{selectedBlog.title}</h1>
                  
                  <div className="flex items-center gap-3 mt-4">
                    <img src={selectedBlog.authorAvatar} alt="" className="w-8 h-8 rounded-full" />
                    <div>
                      <span className="text-xs font-bold text-primary block">{selectedBlog.authorName}</span>
                      <span className="text-[10px] text-slate-400 block">{new Date(selectedBlog.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>

                <div className="relative overflow-hidden aspect-[16/9] rounded-[24px]">
                  <img src={selectedBlog.image} alt="" className="w-full h-full object-cover" />
                </div>

                <div className="prose text-xs text-slate-500 leading-relaxed whitespace-pre-line border-b border-slate-100 pb-8">
                  {selectedBlog.content}
                </div>

                {/* Comment Mock lists */}
                <div className="space-y-6">
                  <h3 className="text-base font-bold text-primary">Audited Comments</h3>
                  
                  <div className="space-y-4">
                    {selectedBlog.comments?.map((c) => (
                      <div key={c.id} className="p-4 bg-slate-50 rounded-[16px] flex gap-3">
                        <img src={c.authorAvatar} alt="" className="w-8 h-8 rounded-full shrink-0" />
                        <div className="space-y-1">
                          <span className="text-xs font-bold text-primary block">{c.authorName}</span>
                          <p className="text-[11px] text-slate-500 leading-relaxed">{c.content}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            )}

            {/* ==========================================
                VIEW: CONNECT DESK
               ========================================== */}
            {activePage === "contact" && (
              <div className="py-16 px-6 lg:px-16 max-w-5xl mx-auto space-y-12">
                <div className="text-center space-y-3">
                  <span className="text-secondary text-xs font-bold uppercase tracking-widest">Get In Touch</span>
                  <h1 className="text-3xl font-extrabold text-primary tracking-tight">Connect with Elite Desk</h1>
                  <p className="text-sm text-slate-500">Initiate global acquisitions or request a private brokerage sheet.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-start">
                  
                  {/* Contact Form */}
                  <form onSubmit={(e) => { e.preventDefault(); alert("Connect brief recorded successfully."); }} className="bg-white p-8 rounded-[24px] border border-slate-100 shadow-sm space-y-4">
                    <div>
                      <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Corporate Name</label>
                      <input
                        type="text"
                        className="w-full bg-slate-50 border border-slate-200 rounded-[10px] px-3.5 py-2.5 text-xs text-primary focus:outline-none"
                        required
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Corporate Email</label>
                      <input
                        type="email"
                        className="w-full bg-slate-50 border border-slate-200 rounded-[10px] px-3.5 py-2.5 text-xs text-primary focus:outline-none"
                        required
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Curation Query</label>
                      <textarea
                        rows={4}
                        className="w-full bg-slate-50 border border-slate-200 rounded-[10px] p-3.5 text-xs text-primary focus:outline-none resize-none"
                        required
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full py-3 bg-primary hover:bg-slate-800 text-white text-xs font-bold rounded-[10px] cursor-pointer"
                    >
                      Authorize Connection
                    </button>
                  </form>

                  {/* Map & coordinate info */}
                  <div className="space-y-6">
                    <div className="p-6 bg-slate-900 text-white rounded-[24px] border border-slate-800 space-y-4">
                      <h3 className="text-sm font-extrabold">Executive HQ Node</h3>
                      <p className="text-xs text-slate-400 leading-relaxed">
                        9000 Sunset Boulevard, Suite 1200<br />
                        Los Angeles, California 90069<br />
                        United States
                      </p>
                      
                      <div className="border-t border-slate-800 pt-4 text-xs font-bold text-accent space-y-1">
                        <p>Desk: +1 (555) 100-2834</p>
                        <p>Briefs: desk@eliteestates.com</p>
                      </div>
                    </div>
                  </div>

                </div>
              </div>
            )}

            {/* ==========================================
                VIEW: PORTAL AUTHENTICATION
               ========================================== */}
            {activePage === "login" && (
              <div className="py-24 px-6 max-w-sm mx-auto space-y-8">
                <div className="text-center space-y-1.5">
                  <h1 className="text-2xl font-extrabold text-primary">Portal Access Login</h1>
                  <p className="text-xs text-slate-400">Authenticate corporate agent and collector credentials.</p>
                </div>

                <form onSubmit={handleLogin} className="bg-white p-6 rounded-[24px] border border-slate-100 shadow-sm space-y-4">
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 block mb-1 uppercase tracking-wider">Email Coordinates</label>
                    <input
                      type="email"
                      placeholder="e.g. admin@eliteestates.com"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-[10px] px-3.5 py-2.5 text-xs focus:outline-none focus:border-primary"
                      required
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-slate-500 block mb-1 uppercase tracking-wider">Secret Password</label>
                    <input
                      type="password"
                      placeholder="e.g. admin123"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-[10px] px-3.5 py-2.5 text-xs focus:outline-none focus:border-primary"
                      required
                    />
                  </div>

                  {loginError && <p className="text-[10px] font-bold text-red-500">{loginError}</p>}

                  <button
                    type="submit"
                    className="w-full py-3 bg-primary hover:bg-slate-800 text-white text-xs font-bold rounded-[10px] cursor-pointer text-center"
                  >
                    Authenticate
                  </button>

                  <div className="text-center pt-2 border-t border-slate-50">
                    <button
                      type="button"
                      onClick={() => {
                        // Prepopulate default demo credentials to make testing instantaneous!
                        setLoginEmail("admin@eliteestates.com");
                        setLoginPassword("admin123");
                      }}
                      className="text-[10px] font-bold text-accent uppercase tracking-wider"
                    >
                      Fill Admin Demo Coordinates
                    </button>
                    <br />
                    <button
                      type="button"
                      onClick={() => {
                        setLoginEmail("sarah.jenkins@eliteestates.com");
                        setLoginPassword("agent123");
                      }}
                      className="text-[10px] font-bold text-secondary uppercase tracking-wider mt-1.5"
                    >
                      Fill Agent Demo Coordinates
                    </button>
                  </div>
                </form>

                <p className="text-center text-xs text-slate-400">
                  Don't have credentials?{" "}
                  <button onClick={() => setActivePage("register")} className="text-primary font-bold hover:underline">
                    Register Registry
                  </button>
                </p>
              </div>
            )}

            {activePage === "register" && (
              <div className="py-24 px-6 max-w-sm mx-auto space-y-8">
                <div className="text-center space-y-1.5">
                  <h1 className="text-2xl font-extrabold text-primary">Registry Registration</h1>
                  <p className="text-xs text-slate-400">Create global broker or private collector credentials.</p>
                </div>

                <form onSubmit={handleRegister} className="bg-white p-6 rounded-[24px] border border-slate-100 shadow-sm space-y-4">
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 block mb-1 uppercase">Full Name</label>
                    <input
                      type="text"
                      placeholder="e.g. Liam Neeson"
                      value={registerName}
                      onChange={(e) => setRegisterName(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-[10px] px-3.5 py-2.5 text-xs focus:outline-none"
                      required
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-slate-500 block mb-1 uppercase">Email Address</label>
                    <input
                      type="email"
                      placeholder="e.g. liam@luxury.com"
                      value={registerEmail}
                      onChange={(e) => setRegisterEmail(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-[10px] px-3.5 py-2.5 text-xs focus:outline-none"
                      required
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-slate-500 block mb-1 uppercase">Portal Password</label>
                    <input
                      type="password"
                      value={registerPassword}
                      onChange={(e) => setRegisterPassword(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-[10px] px-3.5 py-2.5 text-xs focus:outline-none"
                      required
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-slate-500 block mb-1 uppercase">Register As</label>
                    <select
                      value={registerRole}
                      onChange={(e) => setRegisterRole(e.target.value as any)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-[10px] px-3.5 py-2.5 text-xs focus:outline-none"
                    >
                      <option value="customer">Private Collector</option>
                      <option value="agent">Portfolio Broker</option>
                    </select>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 bg-primary hover:bg-slate-800 text-white text-xs font-bold rounded-[10px] cursor-pointer text-center"
                  >
                    Register Credentials
                  </button>
                </form>

                <p className="text-center text-xs text-slate-400">
                  Already registered?{" "}
                  <button onClick={() => setActivePage("login")} className="text-primary font-bold hover:underline">
                    Portal Login
                  </button>
                </p>
              </div>
            )}

            {/* ==========================================
                VIEW: MODERATION & MANAGEMENT DASHBOARD
               ========================================== */}
            {activePage === "admin-dashboard" && currentUser && (
              <AdminDashboard
                onViewProperty={handleViewPropertyDetails}
                onNavigateTo={(p) => setActivePage(p as any)}
              />
            )}

            {activePage === "user-dashboard" && currentUser && (
              <UserDashboard
                user={currentUser}
                onLogout={handleLogout}
                onViewProperty={handleViewPropertyDetails}
                chatWithAgentId={chatWithAgentId}
              />
            )}

          </motion.div>
        </AnimatePresence>
      </main>

      {/* Embedded Floating AI Copilot Drawer */}
      <AICopilot />

      {/* Sleek Dark Footer */}
      <Footer onNavigateTo={(p) => setActivePage(p as any)} />
    </div>
  );
}
