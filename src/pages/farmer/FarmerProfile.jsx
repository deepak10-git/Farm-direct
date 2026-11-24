import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import {
  User,
  ShieldCheck,
  MapPin,
  Phone,
  Calendar,
  Sparkles,
  Save,
  CheckCircle2
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function FarmerProfile() {
  const { user } = useAuth();

  const [name, setName] = useState(user?.name || 'Ramesh Gowda');
  const [farmName, setFarmName] = useState(user?.farmName || 'Gowda Organic Farms');
  const [phone, setPhone] = useState(user?.phone || '9876543210');
  const [location, setLocation] = useState(user?.location || 'Mandya, Karnataka');
  const [experienceYears, setExperienceYears] = useState(user?.experienceYears || 18);
  const [bio, setBio] = useState(
    user?.bio ||
      'Passionate 3rd-generation farmer cultivating tomatoes, sugarcane, and ragi with organic natural compost practices.'
  );

  const handleSave = (e) => {
    e.preventDefault();
    const updated = {
      ...user,
      name,
      farmName,
      phone,
      location,
      experienceYears: Number(experienceYears),
      bio
    };
    localStorage.setItem('farmdirect_user', JSON.stringify(updated));
    toast.success('Farm profile updated successfully!');
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-farm-dark">
          Farmer & Farmstead Profile
        </h1>
        <p className="text-xs sm:text-sm text-farm-muted mt-0.5">
          Information displayed to prospective buyers discovering your harvest listings.
        </p>
      </div>

      <form onSubmit={handleSave} className="bg-white rounded-3xl border border-farm-border p-6 sm:p-8 shadow-farm-sm space-y-6">
        
        {/* Profile Card Header */}
        <div className="flex flex-col sm:flex-row items-center gap-5 pb-6 border-b border-farm-border">
          <img
            src={user?.avatar || 'https://images.unsplash.com/photo-1544717302-de2939b7ef71?auto=format&fit=crop&w=200&q=80'}
            alt=""
            className="w-20 h-20 rounded-2xl object-cover border-2 border-primary-200"
          />
          <div className="text-center sm:text-left space-y-1">
            <div className="flex items-center justify-center sm:justify-start gap-2">
              <h2 className="text-lg font-bold text-farm-dark">{name}</h2>
              <span className="text-xs font-bold text-emerald-800 bg-emerald-100/80 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" /> APMC Verified
              </span>
            </div>
            <p className="text-xs text-farm-muted">{farmName} • {location}</p>
            <span className="text-[11px] text-primary-800 font-bold block">
              ⭐ 4.8 Rating (34 Buyer Reviews)
            </span>
          </div>
        </div>

        {/* Inputs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-bold text-farm-dark block mb-1">
              Farmer Full Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2.5 bg-farm-bg border border-farm-border rounded-xl text-xs font-semibold text-farm-dark focus:ring-2 focus:ring-primary-700 outline-none"
              required
            />
          </div>

          <div>
            <label className="text-xs font-bold text-farm-dark block mb-1">
              Farm / Estate Name
            </label>
            <input
              type="text"
              value={farmName}
              onChange={(e) => setFarmName(e.target.value)}
              className="w-full px-3 py-2.5 bg-farm-bg border border-farm-border rounded-xl text-xs font-semibold text-farm-dark focus:ring-2 focus:ring-primary-700 outline-none"
              required
            />
          </div>

          <div>
            <label className="text-xs font-bold text-farm-dark block mb-1">
              Contact Mobile Number
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-3 py-2.5 bg-farm-bg border border-farm-border rounded-xl text-xs font-semibold text-farm-dark focus:ring-2 focus:ring-primary-700 outline-none"
              required
            />
          </div>

          <div>
            <label className="text-xs font-bold text-farm-dark block mb-1">
              Location & District
            </label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full px-3 py-2.5 bg-farm-bg border border-farm-border rounded-xl text-xs font-semibold text-farm-dark focus:ring-2 focus:ring-primary-700 outline-none"
              required
            />
          </div>

          <div>
            <label className="text-xs font-bold text-farm-dark block mb-1">
              Years of Cultivation Experience
            </label>
            <input
              type="number"
              value={experienceYears}
              onChange={(e) => setExperienceYears(e.target.value)}
              className="w-full px-3 py-2.5 bg-farm-bg border border-farm-border rounded-xl text-xs font-semibold text-farm-dark focus:ring-2 focus:ring-primary-700 outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="text-xs font-bold text-farm-dark block mb-1">
              Farm Story & Philosophy
            </label>
            <textarea
              rows="4"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full p-3 bg-farm-bg border border-farm-border rounded-xl text-xs text-farm-dark focus:ring-2 focus:ring-primary-700 outline-none"
            />
          </div>
        </div>

        <div className="pt-4 border-t border-farm-border flex justify-end">
          <button
            type="submit"
            className="px-6 py-2.5 bg-primary-800 hover:bg-primary-900 text-white font-bold text-xs rounded-xl shadow-sm transition-colors flex items-center gap-1.5"
          >
            <Save className="w-4 h-4 text-secondary" />
            <span>Save Profile</span>
          </button>
        </div>

      </form>

    </div>
  );
}
