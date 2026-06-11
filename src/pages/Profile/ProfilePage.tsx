import { useState } from 'react';
import { User, Mail, Building, Calendar, Camera, Save, Lock } from 'lucide-react';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import Card, { CardContent, CardHeader } from '../../components/ui/Card';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { authApi } from '../../services/api';

export default function ProfilePage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [name, setName] = useState(user?.name || '');
  const [email] = useState(user?.email || '');
  const [department, setDepartment] = useState(user?.department || '');
  const [isLoading, setIsLoading] = useState(false);

  // Password fields
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [passwordLoading, setPasswordLoading] = useState(false);

  const handleSave = async () => {
    if (!name.trim()) {
      showToast('error', 'Name cannot be empty');
      return;
    }

    setIsLoading(true);
    try {
      const result = await authApi.updateProfile({ name: name.trim(), department: department.trim() });
      if (result.success) {
        // Update localStorage with new user data
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
          const userData = JSON.parse(storedUser);
          userData.name = name.trim();
          localStorage.setItem('user', JSON.stringify(userData));
        }
        showToast('success', 'Profile updated successfully');
      } else {
        showToast('error', result.error || 'Failed to update profile');
      }
    } catch {
      showToast('error', 'Network error. Please try again.');
    }
    setIsLoading(false);
  };

  const handlePasswordChange = async () => {
    if (!newPassword) {
      showToast('error', 'Please enter a new password');
      return;
    }
    if (newPassword.length < 6) {
      showToast('error', 'Password must be at least 6 characters');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      showToast('error', 'Passwords do not match');
      return;
    }

    setPasswordLoading(true);
    try {
      const result = await authApi.updateProfile({ password: newPassword });
      if (result.success) {
        showToast('success', 'Password updated successfully');
        setCurrentPassword('');
        setNewPassword('');
        setConfirmNewPassword('');
      } else {
        showToast('error', result.error || 'Failed to update password');
      }
    } catch {
      showToast('error', 'Network error. Please try again.');
    }
    setPasswordLoading(false);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Profile</h1>
        <p className="text-sm text-slate-500 mt-1">Manage your account settings</p>
      </div>

      {/* Avatar Section */}
      <Card glass>
        <CardContent className="p-6">
          <div className="flex items-center gap-6">
            <div className="relative">
              <div className="w-20 h-20 rounded-2xl gradient-primary flex items-center justify-center text-white text-2xl font-bold shadow-md">
                {user?.name?.charAt(0)?.toUpperCase() || 'U'}
              </div>
              <button className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-white border-2 border-slate-100 flex items-center justify-center text-slate-400 hover:text-primary-600 hover:border-primary-200 transition-colors cursor-pointer shadow-sm">
                <Camera className="w-3.5 h-3.5" />
              </button>
            </div>
            <div>
              <h2 className="text-lg font-semibold text-slate-900">{user?.name || 'User'}</h2>
              <p className="text-sm text-slate-500">{user?.email || ''}</p>
              <p className="text-xs text-slate-400 mt-1 capitalize">Role: {user?.role || 'user'}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Profile Form */}
      <Card glass>
        <CardHeader>
          <h3 className="text-sm font-semibold text-slate-800">Personal Information</h3>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <Input
              label="Full Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              icon={<User className="w-4 h-4" />}
              placeholder="Your full name"
            />

            <Input
              label="Email Address"
              value={email}
              disabled
              icon={<Mail className="w-4 h-4" />}
              placeholder="Email"
            />

            <Input
              label="Department"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              icon={<Building className="w-4 h-4" />}
              placeholder="Your department (optional)"
            />

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Member Since</label>
              <div className="flex items-center gap-2 text-sm text-slate-600">
                <Calendar className="w-4 h-4 text-slate-400" />
                {user?.createdAt
                  ? new Date(user.createdAt).toLocaleDateString('en-US', {
                      month: 'long',
                      day: 'numeric',
                      year: 'numeric',
                    })
                  : 'N/A'}
              </div>
            </div>

            <div className="pt-2">
              <Button variant="primary" onClick={handleSave} isLoading={isLoading}>
                <Save className="w-4 h-4 mr-1" />
                Save Changes
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Password Change */}
      <Card glass>
        <CardHeader>
          <h3 className="text-sm font-semibold text-slate-800">Change Password</h3>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <Input
              label="Current Password"
              type="password"
              placeholder="Enter current password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              icon={<Lock className="w-4 h-4" />}
            />
            <Input
              label="New Password"
              type="password"
              placeholder="Enter new password (min 6 characters)"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              icon={<Lock className="w-4 h-4" />}
            />
            <Input
              label="Confirm New Password"
              type="password"
              placeholder="Confirm new password"
              value={confirmNewPassword}
              onChange={(e) => setConfirmNewPassword(e.target.value)}
              icon={<Lock className="w-4 h-4" />}
            />
            <div className="pt-2">
              <Button variant="outline" onClick={handlePasswordChange} isLoading={passwordLoading}>
                Update Password
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
