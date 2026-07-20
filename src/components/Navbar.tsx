import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Sparkles, Bell, MessageSquare, Menu, X, User as UserIcon, LayoutDashboard, Compass } from "lucide-react";
import { api } from "../services/api";
import { Notification, User } from "../types";

interface NavbarProps {
  activePage: string;
  onNavigateTo: (page: string) => void;
  currentUser: User | null;
  onNavigateToDashboard: () => void;
}

export default function Navbar({ activePage, onNavigateTo, currentUser, onNavigateToDashboard }: NavbarProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isNotifOpen, setIsNotifOpen] = useState(false);

  const fetchNotifs = async () => {
    if (currentUser) {
      try {
        const list = await api.getNotifications();
        setNotifications(list);
      } catch (e) {
        console.error(e);
      }
    }
  };

  useEffect(() => {
    fetchNotifs();
    const interval = setInterval(fetchNotifs, 10000);
    return () => clearInterval(interval);
  }, [currentUser]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleMarkNotifRead = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await api.markNotificationRead(id);
      fetchNotifs();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <nav className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-slate-100 py-4 px-6 lg:px-16 transition-all">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        
        {/* Brand Logo */}
        <div 
          onClick={() => onNavigateTo("home")} 
          className="flex items-center gap-2 cursor-pointer group select-none"
        >
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-white font-extrabold text-sm shadow-md group-hover:scale-105 transition-transform">
            E
          </div>
          <span className="text-lg font-extrabold tracking-tight text-primary">
            Elite<span className="text-secondary">Estates</span>
          </span>
        </div>

        {/* Desktop Links */}
        <div className="hidden lg:flex items-center gap-8">
          {[
            { id: "home", label: "Overview" },
            { id: "properties", label: "Properties" },
            { id: "agents", label: "Brokerage" },
            { id: "about", label: "About" },
            { id: "pricing", label: "Pricing" },
            { id: "blog", label: "Insights" },
            { id: "contact", label: "Connect" },
          ].map((link) => (
            <button
              key={link.id}
              onClick={() => onNavigateTo(link.id)}
              className={`text-xs font-bold tracking-wide transition-all uppercase cursor-pointer ${
                activePage === link.id
                  ? "text-secondary font-extrabold"
                  : "text-slate-500 hover:text-primary"
              }`}
            >
              {link.label}
            </button>
          ))}
        </div>

        {/* Dynamic Controls / Auth */}
        <div className="flex items-center gap-4">
          
          {currentUser ? (
            <>
              {/* Notification Bell */}
              <div className="relative">
                <button
                  onClick={() => setIsNotifOpen(!isNotifOpen)}
                  className="w-9 h-9 rounded-full bg-slate-50 hover:bg-slate-100 flex items-center justify-center text-slate-600 transition-colors cursor-pointer"
                >
                  <Bell className="w-4.5 h-4.5" />
                  {unreadCount > 0 && (
                    <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full animate-ping" />
                  )}
                </button>

                {/* Notifications Drawer */}
                <AnimatePresence>
                  {isNotifOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 15 }}
                      className="absolute right-0 mt-3 w-80 bg-white rounded-[20px] shadow-2xl border border-slate-150 p-4 z-50 text-xs"
                    >
                      <div className="flex justify-between items-center pb-2 border-b border-slate-50 mb-3">
                        <span className="font-extrabold text-primary">Notifications</span>
                        {unreadCount > 0 && (
                          <span className="text-[10px] bg-red-50 text-red-500 font-bold px-2 py-0.5 rounded-full">
                            {unreadCount} Unread
                          </span>
                        )}
                      </div>

                      <div className="max-h-60 overflow-y-auto space-y-2.5 no-scrollbar">
                        {notifications.length === 0 ? (
                          <div className="text-center text-slate-400 py-6">No new notifications.</div>
                        ) : (
                          notifications.map((n) => (
                            <div
                              key={n.id}
                              onClick={(e) => handleMarkNotifRead(n.id, e)}
                              className={`p-3 rounded-[12px] transition-all cursor-pointer ${
                                n.read ? "bg-slate-50/50" : "bg-blue-50/40 border border-blue-50"
                              }`}
                            >
                              <div className="flex justify-between items-start mb-1">
                                <span className="font-bold text-primary">{n.title}</span>
                                {!n.read && (
                                  <span className="w-1.5 h-1.5 bg-blue-500 rounded-full" />
                                )}
                              </div>
                              <p className="text-[11px] text-slate-500 leading-relaxed">{n.content}</p>
                            </div>
                          ))
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Dashboard Access Button */}
              <button
                onClick={onNavigateToDashboard}
                className="px-4 py-2 bg-primary hover:bg-slate-800 text-white font-bold text-xs rounded-[10px] flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
              >
                <LayoutDashboard className="w-4 h-4" />
                <span className="hidden md:inline">Dashboard</span>
              </button>
            </>
          ) : (
            <button
              onClick={() => onNavigateTo("login")}
              className="px-5 py-2.5 bg-primary hover:bg-slate-800 text-white font-bold text-xs rounded-[10px] shadow-sm transition-all cursor-pointer"
            >
              Portal Login
            </button>
          )}

          {/* Mobile Hamburger menu */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="lg:hidden w-9 h-9 rounded-full bg-slate-50 hover:bg-slate-100 flex items-center justify-center text-slate-600 transition-colors"
          >
            {isMobileMenuOpen ? <X className="w-4.5 h-4.5" /> : <Menu className="w-4.5 h-4.5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden mt-4 pt-4 border-t border-slate-100 flex flex-col gap-3 pb-2"
          >
            {[
              { id: "home", label: "Overview" },
              { id: "properties", label: "Properties" },
              { id: "agents", label: "Brokerage" },
              { id: "about", label: "About" },
              { id: "pricing", label: "Pricing" },
              { id: "blog", label: "Insights" },
              { id: "contact", label: "Connect" },
            ].map((link) => (
              <button
                key={link.id}
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  onNavigateTo(link.id);
                }}
                className={`text-left text-xs font-bold uppercase py-2 px-3 rounded-[8px] ${
                  activePage === link.id
                    ? "bg-secondary text-white"
                    : "text-slate-600 hover:bg-slate-50"
                }`}
              >
                {link.label}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
