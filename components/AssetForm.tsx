'use client';

import { useState } from 'react';
import { AssetFormData } from '@/types';
import { Plus, X } from 'lucide-react';

interface AssetFormProps {
    onSubmit: (data: AssetFormData) => void;
    onCancel: () => void;
}

export default function AssetForm({ onSubmit, onCancel }: AssetFormProps) {
    const [formData, setFormData] = useState<AssetFormData>({
        accountName: '',
        stockName: '',
        ticker: '',
        buyPrice: 0,
        sellPrice: 0,
        quantity: 0,
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSubmit(formData);
    };

    return (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
            <div className="w-full max-w-md bg-zinc-900 border border-white/10 rounded-2xl p-6 shadow-2xl animate-in slide-in-from-bottom duration-300">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-bold text-white">Add New Asset</h2>
                    <button onClick={onCancel} className="p-2 hover:bg-white/10 rounded-full transition-colors">
                        <X className="w-5 h-5 text-zinc-400" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-zinc-400 mb-1">Account Name</label>
                        <input
                            type="text"
                            required
                            placeholder="e.g., Shinhan ISA"
                            className="input-field"
                            value={formData.accountName}
                            onChange={(e) => setFormData({ ...formData, accountName: e.target.value })}
                        />
                    </div>

                    <div>
                        <div>
                            <label className="block text-sm font-medium text-zinc-400 mb-1">Display Name</label>
                            <input
                                type="text"
                                required
                                placeholder="e.g., Hyundai Motor"
                                className="input-field"
                                value={formData.stockName}
                                onChange={(e) => setFormData({ ...formData, stockName: e.target.value })}
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-zinc-400 mb-1">Ticker / Stock Code</label>
                            <input
                                type="text"
                                required
                                placeholder="e.g., 005380"
                                className="input-field"
                                value={formData.ticker || ''}
                                onChange={(e) => setFormData({ ...formData, ticker: e.target.value })}
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-zinc-400 mb-1">Buy Price</label>
                            <input
                                type="number"
                                required
                                min="0"
                                className="input-field"
                                value={formData.buyPrice || ''}
                                onChange={(e) => setFormData({ ...formData, buyPrice: Number(e.target.value) })}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-zinc-400 mb-1">Quantity</label>
                            <input
                                type="number"
                                required
                                min="1"
                                className="input-field"
                                value={formData.quantity || ''}
                                onChange={(e) => setFormData({ ...formData, quantity: Number(e.target.value) })}
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-zinc-400 mb-1">Target Sell Price (Optional)</label>
                        <input
                            type="number"
                            min="0"
                            className="input-field"
                            value={formData.sellPrice || ''}
                            onChange={(e) => setFormData({ ...formData, sellPrice: Number(e.target.value) })}
                        />
                    </div>

                    <button type="submit" className="btn-primary flex items-center justify-center gap-2 mt-6">
                        <Plus className="w-5 h-5" />
                        Add Asset
                    </button>
                </form>
            </div>
        </div>
    );
}
