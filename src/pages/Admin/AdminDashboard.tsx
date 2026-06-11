import { useState, useEffect } from 'react';
import {
  FileText,
  Clock,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
  Users,
  BarChart3,
} from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import Card, { CardContent, CardHeader } from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import EmptyState from '../../components/ui/EmptyState';
import { StatsSkeleton, TableSkeleton } from '../../components/ui/Skeleton';
import type { Complaint, DashboardStats, ComplaintStatus } from '../../types';
import { dashboardApi, complaintsApi } from '../../services/api';

const DEPARTMENTS = [
  'IT Department',
  'Administration',
  'Finance',
  'Infrastructure',
  'Academic Affairs',
  'Student Services',
];

const PIE_COLORS = ['#f59e0b', '#6366f1', '#10b981', '#ef4444'];

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    setIsLoading(true);
    try {
      const [statsRes, complaintsRes] = await Promise.all([
        dashboardApi.getAdminStats(),
        complaintsApi.getAll({ limit: 10 }),
      ]);
      if (statsRes.success && statsRes.data) {
        setStats(statsRes.data as unknown as DashboardStats);
      }
      if (complaintsRes.success) {
        const response = complaintsRes as unknown as { success: boolean; data: Complaint[] };
        setComplaints(response.data || []);
      }
    } catch {
      // API not connected
    }
    setIsLoading(false);
  };

  const handleStatusUpdate = async (complaintId: string, newStatus: ComplaintStatus) => {
    try {
      await complaintsApi.updateStatus(complaintId, newStatus);
      setComplaints((prev) =>
        prev.map((c) => (c._id === complaintId ? { ...c, status: newStatus } : c))
      );
    } catch {
      // API not connected
    }
  };

  const handleAssignDepartment = async (complaintId: string, department: string) => {
    try {
      await complaintsApi.assignDepartment(complaintId, department);
      setComplaints((prev) =>
        prev.map((c) => (c._id === complaintId ? { ...c, department: department } : c))
      );
    } catch {
      // API not connected
    }
  };

  const pieData = stats ? [
    { name: 'Pending', value: stats.pending },
    { name: 'In Progress', value: stats.inProgress },
    { name: 'Resolved', value: stats.resolved },
    { name: 'Rejected', value: stats.rejected },
  ] : [];

  const barData = [
    { name: 'Mon', complaints: 0 },
    { name: 'Tue', complaints: 0 },
    { name: 'Wed', complaints: 0 },
    { name: 'Thu', complaints: 0 },
    { name: 'Fri', complaints: 0 },
    { name: 'Sat', complaints: 0 },
    { name: 'Sun', complaints: 0 },
  ];

  const statCards = [
    {
      label: 'Total Complaints',
      value: stats?.totalComplaints ?? 0,
      icon: <FileText className="w-5 h-5" />,
      color: 'text-primary-600',
      bg: 'bg-primary-50',
      trend: '+15%',
    },
    {
      label: 'Pending Review',
      value: stats?.pending ?? 0,
      icon: <Clock className="w-5 h-5" />,
      color: 'text-warning-600',
      bg: 'bg-warning-50',
      trend: null,
    },
    {
      label: 'In Progress',
      value: stats?.inProgress ?? 0,
      icon: <AlertCircle className="w-5 h-5" />,
      color: 'text-blue-600',
      bg: 'bg-blue-50',
      trend: null,
    },
    {
      label: 'Resolved',
      value: stats?.resolved ?? 0,
      icon: <CheckCircle2 className="w-5 h-5" />,
      color: 'text-success-600',
      bg: 'bg-success-50',
      trend: '+22%',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Admin Dashboard</h1>
          <p className="text-sm text-slate-500 mt-1">Overview of all complaint activity</p>
        </div>
        <div className="flex items-center gap-2 text-sm text-slate-500">
          <Users className="w-4 h-4" />
          <span>Admin Panel</span>
        </div>
      </div>

      {/* Stats */}
      {isLoading ? (
        <StatsSkeleton />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {statCards.map((stat, i) => (
            <Card key={i} hover className="relative overflow-hidden">
              <CardContent className="p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-500">{stat.label}</p>
                    <p className="text-3xl font-bold text-slate-900 mt-1">{stat.value}</p>
                    {stat.trend && (
                      <div className="flex items-center gap-1 mt-2">
                        <TrendingUp className="w-3 h-3 text-success-500" />
                        <span className="text-xs font-medium text-success-600">{stat.trend}</span>
                      </div>
                    )}
                  </div>
                  <div className={`w-11 h-11 rounded-xl ${stat.bg} ${stat.color} flex items-center justify-center`}>
                    {stat.icon}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Charts Row */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Pie Chart */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-slate-400" />
              <h3 className="text-sm font-semibold text-slate-800">Complaints Distribution</h3>
            </div>
          </CardHeader>
          <CardContent>
            {stats && stats.totalComplaints > 0 ? (
              <div className="flex items-center gap-6">
                <ResponsiveContainer width="50%" height={200}>
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={80}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {pieData.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={PIE_COLORS[index]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
                <div className="space-y-3">
                  {pieData.map((entry, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: PIE_COLORS[i] }} />
                      <span className="text-sm text-slate-600">{entry.name}</span>
                      <span className="text-sm font-semibold text-slate-800 ml-auto">{entry.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="h-[200px] flex items-center justify-center text-sm text-slate-500">
                No data available yet
              </div>
            )}
          </CardContent>
        </Card>

        {/* Bar Chart */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-slate-400" />
              <h3 className="text-sm font-semibold text-slate-800">Weekly Trend</h3>
            </div>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={barData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#94a3b8' }} />
                <YAxis tick={{ fontSize: 12, fill: '#94a3b8' }} />
                <Tooltip />
                <Bar dataKey="complaints" fill="#6366f1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* All Complaints Table */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-800">All Complaints</h3>
            <span className="text-xs text-slate-500">{complaints.length} complaints</span>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-4">
              <TableSkeleton rows={5} />
            </div>
          ) : complaints.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100">
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">ID</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Title</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Category</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Priority</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Department</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {complaints.map((complaint) => (
                    <tr key={complaint._id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-4 py-3">
                        <span className="text-xs font-mono text-slate-400">#{complaint._id.slice(-6)}</span>
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-sm font-medium text-slate-800 truncate max-w-[200px]">{complaint.title}</p>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant="category" category={complaint.category} />
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant="status" status={complaint.status} />
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant="priority" priority={complaint.priority} />
                      </td>
                      <td className="px-4 py-3">
                        <select
                          value={complaint.department || ''}
                          onChange={(e) => handleAssignDepartment(complaint._id, e.target.value)}
                          className="text-xs px-2 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 focus:ring-2 focus:ring-primary-400 focus:border-primary-400 cursor-pointer"
                        >
                          <option value="">Assign...</option>
                          {DEPARTMENTS.map((dept) => (
                            <option key={dept} value={dept}>{dept}</option>
                          ))}
                        </select>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          {complaint.status !== 'In Progress' && complaint.status !== 'Resolved' && (
                            <button
                              onClick={() => handleStatusUpdate(complaint._id, 'In Progress' as ComplaintStatus)}
                              className="px-2 py-1 text-xs font-medium rounded-md bg-primary-50 text-primary-700 hover:bg-primary-100 transition-colors cursor-pointer"
                            >
                              Process
                            </button>
                          )}
                          {complaint.status !== 'Resolved' && (
                            <button
                              onClick={() => handleStatusUpdate(complaint._id, 'Resolved' as ComplaintStatus)}
                              className="px-2 py-1 text-xs font-medium rounded-md bg-success-50 text-success-700 hover:bg-success-100 transition-colors cursor-pointer"
                            >
                              Resolve
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyState
              title="No complaints yet"
              description="Complaints will appear here when users submit them"
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
