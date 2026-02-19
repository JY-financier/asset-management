export interface Asset {
  id: string;
  accountName: string;
  stockName: string; // e.g., "Samsung Electronics"
  ticker: string; // e.g., "005930" or "005930.KS"
  buyPrice: number;
  sellPrice?: number; // User asked for "Sell Price" field
  currentPrice?: number; // To be fetched
  quantity: number;
}

export type AssetFormData = Omit<Asset, 'id' | 'currentPrice'>;
