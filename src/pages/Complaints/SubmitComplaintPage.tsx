import { useState, type FormEvent, type ChangeEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { FileText, Upload, X, AlertCircle, CheckCircle2, Sparkles } from 'lucide-react';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import Card, { CardContent, CardHeader } from '../../components/ui/Card';
import { complaintsApi } from '../../services/api';
import { useToast } from '../../context/ToastContext';

// Categories matching backend Complaint schema enum values exactly
const CATEGORIES = [
  { value: 'Technical', label: 'Technical', desc: 'System, software, or infrastructure issues' },
  { value: 'Administrative', label: 'Administrative', desc: 'Policy, management, or process issues' },
  { value: 'Urgent', label: 'Urgent', desc: 'Requires immediate attention' },
];

const MAX_DESCRIPTION_LENGTH = 2000;
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

export default function SubmitComplaintPage() {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [aiResult, setAiResult] = useState<{ category: string; priority: string; department: string } | null>(null);
  const navigate = useNavigate();
  const { showToast } = useToast();

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!title.trim()) newErrors.title = 'Title is required';
    else if (title.trim().length < 5) newErrors.title = 'Title must be at least 5 characters';
    if (!description.trim()) newErrors.description = 'Description is required';
    else if (description.trim().length < 10) newErrors.description = 'Description must be at least 10 characters';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(e.target.files || []);
    const validFiles = selectedFiles.filter((file) => {
      if (file.size > MAX_FILE_SIZE) {
        setErrors((prev) => ({ ...prev, files: `${file.name} exceeds 10MB limit` }));
        return false;
      }
      return true;
    });
    setFiles((prev) => [...prev, ...validFiles]);
  };

  const removeFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
    setErrors((prev) => {
      const newErrors = { ...prev };
      delete newErrors.files;
      return newErrors;
    });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsLoading(true);
    setErrors({});

    try {
      // Send to backend — AI classifier will auto-assign category, priority, department
      const result = await complaintsApi.submit({
        title: title.trim(),
        description: description.trim(),
        category: category || undefined as any, // Optional: let AI decide if not selected
        attachments: files.length > 0 ? files : undefined,
      });

      if (result.success) {
        // Extract AI classification result from response
        const response = result as any;
        if (response.aiClassification) {
          setAiResult(response.aiClassification);
        }
        setIsSuccess(true);
        showToast('success', 'Complaint submitted successfully!');
        setTimeout(() => {
          navigate('/my-complaints');
        }, 3000);
      } else {
        const errMsg = result.error || 'Failed to submit complaint';
        setErrors({ general: errMsg });
        showToast('error', errMsg);
      }
    } catch {
      setErrors({ general: 'Network error. Please check your connection and try again.' });
      showToast('error', 'Network error. Please try again.');
    }

    setIsLoading(false);
  };

  if (isSuccess) {
    return (
      <div className="max-w-2xl mx-auto">
        <Card glass>
          <CardContent className="py-16 text-center">
            <div className="w-16 h-16 rounded-full bg-success-100 flex items-center justify-center mx-auto mb-4 animate-scale-in">
              <CheckCircle2 className="w-8 h-8 text-success-600" />
            </div>
            <h2 className="text-xl font-bold text-slate-900 mb-2">Complaint Submitted!</h2>
            <p className="text-sm text-slate-600 mb-6">
              Your complaint has been submitted successfully and will be reviewed shortly.
            </p>

            {/* AI Classification Result */}
            {aiResult && (
              <div className="mb-6 mx-auto max-w-xs p-4 rounded-xl bg-primary-50 border border-primary-100 animate-slide-up">
                <div className="flex items-center gap-2 mb-3 justify-center">
                  <Sparkles className="w-4 h-4 text-primary-600" />
                  <span className="text-xs font-semibold text-primary-700 uppercase tracking-wider">AI Classification</span>
                </div>
                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Category:</span>
                    <span className="font-semibold text-slate-800">{aiResult.category}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Priority:</span>
                    <span className="font-semibold text-slate-800">{aiResult.priority}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Department:</span>
                    <span className="font-semibold text-slate-800">{aiResult.department}</span>
                  </div>
                </div>
              </div>
            )}

            <Button variant="primary" onClick={() => navigate('/my-complaints')}>
              View My Complaints
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      {/* Page Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Submit a Complaint</h1>
        <p className="text-sm text-slate-500 mt-1">Fill out the form below to submit your grievance. AI will automatically classify it.</p>
      </div>

      <Card glass>
        <CardHeader>
          <div className="flex items-center gap-2 text-sm text-slate-600">
            <Sparkles className="w-4 h-4 text-primary-500" />
            <span>AI will automatically assign category, priority, and department based on your description</span>
          </div>
        </CardHeader>
        <CardContent>
          {errors.general && (
            <div className="mb-6 p-4 rounded-xl bg-danger-50 border border-danger-100 text-sm text-danger-700 flex items-center gap-2 animate-scale-in">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              {errors.general}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Title */}
            <Input
              label="Complaint Title"
              type="text"
              placeholder="Brief summary of your complaint (min 5 characters)"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              error={errors.title}
              icon={<FileText className="w-4 h-4" />}
            />

            {/* Category - Optional override */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Category <span className="text-slate-400 font-normal">(optional — AI will auto-detect)</span>
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat.value}
                    type="button"
                    onClick={() => setCategory(category === cat.value ? '' : cat.value)}
                    className={`
                      p-3 rounded-xl border text-left transition-all duration-200 cursor-pointer
                      ${category === cat.value
                        ? 'border-primary-400 bg-primary-50 ring-2 ring-primary-200'
                        : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                      }
                    `}
                  >
                    <p className={`text-sm font-semibold ${category === cat.value ? 'text-primary-700' : 'text-slate-700'}`}>
                      {cat.label}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">{cat.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Description
              </label>
              <textarea
                value={description}
                onChange={(e) => {
                  if (e.target.value.length <= MAX_DESCRIPTION_LENGTH) {
                    setDescription(e.target.value);
                  }
                }}
                placeholder="Describe your complaint in detail. The AI analyzes this text to classify your issue automatically..."
                rows={6}
                className={`
                  w-full px-4 py-3 rounded-xl border bg-white text-sm resize-none
                  transition-all duration-200
                  placeholder:text-slate-400
                  focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-primary-400
                  ${errors.description ? 'border-danger-400' : 'border-slate-200 hover:border-slate-300'}
                `}
              />
              <div className="flex items-center justify-between mt-1.5">
                {errors.description ? (
                  <p className="text-sm text-danger-500 flex items-center gap-1">
                    <span className="w-1 h-1 rounded-full bg-danger-500 inline-block" />
                    {errors.description}
                  </p>
                ) : (
                  <span />
                )}
                <span className={`text-xs ${description.length > MAX_DESCRIPTION_LENGTH * 0.9 ? 'text-warning-600' : 'text-slate-400'}`}>
                  {description.length}/{MAX_DESCRIPTION_LENGTH}
                </span>
              </div>
            </div>

            {/* File Upload */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Attachments <span className="text-slate-400 font-normal">(optional)</span>
              </label>
              <div className="border-2 border-dashed border-slate-200 rounded-xl p-6 text-center hover:border-primary-300 hover:bg-primary-50/30 transition-all duration-200">
                <input
                  type="file"
                  multiple
                  onChange={handleFileChange}
                  className="hidden"
                  id="file-upload"
                  accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.gif"
                />
                <label htmlFor="file-upload" className="cursor-pointer">
                  <Upload className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                  <p className="text-sm text-slate-600 font-medium">
                    Click to upload or drag and drop
                  </p>
                  <p className="text-xs text-slate-400 mt-1">
                    PDF, DOC, JPG, PNG up to 10MB each
                  </p>
                </label>
              </div>

              {errors.files && (
                <p className="mt-1.5 text-sm text-danger-500">{errors.files}</p>
              )}

              {/* File List */}
              {files.length > 0 && (
                <div className="mt-3 space-y-2">
                  {files.map((file, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between px-3 py-2 rounded-lg bg-slate-50 border border-slate-100"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <FileText className="w-4 h-4 text-slate-400 flex-shrink-0" />
                        <span className="text-sm text-slate-700 truncate">{file.name}</span>
                        <span className="text-xs text-slate-400 flex-shrink-0">
                          ({(file.size / 1024).toFixed(1)} KB)
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFile(i)}
                        className="p-1 rounded-md text-slate-400 hover:text-danger-500 hover:bg-danger-50 transition-colors cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Submit */}
            <div className="flex items-center justify-end gap-3 pt-2">
              <Button
                type="button"
                variant="ghost"
                onClick={() => navigate(-1)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                isLoading={isLoading}
              >
                Submit Complaint
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
