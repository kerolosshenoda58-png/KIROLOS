import { useState, useEffect } from "react";
import { Search, Filter, Play, Heart, MessageCircle, Bookmark, Star, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { collection, getDocs, query, limit, orderBy } from "firebase/firestore";
import { db } from "../lib/firebase";
import { Campaign, Post } from "../types";
import { handleFirestoreError, OperationType } from "../lib/firestoreUtils";

export default function Discover() {
  const [activeTab, setActiveTab] = useState<"feed" | "campaigns">("feed");

  return (
    <div className="flex h-full flex-col">
      <header className="sticky top-0 z-10 bg-white/80 backdrop-blur-md border-b border-gray-100 px-6 py-4 flex items-center justify-between">
        <div className="flex gap-1 bg-gray-100 p-1 rounded-full">
          <button 
            onClick={() => setActiveTab("feed")}
            className={cn("px-6 py-2 text-[10px] font-black uppercase tracking-widest rounded-full transition-colors", activeTab === "feed" ? "bg-white shadow-sm text-[#141414]" : "text-gray-400 hover:text-[#141414]")}
          >
            Social Feed
          </button>
          <button 
            onClick={() => setActiveTab("campaigns")}
            className={cn("px-6 py-2 text-[10px] font-black uppercase tracking-widest rounded-full transition-colors", activeTab === "campaigns" ? "bg-white shadow-sm text-[#141414]" : "text-gray-400 hover:text-[#141414]")}
          >
            Marketplace
          </button>
        </div>
        
        <div className="flex items-center gap-2">
          <div className="relative hidden md:block">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input 
              type="text" 
              placeholder="Search..." 
              className="pl-9 pr-4 py-2 bg-gray-100 rounded-full text-sm outline-none focus:ring-2 focus:ring-purple-500/20 w-64 transition-all"
            />
          </div>
          <button className="w-9 h-9 flex items-center justify-center bg-gray-100 rounded-full hover:bg-gray-200 transition-colors">
            <Filter className="w-4 h-4" />
          </button>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto p-6 md:p-10 max-w-7xl mx-auto w-full">
        {activeTab === "feed" ? <FeedView /> : <CampaignsView />}
      </div>
    </div>
  );
}

function FeedView() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const q = query(collection(db, "posts"), orderBy("createdAt", "desc"), limit(20));
        const snapshot = await getDocs(q);
        const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Post));
        setPosts(data);
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, "posts");
      } finally {
        setLoading(false);
      }
    };
    fetchPosts();
  }, []);

  if (loading) return <div className="p-8 text-center text-gray-500">Loading feed...</div>;
  if (posts.length === 0) return <div className="p-8 text-center text-gray-500">No posts yet.</div>;

  return (
    <div className="max-w-2xl mx-auto space-y-10">
      {posts.map(post => (
        <div key={post.id} className="bg-white rounded-3xl overflow-hidden border border-gray-100 shadow-sm">
          <div className="p-5 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-gray-100 flex items-center justify-center font-serif italic text-xl font-bold text-[#141414]">
                {post.creatorId?.charAt(0)?.toUpperCase()}
              </div>
              <div>
                <h4 className="font-bold text-sm text-[#141414]">Creator {post.creatorId?.slice(0,4)}</h4>
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">@{post.creatorId?.slice(0,6)}</span>
              </div>
            </div>
            <button className="px-4 py-1.5 bg-[#141414] text-white rounded-xl text-[10px] font-black uppercase tracking-widest transition-colors hover:bg-gray-800">
              Follow
            </button>
          </div>
          <div className="aspect-[4/5] bg-gray-100 relative group cursor-pointer">
            <img src={post.mediaUrl || "https://images.unsplash.com/photo-1611162617474-5b21e879e113?w=800&q=80"} alt="Media thumbnail" className="w-full h-full object-cover" />
            {post.type === 'video' && (
              <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <div className="w-16 h-16 rounded-full bg-white/30 backdrop-blur-md flex items-center justify-center">
                  <Play className="w-8 h-8 text-white fill-white ml-1" />
                </div>
              </div>
            )}
          </div>
          <div className="p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-4">
                <button className="flex items-center gap-1.5 group">
                  <Heart className="w-6 h-6 text-gray-500 group-hover:text-red-500 transition-colors" />
                  <span className="text-sm font-semibold">{post.likes}</span>
                </button>
                <button className="flex items-center gap-1.5 group">
                  <MessageCircle className="w-6 h-6 text-gray-500 group-hover:text-black transition-colors" />
                  <span className="text-sm font-semibold">{post.comments}</span>
                </button>
              </div>
              <button>
                <Bookmark className="w-6 h-6 text-gray-500 hover:text-black transition-colors" />
              </button>
            </div>
            <p className="text-sm">
              <span className="font-bold mr-2">@{post.creatorId?.slice(0,6)}</span>
              {post.caption}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}

function CampaignsView() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCampaigns = async () => {
      try {
        const q = query(collection(db, "campaigns"), orderBy("createdAt", "desc"), limit(20));
        const snapshot = await getDocs(q);
        const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Campaign));
        setCampaigns(data);
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, "campaigns");
      } finally {
        setLoading(false);
      }
    };
    fetchCampaigns();
  }, []);

  if (loading) return <div className="p-8 text-center text-gray-500">Loading campaigns...</div>;
  
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end mb-8">
        <div>
          <h2 className="text-2xl font-bold mb-2">Campaign Marketplace</h2>
          <p className="text-gray-500">Find and apply to top brand collaborations.</p>
        </div>
        <div className="hidden md:flex gap-2">
           <span className="px-3 py-1 bg-white border border-gray-100 text-[#141414] rounded-lg text-[10px] font-black uppercase tracking-widest flex items-center gap-1 shadow-sm"><Star className="w-3 h-3 fill-[#BEF264] text-[#BEF264]"/> For You</span>
           <span className="px-3 py-1 bg-white border border-gray-100 text-gray-400 rounded-lg text-[10px] font-black uppercase tracking-widest shadow-sm">Highest Paid</span>
           <span className="px-3 py-1 bg-white border border-gray-100 text-gray-400 rounded-lg text-[10px] font-black uppercase tracking-widest shadow-sm">Ending Soon</span>
        </div>
      </div>

      {campaigns.length === 0 ? (
        <div className="bg-white border border-gray-100 rounded-3xl p-10 text-center shadow-sm">
          <p className="text-gray-500 text-sm">No campaigns posted yet. Check back later!</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {campaigns.map(c => (
            <div key={c.id} className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm hover:border-[#A855F7] transition-all flex flex-col h-full group">
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center font-black text-sm text-[#141414]">{c.brandId?.slice(0, 2).toUpperCase()}</div>
                  <span className="font-bold text-sm text-[#141414]">Brand {c.brandId?.slice(0, 4)}</span>
                </div>
              </div>
              <h3 className="font-bold text-xl mb-2 text-[#141414]">{c.title}</h3>
              <p className="text-xs font-medium text-gray-500 mb-6 flex-1 line-clamp-3">{c.description}</p>
              
              <div className="mt-auto space-y-4">
                <div className="flex justify-between text-sm">
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Budget</span>
                  <span className="font-black text-[#141414]">{c.budget}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Deadline</span>
                  <span className="font-bold text-[#141414]">{new Date(c.deadline).toLocaleDateString()}</span>
                </div>
                <button className="w-full py-3 bg-[#A855F7] text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:brightness-110 transition-all">
                  Apply Now
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
