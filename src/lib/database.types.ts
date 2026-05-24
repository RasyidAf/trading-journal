export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          full_name: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          full_name?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          full_name?: string;
          updated_at?: string;
        };
      };
      trades: {
        Row: {
          id: string;
          user_id: string;
          pair: string;
          type: 'Buy' | 'Sell';
          lot: number;
          entry_price: number;
          exit_price: number;
          pnl: number;
          lot_mode: 'standard' | 'cents';
          notes: string;
          trade_date: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          pair: string;
          type: 'Buy' | 'Sell';
          lot: number;
          entry_price: number;
          exit_price: number;
          pnl: number;
          lot_mode?: 'standard' | 'cents';
          notes?: string;
          trade_date?: string;
          created_at?: string;
        };
        Update: {
          pair?: string;
          type?: 'Buy' | 'Sell';
          lot?: number;
          entry_price?: number;
          exit_price?: number;
          pnl?: number;
          lot_mode?: 'standard' | 'cents';
          notes?: string;
          trade_date?: string;
        };
      };
      equity_adjustments: {
        Row: {
          id: string;
          user_id: string;
          type: 'deposit' | 'withdrawal';
          amount: number;
          currency: 'USD' | 'USC' | 'IDR';
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          type: 'deposit' | 'withdrawal';
          amount: number;
          currency?: 'USD' | 'USC' | 'IDR';
          created_at?: string;
        };
        Update: {
          type?: 'deposit' | 'withdrawal';
          amount?: number;
          currency?: 'USD' | 'USC' | 'IDR';
        };
      };
    };
  };
}

// Convenience type aliases
export type Profile = Database['public']['Tables']['profiles']['Row'];
export type Trade = Database['public']['Tables']['trades']['Row'];
export type TradeInsert = Database['public']['Tables']['trades']['Insert'];
export type EquityAdjustment = Database['public']['Tables']['equity_adjustments']['Row'];
export type EquityAdjustmentInsert = Database['public']['Tables']['equity_adjustments']['Insert'];
