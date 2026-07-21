import { useEffect, useState } from "react";
import { Sparkles, TrendingUp, DollarSign, Eye, ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../components/AuthProvider";
import { collection, getDocs, query, limit, orderBy } from "firebase/firestore";
import { db } from "../lib/firebase";
import { Campaign } from "../types";
import { handleFirestoreError, OperationType } from "../lib/firestoreUtils";

export default function Dashboard() {
  const { userData } = useAuth();
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loadingCampaigns, setLoadingCampaigns] = useState(true);
  const [recentActivity, setRecentActivity] = useState<any[]>([]);
  const [loadingActivity, setLoadingActivity] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const campaignsQuery = query(collection(db, "campaigns"), orderBy("createdAt", "desc"), limit(5));
        const campaignsSnap = await getDocs(campaignsQuery);
        const campaignsData = campaignsSnap.docs.map(doc => ({ id: doc.id, type: 'campaign', ...doc.data() }));
        setCampaigns(campaignsData as any);

        const postsQuery = query(collection(db, "posts"), orderBy("createdAt", "desc"), limit(5));
        const postsSnap = await getDocs(postsQuery);
        const postsData = postsSnap.docs.map(doc => ({ id: doc.id, type: 'post', ...doc.data() }));

        const merged = [...campaignsData, ...postsData].sort((a: any, b: any) => b.createdAt - a.createdAt).slice(0, 5);
        setRecentActivity(merged);

      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, "dashboard_data");
      } finally {
        setLoadingCampaigns(false);
        setLoadingActivity(false);
      }
    };

    if (userData) {
      fetchDashboardData();
    }
  }, [userData]);

  if (!userData) return <div className="p-8 flex justify-center text-gray-500 font-medium">Loading user...</div>;

  return (
    <div className="p-6 md:p-10 max-w-7xl mx-auto">
      <header className="mb-10">
        <h1 className="text-3xl font-bold tracking-tight mb-2">Welcome back, {userData.name.split(' ')[0]}</h1>
        <p className="text-gray-500">Here's what's happening with your {userData.role} business today.</p>
      </header>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
        {userData.role === 'creator' ? (
          <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm">
            <div className="flex justify-between items-end mb-4">
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">CRYOVA SCORE</span>
              <span className="text-2xl font-black text-[#A855F7]">0</span>
            </div>
            <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
              <div className="h-full bg-[#A855F7]" style={{ width: `0%` }}></div>
            </div>
            <p className="text-[10px] mt-3 text-gray-500 font-medium">Start completing profile</p>
          </div>
        ) : (
          <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm">
            <div className="flex justify-between items-end mb-4">
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">CAMPAIGN ROI</span>
              <span className="text-2xl font-black text-[#A855F7]">-</span>
            </div>
            <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
              <div className="h-full bg-[#A855F7]" style={{ width: '0%' }}></div>
            </div>
            <p className="text-[10px] mt-3 text-gray-500 font-medium">No campaigns yet</p>
          </div>
        )}
        
        <div className="bg-black text-white rounded-3xl p-6 flex flex-col justify-between shadow-sm">
          <div>
            <div className="w-8 h-8 rounded-full bg-[#BEF264] mb-4 flex items-center justify-center">
               <div className="w-2 h-2 bg-black rounded-full"></div>
            </div>
            <h3 className="text-sm font-medium leading-tight text-gray-300">{userData.role === 'creator' ? 'Earnings' : 'Spend'} <br/><span className="text-[#BEF264] text-2xl font-bold italic font-serif">$0.00</span></h3>
            <p className="text-[10px] text-gray-500 mt-2 uppercase font-bold tracking-widest">This month</p>
          </div>
        </div>

        <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm flex flex-col justify-between">
          <div>
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-4 block">Profile Views</span>
            <div className="text-2xl font-black text-[#141414]">0</div>
          </div>
          <span className="inline-flex items-center text-[10px] font-bold text-[#141414] bg-[#BEF264] px-2 py-1 rounded-md mt-4 self-start">
            <ArrowUpRight className="w-3 h-3 mr-1" /> 0%
          </span>
        </div>

        <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm flex flex-col justify-between">
          <div>
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-4 block">Active Contracts</span>
            <div className="text-2xl font-black text-[#141414]">0</div>
          </div>
          <p className="text-[10px] text-gray-500 font-medium mt-4">In progress</p>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-10">
        <div className="md:col-span-2 space-y-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold">Recommended Campaigns</h2>
            <Link to="/discover" className="text-sm font-medium text-gray-500 hover:text-black">View all</Link>
          </div>
          
          <div className="space-y-4 mb-10">
            {loadingCampaigns ? (
              <p className="text-sm text-gray-500">Loading campaigns...</p>
            ) : campaigns.length === 0 ? (
              <div className="bg-white border border-gray-100 rounded-3xl p-8 text-center">
                <p className="text-gray-500 text-sm">No campaigns available right now.</p>
              </div>
            ) : (
              campaigns.map(campaign => (
                <div key={campaign.id} className="bg-white border border-gray-100 rounded-3xl p-5 flex flex-col justify-between hover:border-[#A855F7] cursor-pointer transition-all group">
                  <div>
                    <div className="flex justify-between items-start">
                      <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center text-xs font-black text-[#141414]">
                        {campaign.title.substring(0, 2).toUpperCase()}
                      </div>
                      <span className="text-[10px] font-bold text-[#A855F7] uppercase tracking-tighter">New Match</span>
                    </div>
                    <h4 className="mt-4 font-bold text-lg text-[#141414]">{campaign.title}</h4>
                    <p className="text-xs text-gray-400 mt-1 line-clamp-2">{campaign.description}</p>
                  </div>
                  <div className="flex justify-between items-center mt-6">
                     <div className="text-xl font-bold text-[#141414]">{campaign.budget}</div>
                     <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                       {new Date(campaign.createdAt).toLocaleDateString()}
                     </div>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="flex items-center justify-between mb-4 mt-8">
            <h2 className="text-xl font-bold">Recent Activity</h2>
          </div>
          
          <div className="space-y-4">
            {loadingActivity ? (
              <p className="text-sm text-gray-500">Loading activity...</p>
            ) : recentActivity.length === 0 ? (
              <div className="bg-white border border-gray-100 rounded-3xl p-8 text-center">
                <p className="text-gray-500 text-sm">No recent activity.</p>
              </div>
            ) : (
              recentActivity.map(activity => (
                <div key={activity.id} className="bg-white border border-gray-100 rounded-2xl p-4 flex items-start gap-4">
                  <div className="w-10 h-10 bg-gray-50 rounded-full flex items-center justify-center flex-shrink-0">
                    <Sparkles className="w-4 h-4 text-gray-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-[#141414]">
                      {activity.type === 'campaign' 
                        ? <span className="font-bold">New Campaign Posted:</span> 
                        : <span className="font-bold">New UGC Post Added:</span>} {activity.title || activity.caption || 'Activity'}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      {new Date(activity.createdAt).toLocaleString()}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="space-y-6">
          <h2 className="text-xl font-bold mb-4">AI Growth Assistant</h2>
          <div className="h-40 bg-gray-50 rounded-3xl p-6 border border-gray-100 flex flex-col justify-between relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-[#BEF264] opacity-20 blur-3xl"></div>
            <div className="z-10">
              <div className="flex items-center gap-2 mb-2">
                <span className="px-2 py-0.5 bg-[#BEF264] text-[9px] font-black uppercase tracking-widest rounded text-[#141414]">AI Agent</span>
                <span className="text-xs font-bold text-gray-700">Optimization Opportunity</span>
              </div>
              <p className="text-xs text-gray-600 max-w-sm font-medium line-clamp-2">Complete your profile setup to unlock AI-driven matches and insights.</p>
            </div>
            <button className="z-10 w-fit px-6 py-2 bg-white border border-gray-200 text-[#141414] rounded-xl text-[10px] font-black uppercase tracking-widest shadow-sm hover:shadow-md transition-all">
              Execute Plan
            </button>
          </div>

          <div className="p-6 rounded-3xl border border-gray-200 bg-white shadow-sm">
            <h3 className="font-bold mb-4">Recent Messages</h3>
            <div className="space-y-4">
               <p className="text-xs text-gray-400 italic text-center py-4">Your inbox is empty.</p>
            </div>
            <Link to="/messages" className="block text-center text-sm font-medium text-gray-500 hover:text-black mt-6">View inbox</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
