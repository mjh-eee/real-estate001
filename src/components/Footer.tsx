import { Globe } from "lucide-react";

interface FooterProps {
  onNavigateTo: (page: string) => void;
}

export default function Footer({ onNavigateTo }: FooterProps) {
  return (
    <footer className="bg-dark text-slate-400 py-16 px-6 lg:px-16 border-t border-slate-900">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
        {/* Brand details */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-white text-dark flex items-center justify-center font-extrabold text-sm shadow-md">
              E
            </div>
            <span className="text-lg font-extrabold text-white tracking-tight">
              Elite<span className="text-secondary">Estates</span>
            </span>
          </div>
          <p className="text-xs text-slate-500 leading-relaxed max-w-xs">
            Bespoke post-minimalist architectural portfolio curation. Connecting ultra-high-net-worth acquisitions to structural masterworks globally.
          </p>
        </div>

        {/* Links Column 1 */}
        <div>
          <h4 className="text-xs font-bold text-white uppercase tracking-widest mb-4">Portfolio index</h4>
          <ul className="space-y-2.5 text-xs">
            <li><button onClick={() => onNavigateTo("properties")} className="hover:text-white cursor-pointer transition-colors">Villas & Mansions</button></li>
            <li><button onClick={() => onNavigateTo("properties")} className="hover:text-white cursor-pointer transition-colors">Penthouses</button></li>
            <li><button onClick={() => onNavigateTo("properties")} className="hover:text-white cursor-pointer transition-colors">Alpine Chalets</button></li>
            <li><button onClick={() => onNavigateTo("properties")} className="hover:text-white cursor-pointer transition-colors">Beachfronts</button></li>
          </ul>
        </div>

        {/* Links Column 2 */}
        <div>
          <h4 className="text-xs font-bold text-white uppercase tracking-widest mb-4">Brokerage</h4>
          <ul className="space-y-2.5 text-xs">
            <li><button onClick={() => onNavigateTo("agents")} className="hover:text-white cursor-pointer transition-colors">Our Brokers</button></li>
            <li><button onClick={() => onNavigateTo("about")} className="hover:text-white cursor-pointer transition-colors">About Collective</button></li>
            <li><button onClick={() => onNavigateTo("pricing")} className="hover:text-white cursor-pointer transition-colors">Membership Pricing</button></li>
            <li><button onClick={() => onNavigateTo("blog")} className="hover:text-white cursor-pointer transition-colors">Design Insights</button></li>
          </ul>
        </div>

        {/* Column 3 - Corporate info */}
        <div>
          <h4 className="text-xs font-bold text-white uppercase tracking-widest mb-4">Connect</h4>
          <ul className="space-y-2.5 text-xs">
            <li><button onClick={() => onNavigateTo("contact")} className="hover:text-white cursor-pointer transition-colors">Connect Desk</button></li>
            <li><button onClick={() => onNavigateTo("about")} className="hover:text-white cursor-pointer transition-colors">Careers</button></li>
            <li><button onClick={() => onNavigateTo("home")} className="hover:text-white cursor-pointer transition-colors">Terms of Ledger</button></li>
            <li><button onClick={() => onNavigateTo("home")} className="hover:text-white cursor-pointer transition-colors">Privacy Shield</button></li>
          </ul>
        </div>
      </div>

      <div className="max-w-7xl mx-auto pt-8 border-t border-slate-900 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-500">
        <p>&copy; {new Date().getFullYear()} EliteEstates Group. All rights reserved globally.</p>
        <div className="flex items-center gap-2">
          <Globe className="w-4 h-4 text-slate-600" />
          <span>Global Curation Registry</span>
        </div>
      </div>
    </footer>
  );
}
