'use client';

import { useEffect, useState } from 'react';
import { Asset } from '@/types';
import { ArrowDown, ArrowUp, Loader2, RefreshCw, TrendingUp } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

interface AssetCardProps {
    asset: Asset;
    refreshTrigger?: number;
}

export default function AssetCard({ asset, refreshTrigger = 0 }: AssetCardProps) {
    const [currentPrice, setCurrentPrice] = useState<number | null>(asset.currentPrice || null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(false);

    const fetchPrice = async () => {
        setLoading(true);
        setError(false);
        try {
            const query = asset.ticker || asset.stockName;
            const res = await fetch(`/api/quote?q=${encodeURIComponent(query)}`);
            if (!res.ok) throw new Error('Failed');
            const data = await res.json();
            setCurrentPrice(data.regularMarketPrice);
        } catch (err) {
            console.error(err);
            setError(true);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPrice();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [refreshTrigger]); // Fetch on mount and trigger change

    const returnRate = currentPrice
        ? ((currentPrice - asset.buyPrice) / asset.buyPrice) * 100
        : 0;

    const totalValue = currentPrice ? currentPrice * asset.quantity : asset.buyPrice * asset.quantity;
    const profit = currentPrice ? (currentPrice - asset.buyPrice) * asset.quantity : 0;

    const isPositive = returnRate >= 0;

    return (
        <div className="glass-card p-5 relative overflow-hidden group">
            {/* Background Glow */}
            <div className={twMerge(
                "absolute -top-10 -right-10 w-32 h-32 blur-[60px] rounded-full opacity-20 transition-colors duration-500",
                isPositive ? "bg-green-500" : "bg-red-500"
            )} />

            <div className="relative z-10">
                <div className="flex justify-between items-start mb-4">
                    <div>
                        <span className="text-xs font-medium text-zinc-400 bg-zinc-800/50 px-2 py-1 rounded-full border border-white/5">
                            {asset.accountName}
                        </span>
                        <h3 className="text-lg font-bold text-white mt-2 leading-tight">
                            {asset.stockName} <span className="text-sm font-normal text-zinc-500 ml-1">{asset.ticker}</span>
                        </h3>
                    </div>
                    <div className="text-right">
                        <button onClick={fetchPrice} className="p-1.5 hover:bg-white/10 rounded-full transition-colors" disabled={loading}>
                            <RefreshCw className={clsx("w-4 h-4 text-zinc-500", loading && "animate-spin")} />
                        </button>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-4">
                    <div>
                        <p className="text-xs text-zinc-500">Avg. Buy</p>
                        <p className="font-semibold text-zinc-300">₩{asset.buyPrice.toLocaleString()}</p>
                    </div>
                    <div className="text-right">
                        <p className="text-xs text-zinc-500">Current</p>
                        {loading ? (
                            <Loader2 className="w-4 h-4 text-zinc-500 animate-spin ml-auto" />
                        ) : (
                            <p className={clsx("font-bold text-lg", isPositive ? "text-green-400" : "text-red-400")}>
                                {currentPrice ? `₩${currentPrice.toLocaleString()}` : '-'}
                            </p>
                        )}
                    </div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-white/5">
                    <div>
                        <p className="text-xs text-zinc-500">Holdings: {asset.quantity.toLocaleString()} shares</p>
                        <p className="text-sm font-medium text-white">₩{totalValue.toLocaleString()}</p>
                    </div>

                    <div className={clsx("flex flex-col items-end", isPositive ? "text-green-500" : "text-red-500")}>
                        <div className="flex items-center gap-1 font-bold text-xl">
                            {isPositive ? <ArrowUp className="w-5 h-5" /> : <ArrowDown className="w-5 h-5" />}
                            {Math.abs(returnRate).toFixed(2)}%
                        </div>
                        <p className="text-xs font-medium opacity-80">
                            {profit > 0 ? '+' : ''}₩{profit.toLocaleString()}
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
