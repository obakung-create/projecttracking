import { useMemo } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import useProjects from '../hooks/useProjects';
import useSettings from '../hooks/useSettings';

function StatCard({ title, value, color, icon }) {
  return (
    <div
      className={`rounded-xl border p-5 ${
        {
          indigo: 'bg-indigo-50 text-indigo-700 border-indigo-200',
          green: 'bg-green-50 text-green-700 border-green-200',
          orange: 'bg-orange-50 text-orange-700 border-orange-200',
        }[color]
      }`}
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium opacity-80">{title}</p>
          <p className="text-4xl font-bold mt-1">{value}</p>
        </div>
        <span className="text-4xl">{icon}</span>
      </div>
    </div>
  );
}

function EmptyChart() {
  return <div className="h-52 flex items-center justify-center text-gray-300 text-sm">ยังไม่มีข้อมูล</div>;
}

export default function DashboardPage() {
  const { projects, loading } = useProjects();
  const { settings, getStatusColor } = useSettings();
  const stats = useMemo(() => {
    const total = projects.length;
    const golive = projects.filter((project) => project.status === 'Golive').length;
    return {
      total,
      golive,
      inProgress: total - golive,
      byStatus: settings.statuses
        .map((status) => ({
          name: status.label,
          value: projects.filter((project) => project.status === status.label).length,
          color: status.color,
        }))
        .filter((status) => status.value > 0),
      byProduct: settings.products
        .map((product) => ({
          name: product,
          count: projects.filter((project) => project.product === product).length,
        }))
        .filter((product) => product.count > 0),
      byOwner: settings.owners.map((owner) => {
        const owned = projects.filter((project) => project.owner === owner);
        const statusBreakdown = settings.statuses.reduce(
          (counts, status) => (
            (counts[status.label] = owned.filter((item) => item.status === status.label).length),
            counts
          ),
          {},
        );
        return {
          owner,
          total: owned.length,
          done: owned.filter((item) => item.status === 'Golive').length,
          pending: owned.filter((item) => item.status !== 'Golive').length,
          statusBreakdown,
        };
      }),
    };
  }, [projects, settings]);
  return loading ? (
    <div className="text-center py-16 text-gray-400">กำลังโหลด...</div>
  ) : (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Dashboard</h1>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <StatCard title="Total Projects" value={stats.total} color="indigo" icon="📋" />
        <StatCard title="Golive" value={stats.golive} color="green" icon="✅" />
        <StatCard title="In Progress" value={stats.inProgress} color="orange" icon="⚙️" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h2 className="font-semibold text-gray-900 mb-4">Projects by Status</h2>
          {stats.byStatus.length === 0 ? (
            <EmptyChart />
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie
                  data={stats.byStatus}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={90}
                  label={({ value }) => value}
                >
                  {stats.byStatus.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(value, name) => [value, name]} />
                <Legend formatter={(value) => <span className="text-xs text-gray-700">{value}</span>} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h2 className="font-semibold text-gray-900 mb-4">Projects by Product</h2>
          {stats.byProduct.length === 0 ? (
            <EmptyChart />
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart
                data={stats.byProduct}
                margin={{
                  top: 5,
                  right: 10,
                  left: -20,
                  bottom: 5,
                }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis
                  dataKey="name"
                  tick={{
                    fontSize: 12,
                  }}
                />
                <YAxis
                  tick={{
                    fontSize: 12,
                  }}
                  allowDecimals={false}
                />
                <Tooltip />
                <Bar dataKey="count" fill="#6366F1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <h2 className="font-semibold text-gray-900 mb-4">Projects by Owner</h2>
        {stats.byOwner.every((entry) => entry.total === 0) ? (
          <EmptyChart />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {stats.byOwner.map((entry) => (
              <div key={entry.owner} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-semibold text-gray-800">{entry.owner}</span>
                  <span className="text-2xl font-bold text-indigo-600">{entry.total}</span>
                </div>
                <div className="flex gap-3 mb-3 text-xs text-gray-500">
                  <span className="text-green-600 font-medium">
                    {'✅ Done: '}
                    {entry.done}
                  </span>
                  <span className="text-orange-500 font-medium">
                    {'⏳ Pending: '}
                    {entry.pending}
                  </span>
                </div>
                <div className="space-y-1">
                  {settings.statuses.map((status) => {
                    const count = entry.statusBreakdown[status.label] ?? 0;
                    return count === 0 ? null : (
                      <div key={status.label} className="flex items-center gap-2">
                        <span
                          className="w-2 h-2 rounded-full flex-shrink-0"
                          style={{
                            backgroundColor: status.color,
                          }}
                        />
                        <span className="text-xs text-gray-600 truncate flex-1">{status.label}</span>
                        <span className="text-xs font-medium text-gray-700">{count}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
