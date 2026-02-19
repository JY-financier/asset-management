'use client';

import { supabase } from '@/utils/supabase';
import { Asset } from '@/types';

// Fetch all assets from Supabase
export const fetchAssets = async (): Promise<Asset[]> => {
    const { data, error } = await supabase
        .from('assets')
        .select('*')
        .order('created_at', { ascending: true });

    if (error) {
        console.error('Error fetching assets:', error);
        return [];
    }

    return (data || []).map((row: any) => ({
        id: row.id,
        accountName: row.account_name,
        stockName: row.stock_name,
        ticker: row.ticker,
        buyPrice: parseFloat(row.buy_price),
        sellPrice: row.sell_price ? parseFloat(row.sell_price) : undefined,
        quantity: parseFloat(row.quantity),
        currentPrice: undefined // Don't persist live price
    }));
};

// Add a new asset
export const createAsset = async (asset: Asset) => {
    const { error } = await supabase
        .from('assets')
        .insert({
            id: asset.id,
            account_name: asset.accountName,
            stock_name: asset.stockName,
            ticker: asset.ticker,
            buy_price: asset.buyPrice,
            sell_price: asset.sellPrice || null,
            quantity: asset.quantity
        });

    if (error) {
        console.error('Error creating asset:', error);
        throw error;
    }
};

// Delete an asset
export const deleteAsset = async (id: string) => {
    const { error } = await supabase
        .from('assets')
        .delete()
        .eq('id', id);

    if (error) {
        console.error('Error deleting asset:', error);
        throw error;
    }
};

// Deprecated: LocalStorage functions kept for reference or migration if needed, 
// but we will switch to using the async functions above.
export const loadAssets = () => [];
export const saveAssets = () => { };
