import { Edit3, Share, MapPin, Link as LinkIcon, Star, Loader2, Save, Upload, X, LogOut } from "lucide-react";
import { useEffect, useState, useRef, ChangeEvent } from "react";
import { useAuth } from "../components/AuthProvider";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { db, storage, auth } from "../lib/firebase";
import { toast } from "sonner";
import { handleFirestoreError, OperationType } from "../lib/firestoreUtils";

export default function Profile() {
  const { userData } = useAuth();
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState<any>({});
  const [saving, setSaving] = useState(false);
  
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [uploadingPortfolio, setUploadingPortfolio] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const portfolioInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const fetchProfile = async () => {
      if (!userData) return;
      
      const collectionName = userData.role === 'creator' ? 'creator_profiles' : 'brand_profiles';
      try {
        const docRef = doc(db, collectionName, userData.id);
        const snapshot = await getDoc(docRef);
        
        if (snapshot.exists()) {
          setProfile(snapshot.data());
          setEditForm(snapshot.data());
        } else {
          // Initialize empty profile
          const initial = userData.role === 'creator' ? {
            userId: userData.id,
            username: userData.name.toLowerCase().replace(/\s+/g, ''),
            bio: "",
            category: "",
            skills: [],
            location: "",
            portfolio: [],
            socialLinks: {},
            cryovaScore: 0
          } : {
            userId: userData.id,
            companyName: userData.name,
            logo: "",
            industry: "",
            description: "",
            website: ""
          };
          setProfile(initial);
          setEditForm(initial);
          setIsEditing(true); // Force edit if no profile
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.GET, collectionName);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [userData]);

  const handleSave = async () => {
    if (!userData) return;
    setSaving(true);
    const collectionName = userData.role === 'creator' ? 'creator_profiles' : 'brand_profiles';
    try {
      await setDoc(doc(db, collectionName, userData.id), editForm, { merge: true });
      setProfile(editForm);
      setIsEditing(false);
      toast.success("Profile saved!");
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, collectionName);
      toast.error("Failed to save profile");
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !userData) return;
    
    setUploadingAvatar(true);
    try {
      const storageRef = ref(storage, `avatars/${userData.id}_${Date.now()}`);
      await uploadBytes(storageRef, file);
      const url = await getDownloadURL(storageRef);
      
      // Update global user doc
      await setDoc(doc(db, "users", userData.id), { avatar: url }, { merge: true });
      toast.success("Avatar updated!");
      // We rely on AuthProvider to update userData.avatar via snapshot
    } catch (err) {
      toast.error("Failed to upload avatar");
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handlePortfolioUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !userData) return;
    
    setUploadingPortfolio(true);
    try {
      const storageRef = ref(storage, `portfolio/${userData.id}_${Date.now()}`);
      await uploadBytes(storageRef, file);
      const url = await getDownloadURL(storageRef);
      
      setEditForm({ ...editForm, portfolio: [...(editForm.portfolio || []), url] });
      toast.success("Portfolio item uploaded! Remember to save profile.");
    } catch (err) {
      toast.error("Failed to upload portfolio item");
    } finally {
      setUploadingPortfolio(false);
    }
  };

  if (!userData || loading) return <div className="p-8 flex justify-center text-gray-500 font-medium">Loading profile...</div>;

  const isCreator = userData.role === 'creator';

  return (
    <div className="max-w-5xl mx-auto">
      {/* Cover & Header */}
      <div className="h-48 md:h-64 bg-gradient-to-r from-[#A855F7] to-[#BEF264] relative">
        <div className="absolute -bottom-16 left-6 md:left-10 flex items-end gap-6">
          <div className="w-32 h-32 rounded-3xl border-4 border-white bg-gray-200 overflow-hidden relative group">
            {userData.avatar ? (
              <img src={userData.avatar} alt="Avatar" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full bg-[#141414] flex items-center justify-center text-white text-5xl font-serif italic">{userData.name.charAt(0)}</div>
            )}
            <div className="absolute bottom-2 right-2 px-1.5 py-0.5 bg-[#BEF264] rounded text-[8px] font-black uppercase tracking-widest text-[#141414] border-2 border-white z-10">
              Verified
            </div>
            
            {isEditing && (
              <button 
                onClick={() => fileInputRef.current?.click()}
                disabled={uploadingAvatar}
                className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white font-bold text-sm disabled:cursor-not-allowed">
                {uploadingAvatar ? <Loader2 className="w-6 h-6 animate-spin" /> : "Change Photo"}
              </button>
            )}
            <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleAvatarUpload} />
          </div>
        </div>
        <div className="absolute top-4 right-4 flex gap-2">
          {!isEditing && (
            <>
              <button 
                onClick={async () => {
                  try {
                    await auth.signOut();
                  } catch (e) {
                    toast.error("Failed to sign out");
                  }
                }}
                title="Log Out"
                className="w-10 h-10 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center text-white hover:bg-white/30 transition-colors">
                <LogOut className="w-5 h-5" />
              </button>
              <button 
                onClick={() => setIsEditing(true)}
                title="Edit Profile"
                className="w-10 h-10 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center text-white hover:bg-white/30 transition-colors">
                <Edit3 className="w-5 h-5" />
              </button>
            </>
          )}
        </div>
      </div>

      <div className="pt-20 px-6 md:px-10 pb-10">
        {isEditing ? (
           <div className="space-y-6 max-w-2xl bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
              <h2 className="text-xl font-black text-[#141414] mb-6">Edit Profile</h2>
              
              {isCreator ? (
                <>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Username</label>
                    <input type="text" value={editForm.username} onChange={e => setEditForm({...editForm, username: e.target.value})} className="w-full px-4 py-3 bg-gray-50 rounded-xl border border-gray-200 focus:outline-none focus:border-[#A855F7]" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Bio</label>
                    <textarea value={editForm.bio} onChange={e => setEditForm({...editForm, bio: e.target.value})} rows={3} className="w-full px-4 py-3 bg-gray-50 rounded-xl border border-gray-200 focus:outline-none focus:border-[#A855F7]" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Location</label>
                      <input type="text" value={editForm.location} onChange={e => setEditForm({...editForm, location: e.target.value})} className="w-full px-4 py-3 bg-gray-50 rounded-xl border border-gray-200 focus:outline-none focus:border-[#A855F7]" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Category</label>
                      <input type="text" value={editForm.category} onChange={e => setEditForm({...editForm, category: e.target.value})} placeholder="e.g. Tech, Beauty" className="w-full px-4 py-3 bg-gray-50 rounded-xl border border-gray-200 focus:outline-none focus:border-[#A855F7]" />
                    </div>
                  </div>
                  
                  <div className="mt-6 border-t border-gray-100 pt-6">
                    <h3 className="font-bold mb-4">Portfolio</h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                      {editForm.portfolio?.map((img: string, i: number) => (
                        <div key={i} className="aspect-[9/16] bg-gray-100 rounded-2xl overflow-hidden relative group">
                          <img src={img} alt="Portfolio" className="w-full h-full object-cover" />
                          <button 
                            onClick={() => setEditForm({...editForm, portfolio: editForm.portfolio.filter((_: any, index: number) => index !== i)})}
                            className="absolute top-2 right-2 w-6 h-6 bg-black/50 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                      <button 
                        onClick={() => portfolioInputRef.current?.click()}
                        disabled={uploadingPortfolio}
                        className="aspect-[9/16] border-2 border-dashed border-gray-200 rounded-2xl flex flex-col items-center justify-center text-gray-400 hover:text-black hover:border-black transition-colors disabled:opacity-50"
                      >
                        {uploadingPortfolio ? <Loader2 className="w-6 h-6 animate-spin" /> : (
                          <>
                            <Upload className="w-6 h-6 mb-2" />
                            <span className="text-[10px] font-bold uppercase">Upload</span>
                          </>
                        )}
                      </button>
                      <input type="file" ref={portfolioInputRef} className="hidden" accept="image/*,video/*" onChange={handlePortfolioUpload} />
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Company Name</label>
                    <input type="text" value={editForm.companyName} onChange={e => setEditForm({...editForm, companyName: e.target.value})} className="w-full px-4 py-3 bg-gray-50 rounded-xl border border-gray-200 focus:outline-none focus:border-[#A855F7]" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Description</label>
                    <textarea value={editForm.description} onChange={e => setEditForm({...editForm, description: e.target.value})} rows={3} className="w-full px-4 py-3 bg-gray-50 rounded-xl border border-gray-200 focus:outline-none focus:border-[#A855F7]" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Industry</label>
                      <input type="text" value={editForm.industry} onChange={e => setEditForm({...editForm, industry: e.target.value})} className="w-full px-4 py-3 bg-gray-50 rounded-xl border border-gray-200 focus:outline-none focus:border-[#A855F7]" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Website</label>
                      <input type="text" value={editForm.website} onChange={e => setEditForm({...editForm, website: e.target.value})} className="w-full px-4 py-3 bg-gray-50 rounded-xl border border-gray-200 focus:outline-none focus:border-[#A855F7]" />
                    </div>
                  </div>
                </>
              )}

              <div className="flex gap-4 pt-4">
                <button 
                  onClick={handleSave}
                  disabled={saving}
                  className="flex items-center gap-2 px-6 py-3 bg-[#141414] text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-gray-800 transition-colors disabled:opacity-50"
                >
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  Save Profile
                </button>
                <button 
                  onClick={() => setIsEditing(false)}
                  disabled={saving}
                  className="px-6 py-3 bg-gray-100 text-gray-600 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-gray-200 transition-colors"
                >
                  Cancel
                </button>
              </div>
           </div>
        ) : (
          <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-6">
            <div>
              <h1 className="text-3xl font-black mb-1 text-[#141414]">
                {isCreator ? profile?.username || userData.name : profile?.companyName || userData.name} 
              </h1>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-4">
                {isCreator ? profile?.category || 'UGC Creator' : profile?.industry || 'Brand'}
              </p>
              <p className="max-w-xl text-gray-600 leading-relaxed mb-6 font-medium text-sm">
                {isCreator ? (profile?.bio || 'No bio yet. Click edit to add one!') : (profile?.description || 'No description yet.')}
              </p>
              
              <div className="flex flex-wrap items-center gap-4 text-xs font-bold text-gray-500 mb-6">
                {isCreator && profile?.location && <div className="flex items-center gap-1"><MapPin className="w-4 h-4" /> {profile.location}</div>}
                {(!isCreator && profile?.website) && <div className="flex items-center gap-1"><LinkIcon className="w-4 h-4" /> {profile.website}</div>}
                <div className="flex items-center gap-1 bg-[#BEF264] text-[#141414] px-2 py-0.5 rounded-md font-black uppercase tracking-widest text-[9px]"><Star className="w-3 h-3 fill-[#141414]" /> {isCreator ? `CRYOVA Score: ${profile?.cryovaScore || 0}` : 'Verified Brand'}</div>
              </div>
            </div>

            {isCreator && (
              <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm md:w-80 flex-shrink-0">
                <h3 className="font-black text-lg mb-4 text-[#141414]">Availability & Rates</h3>
                <div className="space-y-4 mb-6">
                    <p className="text-xs text-gray-500 italic">Configure your rates in settings</p>
                </div>
              </div>
            )}
          </div>
        )}

        {!isEditing && isCreator && (
          <div className="mt-16">
             <h2 className="text-xl font-black mb-8 text-[#141414]">Portfolio</h2>
             {profile?.portfolio?.length > 0 ? (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {profile.portfolio.map((img: string, i: number) => (
                    <div key={i} className="aspect-[9/16] bg-gray-100 rounded-2xl overflow-hidden relative group cursor-pointer">
                      <img src={img} alt="Portfolio piece" className="w-full h-full object-cover" />
                    </div>
                  ))}
                </div>
             ) : (
                <div className="p-8 bg-gray-50 border border-gray-100 border-dashed rounded-3xl text-center">
                  <p className="text-sm text-gray-500 font-medium">No portfolio items yet.</p>
                </div>
             )}
          </div>
        )}
      </div>
    </div>
  );
}
