// ============================================
// Smart Grievance Solution - Type Definitions
// ============================================

// Backend uses capitalized values
export type ComplaintStatus = 'Pending' | 'In Progress' | 'Resolved' | 'pending' | 'in-progress' | 'resolved' | 'rejected';
export type ComplaintPriority = 'Low' | 'Medium' | 'High' | 'low' | 'medium' | 'high' | 'urgent';
export type ComplaintCategory = 'Technical' | 'Administrative' | 'Urgent' | 'technical' | 'administrative' | 'financial' | 'infrastructure' | 'academic' | 'other';
export type UserRole = 'user' | 'admin';

export interface User {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  department?: string;
  createdAt: string;
}

export interface Complaint {
  _id: string;
  title: string;
  description: string;
  category: ComplaintCategory;
  status: ComplaintStatus;
  priority: ComplaintPriority;
  user: string | { _id: string; name: string; email: string };
  userName?: string;
  assignedDepartment?: string;
  department?: string;
  attachments?: Attachment[];
  timeline?: TimelineEvent[];
  adminResponse?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Attachment {
  _id: string;
  filename: string;
  url: string;
  type: string;
  size: number;
}

export interface TimelineEvent {
  _id: string;
  status: ComplaintStatus;
  message: string;
  timestamp: string;
  updatedBy?: string | { _id: string; name: string; email: string };
}

export interface Notification {
  _id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  read: boolean;
  complaintId?: string;
  createdAt: string;
}

export interface DashboardStats {
  totalComplaints: number;
  pending: number;
  inProgress: number;
  resolved: number;
  rejected: number;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export interface SubmitComplaintData {
  title: string;
  description: string;
  category: ComplaintCategory;
  attachments?: File[];
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  total: number;
  page: number;
  limit: number;
}
