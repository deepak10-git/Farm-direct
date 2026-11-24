import React, { useState, useEffect } from 'react';
import { adminService } from '../../services/adminService';
import {
  Users,
  ShieldCheck,
  ShieldAlert,
  MapPin,
  Phone,
  Search,
  CheckCircle,
  XCircle
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function AdminFarmers() {
  const [farmers, setFarmers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const loadFarmers = async () => {
    setLoading(true);
    try {
      const data = await adminService.getFarmers();
      setFarmers(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFarmers();
  }, []);

  const handleToggleVerification = async (farmer) => {
    try {
      const updated = await adminService.toggleFarmerVerification(farmer.id);
      toast.success(
        `Farmer ${farmer.name} is now ${updated.verified ? 'Verified Producer' : 'Unverified'}.`
      );
      loadFarmers();
    } catch (err) {
      toast.error('Failed to update verification status.');
    }
  };

  const filteredFarmers = farmers.filter(
    (f) =>
      f.name.toLowerCase().includes(search.toLowerCase()) ||
      f.farmName.toLowerCase().includes(search.toLowerCase()) ||
      f.location.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Farmer Directory & KYC Verification
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Authenticate registered cultivators to bestow verified producer trust marks on the public marketplace.
          </p>
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search farmers..."
            className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 outline-none focus:ring-2 focus:ring-amber-500"
          />
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 bg-white rounded-2xl border border-slate-200 animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 uppercase text-[11px] font-bold bg-slate-50/70">
                  <th className="py-3.5 px-6">Farmer & Estate</th>
                  <th className="py-3.5 px-4">Contact</th>
                  <th className="py-3.5 px-4">Location</th>
                  <th className="py-3.5 px-4">Experience</th>
                  <th className="py-3.5 px-4">Verification Status</th>
                  <th className="py-3.5 px-6 text-right">Admin Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredFarmers.map((farmer) => (
                  <tr key={farmer.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        <img
                          src={farmer.avatar}
                          alt=""
                          className="w-10 h-10 rounded-xl object-cover border border-slate-200"
                        />
                        <div>
                          <span className="font-bold text-slate-900 block">{farmer.name}</span>
                          <span className="text-[11px] text-slate-500">{farmer.farmName}</span>
                        </div>
                      </div>
                    </td>

                    <td className="py-4 px-4 text-slate-600 font-mono text-xs">
                      +91 {farmer.phone}
                    </td>

                    <td className="py-4 px-4 text-slate-600">
                      {farmer.location}
                    </td>

                    <td className="py-4 px-4 text-slate-600">
                      {farmer.experienceYears} Years
                    </td>

                    <td className="py-4 px-4">
                      {farmer.verified ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-full">
                          <CheckCircle className="w-3.5 h-3.5" /> Verified
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-600 bg-slate-100 px-2.5 py-0.5 rounded-full">
                          <XCircle className="w-3.5 h-3.5" /> Unverified
                        </span>
                      )}
                    </td>

                    <td className="py-4 px-6 text-right">
                      <button
                        onClick={() => handleToggleVerification(farmer)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                          farmer.verified
                            ? 'border border-red-200 text-red-600 hover:bg-red-50'
                            : 'bg-primary-800 text-white hover:bg-primary-900'
                        }`}
                      >
                        {farmer.verified ? 'Revoke Badge' : 'Grant Verified Badge'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  );
}
