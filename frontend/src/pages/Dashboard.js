import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  UsersIcon, ShoppingBagIcon, BanknotesIcon, ChartBarIcon,
  BuildingStorefrontIcon, ChevronDownIcon, PlusIcon,
} from '@heroicons/react/24/outline';
import { analyticsAPI, storeAPI } from '../services/api';
import { toast } from 'react-toastify';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar,
} from 'recharts';
import StatCard from '../components/StatCard';
import SyncButton from '../components/SyncButton';
import DateRangeSelector from '../components/DateRangeSelector';
import ChartTooltip from '../components/ChartTooltip';
import Segmented from '../components/Segmented';
import { useWorkspace } from '../components/AppShell';
import { formatCurrency, formatNumber, getDateRanges } from '../utils/helpers';

const PERIODS = [
  { value: '7days', label: '7D' }, { value: '30days', label: '30D' },
  { value: '90days', label: '90D' }, { value: '1year', label: '1Y' },
];
const GROUPS = [
  { value: 'day', label: 'Day' }, { value: 'week', label: 'Week' }, { value: 'month', label: 'Month' },
];

const compactCurrency = (v) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', notation: 'compact', maximumFractionDigits: 1 }).format(v);

const formatTick = (v, group = 'day') => {
  if (!v) return '';
  if (group === 'week') return `W${String(v).split('-')[1]}`;
  if (group === 'month') {
    const [y, m] = String(v).split('-');
    return new Date(Number(y), Number(m) - 1, 1).toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
  }
  const d = new Date(`${String(v).slice(0, 10)}T00:00:00`);
  return Number.isNaN(d.getTime()) ? v : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

const axisProps = { tickLine: false, axisLine: false, tick: { fill: '#94a3b8', fontSize: 12 } };

const EmptyChart = ({ label }) => (
  <div className="flex h-[280px] flex-col items-center justify-center text-center">
    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100">
      <ChartBarIcon className="h-5 w-5 text-slate-400" />
    </div>
    <p className="mt-3 text-sm font-medium text-slate-700">No {label} in this period</p>
    <p className="mt-1 text-xs text-slate-500">Try a wider range, or sync your store to pull in recent data.</p>
  </div>
);

const ChartCard = ({ title, subtitle, controls, loading, empty, emptyLabel, children }) => (
  <section className="card p-5">
    <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
      <div>
        <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
        <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>
      </div>
      {controls}
    </div>
    {loading ? <div className="skeleton h-[280px] w-full" /> : empty ? <EmptyChart label={emptyLabel} /> : children}
  </section>
);

const Avatar = ({ first, last, email }) => {
  const text = ((first || '')[0] || (email || '')[0] || '?') + ((last || '')[0] || '');
  return (
    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-50 text-xs font-semibold uppercase text-primary-700 ring-1 ring-primary-100">
      {text}
    </span>
  );
};

const RankBadge = ({ rank }) => {
  const tone = rank === 1 ? 'bg-amber-100 text-amber-700' : rank === 2 ? 'bg-slate-200 text-slate-700' : rank === 3 ? 'bg-orange-100 text-orange-700' : 'bg-slate-100 text-slate-500';
  return <span className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold tabular-nums ${tone}`}>{rank}</span>;
};

const TableSkeleton = ({ rows = 5 }) => (
  <div className="space-y-3 p-5">{Array.from({ length: rows }).map((_, i) => <div key={i} className="skeleton h-9 w-full" />)}</div>
);

const Dashboard = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [ordersData, setOrdersData] = useState([]);
  const [topCustomers, setTopCustomers] = useState([]);
  const [topProducts, setTopProducts] = useState([]);
  const [revenueData, setRevenueData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [revenueLoading, setRevenueLoading] = useState(false);
  const [selectedDateRange, setSelectedDateRange] = useState(getDateRanges().last30Days);
  const [period, setPeriod] = useState('30days');
  const [groupBy, setGroupBy] = useState('day');

  const { setActiveStore } = useWorkspace();
  const [stores, setStores] = useState([]);
  const [selectedStoreId, setSelectedStoreId] = useState('');
  const [storesLoaded, setStoresLoaded] = useState(false);

  useEffect(() => {
    const fetchStores = async () => {
      try {
        const response = await storeAPI.getStores();
        const fetched = response.data.stores || [];
        setStores(fetched);
        if (fetched.length === 1) setSelectedStoreId(fetched[0].id);
      } catch (error) {
        console.error('Failed to fetch stores:', error);
        toast.error(error.response?.status === 429 ? 'Too many requests. Please wait a moment and refresh.' : 'Failed to load stores', { toastId: 'stores-load-error' });
      } finally {
        setStoresLoaded(true);
      }
    };
    fetchStores();
  }, []);

  const fetchDashboardData = useCallback(async () => {
    if (!storesLoaded) return;
    if (stores.length === 0) { setLoading(false); return; }
    setLoading(true);
    try {
      const baseParams = {
        startDate: selectedDateRange.start.toISOString(),
        endDate: selectedDateRange.end.toISOString(),
        ...(selectedStoreId && { storeId: selectedStoreId }),
      };
      const [dashboard, orders, customers, products] = await Promise.all([
        analyticsAPI.getDashboard(baseParams),
        analyticsAPI.getOrdersByDate({ ...baseParams, groupBy }),
        analyticsAPI.getTopCustomers({ limit: 5, ...(selectedStoreId && { storeId: selectedStoreId }) }),
        analyticsAPI.getProducts({ limit: 5, ...(selectedStoreId && { storeId: selectedStoreId }) }).catch(() => ({ data: { data: [] } })),
      ]);
      setDashboardData(dashboard.data.data);
      setOrdersData(orders.data.data);
      setTopCustomers(customers.data.data);
      setTopProducts(products.data.data);
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  }, [selectedDateRange, selectedStoreId, storesLoaded, stores.length, groupBy]);

  const fetchRevenue = useCallback(async () => {
    if (!storesLoaded || stores.length === 0) return;
    setRevenueLoading(true);
    try {
      const res = await analyticsAPI.getRevenue({ period, ...(selectedStoreId && { storeId: selectedStoreId }) });
      setRevenueData(res.data.data.analytics);
    } catch (error) {
      console.error('Failed to fetch revenue:', error);
      toast.error('Failed to load revenue trend');
    } finally {
      setRevenueLoading(false);
    }
  }, [period, selectedStoreId, storesLoaded, stores.length]);

  useEffect(() => { fetchDashboardData(); }, [fetchDashboardData]);
  useEffect(() => { fetchRevenue(); }, [fetchRevenue]);

  const handleSyncComplete = async () => {
    fetchDashboardData();
    fetchRevenue();
    try {
      const response = await storeAPI.getStores();
      setStores(response.data.stores || []);
    } catch (e) { /* non-fatal */ }
  };

  const selectedStore = stores.find((s) => s.id === selectedStoreId);

  useEffect(() => {
    setActiveStore(selectedStore ? { name: selectedStore.storeName, status: selectedStore.status } : null);
  }, [selectedStore, setActiveStore]);
  const kpiLoading = loading && !dashboardData;
  const rangeLabel = selectedDateRange.label.toLowerCase();

  if (!storesLoaded) {
    return (
      <div className="space-y-6">
        <div className="skeleton h-28 w-full" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">{[0, 1, 2, 3].map((i) => <div key={i} className="skeleton h-32" />)}</div>
        <div className="skeleton h-72 w-full" />
      </div>
    );
  }

  if (stores.length === 0) {
    return (
      <div className="card mx-auto mt-10 max-w-lg px-6 py-14 text-center animate-fade-up">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-primary-50 ring-1 ring-primary-100">
          <BuildingStorefrontIcon className="h-6 w-6 text-primary-600" />
        </div>
        <h3 className="mt-4 text-base font-semibold text-slate-900">No stores connected</h3>
        <p className="mx-auto mt-1 max-w-sm text-sm text-slate-500">Connect a Shopify store to start syncing orders, customers and products.</p>
        <Link to="/profile" className="btn-primary mt-6"><PlusIcon className="h-4 w-4" /> Connect a store</Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-4">
      {/* Page heading */}
      <div>
        <h2 className="font-display text-3xl tracking-tight text-slate-900">
          {selectedStore ? selectedStore.storeName : 'All stores'}
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          {selectedDateRange.label} · {stores.filter((s) => s.status === 'active').length} of {stores.length} {stores.length === 1 ? 'store' : 'stores'} active
        </p>
      </div>

      {/* Control bar */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative">
          <BuildingStorefrontIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
          <select
            aria-label="Store"
            value={selectedStoreId}
            onChange={(e) => setSelectedStoreId(e.target.value)}
            className="input h-10 appearance-none py-0 pl-9 pr-9 font-medium"
          >
            {stores.length > 1 && <option value="">All stores</option>}
            {stores.map((s) => (
              <option key={s.id} value={s.id}>{s.storeName}{s.status !== 'active' ? ' (inactive)' : ''}</option>
            ))}
          </select>
          <ChevronDownIcon className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
        </div>
        <DateRangeSelector onDateRangeChange={(r) => setSelectedDateRange(r)} selectedRange={selectedDateRange} />
        <div className="ml-auto">
          <SyncButton storeId={selectedStoreId || null} lastSyncAt={selectedStore?.lastSyncAt} onSyncComplete={handleSyncComplete} />
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Total customers" tone="indigo" loading={kpiLoading} icon={<UsersIcon />}
          value={formatNumber(dashboardData?.totalCustomers || 0)} />
        <StatCard title="Total orders" tone="emerald" loading={kpiLoading} icon={<ShoppingBagIcon />}
          value={formatNumber(dashboardData?.totalOrders || 0)}
          subValue={formatNumber(dashboardData?.ordersInRange || 0)} subLabel={`in ${rangeLabel}`} />
        <StatCard title="Total revenue" tone="amber" loading={kpiLoading} icon={<BanknotesIcon />}
          value={formatCurrency(dashboardData?.totalRevenue || 0)}
          subValue={formatCurrency(dashboardData?.revenueInRange || 0)} subLabel={`in ${rangeLabel}`} />
        <StatCard title="Average order value" tone="sky" loading={kpiLoading} icon={<ChartBarIcon />}
          value={formatCurrency(dashboardData?.averageOrderValue || 0)} />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <ChartCard
          title="Revenue trend" subtitle="Daily revenue" loading={revenueLoading && revenueData.length === 0}
          empty={revenueData.length === 0} emptyLabel="revenue"
          controls={<Segmented label="Revenue period" options={PERIODS} value={period} onChange={setPeriod} />}
        >
          <div className={revenueLoading ? 'opacity-50 transition-opacity' : 'transition-opacity'}>
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={revenueData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="revFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#0b7d54" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="#0b7d54" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} stroke="#e2e8f0" strokeDasharray="3 3" />
                <XAxis dataKey="date" {...axisProps} tickFormatter={(v) => formatTick(v)} minTickGap={24} />
                <YAxis {...axisProps} width={56} tickFormatter={compactCurrency} />
                <Tooltip cursor={{ stroke: '#cbd5e1' }} content={<ChartTooltip labelFormatter={(l) => formatTick(l)} formatters={{ revenue: formatCurrency }} />} />
                <Area type="monotone" dataKey="revenue" name="Revenue" stroke="#0b7d54" strokeWidth={2} fill="url(#revFill)" activeDot={{ r: 4, strokeWidth: 2, stroke: '#fff' }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard
          title="Orders by date" subtitle={`Orders in ${rangeLabel}`} loading={loading && ordersData.length === 0}
          empty={ordersData.length === 0} emptyLabel="orders"
          controls={<Segmented label="Group orders by" options={GROUPS} value={groupBy} onChange={setGroupBy} />}
        >
          <div className={loading ? 'opacity-50 transition-opacity' : 'transition-opacity'}>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={ordersData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="ordFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#0b7d54" />
                    <stop offset="100%" stopColor="#7bcfa9" />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} stroke="#e2e8f0" strokeDasharray="3 3" />
                <XAxis dataKey="date" {...axisProps} tickFormatter={(v) => formatTick(v, groupBy)} minTickGap={24} />
                <YAxis {...axisProps} width={36} allowDecimals={false} />
                <Tooltip cursor={{ fill: 'rgba(11,125,84,0.06)' }} content={<ChartTooltip labelFormatter={(l) => formatTick(l, groupBy)} formatters={{ orderCount: formatNumber }} />} />
                <Bar dataKey="orderCount" name="Orders" fill="url(#ordFill)" radius={[4, 4, 0, 0]} maxBarSize={32} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
      </div>

      {/* Tables */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <section className="card overflow-hidden">
          <div className="border-b border-slate-100 px-5 py-4">
            <h3 className="text-sm font-semibold text-slate-900">Top customers</h3>
            <p className="mt-0.5 text-xs text-slate-500">Ranked by lifetime spend</p>
          </div>
          {loading && topCustomers.length === 0 ? <TableSkeleton /> : topCustomers.length === 0 ? (
            <p className="px-5 py-10 text-center text-sm text-slate-500">No customers yet — sync a store to import them.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-100">
                <thead className="bg-slate-50/60">
                  <tr><th className="th w-12">#</th><th className="th">Customer</th><th className="th text-right">Orders</th><th className="th text-right">Spent</th></tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {topCustomers.map((c, i) => (
                    <tr key={c.id} className="transition hover:bg-slate-50/70">
                      <td className="px-5 py-3"><RankBadge rank={i + 1} /></td>
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <Avatar first={c.firstName} last={c.lastName} email={c.email} />
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-slate-900">{[c.firstName, c.lastName].filter(Boolean).join(' ') || 'Unnamed customer'}</p>
                            <p className="truncate text-xs text-slate-500">{c.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3 text-right text-sm text-slate-600 tabular-nums">{formatNumber(c.ordersCount || 0)}</td>
                      <td className="px-5 py-3 text-right text-sm font-semibold text-slate-900 tabular-nums">{formatCurrency(c.totalSpent || 0)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="card overflow-hidden">
          <div className="border-b border-slate-100 px-5 py-4">
            <h3 className="text-sm font-semibold text-slate-900">Top products</h3>
            <p className="mt-0.5 text-xs text-slate-500">Ranked by units sold</p>
          </div>
          {loading && topProducts.length === 0 ? <TableSkeleton /> : topProducts.length === 0 ? (
            <p className="px-5 py-10 text-center text-sm text-slate-500">No product sales yet — sync a store to import them.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-100">
                <thead className="bg-slate-50/60">
                  <tr><th className="th w-12">#</th><th className="th">Product</th><th className="th text-right">Units</th><th className="th text-right">Revenue</th></tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {topProducts.map((p, i) => {
                    const max = topProducts[0]?.totalQuantity || 1;
                    return (
                      <tr key={`${p.product?.title}-${i}`} className="transition hover:bg-slate-50/70">
                        <td className="px-5 py-3"><RankBadge rank={i + 1} /></td>
                        <td className="px-5 py-3">
                          <p className="truncate text-sm font-medium text-slate-900">{p.product?.title || 'Unknown product'}</p>
                          <p className="truncate text-xs text-slate-500">{[p.product?.vendor, p.product?.productType].filter(Boolean).join(' · ') || '—'}</p>
                          <div className="mt-1.5 h-1 w-full max-w-[160px] rounded-full bg-slate-100">
                            <div className="h-1 rounded-full bg-primary-500" style={{ width: `${Math.max(4, (p.totalQuantity / max) * 100)}%` }} />
                          </div>
                        </td>
                        <td className="px-5 py-3 text-right text-sm text-slate-600 tabular-nums">{formatNumber(p.totalQuantity)}</td>
                        <td className="px-5 py-3 text-right text-sm font-semibold text-slate-900 tabular-nums">{formatCurrency(p.totalRevenue)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default Dashboard;
