
import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import ChatWindow from './components/ChatWindow';
import ItemCard from './components/ItemCard';
import { 
  User, Item, ItemStatus, Category, ViewState, UserRole, Claim
} from './types';
import { MOCK_ITEMS, MOCK_USERS, MOCK_CLAIMS } from './services/mockData';
import { findSmartMatches, generateItemDescription } from './services/geminiService';
import { Search, Plus, CheckCircle, XCircle, MessageCircle, MapPin, Calendar, User as UserIcon, ShieldCheck, UploadCloud, AlertCircle, Trash2 } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

function App() {
  const [user, setUser] = useState<User | null>(null);
  const [view, setView] = useState<ViewState>('HOME');
  const [items, setItems] = useState<Item[]>(MOCK_ITEMS);
  const [claims, setClaims] = useState<Claim[]>(MOCK_CLAIMS);
  const [darkMode, setDarkMode] = useState(false);
  
  // Chat State
  const [chatOpen, setChatOpen] = useState(false);
  const [chatRecipient, setChatRecipient] = useState('');
  
  // Navigation State
  const [currentItemId, setCurrentItemId] = useState<string | null>(null);

  // Search State
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('ALL');
  const [filterStatus, setFilterStatus] = useState<string>('ALL');

  // AI Matching State
  const [aiMatches, setAiMatches] = useState<Item[]>([]);
  const [, setIsMatching] = useState(false);

  // Upload Preview State
  const [uploadPreview, setUploadPreview] = useState<string | null>(null);
  const [claimProofPreview, setClaimProofPreview] = useState<string | null>(null);
  
  // Image Error State
  const [itemImageError, setItemImageError] = useState(false);
  const [adminImageErrors, setAdminImageErrors] = useState<{ [key: string]: boolean }>({});

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const handleLogin = (role: UserRole) => {
    const loggedInUser = MOCK_USERS.find(u => u.role === role);
    if (loggedInUser) {
      setUser(loggedInUser);
      setView(role === UserRole.ADMIN ? 'ADMIN_DASHBOARD' : 'USER_DASHBOARD');
    }
  };

  const handleLogout = () => {
    setUser(null);
    setView('HOME');
  };

  // Fixed Image Upload Logic
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>, isClaim: boolean = false) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        if (isClaim) {
          setClaimProofPreview(reader.result as string);
        } else {
          setUploadPreview(reader.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddItem = async (e: React.FormEvent, type: ItemStatus) => {
    e.preventDefault();
    const form = e.target as HTMLFormElement;
    const title = (form.elements.namedItem('title') as HTMLInputElement).value;
    const category = (form.elements.namedItem('category') as HTMLSelectElement).value as Category;
    const desc = (form.elements.namedItem('description') as HTMLTextAreaElement).value;
    const location = (form.elements.namedItem('location') as HTMLInputElement).value;

    const newItem: Item = {
      id: Math.random().toString(36).substr(2, 9),
      title,
      description: desc,
      category,
      date: new Date().toISOString().split('T')[0],
      location,
      imageURL: uploadPreview || `https://source.unsplash.com/random/400x300?${category}`,
      status: type === ItemStatus.LOST ? ItemStatus.LOST : ItemStatus.PENDING,
      postedBy: user!.id,
      postedByName: user!.name,
      createdAt: Date.now()
    };

    setItems([newItem, ...items]);
    setUploadPreview(null);
    form.reset();
    
    // Trigger AI Matching check if it's a lost item
    if (type === ItemStatus.LOST) {
      setIsMatching(true);
      const matches = await findSmartMatches(newItem, items.filter(i => i.status === ItemStatus.FOUND));
      const matchedItems = items.filter(i => matches.includes(i.id));
      setAiMatches(matchedItems);
      setIsMatching(false);
      
      if (matchedItems.length > 0) {
        alert(`AI found ${matchedItems.length} potential matches for your lost item! Check your dashboard.`);
      }
    }
    
    setView('USER_DASHBOARD');
  };

  const handleAdminAction = (itemId: string, action: 'APPROVE' | 'REJECT') => {
    if (action === 'APPROVE') {
      setItems(items.map(i => i.id === itemId ? { ...i, status: ItemStatus.FOUND } : i));
    } else {
      setItems(items.filter(i => i.id !== itemId));
    }
  };

  const openChat = (recipient: string) => {
    setChatRecipient(recipient);
    setChatOpen(true);
  };

  // --- Claim Logic with Verification ---

  const handleSubmitClaim = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentItemId || !user) return;

    const form = e.target as HTMLFormElement;
    const ans1 = (form.elements.namedItem('answer1') as HTMLInputElement).value;
    const ans2 = (form.elements.namedItem('answer2') as HTMLInputElement).value;

    const newClaim: Claim = {
      id: Math.random().toString(36).substr(2, 9),
      itemId: currentItemId,
      claimantId: user.id,
      claimantName: user.name,
      answer1: ans1,
      answer2: ans2,
      proofImage: claimProofPreview || undefined,
      status: 'PENDING',
      timestamp: Date.now()
    };

    setClaims([...claims, newClaim]);
    setClaimProofPreview(null);
    alert("Verification Request Submitted! The finder will review your details.");
    form.reset();
  };

  const handleVerifyClaim = (claimId: string, action: 'ACCEPT' | 'REJECT') => {
    if (action === 'ACCEPT') {
      setClaims(claims.map(c => c.id === claimId ? { ...c, status: 'ACCEPTED' } : c));
      // Mark item as Returned
      const claim = claims.find(c => c.id === claimId);
      if (claim) {
        setItems(items.map(i => i.id === claim.itemId ? { ...i, status: ItemStatus.RETURNED } : i));
      }
      alert("Item successfully marked as Returned to the verified owner!");
    } else {
      setClaims(claims.map(c => c.id === claimId ? { ...c, status: 'REJECTED' } : c));
    }
  };

  // --- Views ---

  const renderHome = () => (
    <div className="space-y-12 pb-10">
      {/* Hero */}
      <div className="relative bg-white dark:bg-slate-800 overflow-hidden">
        <div className="max-w-7xl mx-auto">
          <div className="relative z-10 pb-8 bg-white dark:bg-slate-800 sm:pb-16 md:pb-20 lg:max-w-2xl lg:w-full lg:pb-28 xl:pb-32">
            <main className="mt-10 mx-auto max-w-7xl px-4 sm:mt-12 sm:px-6 md:mt-16 lg:mt-20 lg:px-8 xl:mt-28">
              <div className="sm:text-center lg:text-left">
                <h1 className="text-4xl tracking-tight font-extrabold text-gray-900 dark:text-white sm:text-5xl md:text-6xl">
                  <span className="block xl:inline">NMIT Campus</span>{' '}
                  <span className="block text-primary xl:inline">Lost & Found Portal</span>
                </h1>
                <p className="mt-3 text-base text-gray-500 dark:text-gray-400 sm:mt-5 sm:text-lg sm:max-w-xl sm:mx-auto md:mt-5 md:text-xl lg:mx-0">
                  Did you lose your ID card in the Main Block or find a calculator in the Library? 
                  Connect instantly with the NMIT student community to report and recover items securely with our Smart Verification System.
                </p>
                <div className="mt-5 sm:mt-8 sm:flex sm:justify-center lg:justify-start">
                  <div className="rounded-md shadow">
                    <button onClick={() => user ? setView('POST_LOST') : setView('LOGIN')} className="w-full flex items-center justify-center px-8 py-3 border border-transparent text-base font-medium rounded-md text-white bg-primary hover:bg-primary/90 md:py-4 md:text-lg md:px-10">
                      Report Lost Item
                    </button>
                  </div>
                  <div className="mt-3 sm:mt-0 sm:ml-3">
                    <button onClick={() => user ? setView('POST_FOUND') : setView('LOGIN')} className="w-full flex items-center justify-center px-8 py-3 border border-transparent text-base font-medium rounded-md text-primary bg-primary/10 hover:bg-primary/20 md:py-4 md:text-lg md:px-10">
                      Report Found Item
                    </button>
                  </div>
                </div>
              </div>
            </main>
          </div>
        </div>
        <div className="lg:absolute lg:inset-y-0 lg:right-0 lg:w-1/2">
          {/* College Specific Hero Image */}
          <img className="h-56 w-full object-cover sm:h-72 md:h-96 lg:w-full lg:h-full" src="https://images.unsplash.com/photo-1541339907198-e08756dedf3f?ixlib=rb-1.2.1&auto=format&fit=crop&w=1950&q=80" alt="NMIT Campus" />
        </div>
      </div>

      {/* Recent Items */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Recent Reports at NMIT</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {items.slice(0, 4).map(item => (
            <ItemCard key={item.id} item={item} onViewDetails={(id) => { setCurrentItemId(id); setView('ITEM_DETAILS'); }} />
          ))}
        </div>
      </div>
    </div>
  );

  const renderAuth = (type: 'LOGIN' | 'REGISTER') => (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-gray-50 dark:bg-slate-900">
      <div className="max-w-md w-full space-y-8 bg-white dark:bg-slate-800 p-8 rounded-xl shadow-lg">
        <div className="text-center">
          <h2 className="text-3xl font-extrabold text-gray-900 dark:text-white">NMIT Login</h2>
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
            {type === 'LOGIN' ? 'Sign in with your College Email' : 'Create a Student/Faculty Account'}
          </p>
        </div>
        <div className="space-y-4">
          {type === 'REGISTER' && (
             <input type="text" placeholder="Full Name (e.g. Rahul ISE 5th Sem)" className="appearance-none rounded-none relative block w-full px-3 py-2 border border-gray-300 dark:border-slate-600 placeholder-gray-500 text-gray-900 dark:text-white dark:bg-slate-700 rounded-t-md focus:outline-none focus:ring-primary focus:border-primary focus:z-10 sm:text-sm" />
          )}
          <input type="email" placeholder="Email address (e.g. name@nmit.ac.in)" defaultValue={type === 'LOGIN' ? "rahul.ise@nmit.ac.in" : ""} className="appearance-none rounded-none relative block w-full px-3 py-2 border border-gray-300 dark:border-slate-600 placeholder-gray-500 text-gray-900 dark:text-white dark:bg-slate-700 focus:outline-none focus:ring-primary focus:border-primary focus:z-10 sm:text-sm" />
          <input type="password" placeholder="Password" defaultValue="password" className="appearance-none rounded-none relative block w-full px-3 py-2 border border-gray-300 dark:border-slate-600 placeholder-gray-500 text-gray-900 dark:text-white dark:bg-slate-700 rounded-b-md focus:outline-none focus:ring-primary focus:border-primary focus:z-10 sm:text-sm" />
          
          <button 
            onClick={() => handleLogin(UserRole.USER)} 
            className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-primary hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary"
          >
            {type === 'LOGIN' ? 'Sign In' : 'Register'}
          </button>
           <button 
            onClick={() => handleLogin(UserRole.ADMIN)} 
            className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-primary bg-primary/10 hover:bg-primary/20"
          >
            Sign In as Admin (Faculty/Security)
          </button>
          
          <div className="text-center">
            <span 
              onClick={() => setView(type === 'LOGIN' ? 'REGISTER' : 'LOGIN')} 
              className="text-sm text-primary hover:text-primary/80 cursor-pointer"
            >
              {type === 'LOGIN' ? "New Student? Register" : "Already have an account? Login"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );

  const renderForm = (type: ItemStatus) => (
    <div className="max-w-2xl mx-auto py-10 px-4">
      <div className="bg-white dark:bg-slate-800 shadow-xl rounded-lg overflow-hidden">
        <div className="px-6 py-4 bg-primary text-white">
          <h2 className="text-xl font-bold">Report {type === ItemStatus.LOST ? 'Lost' : 'Found'} Item</h2>
          <p className="text-sm text-blue-100">Help the NMIT community by reporting details.</p>
        </div>
        <form onSubmit={(e) => handleAddItem(e, type)} className="p-6 space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Item Title</label>
            <input name="title" required type="text" placeholder="e.g. Blue Wallet, Casio Calculator, ID Card" className="mt-1 block w-full border border-gray-300 dark:border-slate-600 rounded-md shadow-sm p-2 dark:bg-slate-700 dark:text-white" />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Category</label>
              <select name="category" className="mt-1 block w-full border border-gray-300 dark:border-slate-600 rounded-md shadow-sm p-2 dark:bg-slate-700 dark:text-white">
                {Object.values(Category).map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Date {type === ItemStatus.LOST ? 'Lost' : 'Found'}</label>
              <input type="date" required className="mt-1 block w-full border border-gray-300 dark:border-slate-600 rounded-md shadow-sm p-2 dark:bg-slate-700 dark:text-white" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Campus Location</label>
            <input name="location" required type="text" placeholder="e.g. Canteen, Library 3rd Floor, LHC" className="mt-1 block w-full border border-gray-300 dark:border-slate-600 rounded-md shadow-sm p-2 dark:bg-slate-700 dark:text-white" />
          </div>

          <div>
             <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 flex justify-between">
               Description
               <span 
                className="text-xs text-primary cursor-pointer hover:underline"
                onClick={async () => {
                   const descEl = document.querySelector('textarea[name="description"]') as HTMLTextAreaElement;
                   const titleEl = document.querySelector('input[name="title"]') as HTMLInputElement;
                   if(titleEl.value) {
                     descEl.value = "Generating AI description...";
                     const text = await generateItemDescription(titleEl.value, type === ItemStatus.LOST ? 'LOST' : 'FOUND');
                     descEl.value = text;
                   } else {
                     alert("Enter a title first");
                   }
                }}
               >
                 ✨ AI Auto-Fill
               </span>
             </label>
             <textarea name="description" rows={4} placeholder="Describe color, brand, or specific marks." className="mt-1 block w-full border border-gray-300 dark:border-slate-600 rounded-md shadow-sm p-2 dark:bg-slate-700 dark:text-white"></textarea>
          </div>

          <div>
             <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Upload Photo</label>
             <div 
              className="mt-1 flex flex-col items-center justify-center px-6 pt-5 pb-6 border-2 border-gray-300 dark:border-slate-600 border-dashed rounded-md hover:border-primary/50 transition-colors bg-gray-50 dark:bg-slate-700/30 cursor-pointer"
              onDrop={(e) => {
                e.preventDefault();
                if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                  const event = new Event('change', { bubbles: true });
                  const input = document.getElementById('file-upload') as HTMLInputElement;
                  Object.defineProperty(input, 'files', {
                    value: e.dataTransfer.files,
                    writable: false,
                  });
                  handleImageChange({ target: input } as React.ChangeEvent<HTMLInputElement>, false);
                }
              }}
              onDragOver={(e) => e.preventDefault()}
             >
                {uploadPreview ? (
                  <div className="relative w-full">
                    <img src={uploadPreview} alt="Preview" className="h-48 object-contain rounded mx-auto" />
                    <button 
                      type="button" 
                      onClick={() => setUploadPreview(null)}
                      className="absolute top-2 right-2 bg-red-500 hover:bg-red-600 text-white rounded-full p-1 shadow-lg transition-colors"
                    >
                      <XCircle size={20} />
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3 text-center py-4">
                    <UploadCloud className="mx-auto h-12 w-12 text-gray-400" />
                    <div className="text-sm">
                      <label className="relative cursor-pointer font-medium text-primary hover:text-primary/80 focus-within:outline-none transition-colors">
                        <span>Click to upload</span>
                        <input id="file-upload" name="file-upload" type="file" className="sr-only" onChange={(e) => handleImageChange(e, false)} accept="image/*" />
                      </label>
                      <p className="text-gray-500 dark:text-gray-400">or drag and drop</p>
                    </div>
                    <p className="text-xs text-gray-500">PNG, JPG, GIF up to 5MB</p>
                  </div>
                )}
             </div>
          </div>

          <button type="submit" className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary">
            Submit Report
          </button>
        </form>
      </div>
    </div>
  );

  const renderItemDetails = () => {
    const item = items.find(i => i.id === currentItemId);
    
    if (!item) return <div>Item not found</div>;

    const isOwner = user?.id === item.postedBy;
    const itemClaims = claims.filter(c => c.itemId === item.id);
    const hasPendingClaim = claims.some(c => c.itemId === item.id && c.claimantId === user?.id && c.status === 'PENDING');

    // Fallback images based on category
    const getCategoryFallback = (category: string) => {
      const fallbacks: { [key: string]: string } = {
        'Electronics': 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80',
        'Pets': 'https://images.unsplash.com/photo-1574158622282-71440be06917?auto=format&fit=crop&w=600&q=80',
        'Documents': 'https://images.unsplash.com/photo-1584622181563-430f63602d4b?auto=format&fit=crop&w=600&q=80',
        'Clothing': 'https://images.unsplash.com/photo-1591195853828-11db59a44f6b?auto=format&fit=crop&w=600&q=80',
        'Accessories': 'https://images.unsplash.com/photo-1457987261519-cd4628902d4a?auto=format&fit=crop&w=600&q=80',
        'Other': 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=600&q=80'
      };
      return fallbacks[category] || 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=600&q=80';
    };

    const imageSource = itemImageError ? getCategoryFallback(item.category) : item.imageURL;

    return (
      <div className="max-w-6xl mx-auto py-10 px-4">
        <button onClick={() => setView('SEARCH')} className="mb-4 text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white flex items-center gap-1">
          &larr; Back to Search
        </button>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Column: Item Details */}
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl overflow-hidden h-fit">
            <div className="h-64 bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
              {itemImageError && (
                <div className="absolute inset-0 bg-gray-100 dark:bg-slate-700 flex items-center justify-center">
                  <div className="text-center">
                    <AlertCircle className="mx-auto text-gray-400 mb-2" size={32} />
                    <p className="text-sm text-gray-500">Image could not load</p>
                  </div>
                </div>
              )}
              <img 
                src={imageSource} 
                alt={item.title} 
                className="w-full h-full object-cover"
                onError={() => setItemImageError(true)}
              />
            </div>
            <div className="p-8 flex flex-col">
              <div className="flex justify-between items-start">
                 <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-primary/10 text-primary">
                   {item.category}
                 </span>
                 <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${item.status === 'LOST' ? 'bg-red-100 text-red-800' : (item.status === 'RETURNED' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800')}`}>
                   {item.status}
                 </span>
              </div>
              <h1 className="mt-4 text-3xl font-bold text-gray-900 dark:text-white">{item.title}</h1>
              
              <div className="mt-6 space-y-4 text-gray-600 dark:text-gray-300">
                <p className="text-lg">{item.description}</p>
                <div className="flex items-center">
                  <MapPin className="mr-2 text-gray-400" /> {item.location}
                </div>
                <div className="flex items-center">
                   <Calendar className="mr-2 text-gray-400" /> Reported on {item.date}
                </div>
                <div className="flex items-center">
                   <UserIcon className="mr-2 text-gray-400" /> Posted by {item.postedByName}
                </div>
              </div>

              <div className="mt-8 pt-6 border-t dark:border-slate-700 flex gap-3">
                 {user && !isOwner && (
                   <button 
                    onClick={() => openChat(item.postedByName)}
                    className="flex-1 flex justify-center items-center py-3 px-4 border border-gray-300 dark:border-slate-600 rounded-md shadow-sm text-sm font-medium text-gray-700 dark:text-gray-200 bg-white dark:bg-slate-700 hover:bg-gray-50 dark:hover:bg-slate-600"
                   >
                     <MessageCircle className="mr-2" size={18} />
                     Chat
                   </button>
                 )}
              </div>
            </div>
          </div>

          {/* Right Column: Verification/Claim System */}
          <div className="space-y-6">
            
            {/* 1. FINDER View: Manage Incoming Claims */}
            {isOwner && item.status === ItemStatus.FOUND && (
               <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl p-6 border-l-4 border-yellow-400">
                 <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center">
                   <ShieldCheck className="mr-2 text-yellow-500" /> Verification Requests
                 </h2>
                 {itemClaims.length === 0 ? (
                   <p className="text-gray-500 italic">No claims yet. Wait for the owner to contact you.</p>
                 ) : (
                   <div className="space-y-4">
                     {itemClaims.map(claim => (
                       <div key={claim.id} className="bg-gray-50 dark:bg-slate-700 p-4 rounded-lg border border-gray-200 dark:border-slate-600">
                          <div className="flex justify-between items-center mb-2">
                            <span className="font-bold text-primary">{claim.claimantName}</span>
                            <span className={`text-xs px-2 py-0.5 rounded ${claim.status === 'ACCEPTED' ? 'bg-green-100 text-green-800' : (claim.status === 'REJECTED' ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800')}`}>{claim.status}</span>
                          </div>
                          <div className="text-sm space-y-3 mb-4">
                            <div className="p-2 bg-white dark:bg-slate-800 rounded">
                              <p className="font-semibold text-xs text-gray-500 uppercase">Identify Marks / Color</p>
                              <p className="text-gray-800 dark:text-gray-200">{claim.answer1}</p>
                            </div>
                            <div className="p-2 bg-white dark:bg-slate-800 rounded">
                              <p className="font-semibold text-xs text-gray-500 uppercase">Secret Code / Contents</p>
                              <p className="text-gray-800 dark:text-gray-200">{claim.answer2}</p>
                            </div>
                            {claim.proofImage && (
                              <div>
                                <p className="font-semibold text-xs text-gray-500 uppercase mb-1">Uploaded Proof</p>
                                <img src={claim.proofImage} alt="Proof" className="h-24 rounded border border-gray-300" />
                              </div>
                            )}
                          </div>
                          {claim.status === 'PENDING' && (
                            <div className="flex gap-2">
                              <button onClick={() => handleVerifyClaim(claim.id, 'ACCEPT')} className="flex-1 bg-green-600 text-white text-sm py-2 rounded hover:bg-green-700">Accept & Return</button>
                              <button onClick={() => handleVerifyClaim(claim.id, 'REJECT')} className="flex-1 bg-red-500 text-white text-sm py-2 rounded hover:bg-red-600">Reject</button>
                            </div>
                          )}
                       </div>
                     ))}
                   </div>
                 )}
               </div>
            )}

            {/* 2. CLAIMANT View: Submit Claim Form */}
            {!isOwner && item.status === ItemStatus.FOUND && !hasPendingClaim && (
              <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl p-6 border-l-4 border-primary">
                 <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center">
                   <CheckCircle className="mr-2 text-primary" /> Is this your item?
                 </h2>
                 <p className="text-sm text-gray-500 mb-6">
                   To prevent false claims, please answer the security questions below. The founder will review your answers.
                 </p>
                 <form onSubmit={handleSubmitClaim} className="space-y-4">
                   <div>
                     <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">1. Unique Marks / Exact Color / Model</label>
                     <input name="answer1" required type="text" placeholder="e.g. Red scratch on bottom left, Nike Air Max 2021" className="mt-1 block w-full border border-gray-300 dark:border-slate-600 rounded-md p-2 dark:bg-slate-700 dark:text-white" />
                   </div>
                   <div>
                     <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">2. Secret Code / Specific Contents</label>
                     <input name="answer2" required type="text" placeholder="e.g. 500rs cash, my ID number 1NT20..." className="mt-1 block w-full border border-gray-300 dark:border-slate-600 rounded-md p-2 dark:bg-slate-700 dark:text-white" />
                   </div>
                   
                   <div>
                     <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">3. Upload Proof (Optional)</label>
                     <p className="text-xs text-gray-500 mb-2">Old photo, receipt, or ID match.</p>
                     <div 
                      className="mt-1 flex flex-col items-center justify-center px-6 pt-5 pb-6 border-2 border-gray-300 dark:border-slate-600 border-dashed rounded-md hover:border-primary/50 transition-colors bg-gray-50 dark:bg-slate-700/30"
                      onDrop={(e) => {
                        e.preventDefault();
                        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                          const event = new Event('change', { bubbles: true });
                          const input = document.querySelector('input[name="proof-upload"]') as HTMLInputElement;
                          Object.defineProperty(input, 'files', {
                            value: e.dataTransfer.files,
                            writable: false,
                          });
                          handleImageChange({ target: input } as React.ChangeEvent<HTMLInputElement>, true);
                        }
                      }}
                      onDragOver={(e) => e.preventDefault()}
                     >
                        {claimProofPreview ? (
                          <div className="relative w-full">
                            <img src={claimProofPreview} alt="Proof Preview" className="h-32 object-contain mx-auto" />
                             <button 
                              type="button" 
                              onClick={() => setClaimProofPreview(null)}
                              className="absolute top-0 right-2 bg-red-500 hover:bg-red-600 text-white rounded-full p-1 shadow-lg transition-colors"
                            >
                              <XCircle size={16} />
                            </button>
                          </div>
                        ) : (
                          <label className="cursor-pointer text-center w-full">
                            <UploadCloud className="mx-auto h-10 w-10 text-gray-400 mb-1" />
                            <span className="text-sm text-primary font-medium">Click to upload</span>
                            <p className="text-xs text-gray-500">or drag and drop</p>
                            <input name="proof-upload" type="file" className="hidden" onChange={(e) => handleImageChange(e, true)} accept="image/*" />
                          </label>
                        )}
                     </div>
                   </div>

                   <button type="submit" className="w-full bg-primary text-white py-3 rounded-md font-bold hover:bg-primary/90 transition">
                     Submit Verification Request
                   </button>
                 </form>
              </div>
            )}

            {/* 3. Pending Status View */}
            {hasPendingClaim && (
               <div className="bg-green-50 dark:bg-green-900/20 p-6 rounded-2xl border border-green-200 dark:border-green-800 text-center">
                 <CheckCircle className="mx-auto text-green-600 mb-2" size={40} />
                 <h3 className="text-lg font-bold text-green-800 dark:text-green-300">Verification Pending</h3>
                 <p className="text-sm text-green-700 dark:text-green-400 mt-2">
                   You have successfully submitted a verification request. Please wait for the finder to approve it.
                 </p>
               </div>
            )}

            {/* 4. Returned Status View */}
            {item.status === ItemStatus.RETURNED && (
              <div className="bg-blue-50 dark:bg-blue-900/20 p-6 rounded-2xl border border-blue-200 dark:border-blue-800 text-center">
                <ShieldCheck className="mx-auto text-blue-600 mb-2" size={40} />
                <h3 className="text-lg font-bold text-blue-800 dark:text-blue-300">Item Returned!</h3>
                <p className="text-sm text-blue-700 dark:text-blue-400 mt-2">
                  This item has been successfully verified and returned to its owner.
                </p>
              </div>
            )}

          </div>
        </div>
      </div>
    );
  };

  const renderSearch = () => {
    const filteredItems = items.filter(item => {
      const matchText = item.title.toLowerCase().includes(searchQuery.toLowerCase()) || item.description.toLowerCase().includes(searchQuery.toLowerCase());
      const matchCat = filterCategory === 'ALL' || item.category === filterCategory;
      const matchStatus = filterStatus === 'ALL' || item.status === filterStatus;
      return matchText && matchCat && matchStatus && item.status !== ItemStatus.PENDING;
    });

    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filter Bar */}
        <div className="bg-white dark:bg-slate-800 p-4 rounded-lg shadow mb-8 flex flex-col md:flex-row gap-4 items-center">
           <div className="relative flex-grow">
             <Search className="absolute left-3 top-3 text-gray-400" size={20} />
             <input 
              type="text" 
              placeholder="Search NMIT items (e.g. ID Card, Calculator, Umbrella)..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary dark:bg-slate-700 dark:text-white" 
             />
           </div>
           
           <select 
             value={filterCategory}
             onChange={(e) => setFilterCategory(e.target.value)}
             className="px-4 py-2 border border-gray-300 dark:border-slate-600 rounded-lg dark:bg-slate-700 dark:text-white"
           >
             <option value="ALL">All Categories</option>
             {Object.values(Category).map(c => <option key={c} value={c}>{c}</option>)}
           </select>

           <select 
             value={filterStatus}
             onChange={(e) => setFilterStatus(e.target.value)}
             className="px-4 py-2 border border-gray-300 dark:border-slate-600 rounded-lg dark:bg-slate-700 dark:text-white"
           >
             <option value="ALL">All Status</option>
             <option value={ItemStatus.LOST}>Lost</option>
             <option value={ItemStatus.FOUND}>Found</option>
           </select>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {filteredItems.map(item => (
            <ItemCard key={item.id} item={item} onViewDetails={(id) => { setCurrentItemId(id); setView('ITEM_DETAILS'); }} />
          ))}
          {filteredItems.length === 0 && (
            <div className="col-span-full text-center py-20 text-gray-500">
              No items found.
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderUserDashboard = () => {
    const myItems = items.filter(i => i.postedBy === user?.id);
    const myClaims = claims.filter(c => c.claimantId === user?.id);
    
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8 text-gray-900 dark:text-white">My Dashboard</h1>
        
        {/* AI Matches Section */}
        {aiMatches.length > 0 && (
          <div className="mb-10 bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-slate-800 dark:to-slate-800 border border-indigo-100 dark:border-slate-600 rounded-xl p-6">
            <h2 className="text-xl font-bold text-indigo-900 dark:text-indigo-300 mb-4 flex items-center">
              ✨ AI Suggested Matches for your Lost Items
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {aiMatches.map(item => (
                 <ItemCard key={item.id} item={item} onViewDetails={(id) => { setCurrentItemId(id); setView('ITEM_DETAILS'); }} />
              ))}
            </div>
          </div>
        )}

        {/* My Reports */}
        <div className="mb-10">
          <h2 className="text-xl font-semibold mb-4 text-gray-800 dark:text-gray-200">My Reports</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {myItems.map(item => (
              <ItemCard key={item.id} item={item} onViewDetails={(id) => { setCurrentItemId(id); setView('ITEM_DETAILS'); }} />
            ))}
            {myItems.length === 0 && <p className="text-gray-500">You haven't posted any items yet.</p>}
          </div>
        </div>

        {/* My Claims */}
        <div>
           <h2 className="text-xl font-semibold mb-4 text-gray-800 dark:text-gray-200">My Claim Requests</h2>
           <div className="space-y-4">
             {myClaims.length === 0 && <p className="text-gray-500">You haven't claimed any items yet.</p>}
             {myClaims.map(claim => {
               const item = items.find(i => i.id === claim.itemId);
               return (
                 <div key={claim.id} className="bg-white dark:bg-slate-800 p-4 rounded-lg shadow border border-gray-100 dark:border-slate-700 flex justify-between items-center">
                    <div>
                      <p className="font-bold">{item?.title || "Unknown Item"}</p>
                      <p className="text-sm text-gray-500">Status: <span className={`font-medium ${claim.status === 'ACCEPTED' ? 'text-green-600' : (claim.status === 'REJECTED' ? 'text-red-600' : 'text-yellow-600')}`}>{claim.status}</span></p>
                    </div>
                    <button onClick={() => { setCurrentItemId(claim.itemId); setView('ITEM_DETAILS'); }} className="text-primary text-sm hover:underline">View Item</button>
                 </div>
               );
             })}
           </div>
        </div>
      </div>
    );
  };

  const renderAdminDashboard = () => {
    const pendingItems = items.filter(i => i.status === ItemStatus.PENDING);
    const lostCount = items.filter(i => i.status === ItemStatus.LOST).length;
    const foundCount = items.filter(i => i.status === ItemStatus.FOUND).length;
    
    const chartData = [
      { name: 'Lost', value: lostCount },
      { name: 'Found', value: foundCount },
      { name: 'Returned', value: items.filter(i => i.status === ItemStatus.RETURNED).length },
    ];
    
    const COLORS = ['#ef4444', '#10b981', '#3b82f6'];

    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8 text-gray-900 dark:text-white">NMIT Admin Dashboard</h1>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
          {/* Charts */}
          <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border dark:border-slate-700">
             <h3 className="text-lg font-semibold mb-4 dark:text-white">Campus Item Statistics</h3>
             <div className="h-64">
               <ResponsiveContainer width="100%" height="100%">
                 <PieChart>
                    <Pie data={chartData} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                 </PieChart>
               </ResponsiveContainer>
             </div>
          </div>
          
           <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border dark:border-slate-700">
             <h3 className="text-lg font-semibold mb-4 dark:text-white">Weekly Activity (Main Block)</h3>
              <div className="h-64">
               <ResponsiveContainer width="100%" height="100%">
                 <BarChart data={[
                   {name: 'Mon', items: 4}, {name: 'Tue', items: 7}, {name: 'Wed', items: 3}, 
                   {name: 'Thu', items: 8}, {name: 'Fri', items: 5}, {name: 'Sat', items: 2}, {name: 'Sun', items: 1}
                 ]}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="items" fill="#4f46e5" />
                 </BarChart>
               </ResponsiveContainer>
             </div>
          </div>
        </div>

        <h2 className="text-xl font-semibold mb-4 text-gray-800 dark:text-gray-200">Pending Approvals ({pendingItems.length})</h2>
        <div className="space-y-4">
          {pendingItems.length === 0 && <p className="text-gray-500">No pending items to review.</p>}
          {pendingItems.map(item => {
            const getCategoryFallback = (category: string) => {
              const fallbacks: { [key: string]: string } = {
                'Electronics': 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80',
                'Pets': 'https://images.unsplash.com/photo-1574158622282-71440be06917?auto=format&fit=crop&w=600&q=80',
                'Documents': 'https://images.unsplash.com/photo-1584622181563-430f63602d4b?auto=format&fit=crop&w=600&q=80',
                'Clothing': 'https://images.unsplash.com/photo-1591195853828-11db59a44f6b?auto=format&fit=crop&w=600&q=80',
                'Accessories': 'https://images.unsplash.com/photo-1457987261519-cd4628902d4a?auto=format&fit=crop&w=600&q=80',
                'Other': 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=600&q=80'
              };
              return fallbacks[category] || 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=600&q=80';
            };
            const imageSource = adminImageErrors[item.id] ? getCategoryFallback(item.category) : item.imageURL;
            return (
            <div key={item.id} className="bg-white dark:bg-slate-800 p-4 rounded-lg shadow flex flex-col md:flex-row justify-between items-center gap-4 border border-gray-100 dark:border-slate-700">
              <div className="flex items-center space-x-4">
                 <img 
                   src={imageSource} 
                   alt={item.title} 
                   className="w-16 h-16 object-cover rounded-md bg-gray-200 dark:bg-gray-700"
                   onError={() => setAdminImageErrors({ ...adminImageErrors, [item.id]: true })}
                 />
                 <div>
                   <h3 className="font-bold text-gray-900 dark:text-white">{item.title}</h3>
                   <p className="text-sm text-gray-500">{item.description}</p>
                   <p className="text-xs text-gray-400 mt-1">Posted by: {item.postedByName} • {item.date}</p>
                 </div>
              </div>
              <div className="flex space-x-2">
                 <button onClick={() => handleAdminAction(item.id, 'APPROVE')} className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600 transition">Approve</button>
                 <button onClick={() => handleAdminAction(item.id, 'REJECT')} className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600 transition">Reject</button>
              </div>
            </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-900 transition-colors duration-200">
      <Navbar 
        user={user} 
        setView={setView} 
        darkMode={darkMode} 
        toggleTheme={() => setDarkMode(!darkMode)}
        onLogout={handleLogout}
        currentView={view}
      />
      
      <main>
        {view === 'HOME' && renderHome()}
        {(view === 'LOGIN' || view === 'REGISTER') && renderAuth(view)}
        {view === 'USER_DASHBOARD' && renderUserDashboard()}
        {view === 'ADMIN_DASHBOARD' && renderAdminDashboard()}
        {(view === 'POST_LOST' || view === 'POST_FOUND') && renderForm(view === 'POST_LOST' ? ItemStatus.LOST : ItemStatus.FOUND)}
        {view === 'SEARCH' && renderSearch()}
        {view === 'ITEM_DETAILS' && renderItemDetails()}
        {view === 'PROFILE' && (
          <div className="flex items-center justify-center h-[80vh]">
            <div className="text-center">
              <img src={user?.avatar || "https://picsum.photos/200"} className="w-32 h-32 rounded-full mx-auto mb-4" />
              <h2 className="text-2xl font-bold">{user?.name}</h2>
              <p className="text-gray-500">{user?.email}</p>
              <p className="mt-4 text-primary">NMIT Profile Management (Coming Soon)</p>
            </div>
          </div>
        )}
      </main>

      <ChatWindow 
        currentUser={user || MOCK_USERS[0]} 
        recipientName={chatRecipient} 
        isOpen={chatOpen} 
        onClose={() => setChatOpen(false)} 
      />
      
      <footer className="bg-white dark:bg-slate-800 border-t dark:border-slate-700 py-8 mt-12">
        <div className="max-w-7xl mx-auto px-4 text-center text-gray-500 dark:text-gray-400 text-sm">
          <p>&copy; 2023 Nitte Meenakshi Institute of Technology. All rights reserved.</p>
          <p className="mt-2">Developed for NMIT Student Welfare.</p>
        </div>
      </footer>
    </div>
  );
}

export default App;
