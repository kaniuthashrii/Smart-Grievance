import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Filter, FileText, ChevronLeft, ChevronRight } from 'lucide-react';
import Card, { CardContent, CardHeader } from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import EmptyState from '../../components/ui/EmptyState';
import { TableSkeleton } from '../../components/ui/Skeleton';
import type { Complaint } from '../../types';
import { complaintsApi } from '../../services/api';

const STATUS_FILTERS: { value: string; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'Pending', label: 'Pending' },
  { value: 'In Progress', label: 'In Progress' },
  { value: 'Resolved', label: 'Resolved' },
];

export default function MyComplaintsPage() {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const navigate = useNavigate();
  const limit = 10;

  useEffect(() => {
    loadComplaints();
  }, [statusFilter, currentPage]);

  const loadComplaints = async () => {
    setIsLoading(true);
    try {
      const params: { status?: string; page: number; limit: number; search?: string } = {
        page: currentPage,
        limit,
      };
      if (statusFilter !== 'all') params.status = statusFilter;
      if (searchQuery.trim()) params.search = searchQuery.trim();

      const result = await complaintsApi.getMy(params);
      if (result.success) {
        // Backend returns { success, data: [...], total, totalPages }
        const response = result as unknown as {
          success: boolean;
          data: Complaint[];
          total: number;
          totalPages: number;
        };
        setComplaints(response.data || []);
        setTotalPages(response.totalPages || 1);
      }
    } catch {
      // API not connected - shows empty state
    }
    setIsLoading(false);
  };

  const handleSearch = () => {
    setCurrentPage(1);
    loadComplaints();
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Complaints</h1>
          <p className="text-sm text-slate-500 mt-1">View and track all your submitted complaints</p>
        </div>
        <button
          onClick={() => navigate('/submit-complaint')}
          className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl gradient-primary text-white text-sm font-semibold hover:opacity-90 transition-opacity cursor-pointer shadow-md"
        >
          <FileText className="w-4 h-4" />
          New Complaint
        </button>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-3">
            {/* Search */}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search complaints..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm
                placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-400 focus:bg-white transition-all"
              />
            </div>

            {/* Status Filter */}
            <div className="flex items-center gap-2 overflow-x-auto">
              <Filter className="w-4 h-4 text-slate-400 flex-shrink-0" />
              {STATUS_FILTERS.map((filter) => (
                <button
                  key={filter.value}
                  onClick={() => {
                    setStatusFilter(filter.value);
                    setCurrentPage(1);
                  }}
                  className={`
                    px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all cursor-pointer
                    ${statusFilter === filter.value
                      ? 'bg-primary-100 text-primary-700'
                      : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                    }
                  `}
                >
                  {filter.label}
                </button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Complaints List */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-800">
              Complaints ({complaints.length})
            </h3>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-4">
              <TableSkeleton rows={5} />
            </div>
          ) : complaints.length > 0 ? (
            <>
              {/* Table Header */}
              <div className="hidden md:grid grid-cols-12 gap-4 px-6 py-3 bg-slate-50 border-b border-slate-100 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                <div className="col-span-1">ID</div>
                <div className="col-span-3">Title</div>
                <div className="col-span-2">Category</div>
                <div className="col-span-2">Status</div>
                <div className="col-span-2">Priority</div>
                <div className="col-span-2">Date</div>
              </div>

              {/* Table Rows */}
              <div className="divide-y divide-slate-50">
                {complaints.map((complaint) => (
                  <div
                    key={complaint._id}
                    onClick={() => navigate(`/complaints/${complaint._id}`)}
                    className="grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-4 px-6 py-4 hover:bg-slate-50 transition-colors cursor-pointer group"
                  >
                    <div className="md:col-span-1">
                      <span className="text-xs font-mono text-slate-400">
                        #{complaint._id.slice(-6)}
                      </span>
                    </div>
                    <div className="md:col-span-3">
                      <p className="text-sm font-medium text-slate-800 group-hover:text-primary-600 transition-colors truncate">
                        {complaint.title}
                      </p>
                    </div>
                    <div className="md:col-span-2">
                      <Badge variant="category" category={complaint.category} />
                    </div>
                    <div className="md:col-span-2">
                      <Badge variant="status" status={complaint.status} />
                    </div>
                    <div className="md:col-span-2">
                      <Badge variant="priority" priority={complaint.priority} />
                    </div>
                    <div className="md:col-span-2 text-sm text-slate-500">
                      {new Date(complaint.createdAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </div>
                  </div>
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-between px-6 py-4 border-t border-slate-100">
                  <p className="text-sm text-slate-500">
                    Page {currentPage} of {totalPages}
                  </p>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                      disabled={currentPage === 1}
                      className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                      disabled={currentPage === totalPages}
                      className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </>
          ) : (
            <EmptyState
              title="No complaints found"
              description={searchQuery || statusFilter !== 'all'
                ? 'Try adjusting your filters or search query'
                : 'You haven\'t submitted any complaints yet'
              }
              actionLabel="Submit Complaint"
              onAction={() => navigate('/submit-complaint')}
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
