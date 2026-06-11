import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Clock,
  CheckCircle2,
  AlertCircle,
  FileText,
  MessageSquare,
  Paperclip,
  XCircle,
} from 'lucide-react';
import Card, { CardContent, CardHeader } from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import { CardSkeleton } from '../../components/ui/Skeleton';
import type { Complaint } from '../../types';
import { complaintsApi } from '../../services/api';

// Normalized status helpers
function normalizeStatus(s: string): string {
  return s.toLowerCase().replace(/\s+/g, '-');
}

const statusIcons: Record<string, React.ReactNode> = {
  'pending': <Clock className="w-5 h-5" />,
  'in-progress': <AlertCircle className="w-5 h-5" />,
  'resolved': <CheckCircle2 className="w-5 h-5" />,
  'rejected': <XCircle className="w-5 h-5" />,
};

const statusColors: Record<string, string> = {
  'pending': 'text-amber-600 bg-amber-100 border-amber-200',
  'in-progress': 'text-primary-600 bg-primary-100 border-primary-200',
  'resolved': 'text-emerald-600 bg-emerald-100 border-emerald-200',
  'rejected': 'text-danger-600 bg-danger-100 border-danger-200',
};

const timelineKeys = ['pending', 'in-progress', 'resolved'];

export default function ComplaintDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const [complaint, setComplaint] = useState<Complaint | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    if (id) loadComplaint(id);
  }, [id]);

  const loadComplaint = async (complaintId: string) => {
    setIsLoading(true);
    try {
      const result = await complaintsApi.getById(complaintId);
      if (result.success && result.data) {
        setComplaint(result.data as Complaint);
      }
    } catch {
      // API not connected
    }
    setIsLoading(false);
  };

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <CardSkeleton />
        <CardSkeleton />
      </div>
    );
  }

  if (!complaint) {
    return (
      <div className="max-w-4xl mx-auto">
        <Card glass>
          <CardContent className="py-16 text-center">
            <FileText className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <h2 className="text-lg font-semibold text-slate-700 mb-2">Complaint Not Found</h2>
            <p className="text-sm text-slate-500 mb-6">The complaint you're looking for doesn't exist or you don't have permission to view it.</p>
            <Button variant="primary" onClick={() => navigate('/my-complaints')}>
              Back to Complaints
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const normalizedStatus = normalizeStatus(complaint.status);
  const currentStatusIndex = timelineKeys.indexOf(normalizedStatus);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Back Button */}
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-sm text-slate-600 hover:text-primary-600 transition-colors cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Complaints
      </button>

      {/* Header Card */}
      <Card glass>
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xs font-mono text-slate-400">#{complaint._id.slice(-6)}</span>
                <Badge variant="category" category={complaint.category} />
              </div>
              <h1 className="text-xl font-bold text-slate-900 mb-2">{complaint.title}</h1>
              <div className="flex items-center gap-4 text-sm text-slate-500">
                <span>
                  Submitted on{' '}
                  {new Date(complaint.createdAt).toLocaleDateString('en-US', {
                    month: 'long',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="priority" priority={complaint.priority} />
              <Badge variant="status" status={complaint.status} />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Status Timeline */}
      <Card glass>
        <CardHeader>
          <h3 className="text-sm font-semibold text-slate-800">Status Timeline</h3>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between relative">
            {/* Connection Line */}
            <div className="absolute top-5 left-[10%] right-[10%] h-0.5 bg-slate-200">
              <div
                className="h-full bg-primary-500 transition-all duration-1000"
                style={{
                  width: normalizedStatus === 'rejected'
                    ? '0%'
                    : `${(currentStatusIndex / (timelineKeys.length - 1)) * 100}%`,
                }}
              />
            </div>

            {timelineKeys.map((statusKey, i) => {
              const isCompleted = i <= currentStatusIndex && normalizedStatus !== 'rejected';
              const isCurrent = i === currentStatusIndex && normalizedStatus !== 'rejected';

              // Find matching timeline entry from backend
              const timelineEntry = complaint.timeline?.find((t) =>
                normalizeStatus(t.status) === statusKey
              );

              return (
                <div key={statusKey} className="relative flex flex-col items-center z-10 flex-1">
                  <div
                    className={`
                      w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all duration-500
                      ${isCompleted
                        ? statusColors[statusKey] || 'bg-white border-slate-200 text-slate-400'
                        : 'bg-white border-slate-200 text-slate-400'
                      }
                      ${isCurrent ? 'ring-4 ring-primary-100 scale-110' : ''}
                    `}
                  >
                    {statusIcons[statusKey]}
                  </div>
                  <span className={`text-xs font-medium mt-2 ${
                    isCompleted ? 'text-slate-800' : 'text-slate-400'
                  }`}>
                    {statusKey === 'in-progress' ? 'In Progress'
                      : statusKey.charAt(0).toUpperCase() + statusKey.slice(1)}
                  </span>
                  {timelineEntry && (
                    <span className="text-xs text-slate-400 mt-0.5">
                      {new Date(timelineEntry.timestamp).toLocaleDateString()}
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          {normalizedStatus === 'rejected' && (
            <div className="mt-4 p-3 rounded-xl bg-danger-50 border border-danger-100 text-sm text-danger-700 flex items-center gap-2">
              <XCircle className="w-4 h-4" />
              This complaint has been rejected
            </div>
          )}
        </CardContent>
      </Card>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Description */}
        <Card glass className="lg:col-span-2">
          <CardHeader>
            <h3 className="text-sm font-semibold text-slate-800">Description</h3>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
              {complaint.description}
            </p>
          </CardContent>
        </Card>

        {/* Details Sidebar */}
        <div className="space-y-6">
          {/* Info Card */}
          <Card glass>
            <CardHeader>
              <h3 className="text-sm font-semibold text-slate-800">Details</h3>
            </CardHeader>
            <CardContent>
              <dl className="space-y-3">
                <div>
                  <dt className="text-xs text-slate-500 uppercase tracking-wider">Category</dt>
                  <dd className="text-sm font-medium text-slate-800 mt-0.5 capitalize">{complaint.category}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500 uppercase tracking-wider">Priority</dt>
                  <dd className="mt-0.5"><Badge variant="priority" priority={complaint.priority} /></dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500 uppercase tracking-wider">Department</dt>
                  <dd className="text-sm font-medium text-slate-800 mt-0.5">
                    {complaint.department || 'Not assigned yet'}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500 uppercase tracking-wider">Last Updated</dt>
                  <dd className="text-sm text-slate-700 mt-0.5">
                    {new Date(complaint.updatedAt).toLocaleDateString('en-US', {
                      month: 'long',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </dd>
                </div>
              </dl>
            </CardContent>
          </Card>

          {/* Attachments */}
          <Card glass>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Paperclip className="w-4 h-4 text-slate-400" />
                <h3 className="text-sm font-semibold text-slate-800">
                  Attachments ({complaint.attachments?.length || 0})
                </h3>
              </div>
            </CardHeader>
            <CardContent>
              {complaint.attachments && complaint.attachments.length > 0 ? (
                <div className="space-y-2">
                  {complaint.attachments.map((file) => (
                    <a
                      key={file._id}
                      href={file.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-50 hover:bg-slate-100 text-sm text-slate-700 transition-colors"
                    >
                      <FileText className="w-4 h-4 text-slate-400" />
                      <span className="truncate">{file.filename}</span>
                    </a>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-slate-500">No attachments</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Admin Response */}
      <Card glass>
        <CardHeader>
          <div className="flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-slate-400" />
            <h3 className="text-sm font-semibold text-slate-800">Admin Response</h3>
          </div>
        </CardHeader>
        <CardContent>
          {complaint.adminResponse ? (
            <div className="p-4 rounded-xl bg-primary-50 border border-primary-100">
              <p className="text-sm text-slate-700 leading-relaxed">{complaint.adminResponse}</p>
            </div>
          ) : (
            <div className="py-8 text-center">
              <MessageSquare className="w-8 h-8 text-slate-300 mx-auto mb-2" />
              <p className="text-sm text-slate-500">No response from admin yet</p>
              <p className="text-xs text-slate-400 mt-1">You'll be notified when the admin responds</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
