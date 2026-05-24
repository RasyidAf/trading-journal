import { supabase } from './supabase';
import type { Trade, TradeInsert } from './database.types';

export async function fetchTrades(userId: string): Promise<Trade[]> {
  const { data, error } = await supabase
    .from('trades')
    .select('*')
    .eq('user_id', userId)
    .order('trade_date', { ascending: false });

  if (error) throw error;
  return (data ?? []) as Trade[];
}

function formatTradeInsertError(error: { message?: string; code?: string; details?: string }): Error {
  const message = error.message ?? 'Failed to save trade';
  // #region agent log
  fetch('http://127.0.0.1:7603/ingest/5d5ca20c-1b56-4369-a521-50bf92a704b8',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'3ddc2e'},body:JSON.stringify({sessionId:'3ddc2e',location:'tradeService.ts:formatTradeInsertError',message:'supabase insert error',data:{code:error.code,message:error.message,details:error.details},timestamp:Date.now(),hypothesisId:'A'})}).catch(()=>{});
  // #endregion

  if (
    message.includes('lot_mode') ||
    error.code === 'PGRST204' ||
    error.code === '42703'
  ) {
    return new Error(
      'Database is missing the lot_mode column. Open Supabase SQL Editor and run the script in supabase/add_lot_mode.sql, then try again.'
    );
  }

  return new Error(message);
}

export async function addTrade(trade: TradeInsert): Promise<Trade> {
  // #region agent log
  fetch('http://127.0.0.1:7603/ingest/5d5ca20c-1b56-4369-a521-50bf92a704b8',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'3ddc2e'},body:JSON.stringify({sessionId:'3ddc2e',location:'tradeService.ts:addTrade:payload',message:'insert trade payload',data:{pair:trade.pair,lot:trade.lot,lot_mode:trade.lot_mode,pnl:trade.pnl},timestamp:Date.now(),hypothesisId:'B'})}).catch(()=>{});
  // #endregion

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error } = await (supabase.from('trades') as any)
    .insert(trade)
    .select()
    .single();

  if (error) {
    throw formatTradeInsertError(error);
  }
  return data as Trade;
}

export async function deleteTrade(id: string): Promise<void> {
  const { error } = await supabase
    .from('trades')
    .delete()
    .eq('id', id);

  if (error) throw error;
}
