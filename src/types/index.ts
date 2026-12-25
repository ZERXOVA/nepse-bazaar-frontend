/** Shapes returned by the Django backend. Money may arrive as a string or a number. */
export type Num = string | number;
export interface Tokens { access: string; refresh: string }
export interface User { id: number; username: string; email: string; first_name: string; last_name: string; date_joined: string }
export interface Market<T> { last_updated: string; stale: boolean; data: T; count?: number; announcements?: Notice[] }
export interface Page<T> { count: number; next: string | null; previous: string | null; results: T[] }

export interface Stock {
  symbol: string; name: string; ltp: string; previous_close: string | null; change: string | null;
  percent_change: string | null; high: string | null; low: string | null; volume: string | null;
  turnover: string | null; trades: string | null; market_cap: string | null; price_time: string; sector?: string | null;
}
export interface MarketStatus { is_open: boolean; last_checked: string }
export interface Index { index: string; currentValue: Num; change: Num; perChange: Num }
export interface Summary { detail: string; value: Num }
export interface Depth { supply: Record<string, unknown>[]; demand: Record<string, unknown>[] }
export interface HistoryPoint { date: string; ltp: number; volume: number }
export interface Ohlc { date: string; open: number; high: number; low: number; close: number }
export interface Company {
  symbol: string; companyName: string; sectorName: string; instrumentType: string; website: string | null;
  profile?: { address?: string; phone?: string; email?: string } | null;
}
export interface Financial { type: string; quarter: string; fy: string; pe: Num | null; eps: Num | null; net_worth_per_share: Num | null }

export type Side = "BUY" | "SELL";
export type OrderType = "MARKET" | "LIMIT";
export type OrderStatus = "PENDING" | "EXECUTED" | "CANCELLED";
export interface Trade {
  price: string; quantity: number; gross: string; commission: string; sebon_fee: string; dp_fee: string;
  capital_gains_tax: string; total_charges: string; net_amount: string; executed_at: string; stale_price: boolean;
}
export interface Order {
  id: number; symbol: string; side: Side; order_type: OrderType; quantity: number; limit_price: string | null;
  status: OrderStatus; note: string; reserved_amount: string; created_at: string; trade: Trade | null;
  history?: { action: string; details: string; created_at: string }[];
}
export interface OrderInput { symbol: string; side: Side; order_type: OrderType; quantity: number; limit_price?: number }
export interface Preview {
  price: string; gross: string; commission: string; sebon_fee: string; dp_fee: string; capital_gains_tax: string;
  total_charges: string; total: string; with_charges: boolean; available_quantity: number; market_open: boolean; stale: boolean;
}

export interface Wallet { balance: Num; reserved: Num; available: Num; simulate_charges: boolean }
export interface WalletTransaction { id: number; symbol: string | null; stock_name: string | null; type: string; amount: string; balance_after: string; description: string; created_at: string }
export interface Holding {
  symbol: string; sector: string; quantity: number; available_quantity: number; average_price: number;
  investment: number; current_price: number; price_available: boolean; market_value: number;
  unrealized_pnl: number; unrealized_pnl_percent: number;
}
export interface Overview {
  cash_balance: number; reserved_balance: number; available_balance: number; investment: number; market_value: number;
  net_worth: number; unrealized_pnl: number; realized_pnl: number; total_pnl: number; return_percent: number;
}
export type Portfolio = Overview & { holdings: Holding[] };
export interface WatchItem { symbol: string; stock: Stock | null }

export interface Allocation {
  by_stock: { symbol: string; value: number; percent: number }[];
  by_sector: { sector: string; value: number; percent: number }[];
}
export interface Risk { level: string; largest_holding_percent: number; diversification_score: number; note: string }
export interface StockStat { symbol: string; trades: number; bought: number; sold: number; charges: number; realized_pnl: number; unrealized_pnl: number }
export interface Behaviour {
  total_orders: number; by_status: Record<string, number>; by_side: Record<string, number>; by_type: Record<string, number>;
  cancel_rate_percent: number; win_rate_percent: number; total_charges_paid: number;
}
export interface Monthly { month: string; trades: number; bought: number; sold: number; charges: number; realized_pnl: number }
export type Row = Record<string, string | number>;

export interface Ipo { company: string; units: string; date_range: string; announcement_date: string; url: string }
export interface Dividend { symbol: string; bonus: Num | null; cash: Num | null; total: Num | null; announce: string | null; fiscalYear: string }
export interface Notice { id: string | number; title: string; body: string; created_at?: string; expiresAt?: string }
export interface Disclosure { id: string | number; symbol: string; title: string; source: string; publishedAt: string }
