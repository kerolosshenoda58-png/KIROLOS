import { Outlet, Link, useLocation, useNavigate } from "react-router-dom";
import { Home, Compass, PlusSquare, MessageSquare, User, Zap, Star, TrendingUp, Camera, Target, X, Loader2, LogOut, FileSpreadsheet, FileText } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "../AuthProvider";
import { CuteCharacter } from "../ui/CuteCharacter";
import { CryovaLogoSymbol } from "../ui/CryovaLogoSymbol";
import { useState } from "react";
import { toast } from "sonner";
import { auth } from "../../lib/firebase";

const IconMap: Record<string, any> = {
  Zap, Star, TrendingUp, Camera, Target, MessageSquare
};

export default function AppLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { userData } = useAuth();
  const role = userData?.role || "creator";
  
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);
  const [suggestions, setSuggestions] = useState<{title: string, description: string, icon: string}[]>([]);
  const [isAiLoading, setIsAiLoading] = useState(false);

  const handleLogout = async () => {
    try {
      await auth.signOut();
      navigate("/");
    } catch (error) {
      toast.error("Failed to sign out");
    }
  };

  const fetchAiSuggestions = async () => {
    setIsAiModalOpen(true);
    if (suggestions.length > 0) return; // Already fetched
    setIsAiLoading(true);
    try {
      const res = await fetch("/api/gemini/suggestions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role })
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || "Failed to fetch suggestions");
      }
      const data = await res.json();
      setSuggestions(data);
    } catch (err: any) {
      toast.error(err.message || "Could not load AI suggestions");
      setIsAiModalOpen(false);
    } finally {
      setIsAiLoading(false);
    }
  };

  const navItems = [
    { name: "Home", path: "/dashboard", icon: Home },
    { name: "Discover", path: "/discover", icon: Compass },
    { name: role === "creator" ? "Portfolio" : "Create", path: "/create", icon: PlusSquare },
    { name: "Sheets", path: "/sheets", icon: FileSpreadsheet },
    { name: "Docs", path: "/docs", icon: FileText },
    { name: "Messages", path: "/messages", icon: MessageSquare },
    { name: role === "creator" ? "Profile" : "Company", path: "/profile", icon: User },
  ];

  return (
    <div className="flex h-screen bg-[#FAFAFA] text-[#141414] font-sans">
      {/* Sidebar for Desktop - Sleek Permanent Style */}
      <aside className="hidden md:flex flex-col w-64 border-r border-gray-200 bg-white px-5 py-6">
        <div className="flex items-center gap-3 px-2 mb-10">
          <CryovaLogoSymbol className="w-8 h-8 text-[#141414]" />
          <span className="font-black text-xl tracking-tighter">CRYOVA</span>
          <CuteCharacter size="sm" isWalking={false} className="ml-auto opacity-80" />
        </div>
        
        <nav className="flex-1 space-y-1">
          {navItems.map((item) => {
            const isActive = location.pathname.startsWith(item.path);
            return (
              <Link
                key={item.name}
                to={item.path}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200",
                  isActive
                    ? "bg-gray-100 text-[#141414] font-bold"
                    : "text-gray-500 hover:text-[#141414] hover:bg-gray-50 font-medium"
                )}
              >
                <item.icon className="w-4 h-4 shrink-0" />
                <span className="text-xs uppercase tracking-widest">{item.name}</span>
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto p-4 bg-gray-50 rounded-2xl border border-gray-100 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-[#BEF264] opacity-20 blur-xl"></div>
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2 py-0.5 bg-[#BEF264] text-[8px] font-black uppercase tracking-widest rounded text-[#141414]">AI Agent</span>
            </div>
            <p className="text-[10px] text-gray-600 mb-3 font-medium leading-relaxed">Optimize your profile for more matches.</p>
            <button 
              onClick={fetchAiSuggestions}
              className="w-full py-2 bg-white border border-gray-200 text-[#141414] text-[10px] font-black uppercase tracking-widest rounded-lg shadow-sm hover:shadow-md transition-all">
              Ask AI
            </button>
          </div>
        </div>
        
        <div className="mt-4 pt-4 border-t border-gray-100 px-2 flex items-center justify-between gap-3">
           <div className="flex items-center gap-3 min-w-0">
             <div className="w-8 h-8 rounded-full bg-gray-200 overflow-hidden flex-shrink-0">
                {userData?.avatar ? (
                  <img src={userData.avatar} alt="Avatar" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full bg-[#141414] flex items-center justify-center text-white text-xs font-serif italic">
                     {userData?.name?.charAt(0) || (role === 'creator' ? 'A' : 'B')}
                  </div>
                )}
             </div>
             <div className="min-w-0">
                <p className="text-xs font-bold text-[#141414] truncate">{userData?.name || (role === 'creator' ? 'Alex Carter' : 'Acme Brands')}</p>
                <p className="text-[9px] font-medium text-gray-500 uppercase tracking-widest">{role}</p>
             </div>
           </div>
           <button onClick={handleLogout} className="p-2 text-gray-400 hover:text-gray-800 transition-colors" title="Log out">
             <LogOut className="w-4 h-4" />
           </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 h-screen overflow-y-auto">
        <Outlet />
      </main>

      {/* Bottom Nav for Mobile - Clean minimal tab bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur-md border-t border-gray-100 flex justify-around items-center h-16 px-4 pb-safe z-50">
        {navItems.map((item) => {
          const isActive = location.pathname.startsWith(item.path);
          return (
            <Link
              key={item.name}
              to={item.path}
              className={cn(
                "flex flex-col items-center gap-1 p-2 transition-colors",
                isActive ? "text-[#141414]" : "text-gray-400 hover:text-gray-600"
              )}
            >
              <item.icon className="w-5 h-5" />
              <span className={cn("text-[9px] uppercase tracking-widest", isActive ? "font-black" : "font-medium")}>{item.name}</span>
            </Link>
          );
        })}
      </nav>

      {/* AI Suggestions Modal */}
      {isAiModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/20 backdrop-blur-sm transition-opacity">
          <div className="bg-white rounded-3xl p-6 w-full max-w-md shadow-2xl relative border border-gray-100 max-h-[80vh] overflow-y-auto">
            <button 
              onClick={() => setIsAiModalOpen(false)}
              className="absolute top-4 right-4 p-2 text-gray-400 hover:text-gray-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-[#BEF264]/20 text-[#141414] rounded-2xl flex items-center justify-center shrink-0">
                <Zap className="w-5 h-5 fill-current" />
              </div>
              <div>
                <h3 className="font-bold text-lg leading-tight">AI Optimization</h3>
                <p className="text-xs text-gray-500 font-medium">Personalized suggestions for your profile</p>
              </div>
            </div>

            {isAiLoading ? (
              <div className="flex flex-col items-center justify-center py-12 gap-4">
                <Loader2 className="w-8 h-8 animate-spin text-gray-300" />
                <p className="text-xs font-bold uppercase tracking-widest text-gray-400">Analyzing Profile...</p>
              </div>
            ) : (
              <div className="space-y-4">
                {suggestions.map((suggestion, idx) => {
                  const Icon = IconMap[suggestion.icon] || Star;
                  return (
                    <div key={idx} className="p-4 rounded-2xl bg-gray-50 border border-gray-100 flex gap-4">
                      <div className="mt-1 bg-white p-2 rounded-xl shadow-sm h-fit">
                         <Icon className="w-4 h-4 text-[#A855F7]" />
                      </div>
                      <div>
                        <h4 className="font-bold text-sm mb-1">{suggestion.title}</h4>
                        <p className="text-xs text-gray-600 leading-relaxed">{suggestion.description}</p>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
            {!isAiLoading && (
              <button 
                onClick={() => setIsAiModalOpen(false)}
                className="mt-6 w-full py-3 bg-[#141414] text-white rounded-xl font-bold text-sm shadow-md hover:shadow-lg transition-all"
              >
                Got it, thanks!
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
