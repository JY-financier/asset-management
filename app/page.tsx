'use client';

import { useEffect, useState } from 'react';
import { Asset, AssetFormData } from '@/types';
import { fetchAssets, createAsset, deleteAsset } from '@/lib/storage';
import AssetCard from '@/components/AssetCard';
import AssetForm from '@/components/AssetForm';
import { Plus, Wallet, TrendingUp, RefreshCw } from 'lucide-react';

export default function Home() {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  const [refreshTrigger, setRefreshTrigger] = useState(0);

  useEffect(() => {
    // Load initial data from Supabase
    const loadData = async () => {
      setLoading(true);
      const data = await fetchAssets();
      setAssets(data);
      setLoading(false);
    };
    loadData();
  }, []);

  const handleRefreshAll = () => {
    setRefreshTrigger(prev => prev + 1);
  };

  const handleAddAsset = async (data: AssetFormData) => {
    const newAsset: Asset = {
      ...data,
      id: (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function')
        ? crypto.randomUUID()
        : `asset-${Date.now()}-${Math.random().toString(36).slice(2, 11)}`,
    };

    // Optimistic Update
    const updated = [...assets, newAsset];
    setAssets(updated);
    setIsFormOpen(false);

    try {
      await createAsset(newAsset);
    } catch (error) {
      console.error("Failed to save to Supabase", error);
      // Revert if failed (optional, for now keep simple)
      alert("Failed to save to cloud. Please check connection.");
    }
  };



  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this asset?')) {
      // Optimistic Update
      const updated = assets.filter(a => a.id !== id);
      setAssets(updated);

      try {
        await deleteAsset(id);
      } catch (error) {
        console.error("Failed to delete from Supabase", error);
        alert("Failed to delete from cloud.");
      }
    }
  }

  // Calculate total portfolio stats (approximate based on buy price for now, as live price is in child)
  // To show live total, we'd need to lift state up.
  // For this version (V1), showing Total Invested is easy. Total Value requires fetching in parent.
  // Let's rely on cards for live value, and show "Total Invested" here.
  const totalInvested = assets.reduce((sum, asset) => sum + (asset.buyPrice * asset.quantity), 0);

  return (
    <main className="min-h-screen pb-20 sm:pb-10 px-4 sm:px-6 pt-10 max-w-5xl mx-auto">
      <header className="flex justify-between items-center mb-10">
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-zinc-500">
            My Assets
          </h1>
          <p className="text-zinc-400 mt-2">Track your wealth in real-time</p>
        </div>
        <button
          onClick={() => setIsFormOpen(true)}
          className="btn-primary w-auto px-6 py-3 rounded-full flex items-center gap-2 shadow-blue-900/20"
        >
          <Plus className="w-5 h-5" />
          <span className="hidden sm:inline">Add Asset</span>
        </button>
      </header>

      {/* Portfolio Summary Card */}
      <div className="glass-card p-6 mb-10 bg-gradient-to-br from-zinc-900 via-zinc-900 to-black border-zinc-800 relative overflow-hidden">
        <div className="flex justify-between items-start mb-2">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-blue-500/10 rounded-full">
              <Wallet className="w-6 h-6 text-blue-400" />
            </div>
            <span className="text-zinc-400 font-medium">Total Invested</span>
          </div>
          <button
            onClick={handleRefreshAll}
            className="p-2 hover:bg-white/10 rounded-full transition-colors group"
            title="Update All Prices"
          >
            <RefreshCw className="w-5 h-5 text-zinc-500 group-hover:text-blue-400 transition-colors" />
          </button>
        </div>
        <p className="text-4xl font-bold text-white tracking-tight">
          ₩{totalInvested.toLocaleString()}
        </p>
        <div className="mt-4 flex items-center gap-2 text-sm text-zinc-500">
          <TrendingUp className="w-4 h-4" />
          <span>Live valuation available in individual cards</span>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-20 text-zinc-500">Loading portfolio...</div>
      ) : assets.length === 0 ? (
        <div className="text-center py-20 border border-dashed border-zinc-800 rounded-2xl bg-zinc-900/20">
          <p className="text-zinc-400 mb-4">No assets found. Start building your portfolio.</p>
          <button onClick={() => setIsFormOpen(true)} className="text-blue-400 hover:text-blue-300 font-medium font-mono">
            + Add your first asset
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {assets.map((asset) => (
            <div key={asset.id} className="relative group">
              <AssetCard asset={asset} refreshTrigger={refreshTrigger} />
              <button
                onClick={() => handleDelete(asset.id)}
                className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity bg-black/50 text-red-500 p-1 rounded hover:bg-black"
                title="Delete"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      )}

      {isFormOpen && (
        <AssetForm onSubmit={handleAddAsset} onCancel={() => setIsFormOpen(false)} />
      )}
    </main>
  );
}
