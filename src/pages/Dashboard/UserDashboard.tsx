import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FileText,
  Clock,
  CheckCircle2,
  AlertCircle,
  ArrowUpRight,
  BarChart3,
  PlusCircle,
  CalendarDays,
} from 'lucide-react';
import Card, { CardContent, CardHeader } from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import EmptyState from '../../components/ui/EmptyState';
import { StatsSkeleton, TableSkeleton } from '../../components/ui/Skeleton';
import type { Complaint } from '../../types';
import { complaintsApi } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

interface DashboardData {
  totalComplaints: number;
  pending: number;
  inProgress: number;
  resolved: number;
}

export default function UserDashboard() {
  const [stats, setStats] = useState<DashboardData | null>(null);
  const [recentComplaints, setRecentComplaints] = useState<Complaint[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    setIsLoading(true);
    try {
      // Fetch user's own complaints and compute stats from real data
      const complaintsRes = await complaintsApi.getMy({ limit: 100 });

      if (complaintsRes.success) {
        const response = complaintsRes as unknown as {
          success: boolean;
          data: Complaint[];
          total: number;
        };
        const allComplaints = response.data || [];

        // Calculate real stats from actual complaint data
        const pending = allComplaints.filter((c) =>
          c.status === 'Pending' || c.status === 'pending'
        ).length;
        const inProgress = allComplaints.filter((c) =>
          c.status === 'In Progress' || c.status === 'in-progress'
        ).length;
        const resolved = allComplaints.filter((c) =>
          c.status === 'Resolved' || c.status === 'resolved'
        ).length;

        setStats({
          totalComplaints: response.total || allComplaints.length,
          pending,
          inProgress,
          resolved,
        });

        // Show last 5 as recent
        setRecentComplaints(allComplaints.slice(0, 5));
      }
    } catch {
      // API not connected yet
    }
    setIsLoading(false);
  };

  // Get current greeting based on time
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  const hasComplaints = stats && stats.totalComplaints > 0;

  const statCards = [
    {
      label: 'Total Complaints',
      value: stats?.totalComplaints ?? 0,
      icon: <FileText className="w-5 h-5" />,
      color: 'text-primary-600',
      bg: 'bg-primary-50',
      borderAccent: 'border-l-primary-500',
    },
    {
      label: 'Pending',
      value: stats?.pending ?? 0,
      icon: <Clock className="w-5 h-5" />,
      color: 'text-amber-600',
      bg: 'bg-amber-50',
      borderAccent: 'border-l-amber-500',
    },
    {
      label: 'In Progress',
      value: stats?.inProgress ?? 0,
      icon: <AlertCircle className="w-5 h-5" />,
      color: 'text-blue-600',
      bg: 'bg-blue-50',
      borderAccent: 'border-l-blue-500',
    },
    {
      label: 'Resolved',
      value: stats?.resolved ?? 0,
      icon: <CheckCircle2 className="w-5 h-5" />,
      color: 'text-emerald-600',
      bg: 'bg-emerald-50',
      borderAccent: 'border-l-emerald-500',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {getGreeting()}, {user?.name?.split(' ')[0] || 'there'}
          </h1>
          <div className="flex items-center gap-2 mt-1.5">
            <CalendarDays className="w-4 h-4 text-slate-400" />
            <p className="text-sm text-slate-500">{today}</p>
          </div>
        </div>
        <button
          onClick={() => navigate('/submit-complaint')}
          className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl gradient-primary text-white text-sm font-semibold hover:opacity-90 transition-all duration-200 cursor-pointer shadow-md hover:shadow-lg"
        >
          <PlusCircle className="w-4 h-4" />
          New Complaint
        </button>
      </div>

      {/* Loading State */}
      {isLoading ? (
        <StatsSkeleton />
      ) : !hasComplaints ? (
        /* ===== EMPTY STATE — No complaints at all ===== */
        <Card glass>
          <CardContent className="py-20">
            <div className="text-center max-w-md mx-auto">
              <div className="w-20 h-20 rounded-2xl bg-primary-50 flex items-center justify-center mx-auto mb-6 animate-scale-in">
                <FileText className="w-10 h-10 text-primary-400" />
              </div>
              <h2 className="text-xl font-bold text-slate-800 mb-2">No complaints yet</h2>
              <p className="text-sm text-slate-500 mb-8 leading-relaxed">
                You haven't submitted any complaints yet. Submit your first complaint and our AI will automatically classify and route it to the right department.
              </p>
              <button
                onClick={() => navigate('/submit-complaint')}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl gradient-primary text-white font-semibold hover:opacity-90 transition-all cursor-pointer shadow-md"
              >
                <PlusCircle className="w-5 h-5" />
                Submit Your First Complaint
              </button>
            </div>
          </CardContent>
        </Card>
      ) : (
        /* ===== DASHBOARD WITH REAL DATA ===== */
        <>
          {/* Stats Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {statCards.map((stat, i) => (
              <Card key={i} hover glass className={`relative overflow-hidden border-l-4 ${stat.borderAccent}`}>
                <CardContent className="p-5">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-sm font-medium text-slate-500">{stat.label}</p>
                      <p className="text-3xl font-bold text-slate-900 mt-1">{stat.value}</p>
                    </div>
                    <div className={`w-11 h-11 rounded-xl ${stat.bg} ${stat.color} flex items-center justify-center`}>
                      {stat.icon}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Content Row */}
          <div className="grid lg:grid-cols-3 gap-6">
            {/* Status Distribution */}
            <Card glass className="lg:col-span-1">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-slate-800">Status Breakdown</h3>
                  <BarChart3 className="w-4 h-4 text-slate-400" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    { label: 'Pending', value: stats?.pending ?? 0, total: stats?.totalComplaints ?? 1, color: 'bg-amber-500' },
                    { label: 'In Progress', value: stats?.inProgress ?? 0, total: stats?.totalComplaints ?? 1, color: 'bg-blue-500' },
                    { label: 'Resolved', value: stats?.resolved ?? 0, total: stats?.totalComplaints ?? 1, color: 'bg-emerald-500' },
                  ].map((item, i) => {
                    const percentage = item.total > 0 ? Math.round((item.value / item.total) * 100) : 0;
                    return (
                      <div key={i}>
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="text-sm text-slate-600">{item.label}</span>
                          <span className="text-sm font-semibold text-slate-700">
                            {item.value} <span className="text-xs font-normal text-slate-400">({percentage}%)</span>
                          </span>
                        </div>
                        <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                          <div
                            className={`h-full rounded-full ${item.color} transition-all duration-1000`}
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Recent Complaints */}
            <Card glass className="lg:col-span-2">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-slate-800">Recent Complaints</h3>
                  <button
                    onClick={() => navigate('/my-complaints')}
                    className="text-xs text-primary-600 hover:text-primary-700 font-medium flex items-center gap-1 cursor-pointer"
                  >
                    View all <ArrowUpRight className="w-3 h-3" />
                  </button>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                {isLoading ? (
                  <div className="p-4">
                    <TableSkeleton rows={3} />
                  </div>
                ) : recentComplaints.length > 0 ? (
                  <div className="divide-y divide-slate-50">
                    {recentComplaints.map((complaint) => (
                      <div
                        key={complaint._id}
                        onClick={() => navigate(`/complaints/${complaint._id}`)}
                        className="flex items-center justify-between px-6 py-3.5 hover:bg-slate-50/80 transition-colors cursor-pointer group"
                      >
                        <div className="flex-1 min-w-0 mr-4">
                          <p className="text-sm font-medium text-slate-800 truncate group-hover:text-primary-700 transition-colors">
                            {complaint.title}
                          </p>
                          <p className="text-xs text-slate-500 mt-0.5">
                            {new Date(complaint.createdAt).toLocaleDateString('en-US', {
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric',
                            })}
                            {complaint.department && (
                              <span className="text-slate-300 mx-1.5">·</span>
                            )}
                            {complaint.department && (
                              <span>{complaint.department}</span>
                            )}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant="priority" priority={complaint.priority} />
                          <Badge variant="status" status={complaint.status} />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <EmptyState
                    title="No complaints yet"
                    description="Submit your first complaint to get started"
                    actionLabel="Submit Complaint"
                    onAction={() => navigate('/submit-complaint')}
                  />
                )}
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
