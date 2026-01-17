
import React, { useState, useEffect } from 'react';
import { 
  Save, 
  Clock, 
  DollarSign, 
  Building,
  Info,
  CheckCircle,
  TrendingUp,
  Plus, 
  Trash2,
  Calendar,
  Zap,
  RotateCcw,
  Star,
  Layout,
  Image as ImageIcon,
  MessageSquare,
  Lock,
  User,
  ShieldAlert
} from 'lucide-react';
import { getSettings, saveSettings, getAdminProfile, saveAdminProfile } from '../store';
import { TurfSettings, CustomSlot, SpecialDay, Amenity, FAQItem, StatItem, AdminProfile } from '../types';

const AdminSettings = () => {
  const [settings, setSettings] = useState<TurfSettings>(getSettings());
  const [adminProfile, setAdminProfile] = useState<AdminProfile>(getAdminProfile());
  const [status, setStatus] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [activeTab, setActiveTab] = useState<'GENERAL' | 'HOME' | 'SLOTS' | 'ACCOUNT'>('GENERAL');
  
  // Local form states for dynamic lists
  const [newSlot, setNewSlot] = useState({ startTime: '', endTime: '', basePrice: 1000 });
  const [newSpecialDay, setNewSpecialDay] = useState({ date: '', multiplier: 1.5 });
  const [newGalleryUrl, setNewGalleryUrl] = useState('');

  const handleSave = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setStatus('saving');
    setTimeout(() => {
      saveSettings(settings);
      saveAdminProfile(adminProfile);
      setStatus('saved');
      setTimeout(() => setStatus('idle'), 3000);
    }, 1000);
  };

  const updateHomeContent = (field: string, value: any) => {
    setSettings({
      ...settings,
      homeContent: {
        ...settings.homeContent,
        [field]: value
      }
    });
  };

  const addGalleryImage = () => {
    if (!newGalleryUrl) return;
    updateHomeContent('pricingGallery', [...settings.homeContent.pricingGallery, newGalleryUrl]);
    setNewGalleryUrl('');
  };

  const removeGalleryImage = (idx: number) => {
    const newGallery = [...settings.homeContent.pricingGallery];
    newGallery.splice(idx, 1);
    updateHomeContent('pricingGallery', newGallery);
  };

  const addAmenity = () => {
    const newAmenity: Amenity = {
      id: Math.random().toString(36).substr(2, 9),
      icon: 'Zap',
      title: 'New Amenity',
      desc: 'Description goes here'
    };
    updateHomeContent('amenities', [...settings.homeContent.amenities, newAmenity]);
  };

  const addStat = () => {
    const newStat: StatItem = {
      id: Math.random().toString(36).substr(2, 9),
      label: 'Stat Name',
      value: '100'
    };
    updateHomeContent('stats', [...settings.homeContent.stats, newStat]);
  };

  const addFAQ = () => {
    const newFaq: FAQItem = {
      id: Math.random().toString(36).substr(2, 9),
      question: 'Enter Question',
      answer: 'Enter Answer'
    };
    updateHomeContent('faqs', [...settings.homeContent.faqs, newFaq]);
  };

  const addSlot = () => {
    if (!newSlot.startTime || !newSlot.endTime) return;
    const slotToAdd: CustomSlot = {
      id: Math.random().toString(36).substr(2, 9),
      startTime: newSlot.startTime,
      endTime: newSlot.endTime,
      basePrice: newSlot.basePrice
    };
    setSettings({ ...settings, customSlots: [...settings.customSlots, slotToAdd] });
    setNewSlot({ startTime: '', endTime: '', basePrice: 1000 });
  };

  const removeSlot = (id: string) => {
    setSettings({ ...settings, customSlots: settings.customSlots.filter(s => s.id !== id) });
  };

  const generateFullDaySlots = () => {
    if (!window.confirm("This will clear all current slots and generate hourly slots from 06:00 to 23:00. Continue?")) return;
    const slots: CustomSlot[] = [];
    for (let h = 6; h < 23; h++) {
      slots.push({
        id: Math.random().toString(36).substr(2, 9),
        startTime: `${h.toString().padStart(2, '0')}:00`,
        endTime: `${(h + 1).toString().padStart(2, '0')}:00`,
        basePrice: 1000
      });
    }
    setSettings({ ...settings, customSlots: slots });
  };

  const addSpecialDay = () => {
    if (!newSpecialDay.date || newSpecialDay.multiplier <= 0) return;
    const dayToAdd: SpecialDay = {
      id: Math.random().toString(36).substr(2, 9),
      date: newSpecialDay.date,
      multiplier: newSpecialDay.multiplier
    };
    setSettings({ ...settings, specialDays: [...settings.specialDays, dayToAdd] });
    setNewSpecialDay({ date: '', multiplier: 1.5 });
  };

  const removeSpecialDay = (id: string) => {
    setSettings({ ...settings, specialDays: settings.specialDays.filter(d => d.id !== id) });
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-20">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-black text-gray-900">Turf Customization</h1>
          <p className="text-gray-500">Manage everything from pricing rules to website content.</p>
        </div>
        <button 
          onClick={() => handleSave()}
          disabled={status === 'saving'}
          className="bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-3 rounded-xl font-bold shadow-lg shadow-emerald-100 transition-all flex items-center gap-3 disabled:opacity-50"
        >
          {status === 'saving' ? 'Saving...' : status === 'saved' ? <><CheckCircle size={20} /> Saved</> : <><Save size={20} /> Save Changes</>}
        </button>
      </div>

      {/* Tab Switcher */}
      <div className="flex gap-2 border-b border-gray-200">
        <button 
          onClick={() => setActiveTab('GENERAL')}
          className={`px-6 py-4 text-sm font-bold border-b-2 transition-all ${activeTab === 'GENERAL' ? 'border-emerald-600 text-emerald-600' : 'border-transparent text-gray-400 hover:text-gray-600'}`}
        >
          General & Rules
        </button>
        <button 
          onClick={() => setActiveTab('HOME')}
          className={`px-6 py-4 text-sm font-bold border-b-2 transition-all ${activeTab === 'HOME' ? 'border-emerald-600 text-emerald-600' : 'border-transparent text-gray-400 hover:text-gray-600'}`}
        >
          Home Page Content
        </button>
        <button 
          onClick={() => setActiveTab('SLOTS')}
          className={`px-6 py-4 text-sm font-bold border-b-2 transition-all ${activeTab === 'SLOTS' ? 'border-emerald-600 text-emerald-600' : 'border-transparent text-gray-400 hover:text-gray-600'}`}
        >
          Hourly Slots
        </button>
        <button 
          onClick={() => setActiveTab('ACCOUNT')}
          className={`px-6 py-4 text-sm font-bold border-b-2 transition-all ${activeTab === 'ACCOUNT' ? 'border-emerald-600 text-emerald-600' : 'border-transparent text-gray-400 hover:text-gray-600'}`}
        >
          Account Security
        </button>
      </div>

      <div className="mt-8">
        {activeTab === 'GENERAL' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="space-y-8">
              {/* Identity Info */}
              <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 space-y-6">
                <h3 className="text-lg font-bold flex items-center gap-2">
                  <Building size={20} className="text-emerald-500" /> Identity Info
                </h3>
                <div className="grid grid-cols-1 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase text-gray-400">Turf Name</label>
                    <input 
                      type="text" 
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-emerald-500 outline-none"
                      value={settings.name}
                      onChange={e => setSettings({...settings, name: e.target.value})}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase text-gray-400">Full Address</label>
                    <input 
                      type="text" 
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-emerald-500 outline-none"
                      value={settings.location}
                      onChange={e => setSettings({...settings, location: e.target.value})}
                    />
                  </div>
                </div>
              </div>

              {/* Special Day Rates Manager */}
              <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 space-y-6">
                <h3 className="text-lg font-bold flex items-center gap-2 text-amber-600">
                  <Calendar size={20} /> Special Day Rates
                </h3>
                <p className="text-xs text-gray-500 font-medium leading-relaxed">
                  Set specific rates for holidays or events. These override standard weekend multipliers.
                </p>
                
                <div className="space-y-3">
                  {settings.specialDays.map((sd) => (
                    <div key={sd.id} className="flex items-center justify-between p-3 bg-amber-50 rounded-xl border border-amber-100">
                      <div className="flex items-center gap-4">
                        <div className="text-xs font-black text-amber-700">{sd.date}</div>
                        <div className="text-xs font-bold text-amber-900 bg-amber-200 px-2 py-0.5 rounded">x{sd.multiplier} Rate</div>
                      </div>
                      <button 
                        onClick={() => removeSpecialDay(sd.id)}
                        className="text-amber-400 hover:text-red-500 transition-colors"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="pt-4 border-t border-gray-50 grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-2">
                    <input 
                      type="date" 
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2 text-sm outline-none"
                      value={newSpecialDay.date}
                      onChange={e => setNewSpecialDay({...newSpecialDay, date: e.target.value})}
                    />
                  </div>
                  <div className="flex gap-2">
                    <input 
                      type="number" 
                      step="0.1"
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2 text-sm outline-none"
                      placeholder="Mul"
                      value={newSpecialDay.multiplier}
                      onChange={e => setNewSpecialDay({...newSpecialDay, multiplier: parseFloat(e.target.value)})}
                    />
                    <button 
                      onClick={addSpecialDay}
                      className="bg-amber-600 text-white p-2 rounded-xl"
                    >
                      <Plus size={18} />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-8">
              {/* Rules: Weekend Multiplier */}
              <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 space-y-6">
                <h3 className="text-lg font-bold flex items-center gap-2 text-indigo-600">
                  <Zap size={20} /> Weekend Multiplier
                </h3>
                <div className="space-y-4">
                  <p className="text-xs text-gray-500 font-medium">
                    Prices will automatically increase on <b>Fridays</b> only by this multiplier.
                  </p>
                  <div className="flex items-center gap-3">
                    <input 
                      type="number" 
                      step="0.1"
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-emerald-500 outline-none font-bold"
                      value={settings.fridayMultiplier}
                      onChange={e => setSettings({...settings, fridayMultiplier: parseFloat(e.target.value)})}
                    />
                    <span className="text-xs text-gray-400 font-bold whitespace-nowrap">x Base Price</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'HOME' && (
          <div className="space-y-10">
            {/* Hero Section Management */}
            <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100 space-y-8">
              <h3 className="text-xl font-bold flex items-center gap-2">
                <Layout size={24} className="text-emerald-500" /> Hero Section
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-xs font-black uppercase text-gray-400">Hero Badge Text</label>
                  <input 
                    type="text" 
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none"
                    value={settings.homeContent.heroBadge}
                    onChange={e => updateHomeContent('heroBadge', e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-black uppercase text-gray-400">Hero Image URL</label>
                  <input 
                    type="text" 
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none"
                    value={settings.homeContent.heroImageUrl}
                    onChange={e => updateHomeContent('heroImageUrl', e.target.value)}
                  />
                </div>
                <div className="md:col-span-2 space-y-2">
                  <label className="text-xs font-black uppercase text-gray-400">Main Title (Hero)</label>
                  <input 
                    type="text" 
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none font-bold text-lg"
                    value={settings.homeContent.heroTitle}
                    onChange={e => updateHomeContent('heroTitle', e.target.value)}
                  />
                </div>
                <div className="md:col-span-2 space-y-2">
                  <label className="text-xs font-black uppercase text-gray-400">Hero Subtitle</label>
                  <textarea 
                    rows={2}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none resize-none"
                    value={settings.homeContent.heroSubtitle}
                    onChange={e => updateHomeContent('heroSubtitle', e.target.value)}
                  />
                </div>
              </div>
            </div>

            {/* Stats Management */}
            <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100 space-y-8">
              <div className="flex justify-between items-center">
                <h3 className="text-xl font-bold flex items-center gap-2">
                  <TrendingUp size={24} className="text-emerald-500" /> Stats Banner
                </h3>
                <button onClick={addStat} className="text-emerald-600 font-bold text-xs flex items-center gap-1">
                  <Plus size={14} /> Add Stat
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {settings.homeContent.stats.map((stat, idx) => (
                  <div key={stat.id} className="p-4 bg-gray-50 rounded-2xl border border-gray-100 relative group">
                    <button 
                      onClick={() => {
                        const newStats = [...settings.homeContent.stats];
                        newStats.splice(idx, 1);
                        updateHomeContent('stats', newStats);
                      }}
                      className="absolute top-2 right-2 text-red-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"
                    >
                      <Trash2 size={14} />
                    </button>
                    <input 
                      className="w-full bg-transparent font-black text-xl mb-1 text-center outline-none"
                      value={stat.value}
                      onChange={e => {
                        const newStats = [...settings.homeContent.stats];
                        newStats[idx].value = e.target.value;
                        updateHomeContent('stats', newStats);
                      }}
                    />
                    <input 
                      className="w-full bg-transparent text-[10px] font-black uppercase text-gray-400 text-center outline-none"
                      value={stat.label}
                      onChange={e => {
                        const newStats = [...settings.homeContent.stats];
                        newStats[idx].label = e.target.value;
                        updateHomeContent('stats', newStats);
                      }}
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Amenities Management */}
            <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100 space-y-8">
              <div className="flex justify-between items-center">
                <h3 className="text-xl font-bold flex items-center gap-2">
                  <Zap size={24} className="text-emerald-500" /> World-Class Experience (Amenities)
                </h3>
                <button onClick={addAmenity} className="text-emerald-600 font-bold text-xs flex items-center gap-1">
                  <Plus size={14} /> Add Amenity
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {settings.homeContent.amenities.map((item, idx) => (
                  <div key={item.id} className="p-6 bg-gray-50 rounded-2xl border border-gray-100 space-y-4">
                    <div className="flex justify-between items-start">
                      <select 
                        className="bg-white border border-gray-200 rounded-lg text-xs p-1"
                        value={item.icon}
                        onChange={e => {
                          const newAm = [...settings.homeContent.amenities];
                          newAm[idx].icon = e.target.value;
                          updateHomeContent('amenities', newAm);
                        }}
                      >
                        {['Zap', 'ShieldCheck', 'Users', 'Coffee', 'Wind', 'Trophy', 'Star', 'MessageSquare'].map(i => (
                          <option key={i} value={i}>{i}</option>
                        ))}
                      </select>
                      <button 
                         onClick={() => {
                          const newAm = [...settings.homeContent.amenities];
                          newAm.splice(idx, 1);
                          updateHomeContent('amenities', newAm);
                        }}
                        className="text-red-300 hover:text-red-500"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                    <input 
                      className="w-full bg-transparent font-bold outline-none"
                      value={item.title}
                      onChange={e => {
                        const newAm = [...settings.homeContent.amenities];
                        newAm[idx].title = e.target.value;
                        updateHomeContent('amenities', newAm);
                      }}
                    />
                    <textarea 
                      rows={2}
                      className="w-full bg-transparent text-sm text-gray-500 outline-none resize-none"
                      value={item.desc}
                      onChange={e => {
                        const newAm = [...settings.homeContent.amenities];
                        newAm[idx].desc = e.target.value;
                        updateHomeContent('amenities', newAm);
                      }}
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Pricing Section & Gallery */}
            <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100 space-y-8">
              <h3 className="text-xl font-bold flex items-center gap-2">
                <ImageIcon size={24} className="text-emerald-500" /> Pricing Section & Gallery
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 <div className="space-y-4">
                    <div className="space-y-2">
                      <label className="text-xs font-black uppercase text-gray-400">Section Title</label>
                      <input 
                        className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none font-bold"
                        value={settings.homeContent.pricingTitle}
                        onChange={e => updateHomeContent('pricingTitle', e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-black uppercase text-gray-400">Description</label>
                      <textarea 
                        rows={3}
                        className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none resize-none text-sm"
                        value={settings.homeContent.pricingDesc}
                        onChange={e => updateHomeContent('pricingDesc', e.target.value)}
                      />
                    </div>
                 </div>

                 <div className="space-y-4">
                    <label className="text-xs font-black uppercase text-gray-400">Gallery URLs</label>
                    <div className="flex gap-2">
                      <input 
                        type="text" 
                        placeholder="Paste Image URL"
                        className="flex-1 bg-gray-50 border border-gray-200 rounded-xl px-4 py-2 text-sm outline-none"
                        value={newGalleryUrl}
                        onChange={e => setNewGalleryUrl(e.target.value)}
                      />
                      <button 
                        onClick={addGalleryImage}
                        className="bg-emerald-600 text-white px-4 py-2 rounded-xl text-xs font-bold"
                      >
                        Add
                      </button>
                    </div>
                    <div className="grid grid-cols-3 gap-3 max-h-[200px] overflow-y-auto pr-2">
                      {settings.homeContent.pricingGallery.map((url, idx) => (
                        <div key={idx} className="relative aspect-square group">
                           <img src={url} className="w-full h-full object-cover rounded-xl border border-gray-100" alt="Preview" />
                           <button 
                            onClick={() => removeGalleryImage(idx)}
                            className="absolute top-1 right-1 bg-red-600 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-all"
                           >
                              <Trash2 size={12} />
                           </button>
                        </div>
                      ))}
                    </div>
                 </div>
              </div>
            </div>

            {/* FAQ Management */}
            <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100 space-y-8">
              <div className="flex justify-between items-center">
                <h3 className="text-xl font-bold flex items-center gap-2">
                  <MessageSquare size={24} className="text-emerald-500" /> FAQ Management
                </h3>
                <button onClick={addFAQ} className="text-emerald-600 font-bold text-xs flex items-center gap-1">
                  <Plus size={14} /> Add FAQ Item
                </button>
              </div>
              <div className="space-y-4">
                {settings.homeContent.faqs.map((faq, idx) => (
                  <div key={faq.id} className="p-6 bg-gray-50 rounded-2xl border border-gray-100 relative group space-y-3">
                    <button 
                      onClick={() => {
                        const newFaqs = [...settings.homeContent.faqs];
                        newFaqs.splice(idx, 1);
                        updateHomeContent('faqs', newFaqs);
                      }}
                      className="absolute top-4 right-4 text-red-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"
                    >
                      <Trash2 size={18} />
                    </button>
                    <input 
                      className="w-full bg-white border border-gray-200 rounded-lg px-4 py-2 font-bold text-sm outline-none"
                      value={faq.question}
                      placeholder="Question"
                      onChange={e => {
                        const newFaqs = [...settings.homeContent.faqs];
                        newFaqs[idx].question = e.target.value;
                        updateHomeContent('faqs', newFaqs);
                      }}
                    />
                    <textarea 
                      rows={2}
                      className="w-full bg-white border border-gray-200 rounded-lg px-4 py-2 text-sm text-gray-500 outline-none resize-none"
                      value={faq.answer}
                      placeholder="Answer"
                      onChange={e => {
                        const newFaqs = [...settings.homeContent.faqs];
                        newFaqs[idx].answer = e.target.value;
                        updateHomeContent('faqs', newFaqs);
                      }}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'SLOTS' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            <div className="lg:col-span-2 space-y-8">
              <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100 space-y-8">
                <div className="flex justify-between items-center pb-6 border-b border-gray-50">
                  <h3 className="text-xl font-bold flex items-center gap-2 text-gray-900">
                    <Clock size={24} className="text-emerald-500" /> Hourly Base Rates
                  </h3>
                  <button onClick={generateFullDaySlots} className="text-[10px] font-black text-emerald-600 uppercase tracking-widest bg-emerald-50 px-3 py-1.5 rounded-full flex items-center gap-1.5 hover:bg-emerald-100 transition-colors">
                    <RotateCcw size={12} /> Reset to Standard
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {settings.customSlots.sort((a,b) => a.startTime.localeCompare(b.startTime)).map((slot) => (
                    <div key={slot.id} className="flex items-center gap-4 bg-gray-50 p-4 rounded-2xl group hover:bg-white hover:shadow-lg border border-transparent hover:border-emerald-100 transition-all">
                      <div className="flex items-center gap-4 flex-1">
                        <div className="bg-white p-2.5 rounded-xl border border-gray-100 text-gray-500 font-black text-xs">
                          {slot.startTime}
                        </div>
                        <div className="bg-white p-2.5 rounded-xl border border-gray-100 text-gray-500 font-black text-xs">
                          {slot.endTime}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="relative">
                          <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] font-bold text-gray-400">$</span>
                          <input 
                            type="number"
                            className="w-20 bg-white border border-gray-200 rounded-xl pl-5 pr-2 py-2 text-sm font-bold focus:ring-1 focus:ring-emerald-500 outline-none"
                            value={slot.basePrice}
                            onChange={(e) => {
                              const newSlots = settings.customSlots.map(s => s.id === slot.id ? { ...s, basePrice: parseInt(e.target.value) } : s);
                              setSettings({...settings, customSlots: newSlots});
                            }}
                          />
                        </div>
                        <button onClick={() => removeSlot(slot.id)} className="p-2 text-gray-300 hover:text-red-500">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="lg:col-span-1">
              <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100 space-y-6 sticky top-24">
                <h4 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                  <Plus className="text-emerald-500" size={20} /> New Slot
                </h4>
                <div className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase text-gray-400">Start Time</label>
                    <input 
                      type="time" 
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm font-bold outline-none"
                      value={newSlot.startTime}
                      onChange={(e) => setNewSlot({...newSlot, startTime: e.target.value})}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase text-gray-400">End Time</label>
                    <input 
                      type="time" 
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm font-bold outline-none"
                      value={newSlot.endTime}
                      onChange={(e) => setNewSlot({...newSlot, endTime: e.target.value})}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase text-gray-400">Base Price ($)</label>
                    <input 
                      type="number" 
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm font-bold outline-none"
                      placeholder="Price"
                      value={newSlot.basePrice}
                      onChange={(e) => setNewSlot({...newSlot, basePrice: parseInt(e.target.value)})}
                    />
                  </div>
                  <button 
                    onClick={addSlot}
                    className="w-full bg-gray-900 text-white p-4 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-gray-800 transition-all shadow-lg mt-4"
                  >
                    <Plus size={20} /> Create Slot
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'ACCOUNT' && (
          <div className="max-w-2xl mx-auto space-y-8 animate-in slide-in-from-bottom duration-300">
            <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100 space-y-8">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-emerald-100 rounded-2xl flex items-center justify-center text-emerald-600">
                  <ShieldAlert size={32} />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-900">Account Security</h3>
                  <p className="text-sm text-gray-500">Update your login credentials and display name.</p>
                </div>
              </div>

              <div className="space-y-6">
                <div className="space-y-4">
                  <h4 className="text-xs font-black uppercase text-gray-400 tracking-widest border-b border-gray-50 pb-2">Public Profile</h4>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-gray-700 flex items-center gap-2">
                      <User size={16} /> Display Name
                    </label>
                    <input 
                      type="text" 
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-emerald-500 outline-none"
                      placeholder="Super Admin"
                      value={adminProfile.name}
                      onChange={e => setAdminProfile({...adminProfile, name: e.target.value})}
                    />
                  </div>
                </div>

                <div className="space-y-4 pt-4">
                  <h4 className="text-xs font-black uppercase text-gray-400 tracking-widest border-b border-gray-50 pb-2">Login Credentials</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-gray-700 flex items-center gap-2">
                        <Layout size={16} /> Username
                      </label>
                      <input 
                        type="text" 
                        className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-emerald-500 outline-none"
                        placeholder="admin"
                        value={adminProfile.username}
                        onChange={e => setAdminProfile({...adminProfile, username: e.target.value})}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-gray-700 flex items-center gap-2">
                        <Lock size={16} /> Password
                      </label>
                      <input 
                        type="password" 
                        className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-emerald-500 outline-none"
                        placeholder="••••••••"
                        value={adminProfile.password}
                        onChange={e => setAdminProfile({...adminProfile, password: e.target.value})}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-4 bg-amber-50 rounded-2xl flex items-start gap-3">
                <Info size={18} className="text-amber-600 shrink-0 mt-0.5" />
                <p className="text-xs text-amber-700 leading-relaxed">
                  <b>Warning:</b> Changing your credentials will apply immediately. The next time you log in, you must use these new details. Make sure to remember them!
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminSettings;
