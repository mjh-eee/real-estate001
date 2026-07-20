import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { api } from "../services/api";
import { User, Property, Message, Invoice, Notification } from "../types";
import { 
  User as UserIcon, LogOut, PlusCircle, Heart, MessageSquare, 
  CreditCard, Sparkles, Send, MapPin, Trash2, Edit2, ShieldCheck, 
  DollarSign, CheckCircle2, AlertTriangle, HelpCircle
} from "lucide-react";

interface UserDashboardProps {
  user: User;
  onLogout: () => void;
  onViewProperty: (id: string) => void;
  chatWithAgentId?: string;
}

export default function UserDashboard({ user, onLogout, onViewProperty, chatWithAgentId }: UserDashboardProps) {
  const [activeTab, setActiveTab] = useState<"profile" | "listings" | "wishlist" | "messages" | "billing">(
    chatWithAgentId ? "messages" : "profile"
  );
  
  // Profile state
  const [profile, setProfile] = useState<User>(user);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState("");

  // Listings state (For agents/admins)
  const [myProperties, setMyProperties] = useState<Property[]>([]);
  const [isAddingListing, setIsAddingListing] = useState(false);
  const [newProp, setNewProp] = useState({
    title: "",
    price: "",
    address: "",
    city: "",
    propertyType: "villa",
    purpose: "buy",
    bedrooms: "3",
    bathrooms: "3",
    area: "3500",
    amenities: ["Infinity Pool", "Smart Home", "Wine Cellar"],
    description: "",
    thumbnail: "https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=800&h=600&fit=crop"
  });
  const [isGeneratingAI, setIsGeneratingAI] = useState(false);

  // Wishlist state
  const [wishlistProps, setWishlistProps] = useState<Property[]>([]);

  // Messages state
  const [agents, setAgents] = useState<any[]>([]);
  const [selectedAgentId, setSelectedAgentId] = useState<string>(chatWithAgentId || "");
  const [chatMessages, setChatMessages] = useState<Message[]>([]);
  const [chatInput, setChatInput] = useState("");
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Billing state
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [selectedPlan, setSelectedPlan] = useState<string>("");
  const [checkoutCoupon, setCheckoutCoupon] = useState("");
  const [appliedCouponVal, setAppliedCouponVal] = useState<number>(0);
  const [stripeSuccess, setStripeSuccess] = useState(false);

  // Load profile & state data
  const loadDashboardData = async () => {
    try {
      // Load user profile
      const profData = await api.getProfile();
      setProfile(profData.user);

      // Load my properties (if agent)
      if (profData.user.role === "agent" || profData.user.role === "super_admin") {
        const props = await api.getProperties({ status: "all" as any });
        setMyProperties(props.filter(p => p.agentId === profData.user.id));
      }

      // Load Wishlist
      const wishlistIds = JSON.parse(localStorage.getItem("elite_wishlist") || "[]") as string[];
      if (wishlistIds.length) {
        const allProps = await api.getProperties();
        setWishlistProps(allProps.filter(p => wishlistIds.includes(p.id)));
      } else {
        setWishlistProps([]);
      }

      // Load Invoices
      const invs = await api.getInvoices();
      setInvoices(invs);

      // Load agents list for chat
      const ags = await api.getAgents();
      setAgents(ags.filter(a => a.id !== profData.user.id));
      if (chatWithAgentId) {
        setSelectedAgentId(chatWithAgentId);
      } else if (ags.length && !selectedAgentId) {
        setSelectedAgentId(ags[0].id);
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, [activeTab]);

  // Scroll to bottom of chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages]);

  // Load chat messages when active counterparty changes
  useEffect(() => {
    if (selectedAgentId && activeTab === "messages") {
      const fetchChat = async () => {
        try {
          const msgs = await api.getMessages(selectedAgentId);
          setChatMessages(msgs);
          await api.markMessagesRead(selectedAgentId);
        } catch (err) {
          console.error(err);
        }
      };
      fetchChat();
      const interval = setInterval(fetchChat, 4000); // Polling for real-time messages
      return () => clearInterval(interval);
    }
  }, [selectedAgentId, activeTab]);

  // Profile update handler
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingProfile(true);
    setProfileMsg("");
    try {
      await api.updateProfile({
        name: profile.name,
        bio: profile.bio,
        phone: profile.phone,
        avatar: profile.avatar
      });
      setProfileMsg("Profile verified and updated successfully.");
      setTimeout(() => setProfileMsg(""), 4000);
    } catch (err: any) {
      setProfileMsg(err.message || "Failed to update profile.");
    } finally {
      setIsSavingProfile(false);
    }
  };

  // Gemini Description generator handler
  const handleAIGenerateDesc = async () => {
    if (!newProp.title) {
      alert("Please specify a listing title first.");
      return;
    }
    setIsGeneratingAI(true);
    try {
      const res = await api.generateDescription({
        title: newProp.title,
        city: newProp.city,
        area: newProp.area,
        bedrooms: newProp.bedrooms,
        bathrooms: newProp.bathrooms,
        amenities: newProp.amenities
      });
      setNewProp(prev => ({ ...prev, description: res.description }));
    } catch (err) {
      console.error(err);
      alert("AI generator failed to respond. Verify Gemini API Key.");
    } finally {
      setIsGeneratingAI(false);
    }
  };

  // Register listing handler
  const handleAddProperty = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.createProperty({
        ...newProp,
        price: Number(newProp.price),
        bedrooms: Number(newProp.bedrooms),
        bathrooms: Number(newProp.bathrooms),
        area: Number(newProp.area),
        yearBuilt: 2026
      });
      setIsAddingListing(false);
      setNewProp({
        title: "",
        price: "",
        address: "",
        city: "",
        propertyType: "villa",
        purpose: "buy",
        bedrooms: "3",
        bathrooms: "3",
        area: "3500",
        amenities: ["Infinity Pool", "Smart Home", "Wine Cellar"],
        description: "",
        thumbnail: "https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=800&h=600&fit=crop"
      });
      loadDashboardData();
    } catch (err) {
      console.error(err);
      alert("Failed to submit property listing.");
    }
  };

  // Remove property listing
  const handleDeleteProperty = async (id: string) => {
    if (!confirm("Are you certain you want to archive this listing?")) return;
    try {
      await api.deleteProperty(id);
      loadDashboardData();
    } catch (err) {
      console.error(err);
    }
  };

  // Send message
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || !selectedAgentId) return;

    const text = chatInput;
    setChatInput("");
    try {
      const msg = await api.sendMessage(selectedAgentId, text);
      setChatMessages(prev => [...prev, msg]);
    } catch (err) {
      console.error(err);
    }
  };

  // Subscription Mock Checkouts
  const handleUpgradePlan = async (plan: "starter" | "professional" | "enterprise") => {
    setSelectedPlan(plan);
    setStripeSuccess(false);
  };

  const executeCheckout = async () => {
    try {
      await api.checkoutSubscription({
        plan: selectedPlan,
        billingCycle: "yearly",
        couponCode: checkoutCoupon
      });
      setStripeSuccess(true);
      setTimeout(() => {
        setSelectedPlan("");
        setCheckoutCoupon("");
        setAppliedCouponVal(0);
        loadDashboardData();
      }, 2500);
    } catch (err) {
      console.error(err);
    }
  };

  const applyPromo = () => {
    if (checkoutCoupon.toUpperCase() === "ELITEGOLD") {
      setAppliedCouponVal(15);
    } else if (checkoutCoupon.toUpperCase() === "WELCOME100") {
      setAppliedCouponVal(10); // $100 off value, mock as 10%
    } else {
      alert("Invalid Promo Code");
    }
  };

  const getPlanPrice = (plan: string) => {
    let p = plan === "starter" ? 39 * 12 : plan === "professional" ? 79 * 12 : 239 * 12;
    if (appliedCouponVal > 0) {
      p = Math.round(p * (1 - appliedCouponVal / 100));
    }
    return p;
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] py-12 px-6 lg:px-16">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-4 gap-10">
        
        {/* Navigation Sidebar panel */}
        <div className="lg:col-span-1 space-y-6">
          
          {/* User badge */}
          <div className="bg-white p-6 rounded-[24px] border border-slate-100 shadow-sm flex flex-col items-center text-center">
            <div className="relative">
              <img
                src={profile.avatar}
                alt={profile.name}
                referrerPolicy="no-referrer"
                className="w-20 h-20 rounded-full object-cover border-4 border-slate-100"
              />
              <span className="absolute bottom-1 right-1 w-4 h-4 bg-emerald-500 rounded-full border-2 border-white" />
            </div>
            
            <h3 className="text-base font-bold text-primary mt-4">{profile.name}</h3>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest bg-slate-50 border border-slate-100 rounded-full px-3 py-1 mt-1">
              {profile.role}
            </span>

            {profile.subscription && (
              <div className="mt-4 px-4 py-2 bg-amber-50/50 rounded-[12px] border border-amber-100 text-xs flex items-center gap-1.5 text-amber-700 font-semibold">
                <Sparkles className="w-4 h-4 text-amber-500 animate-pulse" />
                <span className="capitalize">{profile.subscription.plan} Member</span>
              </div>
            )}
          </div>

          {/* Nav List */}
          <div className="bg-white p-4 rounded-[24px] border border-slate-100 shadow-sm space-y-1">
            {[
              { id: "profile", label: "Broker Profile", icon: UserIcon },
              ...(profile.role === "agent" || profile.role === "super_admin" 
                ? [{ id: "listings", label: "My Listings Registry", icon: PlusCircle }] 
                : []),
              { id: "wishlist", label: "Saved Portfolios", icon: Heart },
              { id: "messages", label: "Active Channels", icon: MessageSquare },
              { id: "billing", label: "Subscription Plans", icon: CreditCard },
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`w-full text-left py-3 px-4 rounded-[14px] text-xs font-bold transition-all flex items-center gap-3 cursor-pointer ${
                    activeTab === tab.id
                      ? "bg-primary text-white shadow-md"
                      : "text-slate-600 hover:bg-slate-50 hover:text-primary"
                  }`}
                >
                  <Icon className="w-4.5 h-4.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}

            <button
              onClick={onLogout}
              className="w-full text-left py-3 px-4 rounded-[14px] text-xs font-bold text-red-500 hover:bg-red-50 transition-all flex items-center gap-3 cursor-pointer"
            >
              <LogOut className="w-4.5 h-4.5" />
              <span>Secure Logout</span>
            </button>
          </div>
        </div>

        {/* Workspace Display Area */}
        <div className="lg:col-span-3">
          
          {/* PROFILE REVISION TAB */}
          {activeTab === "profile" && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-white p-8 rounded-[24px] border border-slate-100 shadow-sm">
              <h2 className="text-xl font-bold text-primary mb-1">Portfolio Agent Identity</h2>
              <p className="text-xs text-slate-400 mb-6">Revise public portfolio identity sheets, biography, and credentials.</p>

              <form onSubmit={handleSaveProfile} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-2">Display Name</label>
                    <input
                      type="text"
                      value={profile.name}
                      onChange={(e) => setProfile(prev => ({ ...prev, name: e.target.value }))}
                      className="w-full bg-slate-50 border border-slate-200 rounded-[12px] px-4 py-3 text-xs text-primary focus:border-secondary focus:outline-none transition-colors"
                      required
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-2">Direct Phone</label>
                    <input
                      type="text"
                      value={profile.phone || ""}
                      onChange={(e) => setProfile(prev => ({ ...prev, phone: e.target.value }))}
                      placeholder="+1 (555) 000-0000"
                      className="w-full bg-slate-50 border border-slate-200 rounded-[12px] px-4 py-3 text-xs text-primary focus:border-secondary focus:outline-none transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-2">Professional Biography</label>
                  <textarea
                    rows={4}
                    value={profile.bio || ""}
                    onChange={(e) => setProfile(prev => ({ ...prev, bio: e.target.value }))}
                    placeholder="Describe your design focus, market expertise, or portfolio curation experience..."
                    className="w-full bg-slate-50 border border-slate-200 rounded-[12px] p-4 text-xs text-primary focus:border-secondary focus:outline-none transition-colors resize-none leading-relaxed"
                  />
                </div>

                <div className="p-4 bg-slate-50 rounded-[16px] border border-slate-100 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600">
                      <ShieldCheck className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-primary">Identity Sheets Verified</h4>
                      <p className="text-[10px] text-slate-400">All brokerage submissions undergo automated ledger approvals.</p>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-4 pt-4">
                  <button
                    type="submit"
                    disabled={isSavingProfile}
                    className="px-6 py-3 bg-primary hover:bg-slate-800 text-white font-bold text-xs rounded-[14px] cursor-pointer shadow-md transition-all"
                  >
                    {isSavingProfile ? "Verifying..." : "Save Identity"}
                  </button>
                  {profileMsg && <span className="text-xs font-bold text-emerald-500">{profileMsg}</span>}
                </div>
              </form>
            </motion.div>
          )}

          {/* MY LISTINGS REGISTER (For Agents) */}
          {activeTab === "listings" && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
              
              {!isAddingListing ? (
                <div className="bg-white p-8 rounded-[24px] border border-slate-100 shadow-sm">
                  <div className="flex justify-between items-center mb-6">
                    <div>
                      <h2 className="text-xl font-bold text-primary">My Property Submissions</h2>
                      <p className="text-xs text-slate-400 mt-0.5">Direct broker property brief listings.</p>
                    </div>
                    <button
                      onClick={() => setIsAddingListing(true)}
                      className="px-5 py-3 bg-secondary hover:bg-blue-700 text-white font-bold text-xs rounded-[14px] flex items-center gap-2 cursor-pointer shadow-md transition-all"
                    >
                      <PlusCircle className="w-4 h-4" />
                      <span>Propose Listing</span>
                    </button>
                  </div>

                  <div className="divide-y divide-slate-100">
                    {myProperties.length === 0 ? (
                      <div className="p-8 text-center text-slate-400 text-xs">
                        You have not submitted any properties yet. Propose your first modern villa today!
                      </div>
                    ) : (
                      myProperties.map((prop) => (
                        <div key={prop.id} className="py-5 flex items-center justify-between gap-4">
                          <div className="flex items-center gap-4">
                            <img
                              src={prop.thumbnail}
                              alt=""
                              referrerPolicy="no-referrer"
                              className="w-20 h-14 object-cover rounded-[12px] bg-slate-100"
                            />
                            <div>
                              <h4 className="text-sm font-bold text-primary hover:underline cursor-pointer" onClick={() => onViewProperty(prop.id)}>
                                {prop.title}
                              </h4>
                              <p className="text-xs text-slate-400">{prop.address}, {prop.city}</p>
                              <div className="flex items-center gap-2 mt-1">
                                <span className="text-[10px] font-bold text-secondary">${prop.price.toLocaleString()}</span>
                                <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${
                                  prop.status === "active" ? "bg-emerald-50 text-emerald-600 border border-emerald-100" :
                                  prop.status === "pending" ? "bg-amber-50 text-amber-600 border border-amber-100 animate-pulse" : "bg-slate-100 text-slate-500"
                                }`}>
                                  {prop.status}
                                </span>
                              </div>
                            </div>
                          </div>

                          <button
                            onClick={() => handleDeleteProperty(prop.id)}
                            className="w-10 h-10 rounded-full bg-red-50 hover:bg-red-100 text-red-500 flex items-center justify-center transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4.5 h-4.5" />
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              ) : (
                /* ADD PROPERTY REGISTRY FORM */
                <div className="bg-white p-8 rounded-[24px] border border-slate-100 shadow-sm">
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <h2 className="text-xl font-bold text-primary">Propose New Property Listing</h2>
                      <p className="text-xs text-slate-400 mt-0.5">Submit premium design specs for verification.</p>
                    </div>
                    <button
                      onClick={() => setIsAddingListing(false)}
                      className="text-xs text-slate-500 hover:text-primary font-bold"
                    >
                      Cancel Submission
                    </button>
                  </div>

                  <form onSubmit={handleAddProperty} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-2">Listing Title</label>
                        <input
                          type="text"
                          value={newProp.title}
                          onChange={(e) => setNewProp(prev => ({ ...prev, title: e.target.value }))}
                          placeholder="e.g. Oceanfront Concrete Pavilion"
                          className="w-full bg-slate-50 border border-slate-200 rounded-[12px] px-4 py-3 text-xs text-primary focus:border-secondary focus:outline-none"
                          required
                        />
                      </div>
                      <div>
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-2">Price (USD)</label>
                        <input
                          type="number"
                          value={newProp.price}
                          onChange={(e) => setNewProp(prev => ({ ...prev, price: e.target.value }))}
                          placeholder="e.g. 5400000"
                          className="w-full bg-slate-50 border border-slate-200 rounded-[12px] px-4 py-3 text-xs text-primary focus:border-secondary focus:outline-none"
                          required
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-2">Direct Street Address</label>
                        <input
                          type="text"
                          value={newProp.address}
                          onChange={(e) => setNewProp(prev => ({ ...prev, address: e.target.value }))}
                          placeholder="e.g. 102 Malibu Point Road"
                          className="w-full bg-slate-50 border border-slate-200 rounded-[12px] px-4 py-3 text-xs text-primary focus:border-secondary focus:outline-none"
                          required
                        />
                      </div>
                      <div>
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-2">City Locator</label>
                        <input
                          type="text"
                          value={newProp.city}
                          onChange={(e) => setNewProp(prev => ({ ...prev, city: e.target.value }))}
                          placeholder="e.g. Los Angeles"
                          className="w-full bg-slate-50 border border-slate-200 rounded-[12px] px-4 py-3 text-xs text-primary focus:border-secondary focus:outline-none"
                          required
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                      <div>
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-2">Property Type</label>
                        <select
                          value={newProp.propertyType}
                          onChange={(e) => setNewProp(prev => ({ ...prev, propertyType: e.target.value }))}
                          className="w-full bg-slate-50 border border-slate-200 rounded-[12px] px-4 py-3 text-xs text-primary focus:border-secondary focus:outline-none"
                        >
                          <option value="villa">Villa</option>
                          <option value="penthouse">Penthouse</option>
                          <option value="mansion">Mansion</option>
                          <option value="apartment">Apartment</option>
                          <option value="chalet">Chalet</option>
                        </select>
                      </div>
                      <div>
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-2">Purpose</label>
                        <select
                          value={newProp.purpose}
                          onChange={(e) => setNewProp(prev => ({ ...prev, purpose: e.target.value }))}
                          className="w-full bg-slate-50 border border-slate-200 rounded-[12px] px-4 py-3 text-xs text-primary focus:border-secondary focus:outline-none"
                        >
                          <option value="buy">For Sale</option>
                          <option value="rent">For Rent</option>
                        </select>
                      </div>
                      <div>
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-2">Bedrooms</label>
                        <input
                          type="number"
                          value={newProp.bedrooms}
                          onChange={(e) => setNewProp(prev => ({ ...prev, bedrooms: e.target.value }))}
                          className="w-full bg-slate-50 border border-slate-200 rounded-[12px] px-4 py-3 text-xs text-primary focus:border-secondary focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-2">Area (Sq Ft)</label>
                        <input
                          type="number"
                          value={newProp.area}
                          onChange={(e) => setNewProp(prev => ({ ...prev, area: e.target.value }))}
                          className="w-full bg-slate-50 border border-slate-200 rounded-[12px] px-4 py-3 text-xs text-primary focus:border-secondary focus:outline-none"
                        />
                      </div>
                    </div>

                    {/* GEMINI DESCRIPTION GENERATOR FIELD */}
                    <div className="p-5 rounded-[20px] bg-slate-900 text-white border border-slate-800 space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Sparkles className="w-4 h-4 text-accent animate-pulse" />
                          <h4 className="text-xs font-bold">Gemini AI Auto-Curation description</h4>
                        </div>
                        <button
                          type="button"
                          onClick={handleAIGenerateDesc}
                          disabled={isGeneratingAI}
                          className="px-3.5 py-1.5 bg-accent hover:bg-amber-600 disabled:bg-slate-800 text-slate-950 text-[10px] font-bold rounded-[8px] cursor-pointer transition-colors"
                        >
                          {isGeneratingAI ? "Composing Poetry..." : "Draft with Gemini"}
                        </button>
                      </div>
                      <p className="text-[10px] text-slate-400">
                        Our integrated model will generate a luxury narrative based on title and location coordinates.
                      </p>
                      
                      <textarea
                        rows={4}
                        value={newProp.description}
                        onChange={(e) => setNewProp(prev => ({ ...prev, description: e.target.value }))}
                        placeholder="Draft or write your architectural brief description here..."
                        className="w-full bg-slate-950 border border-slate-800 rounded-[12px] p-4 text-xs text-slate-200 focus:border-accent focus:outline-none resize-none leading-relaxed"
                        required
                      />
                    </div>

                    <button
                      type="submit"
                      className="px-6 py-3.5 bg-primary hover:bg-slate-800 text-white font-bold text-xs rounded-[14px] cursor-pointer shadow-md w-full transition-all text-center"
                    >
                      Propose to Verification Board
                    </button>
                  </form>
                </div>
              )}
            </motion.div>
          )}

          {/* WISHLIST TAB */}
          {activeTab === "wishlist" && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-white p-8 rounded-[24px] border border-slate-100 shadow-sm">
              <h2 className="text-xl font-bold text-primary mb-1">Saved Curations Portfolio</h2>
              <p className="text-xs text-slate-400 mb-6">Explore your current bookmarked real estate acquisitions.</p>

              {wishlistProps.length === 0 ? (
                <div className="text-center py-12 text-xs text-slate-400">
                  Your saved items checklist is currently empty. Explore our property registry.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {wishlistProps.map((prop) => (
                    <div key={prop.id} className="border border-slate-100 rounded-[20px] overflow-hidden hover:shadow-md transition-all flex flex-col">
                      <img src={prop.thumbnail} alt="" referrerPolicy="no-referrer" className="aspect-[16/10] object-cover bg-slate-50" />
                      <div className="p-5 flex-grow flex flex-col">
                        <h4 className="text-sm font-bold text-primary mb-1 line-clamp-1">{prop.title}</h4>
                        <p className="text-[11px] text-slate-400 flex items-center gap-1 mb-3">
                          <MapPin className="w-3.5 h-3.5" />
                          <span>{prop.city}, {prop.country}</span>
                        </p>
                        <div className="flex items-center justify-between border-t border-slate-50 pt-3 mt-auto">
                          <span className="text-xs font-bold text-secondary">${prop.price.toLocaleString()}</span>
                          <button
                            onClick={() => onViewProperty(prop.id)}
                            className="text-[11px] font-bold text-primary hover:underline cursor-pointer"
                          >
                            Details &rarr;
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {/* ACTIVE CHANNELS TAB */}
          {activeTab === "messages" && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-white rounded-[24px] border border-slate-100 shadow-sm overflow-hidden h-[600px] grid grid-cols-3">
              
              {/* Counterparty List */}
              <div className="col-span-1 border-r border-slate-100 p-4 space-y-4 overflow-y-auto no-scrollbar">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-2">Inboxes</p>
                <div className="space-y-1">
                  {agents.map((ag) => (
                    <button
                      key={ag.id}
                      onClick={() => setSelectedAgentId(ag.id)}
                      className={`w-full text-left p-3 rounded-[12px] flex items-center gap-3 transition-colors cursor-pointer ${
                        selectedAgentId === ag.id ? "bg-slate-50 border border-slate-100" : "hover:bg-slate-50/50"
                      }`}
                    >
                      <img src={ag.avatar} alt="" referrerPolicy="no-referrer" className="w-8 h-8 rounded-full object-cover" />
                      <div className="hidden md:block">
                        <h4 className="text-xs font-bold text-primary line-clamp-1">{ag.name}</h4>
                        <p className="text-[10px] text-slate-400 capitalize">{ag.role}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Active Message Thread */}
              <div className="col-span-2 flex flex-col h-full bg-slate-50/50">
                {selectedAgentId ? (
                  <>
                    {/* Channel Header */}
                    <div className="p-4 bg-white border-b border-slate-100 flex items-center justify-between shrink-0">
                      <div className="flex items-center gap-3">
                        <img
                          src={agents.find((a) => a.id === selectedAgentId)?.avatar}
                          alt=""
                          referrerPolicy="no-referrer"
                          className="w-9 h-9 rounded-full object-cover"
                        />
                        <div>
                          <h4 className="text-xs font-bold text-primary">
                            {agents.find((a) => a.id === selectedAgentId)?.name}
                          </h4>
                          <span className="text-[9px] text-emerald-500 font-bold uppercase tracking-wider block">Broker Channel</span>
                        </div>
                      </div>
                    </div>

                    {/* Chat Bubble List */}
                    <div className="flex-grow overflow-y-auto p-4 space-y-4 no-scrollbar">
                      {chatMessages.length === 0 ? (
                        <div className="text-center text-slate-400 text-xs py-8">
                          Send a message to initiate private channel communication.
                        </div>
                      ) : (
                        chatMessages.map((msg) => (
                          <div key={msg.id} className={`flex gap-2.5 ${msg.senderId === profile.id ? "flex-row-reverse" : ""}`}>
                            <div className={`p-3 rounded-[16px] text-xs leading-relaxed max-w-[80%] ${
                              msg.senderId === profile.id 
                                ? "bg-primary text-white rounded-tr-none" 
                                : "bg-white border border-slate-150 text-primary rounded-tl-none"
                            }`}>
                              {msg.content}
                            </div>
                          </div>
                        ))
                      )}
                      <div ref={chatEndRef} />
                    </div>

                    {/* Chat Input form */}
                    <form onSubmit={handleSendMessage} className="p-4 bg-white border-t border-slate-100 flex gap-2 shrink-0">
                      <input
                        type="text"
                        placeholder="Type message brief..."
                        value={chatInput}
                        onChange={(e) => setChatInput(e.target.value)}
                        className="flex-grow bg-slate-50 rounded-[12px] px-4 py-3 border border-slate-200 text-xs focus:border-primary focus:outline-none"
                      />
                      <button
                        type="submit"
                        className="w-10 h-10 rounded-[12px] bg-primary hover:bg-slate-800 text-white flex items-center justify-center transition-colors cursor-pointer"
                      >
                        <Send className="w-4 h-4" />
                      </button>
                    </form>
                  </>
                ) : (
                  <div className="flex-grow flex items-center justify-center text-slate-400 text-xs">
                    Select an active channel thread.
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {/* BILLING & SUBSCRIPTIONS TAB */}
          {activeTab === "billing" && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
              
              {/* Selected Plan Checkouts Portal */}
              {selectedPlan ? (
                <div className="bg-white p-8 rounded-[24px] border border-slate-100 shadow-sm relative overflow-hidden">
                  
                  {stripeSuccess && (
                    <div className="absolute inset-0 bg-white/95 backdrop-blur-md z-10 flex flex-col items-center justify-center text-center p-6">
                      <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-500 border border-emerald-100 flex items-center justify-center mb-4 animate-bounce">
                        <CheckCircle2 className="w-8 h-8" />
                      </div>
                      <h3 className="text-lg font-bold text-primary">Stripe Payment Approved</h3>
                      <p className="text-xs text-slate-400 mt-1">Generating financial ledger records and activating portfolio limits.</p>
                    </div>
                  )}

                  <div className="flex justify-between items-center mb-6">
                    <h3 className="text-lg font-bold text-primary uppercase">Stripe Checkout Simulator</h3>
                    <button onClick={() => setSelectedPlan("")} className="text-xs text-slate-400 hover:text-primary font-bold">
                      Cancel Checkout
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* Invoice detail */}
                    <div className="p-6 bg-slate-50 rounded-[20px] border border-slate-100 space-y-4">
                      <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Acquisition Summary</h4>
                      <div className="flex justify-between border-b border-slate-150 pb-3">
                        <span className="text-xs font-semibold text-slate-600">Elite Portfolio - {selectedPlan.toUpperCase()} Tier</span>
                        <span className="text-xs font-bold text-primary">${getPlanPrice(selectedPlan)} / yr</span>
                      </div>
                      
                      {appliedCouponVal > 0 && (
                        <div className="flex justify-between text-xs text-emerald-600 font-bold border-b border-slate-150 pb-3">
                          <span>Promo Applied ({appliedCouponVal}%)</span>
                          <span>-${Math.round((getPlanPrice(selectedPlan) / (1 - appliedCouponVal/100)) * (appliedCouponVal/100))}</span>
                        </div>
                      )}

                      <div className="flex justify-between pt-2">
                        <span className="text-sm font-bold text-primary">Aggregate Total</span>
                        <span className="text-base font-extrabold text-primary">${getPlanPrice(selectedPlan)}</span>
                      </div>
                    </div>

                    {/* Card fields input */}
                    <div className="space-y-4">
                      <div>
                        <label className="text-xs font-bold text-slate-500 block mb-2">Simulated Promo Coupon</label>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            placeholder="e.g. ELITEGOLD (15% Off)"
                            value={checkoutCoupon}
                            onChange={(e) => setCheckoutCoupon(e.target.value)}
                            className="flex-grow bg-slate-50 border border-slate-200 rounded-[12px] px-3.5 py-2.5 text-xs focus:border-primary focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={applyPromo}
                            className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-[12px] cursor-pointer"
                          >
                            Apply
                          </button>
                        </div>
                      </div>

                      <div className="p-4 rounded-[16px] bg-blue-50/50 border border-blue-100 text-[11px] text-blue-700 leading-relaxed">
                        This is a simulated secure sandbox checkout connected to our financial mocks. No real funds will be processed.
                      </div>

                      <button
                        onClick={executeCheckout}
                        className="w-full py-3.5 bg-primary hover:bg-slate-800 text-white font-bold text-xs rounded-[12px] cursor-pointer text-center"
                      >
                        Approve Secure Checkout
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                /* PRICING PLANS LIST */
                <div className="space-y-6">
                  <div className="bg-white p-8 rounded-[24px] border border-slate-100 shadow-sm">
                    <h2 className="text-xl font-bold text-primary mb-1">Upgrade Curation Subscription</h2>
                    <p className="text-xs text-slate-400">Unlock additional listing portfolio approvals, priority analytics, and virtual assistants.</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {[
                      { name: "starter", price: "39", features: ["15 Property Listings", "3 Featured Submissions", "Weekly Analytics", "Standard Support"] },
                      { name: "professional", price: "79", features: ["50 Property Listings", "12 Featured Submissions", "Real-time Analytics", "Priority Support", "AICopilot Access"] },
                      { name: "enterprise", price: "239", features: ["Unlimited Portfolios", "Unlimited Featured listings", "Custom Invoicing", "24/7 Concierge Brokerage"] },
                    ].map((plan) => (
                      <div key={plan.name} className="bg-white p-6 rounded-[24px] border border-slate-100 shadow-sm flex flex-col justify-between">
                        <div>
                          <span className="text-xs font-bold text-slate-400 capitalize">{plan.name} Plan</span>
                          <div className="mt-3 mb-6">
                            <span className="text-3xl font-extrabold text-primary">${plan.price}</span>
                            <span className="text-slate-400 text-xs">/mo</span>
                          </div>

                          <ul className="space-y-3 mb-8">
                            {plan.features.map((feat, index) => (
                              <li key={index} className="text-xs text-slate-600 flex items-center gap-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-secondary" />
                                <span>{feat}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <button
                          onClick={() => handleUpgradePlan(plan.name as any)}
                          className="w-full py-3 bg-primary hover:bg-slate-800 text-white text-xs font-bold rounded-[12px] cursor-pointer text-center"
                        >
                          Select Plan
                        </button>
                      </div>
                    ))}
                  </div>

                  {/* Financial Receipts list */}
                  <div className="bg-white p-6 rounded-[24px] border border-slate-100 shadow-sm">
                    <h3 className="text-sm font-bold text-primary mb-4">Financial Receipts Ledger</h3>
                    <div className="divide-y divide-slate-100">
                      {invoices.length === 0 ? (
                        <div className="text-center py-6 text-xs text-slate-400">
                          No previous transactional records found.
                        </div>
                      ) : (
                        invoices.map((inv) => (
                          <div key={inv.id} className="py-4 flex items-center justify-between text-xs">
                            <div>
                              <span className="font-bold text-primary block">{inv.planName}</span>
                              <span className="text-[10px] text-slate-400 font-mono">{inv.transactionId}</span>
                            </div>
                            <div className="text-right">
                              <span className="font-extrabold text-emerald-600 block">${inv.amount}</span>
                              <span className="text-[10px] text-slate-400">{new Date(inv.date).toLocaleDateString()}</span>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              )}

            </motion.div>
          )}

        </div>
      </div>
    </div>
  );
}
