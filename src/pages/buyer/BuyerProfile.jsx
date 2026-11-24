import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import {
  User,
  Building2,
  Phone,
  MapPin,
  FileText,
  Save,
  CheckCircle2
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function BuyerProfile() {
  const { user } = useAuth();

  const [name, setName] = useState(user?.name || 'Priya Sharma');
  const [companyName, setCompanyName] = useState(user?.companyName || 'Priya Fresh Foods Ltd');
  const [businessType, setBusinessType] = useState(user?.businessType || 'Food Processor & Retail Chain');
  const [phone, setPhone] = useState(user?.phone || '9123456780');
  const [location, setLocation] = useState(user?.location || 'Bengaluru, Karnataka');
  const [deliveryAddress, setDeliveryAddress] = useState(
    user?.deliveryAddress || 'Warehouse 4B, APMC Yard Road, Yeshwanthpur, Bengaluru 560022'
  );
  const [gstin, setGstin] = useState(user?.gstin || '29AABCU9603R1ZM');

  const handleSave = (e) => {
    e.preventDefault();
    const updated = {
      ...user,
      name,
      companyName,
      businessType,
      phone,
      location,
      deliveryAddress,
      gstin
    };
    localStorage.setItem('farmdirect_user', JSON.stringify(updated));
    toast.success('Buyer enterprise profile updated!');
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-farm-dark">
          Buyer Enterprise Profile
        </h1>
        <p className="text-xs sm:text-sm text-farm-muted mt-0.5">
          Delivery logistics addresses and business credentials used for invoicing.
        </p>
      </div>

      <form onSubmit={handleSave} className="bg-white rounded-3xl border border-farm-border p-6 sm:p-8 shadow-farm-sm space-y-6">
        
        {/* Profile Card Header */}
        <div className="flex flex-col sm:flex-row items-center gap-5 pb-6 border-b border-farm-border">
          <img
            src={user?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80'}
            alt=""
            className="w-20 h-20 rounded-2xl object-cover border-2 border-blue-200"
          />
          <div className="text-center sm:text-left space-y-1">
            <h2 className="text-lg font-bold text-farm-dark">{name}</h2>
            <p className="text-xs text-farm-muted">{companyName} • {location}</p>
            <span className="text-[11px] font-bold text-blue-800 bg-blue-50 px-2.5 py-0.5 rounded-full inline-block">
              {businessType}
            </span>
          </div>
        </div>

        {/* Inputs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-bold text-farm-dark block mb-1">
              Procurement Manager Name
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
              Company / Business Name
            </label>
            <input
              type="text"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              className="w-full px-3 py-2.5 bg-farm-bg border border-farm-border rounded-xl text-xs font-semibold text-farm-dark focus:ring-2 focus:ring-primary-700 outline-none"
              required
            />
          </div>

          <div>
            <label className="text-xs font-bold text-farm-dark block mb-1">
              Business Type
            </label>
            <select
              value={businessType}
              onChange={(e) => setBusinessType(e.target.value)}
              className="w-full px-3 py-2.5 bg-farm-bg border border-farm-border rounded-xl text-xs font-bold text-farm-dark focus:ring-2 focus:ring-primary-700 outline-none"
            >
              <option value="Food Processor & Retail Chain">Food Processor & Retail Chain</option>
              <option value="Grocery Supermarket Chain">Grocery Supermarket Chain</option>
              <option value="Restaurant / Hotel Kitchen">Restaurant / Hotel Kitchen</option>
              <option value="Agri Wholesaler / Distributor">Agri Wholesaler / Distributor</option>
              <option value="Direct Household Consumer">Direct Household Consumer</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-bold text-farm-dark block mb-1">
              Contact Phone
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
              GSTIN / Business Registration (Demo)
            </label>
            <input
              type="text"
              value={gstin}
              onChange={(e) => setGstin(e.target.value)}
              className="w-full px-3 py-2.5 bg-farm-bg border border-farm-border rounded-xl text-xs font-semibold text-farm-dark focus:ring-2 focus:ring-primary-700 outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-farm-dark block mb-1">
              Operating City / State
            </label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full px-3 py-2.5 bg-farm-bg border border-farm-border rounded-xl text-xs font-semibold text-farm-dark focus:ring-2 focus:ring-primary-700 outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="text-xs font-bold text-farm-dark block mb-1">
              Default Warehouse / Loading Dock Delivery Address
            </label>
            <textarea
              rows="3"
              value={deliveryAddress}
              onChange={(e) => setDeliveryAddress(e.target.value)}
              className="w-full p-3 bg-farm-bg border border-farm-border rounded-xl text-xs text-farm-dark focus:ring-2 focus:ring-primary-700 outline-none"
              required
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
