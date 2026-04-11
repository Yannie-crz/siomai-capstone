import { useState, useEffect } from "react";
import { User, Bell, Shield, Store, ChefHat, Save, Eye, EyeOff, Lock, Moon, Sun, UserPlus, Trash2 } from "lucide-react";
import { useApp } from "../context/AppContext";

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:4000';

export function Settings() {
  const { currentUser, isAdmin, isVendor } = useApp();
  const [activeTab, setActiveTab] = useState("profile");
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [team, setTeam] = useState<any[]>([]);
  const [deletingVendorId, setDeletingVendorId] = useState<number | null>(null);

  useEffect(() => {
    if (!isAdmin) return;
    fetch(`${API_BASE}/api/users`, { credentials: 'include' }).then((r) => r.json()).then((data) => setTeam(data)).catch(() => {});
  }, [isAdmin]);

  const getDarkMode = () => localStorage.getItem('darkMode') === 'true';
  
  const toggleDarkMode = () => {
    const newState = !getDarkMode();
    localStorage.setItem('darkMode', newState.toString());
    if (newState) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const [profile, setProfile] = useState({
    name: currentUser?.name ?? "",
    email: currentUser?.email ?? "",
    phone: currentUser?.phone ?? "",
    role: currentUser?.title ?? "",
  });

  useEffect(() => {
    setProfile({
      name: currentUser?.name ?? "",
      email: currentUser?.email ?? "",
      phone: currentUser?.phone ?? "",
      role: currentUser?.title ?? "",
    });
  }, [currentUser?.name, currentUser?.email, currentUser?.phone, currentUser?.title]);

  const [business, setBusiness] = useState({
    name: "",
    address: "",
    dailyTarget: 0,
  });

  const defaultNotifications = {
    lowStock: true,
    dailySummary: true,
    salesTarget: true,
    expenseReminder: false,
    weeklyReport: true,
  };
  const [notifications, setNotifications] = useState(defaultNotifications);
  const [notifLoading, setNotifLoading] = useState(false);
  const [businessLoading, setBusinessLoading] = useState(false);

          {/* Team Tab — Admin only */}
          {activeTab === "team" && isAdmin && (
            <div className="bg-white rounded-2xl p-4 sm:p-6 shadow-sm border border-gray-100 space-y-5">
              <div className="flex items-center gap-3 pb-4 border-b border-gray-100">
                <div className="w-10 h-10 bg-blue-500 rounded-xl flex items-center justify-center">
                  <UserPlus className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-800">Manage Vendors</h3>
                  <p className="text-sm text-gray-500">Create and manage vendor accounts</p>
                </div>
              </div>

              {vendorSuccess && (
                <div className="px-4 py-3 bg-green-50 border border-green-200 rounded-2xl flex items-center gap-2 text-green-700 text-sm font-medium">
                  ✓ {vendorSuccess}
                </div>
              )}

              {vendorError && (
                <div className="px-4 py-3 bg-red-50 border border-red-200 rounded-2xl flex items-center gap-2 text-red-700 text-sm font-medium">
                  {vendorError}
                </div>
              )}

              <div className="space-y-4 pb-4 border-b border-gray-100">
                <h4 className="font-semibold text-gray-700 text-sm">Add New Vendor Account</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input
                    type="text"
                    placeholder="Vendor Name"
                    value={newVendor.name}
                    onChange={(e) => setNewVendor({ ...newVendor, name: e.target.value })}
                    className="px-3 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                  />
                  <input
                    type="email"
                    placeholder="Email Address"
                    value={newVendor.email}
                    onChange={(e) => setNewVendor({ ...newVendor, email: e.target.value })}
                    className="px-3 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                  />
                  <input
                    type="password"
                    placeholder="Password"
                    value={newVendor.password}
                    onChange={(e) => setNewVendor({ ...newVendor, password: e.target.value })}
                    className="px-3 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                  />
                  <input
                    type="password"
                    placeholder="Confirm Password"
                    value={newVendor.passwordConfirm}
                    onChange={(e) => setNewVendor({ ...newVendor, passwordConfirm: e.target.value })}
                    className="px-3 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                  />
                </div>
                <button
                  onClick={handleCreateVendor}
                  className="flex items-center gap-2 px-5 py-2.5 bg-blue-500 hover:bg-blue-600 text-white rounded-xl text-sm font-medium transition-colors"
                >
  useEffect(() => {
    if (!isAdmin) return;
    fetch(`${API_BASE}/api/cart-units`, { credentials: 'include' })

              <div className="space-y-3">
                <h4 className="font-semibold text-gray-700 text-sm">Existing Vendors</h4>
                {team.length === 0 ? (
                  <p className="text-sm text-gray-400">No vendor accounts yet</p>
                ) : (
                  <div className="space-y-2 max-h-96 overflow-y-auto">
                    {team.filter((u: any) => u.role === 'vendor').map((vendor: any) => (
                      <div key={vendor.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl border border-gray-100">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                            <span className="text-xs font-bold text-blue-600">{vendor.initials}</span>
                          </div>
                          <div>
                            <p className="text-sm font-medium text-gray-800">{vendor.name}</p>
                            <p className="text-xs text-gray-500">{vendor.email}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs px-2 py-1 bg-blue-50 text-blue-600 rounded-full font-medium">Vendor</span>
                          <button
                            onClick={() => handleDeleteVendor(vendor)}
                            disabled={deletingVendorId === vendor.id}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-red-200 text-red-600 hover:bg-red-50 disabled:opacity-60 disabled:cursor-not-allowed"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            {deletingVendorId === vendor.id ? 'Deleting...' : 'Delete'}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
      .then((r) => r.ok ? r.json() : [])
      .then((data) => setCartUnits(data || []))
      .catch(() => {});
  }, [isAdmin]);

  // Save profile to server
  const handleSaveProfile = async () => {
    setSaveError("");
    try {
      const res = await fetch(`${API_BASE}/api/users/${currentUser?.id}/profile`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: profile.name, email: profile.email, phone: profile.phone }),
        credentials: 'include',
      });
      if (!res.ok) {
        const data = await res.json();
        setSaveError(data.error || 'Failed to save profile');
        return;
      }
      // Update localStorage with new user info
      const updated = await res.json();
      const storedUser = localStorage.getItem('sc_user');
      if (storedUser) {
        const user = JSON.parse(storedUser);
        user.name = updated.name;
        user.email = updated.email;
        user.phone = updated.phone;
        localStorage.setItem('sc_user', JSON.stringify(user));
      }
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (e) {
      setSaveError('Network error');
    }
  };

  // Save password to server
  const handleSavePassword = async () => {
    setSaveError("");
    if (password.newPass !== password.confirm) {
      setSaveError("New passwords do not match");
      return;
    }
    if (!password.current || !password.newPass) {
      setSaveError("Please fill all password fields");
      return;
    }
    try {
      const res = await fetch(`${API_BASE}/api/users/${currentUser?.id}/password`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword: password.current, newPassword: password.newPass }),
        credentials: 'include',
      });
      if (!res.ok) {
        const data = await res.json();
        setSaveError(data.error || 'Failed to update password');
        return;
      }
      setPassword({ current: "", newPass: "", confirm: "" });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (e) {
      setSaveError('Network error');
    }
  };

  const handleSaveNotifications = async () => {
    if (!currentUser) return;
    setSaveError("");
    try {
      const res = await fetch(`${API_BASE}/api/notification-preferences`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(notifications),
      });
      if (!res.ok) {
        const data = await res.json();
        setSaveError(data.error || 'Failed to save preferences');
        return;
      }
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (e) {
      setSaveError('Network error');
    }
  };

  const handleSaveBusiness = async () => {
    if (!isAdmin) return;
    setSaveError("");
    try {
      const res = await fetch(`${API_BASE}/api/business-settings`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          name: business.name,
          address: business.address,
          dailyTarget: business.dailyTarget,
        }),
      });
      if (!res.ok) {
        const data = await res.json();
        setSaveError(data.error || 'Failed to save business settings');
        return;
      }
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (e) {
      setSaveError('Network error');
    }
  };

  const handleCreateVendor = async () => {
    setVendorError("");
    setVendorSuccess("");
    
    if (!newVendor.name || !newVendor.email || !newVendor.password) {
      setVendorError("Please fill all required fields");
      return;
    }
    if (newVendor.password !== newVendor.passwordConfirm) {
      setVendorError("Passwords do not match");
      return;
    }
    
    try {
      const res = await fetch(`${API_BASE}/api/users`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newVendor.name,
          email: newVendor.email,
          password: newVendor.password,
          role: 'vendor'
        }),
        credentials: 'include',
      });
      
      if (!res.ok) {
        const data = await res.json();
        setVendorError(data.error || 'Failed to create vendor');
        return;
      }
      
      const created = await res.json();
      setVendorSuccess(`Vendor "${created.name}" created successfully!`);
      setNewVendor({ name: "", email: "", password: "", passwordConfirm: "" });
      
      setTimeout(() => {
        setVendorSuccess("");
        fetch(`${API_BASE}/api/users`, { credentials: 'include' }).then((r) => r.json()).then((data) => setTeam(data)).catch(() => {});
      }, 2000);
    } catch (e) {
      setVendorError('Network error');
    }
  };

  const handleDeleteVendor = async (vendor: any) => {
    setVendorError("");
    setVendorSuccess("");

    const confirmed = window.confirm(`Delete vendor "${vendor.name}"? This cannot be undone.`);
    if (!confirmed) return;

    try {
      setDeletingVendorId(vendor.id);
      const res = await fetch(`${API_BASE}/api/users/${vendor.id}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      if (!res.ok) {
        const data = await res.json();
        setVendorError(data.error || 'Failed to delete vendor');
        return;
      }
      setVendorSuccess(`Vendor "${vendor.name}" deleted successfully!`);
      setTeam((prev) => prev.filter((u) => u.id !== vendor.id));
    } catch (e) {
      setVendorError('Network error');
    } finally {
      setDeletingVendorId(null);
    }
  };

  const handleAddCarts = async () => {
    setCartError("");
    setCartSuccess("");
    const count = Number(cartCountToAdd || 0);
    if (!Number.isFinite(count) || count < 1 || count > 50) {
      setCartError("Enter a number between 1 and 50");
      return;
    }
    try {
      const res = await fetch(`${API_BASE}/api/cart-units`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ count }),
      });
      if (!res.ok) {
        const data = await res.json();
        setCartError(data.error || 'Failed to add carts');
        return;
      }
      const created = await res.json();
      setCartUnits((prev) => [...prev, ...(created || [])]);
      setCartSuccess(`Added ${created?.length || count} cart(s)`);
      setCartCountToAdd(1);
    } catch (e) {
      setCartError('Network error');
    }
  };

  // Tabs available to each role
  const allTabs = [
    { id: "profile", label: "Profile", icon: User, roles: ["admin", "vendor"] },
    { id: "team", label: "Team", icon: UserPlus, roles: ["admin"] },
    { id: "business", label: "Business", icon: Store, roles: ["admin"] },
    { id: "notifications", label: "Notifications", icon: Bell, roles: ["admin", "vendor"] },
    { id: "security", label: "Security", icon: Shield, roles: ["admin", "vendor"] },
  ];
  const tabs = allTabs.filter((t) => t.roles.includes(currentUser?.role ?? "vendor"));

  return (
    <div className="p-4 sm:p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-800">Settings</h2>
          <p className="text-sm text-gray-400">
            {isAdmin ? "System configuration and preferences" : "Your personal profile and preferences"}
          </p>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Sidebar */}
        <div className="w-full lg:w-52 flex-shrink-0">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-2 flex flex-row lg:flex-col gap-1 overflow-x-auto">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all flex-1 lg:flex-none ${
                  activeTab === tab.id ? "bg-orange-50 text-orange-600" : "text-gray-500 hover:bg-gray-50"
                }`}
              >
                <tab.icon className={`w-4 h-4 flex-shrink-0 ${activeTab === tab.id ? "text-orange-500" : "text-gray-400"}`} />
                <span className="hidden sm:inline">{tab.label}</span>
              </button>
            ))}

            {/* Admin-only tabs hidden for vendors */}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1">
          {saved && (
            <div className="mb-4 px-4 py-3 bg-green-50 border border-green-200 rounded-2xl flex items-center gap-2 text-green-700 text-sm font-medium">
              ✓ Settings saved successfully!
            </div>
          )}

          {saveError && (
            <div className="mb-4 px-4 py-3 bg-red-50 border border-red-200 rounded-2xl flex items-center gap-2 text-red-700 text-sm font-medium">
              {saveError}
            </div>
          )}

          {/* Profile Tab */}
          {activeTab === "profile" && (
            <div className="bg-white rounded-2xl p-4 sm:p-6 shadow-sm border border-gray-100 space-y-5">
              <div className="flex items-center gap-4 pb-5 border-b border-gray-100">
                <div className={`w-16 h-16 rounded-2xl flex items-center justify-center ${isAdmin ? "bg-orange-100" : "bg-blue-100"}`}>
                  <span className={`text-2xl font-bold ${isAdmin ? "text-orange-600" : "text-blue-600"}`}>
                    {currentUser?.initials}
                  </span>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-800">{currentUser?.name}</h3>
                  <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${isAdmin ? "bg-orange-100 text-orange-700" : "bg-blue-100 text-blue-700"}`}>
                    {currentUser?.title}
                  </span>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  { label: "Full Name", key: "name" as const, type: "text" },
                  { label: "Email Address", key: "email" as const, type: "email" },
                  { label: "Phone Number", key: "phone" as const, type: "tel" },
                  { label: "Role", key: "role" as const, type: "text", disabled: true },
                ].map((f) => (
                  <div key={f.key}>
                    <label className="text-sm font-medium text-gray-600 block mb-1">{f.label}</label>
                    <input
                      type={f.type}
                      value={profile[f.key]}
                      disabled={f.disabled}
                      onChange={(e) => setProfile({ ...profile, [f.key]: e.target.value })}
                      className="w-full px-3 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-sm disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-orange-400"
                    />
                  </div>
                ))}
              </div>
              <button onClick={handleSaveProfile}
                className="flex items-center gap-2 px-5 py-2.5 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-sm font-medium transition-colors">
                <Save className="w-4 h-4" /> Save Changes
              </button>
            </div>
          )}

          {/* Team Tab — Admin only */}
          {activeTab === "team" && isAdmin && (
            <div className="bg-white rounded-2xl p-4 sm:p-6 shadow-sm border border-gray-100 space-y-5">
              <div className="flex items-center gap-3 pb-4 border-b border-gray-100">
                <div className="w-10 h-10 bg-blue-500 rounded-xl flex items-center justify-center">
                  <UserPlus className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-800">Manage Vendors</h3>
                  <p className="text-sm text-gray-500">Create and manage vendor accounts</p>
                </div>
              </div>

              {vendorSuccess && (
                <div className="px-4 py-3 bg-green-50 border border-green-200 rounded-2xl flex items-center gap-2 text-green-700 text-sm font-medium">
                  ✓ {vendorSuccess}
                </div>
              )}

              {vendorError && (
                <div className="px-4 py-3 bg-red-50 border border-red-200 rounded-2xl flex items-center gap-2 text-red-700 text-sm font-medium">
                  {vendorError}
                </div>
              )}

              <div className="space-y-4 pb-4 border-b border-gray-100">
                <h4 className="font-semibold text-gray-700 text-sm">Add New Vendor Account</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input
                    type="text"
                    placeholder="Vendor Name"
                    value={newVendor.name}
                    onChange={(e) => setNewVendor({ ...newVendor, name: e.target.value })}
                    className="px-3 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                  />
                  <input
                    type="email"
                    placeholder="Email Address"
                    value={newVendor.email}
                    onChange={(e) => setNewVendor({ ...newVendor, email: e.target.value })}
                    className="px-3 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                  />
                  <input
                    type="password"
                    placeholder="Password"
                    value={newVendor.password}
                    onChange={(e) => setNewVendor({ ...newVendor, password: e.target.value })}
                    className="px-3 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                  />
                  <input
                    type="password"
                    placeholder="Confirm Password"
                    value={newVendor.passwordConfirm}
                    onChange={(e) => setNewVendor({ ...newVendor, passwordConfirm: e.target.value })}
                    className="px-3 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                  />
                </div>
                <button
                  onClick={handleCreateVendor}
                  className="flex items-center gap-2 px-5 py-2.5 bg-blue-500 hover:bg-blue-600 text-white rounded-xl text-sm font-medium transition-colors"
                >
                  <UserPlus className="w-4 h-4" /> Create Vendor Account
                </button>
              </div>

              <div className="space-y-3">
                <h4 className="font-semibold text-gray-700 text-sm">Existing Vendors</h4>
                {team.length === 0 ? (
                  <p className="text-sm text-gray-400">No vendor accounts yet</p>
                ) : (
                  <div className="space-y-2 max-h-96 overflow-y-auto">
                    {team.filter((u: any) => u.role === 'vendor').map((vendor: any) => (
                      <div key={vendor.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl border border-gray-100">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                            <span className="text-xs font-bold text-blue-600">{vendor.initials}</span>
                          </div>
                          <div>
                            <p className="text-sm font-medium text-gray-800">{vendor.name}</p>
                            <p className="text-xs text-gray-500">{vendor.email}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs px-2 py-1 bg-blue-50 text-blue-600 rounded-full font-medium">Vendor</span>
                          <button
                            onClick={() => handleDeleteVendor(vendor)}
                            disabled={deletingVendorId === vendor.id}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-red-200 text-red-600 hover:bg-red-50 disabled:opacity-60 disabled:cursor-not-allowed"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            {deletingVendorId === vendor.id ? 'Deleting...' : 'Delete'}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Business Tab — Admin only */}
          {activeTab === "business" && isAdmin && (
            <div className="bg-white rounded-2xl p-4 sm:p-6 shadow-sm border border-gray-100 space-y-5">
              <div className="flex items-center gap-3 pb-4 border-b border-gray-100">
                <div className="w-10 h-10 bg-orange-500 rounded-xl flex items-center justify-center">
                  <ChefHat className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-800">Business Configuration</h3>
                  <p className="text-xs text-gray-400">Manage your cart business settings</p>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  { label: "Business Name", key: "name" as const },
                  { label: "Operating Address", key: "address" as const },
                ].map((f) => (
                  <div key={f.key}>
                    <label className="text-sm font-medium text-gray-600 block mb-1">{f.label}</label>
                    <input
                      type="text"
                      value={business[f.key]}
                      onChange={(e) => setBusiness({ ...business, [f.key]: e.target.value })}
                      disabled={businessLoading}
                      className="w-full px-3 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                    />
                  </div>
                ))}
                <div>
                  <label className="text-sm font-medium text-gray-600 block mb-1">Daily Sales Target (₱)</label>
                  <input
                    type="number"
                    value={business.dailyTarget}
                    onChange={(e) => setBusiness({ ...business, dailyTarget: Number(e.target.value) })}
                    disabled={businessLoading}
                    className="w-full px-3 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-gray-100 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-semibold text-gray-700">Cart Units</h4>
                  <span className="text-xs text-gray-400">{cartUnits.length} total</span>
                </div>

                {cartSuccess && (
                  <div className="px-3 py-2 bg-green-50 border border-green-200 rounded-xl text-xs text-green-700">
                    ✓ {cartSuccess}
                  </div>
                )}
                {cartError && (
                  <div className="px-3 py-2 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700">
                    {cartError}
                  </div>
                )}

                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="flex-1">
                    <label className="text-sm font-medium text-gray-600 block mb-1">Add number of carts</label>
                    <input
                      type="number"
                      min={1}
                      max={50}
                      value={cartCountToAdd}
                      onChange={(e) => setCartCountToAdd(Number(e.target.value))}
                      className="w-full px-3 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                    />
                  </div>
                  <button
                    onClick={handleAddCarts}
                    className="flex items-center justify-center gap-2 px-5 py-2.5 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-sm font-medium transition-colors"
                  >
                    + Add Carts
                  </button>
                </div>

                {cartUnits.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {cartUnits.map((c) => (
                      <span key={c.id} className="px-2.5 py-1 bg-gray-50 border border-gray-200 rounded-full text-xs text-gray-600">
                        {c.name}
                      </span>
                    ))}
                  </div>
                )}
              </div>
              <button onClick={handleSaveBusiness}
                className="flex items-center gap-2 px-5 py-2.5 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-sm font-medium transition-colors">
                <Save className="w-4 h-4" /> Save Changes
              </button>
            </div>
          )}

          {/* Notifications Tab */}
          {activeTab === "notifications" && (
            <div className="bg-white rounded-2xl p-4 sm:p-6 shadow-sm border border-gray-100 space-y-4">
              <h3 className="font-semibold text-gray-800 pb-3 border-b border-gray-100">Notification Preferences</h3>
              {[
                { key: "lowStock" as const, label: "Low Stock Alerts", desc: "Get notified when items are running low", roles: ["admin", "vendor"] },
                { key: "dailySummary" as const, label: "Daily Summary", desc: "End-of-day sales and expense summary", roles: ["admin"] },
                { key: "salesTarget" as const, label: "Sales Target Alerts", desc: "Notify when daily target is reached", roles: ["admin"] },
                { key: "expenseReminder" as const, label: "Expense Reminder", desc: "Remind to log daily expenses", roles: ["admin", "vendor"] },
                { key: "weeklyReport" as const, label: "Weekly Report", desc: "Auto-generate weekly performance report", roles: ["admin"] },
              ].filter((n) => n.roles.includes(currentUser?.role ?? "vendor")).map((n) => (
                <div key={n.key} className="flex items-center justify-between py-3 border-b border-gray-50 last:border-0">
                  <div>
                    <p className="text-sm font-medium text-gray-700">{n.label}</p>
                    <p className="text-xs text-gray-400">{n.desc}</p>
                  </div>
                  <button
                    onClick={() => setNotifications({ ...notifications, [n.key]: !notifications[n.key] })}
                    disabled={notifLoading}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${notifications[n.key] ? "bg-orange-500" : "bg-gray-200"}`}
                  >
                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${notifications[n.key] ? "translate-x-6" : "translate-x-1"}`} />
                  </button>
                </div>
              ))}
              <button onClick={handleSaveNotifications}
                className="flex items-center gap-2 px-5 py-2.5 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-sm font-medium transition-colors">
                <Save className="w-4 h-4" /> Save Preferences
              </button>
            </div>
          )}

          {/* Security Tab */}
          {activeTab === "security" && (
            <div className="bg-white rounded-2xl p-4 sm:p-6 shadow-sm border border-gray-100 space-y-5">
              <h3 className="font-semibold text-gray-800 pb-3 border-b border-gray-100">Security Settings</h3>
              
              {/* Dark Mode Toggle */}
              <div className="flex items-center justify-between py-3 border-b border-gray-50">
                <div className="flex items-center gap-3">
                  {getDarkMode() ? <Moon className="w-5 h-5 text-purple-500" /> : <Sun className="w-5 h-5 text-yellow-500" />}
                  <div>
                    <p className="text-sm font-medium text-gray-700">Dark Mode</p>
                    <p className="text-xs text-gray-400">Toggle dark theme for the application</p>
                  </div>
                </div>
                <button
                  onClick={toggleDarkMode}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${getDarkMode() ? "bg-purple-500" : "bg-gray-200"}`}
                >
                  <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${getDarkMode() ? "translate-x-6" : "translate-x-1"}`} />
                </button>
              </div>

              <div className="space-y-4 pt-2">
                <div>
                  <label className="text-sm font-medium text-gray-600 block mb-1">Current Password</label>
                  <input type="password" placeholder="Enter current password"
                    value={password.current}
                    onChange={(e) => setPassword({ ...password, current: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400" />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600 block mb-1">New Password</label>
                  <div className="relative">
                    <input type={showPassword ? "text" : "password"} placeholder="Enter new password"
                      value={password.newPass}
                      onChange={(e) => setPassword({ ...password, newPass: e.target.value })}
                      className="w-full px-3 py-2.5 pr-10 rounded-xl border border-gray-200 bg-gray-50 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400" />
                    <button type="button" onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600 block mb-1">Confirm New Password</label>
                  <input type="password" placeholder="Confirm new password"
                    value={password.confirm}
                    onChange={(e) => setPassword({ ...password, confirm: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400" />
                </div>
              </div>
              <button onClick={handleSavePassword}
                className="flex items-center gap-2 px-5 py-2.5 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-sm font-medium transition-colors">
                <Save className="w-4 h-4" /> Update Password
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}