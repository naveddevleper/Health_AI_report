import { useEffect, useState } from 'react';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import LoadingAnimation from '../components/LoadingAnimation';
import api from '../services/api';

const COLORS = ['#22d3ee', '#f43f5e', '#34d399', '#f59e0b'];

export default function DashboardPage() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/reports').then(({ data }) => {
      setReports(data);
      setLoading(false);
    });
  }, []);

  const latestReport = reports[0] || null;
  const abnormalCount = reports.filter((report) => report.status === 'COMPLETED').length;
  const healthScore = Math.max(70, 100 - abnormalCount * 8);

  const pieData = [
    { name: 'Completed', value: abnormalCount },
    { name: 'Pending', value: Math.max(1, reports.length - abnormalCount) },
  ];

  const barData = [
    { name: 'Jan', value: 3 },
    { name: 'Feb', value: 5 },
    { name: 'Mar', value: 4 },
    { name: 'Apr', value: 7 },
    { name: 'May', value: 6 },
    { name: 'Jun', value: 8 },
  ];

  const timelineData = [
    { date: 'Apr 01', event: 'Uploaded CBC report' },
    { date: 'Apr 10', event: 'AI summary generated' },
    { date: 'Apr 20', event: 'Follow-up with doctor' },
  ];

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 shadow-xl">
        <h2 className="text-2xl font-semibold">Dashboard</h2>
        <p className="mt-2 text-slate-400">Health insights, trends, and recent report activity at a glance.</p>
      </div>

      {loading ? (
        <LoadingAnimation />
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5">
              <p className="text-sm text-slate-400">Total Reports</p>
              <p className="mt-2 text-3xl font-semibold">{reports.length}</p>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5">
              <p className="text-sm text-slate-400">Latest Report</p>
              <p className="mt-2 text-lg font-semibold">{latestReport?.title || 'No reports yet'}</p>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5">
              <p className="text-sm text-slate-400">Recent Chats</p>
              <p className="mt-2 text-3xl font-semibold">12</p>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5">
              <p className="text-sm text-slate-400">Health Score</p>
              <p className="mt-2 text-3xl font-semibold">{healthScore}/100</p>
            </div>
          </div>

          <div className="grid gap-6 xl:grid-cols-3">
            <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 xl:col-span-2">
              <h3 className="text-lg font-semibold">Report Activity</h3>
              <div className="mt-4 h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={barData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                    <XAxis dataKey="name" stroke="#94a3b8" />
                    <YAxis stroke="#94a3b8" />
                    <Tooltip />
                    <Bar dataKey="value" fill="#22d3ee" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6">
              <h3 className="text-lg font-semibold">Status Overview</h3>
              <div className="mt-4 h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={pieData} dataKey="value" nameKey="name" outerRadius={90} fill="#8884d8" label>
                      {pieData.map((entry, index) => (
                        <Cell key={entry.name} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-[1.2fr,0.8fr]">
            <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6">
              <h3 className="text-lg font-semibold">Trend Line</h3>
              <div className="mt-4 h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={barData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                    <XAxis dataKey="name" stroke="#94a3b8" />
                    <YAxis stroke="#94a3b8" />
                    <Tooltip />
                    <Line type="monotone" dataKey="value" stroke="#34d399" strokeWidth={3} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6">
              <h3 className="text-lg font-semibold">Timeline</h3>
              <div className="mt-4 space-y-4">
                {timelineData.map((item) => (
                  <div key={item.date} className="flex gap-3 rounded-2xl border border-slate-800 bg-slate-950/70 p-3">
                    <div className="mt-1 h-2.5 w-2.5 rounded-full bg-cyan-400" />
                    <div>
                      <p className="text-sm text-slate-400">{item.date}</p>
                      <p className="font-medium">{item.event}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
