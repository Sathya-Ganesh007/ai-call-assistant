'use client';

import { useEffect, useState } from 'react';
import TranscriptModal from '@/components/TranscriptModal';

// ─── TYPES ───────────────────────────────────────────
type Overview = {
  totalLeads: number;
  activeCalls: number;
  appointmentsToday: number;
  openTickets: number;
};

type Call = {
  id: string;
  caller: string;
  role: string;
  duration: string;
  summary: string;
  platform: 'phone' | 'web' | 'mobile';
  time: string;
};

type Lead = {
  name: string;
  company: string;
  status: 'New' | 'Contacted' | 'Qualified' | 'Closed';
  lastContact: string;
  phone: string;
};

type Appointment = {
  customer: string;
  agent: string;
  time: string;
  status: 'Confirmed' | 'Pending' | 'Cancelled';
};

type DashboardData = {
  overview: Overview;
  recentCalls: Call[];
  leads: Lead[];
  appointments: Appointment[];
};

// ─── BADGE STYLES ────────────────────────────────────
const statusColor: Record<string, string> = {
  New:        'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300',
  Contacted:  'bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300',
  Qualified:  'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300',
  Closed:     'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400',
  Confirmed:  'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300',
  Pending:    'bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300',
  Cancelled:  'bg-red-100 text-red-600 dark:bg-red-900 dark:text-red-300',
};

const platformIcon: Record<string, string> = {
  phone:  '📞',
  web:    '🌐',
  mobile: '📱',
};

const roleColor: Record<string, string> = {
  customer:      'bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300',
  engineer:      'bg-teal-100 text-teal-700 dark:bg-teal-900 dark:text-teal-300',
  sales_team:    'bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-300',
  support_agent: 'bg-pink-100 text-pink-700 dark:bg-pink-900 dark:text-pink-300',
};

// ─── SKELETON ────────────────────────────────────────
const Skeleton = ({ className = '' }: { className?: string }) => (
  <div className={`animate-pulse bg-gray-200 dark:bg-gray-700 rounded ${className}`} />
);

// ─── MAIN DASHBOARD ──────────────────────────────────
export default function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<string | null>(null);
  const [selectedCall, setSelectedCall] = useState<Call | null>(null);

  const fetchData = async () => {
    try {
      const res = await fetch('/api/dashboard');
      const json = await res.json();
      setData(json);
    } catch (err) {
      console.error('Dashboard fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 30000); // refresh every 30s
    return () => clearInterval(interval);
  }, []);

  const updateLeadStatus = async (phone: string, status: string) => {
    setUpdating(phone);
    await fetch('/api/crm/update', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone, status }),
    });
    await fetchData();
    setUpdating(null);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-gray-100 p-6">

      {/* ── Header ── */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-semibold">CRM Dashboard</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            AI Voice Assistant — Live Overview
          </p>
        </div>
        <button
          onClick={fetchData}
          className="px-4 py-2 text-sm bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition"
        >
          Refresh
        </button>
      </div>

      {/* ── Overview Cards ── */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {loading ? (
          Array(4).fill(0).map((_, i) => (
            <Skeleton key={i} className="h-24" />
          ))
        ) : (
          [
            { label: 'Total Leads',       value: data?.overview.totalLeads,        color: 'text-blue-600' },
            { label: 'Active Calls',      value: data?.overview.activeCalls,       color: 'text-green-600' },
            { label: 'Appointments',      value: data?.overview.appointmentsToday, color: 'text-purple-600' },
            { label: 'Open Tickets',      value: data?.overview.openTickets,       color: 'text-orange-600' },
          ].map((card) => (
            <div key={card.label} className="bg-white dark:bg-gray-900 rounded-xl p-5 border border-gray-100 dark:border-gray-800">
              <p className="text-sm text-gray-500 dark:text-gray-400">{card.label}</p>
              <p className={`text-3xl font-semibold mt-1 ${card.color}`}>{card.value ?? 0}</p>
            </div>
          ))
        )}
      </div>

      {/* ── Leads Table ── */}
      <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800 mb-8">
        <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-800">
          <h2 className="font-semibold">Leads</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-500 dark:text-gray-400 border-b border-gray-100 dark:border-gray-800">
                <th className="px-6 py-3 font-medium">Name</th>
                <th className="px-6 py-3 font-medium">Company</th>
                <th className="px-6 py-3 font-medium">Status</th>
                <th className="px-6 py-3 font-medium">Last Contact</th>
                <th className="px-6 py-3 font-medium">Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array(4).fill(0).map((_, i) => (
                  <tr key={i}>
                    {Array(5).fill(0).map((_, j) => (
                      <td key={j} className="px-6 py-4">
                        <Skeleton className="h-4 w-24" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : data?.leads.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-gray-400">
                    No leads found. Calls will populate this table automatically.
                  </td>
                </tr>
              ) : (
                data?.leads.map((lead) => (
                  <tr
                    key={lead.phone}
                    className="border-b border-gray-50 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800 transition"
                  >
                    <td className="px-6 py-4 font-medium">{lead.name}</td>
                    <td className="px-6 py-4 text-gray-500 dark:text-gray-400">{lead.company}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColor[lead.status]}`}>
                        {lead.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-gray-500 dark:text-gray-400">{lead.lastContact}</td>
                    <td className="px-6 py-4">
                      <select
                        className="text-xs border border-gray-200 dark:border-gray-700 rounded-lg px-2 py-1 bg-white dark:bg-gray-800 cursor-pointer"
                        value={lead.status}
                        disabled={updating === lead.phone}
                        onChange={(e) => updateLeadStatus(lead.phone, e.target.value)}
                      >
                        {['New', 'Contacted', 'Qualified', 'Closed'].map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── Bottom Grid: Calls + Appointments ── */}
      <div className="grid md:grid-cols-2 gap-6">

        {/* Recent Calls */}
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800">
          <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-800">
            <h2 className="font-semibold">Recent Calls</h2>
          </div>
          <div className="divide-y divide-gray-50 dark:divide-gray-800">
            {loading ? (
              Array(3).fill(0).map((_, i) => (
                <div key={i} className="px-6 py-4 space-y-2">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-3 w-48" />
                </div>
              ))
            ) : data?.recentCalls.length === 0 ? (
              <p className="px-6 py-10 text-center text-gray-400 text-sm">
                No calls yet. They'll appear here automatically.
              </p>
            ) : (
              data?.recentCalls.map((call, i) => (
                <div
                  key={i}
                  className="px-6 py-4 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800 transition"
                  onClick={() => setSelectedCall(call)}
                >
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2">
                      <span>{platformIcon[call.platform]}</span>
                      <span className="font-medium text-sm">{call.caller}</span>
                      <span className={`px-2 py-0.5 rounded-full text-xs ${roleColor[call.role] || ''}`}>
                        {call.role}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-gray-400">{call.duration}</span>
                      <span className="text-xs text-purple-500 hover:underline font-medium">View →</span>
                    </div>
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{call.summary}</p>
                  <p className="text-xs text-gray-400 mt-1">{call.time}</p>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Appointments */}
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800">
          <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-800">
            <h2 className="font-semibold">Today's Appointments</h2>
          </div>
          <div className="divide-y divide-gray-50 dark:divide-gray-800">
            {loading ? (
              Array(3).fill(0).map((_, i) => (
                <div key={i} className="px-6 py-4 space-y-2">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-3 w-40" />
                </div>
              ))
            ) : data?.appointments.length === 0 ? (
              <p className="px-6 py-10 text-center text-gray-400 text-sm">
                No appointments today. Book one via voice!
              </p>
            ) : (
              data?.appointments.map((appt, i) => (
                <div key={i} className="px-6 py-4 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium">{appt.customer}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {appt.agent} · {appt.time}
                    </p>
                  </div>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColor[appt.status]}`}>
                    {appt.status}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

      </div>

      {selectedCall && (
        <TranscriptModal
          call={selectedCall}
          onClose={() => setSelectedCall(null)}
        />
      )}
    </div>
  );
}

