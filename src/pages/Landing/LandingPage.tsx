import { Link } from 'react-router-dom';
import {
  Shield,
  Brain,
  BarChart3,
  Clock,
  CheckCircle2,
  ArrowRight,
  Zap,
  Eye,
  Users,
  ChevronRight,
  FileText,
  TrendingUp,
  Lock,
  Globe,
} from 'lucide-react';
import Button from '../../components/ui/Button';

export default function LandingPage() {
  return (
    <div className="min-h-screen">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 glass-strong border-b border-white/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center">
                <Shield className="w-5 h-5 text-white" />
              </div>
              <div>
                <span className="text-lg font-bold text-slate-800">Smart Grievance</span>
              </div>
            </div>
            <div className="hidden md:flex items-center gap-6">
              <a href="#features" className="text-sm text-slate-600 hover:text-primary-600 transition-colors">Features</a>
              <a href="#how-it-works" className="text-sm text-slate-600 hover:text-primary-600 transition-colors">How it Works</a>
              <a href="#benefits" className="text-sm text-slate-600 hover:text-primary-600 transition-colors">Benefits</a>
            </div>
            <div className="flex items-center gap-3">
              <Link to="/login">
                <Button variant="ghost" size="sm">Login</Button>
              </Link>
              <Link to="/register">
                <Button variant="primary" size="sm">Get Started</Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 px-4 overflow-hidden">
        {/* Background Decorations */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[800px] rounded-full bg-gradient-to-br from-primary-400/10 via-primary-300/5 to-transparent blur-3xl pointer-events-none" />
        <div className="absolute top-40 right-0 w-72 h-72 rounded-full bg-success-400/10 blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto relative">
          <div className="text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary-50 border border-primary-100 text-primary-700 text-sm font-medium mb-8 animate-fade-in">
              <Brain className="w-4 h-4" />
              AI-Powered Complaint Management
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 leading-tight mb-6 animate-slide-up">
              Smart Grievance
              <span className="block text-gradient">Redressal System</span>
            </h1>

            <p className="text-lg sm:text-xl text-slate-600 max-w-2xl mx-auto mb-10 animate-slide-up" style={{ animationDelay: '0.1s' }}>
              An intelligent platform that uses AI to classify, prioritize, and resolve
              complaints efficiently. Transparent, fast, and accountable.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-slide-up" style={{ animationDelay: '0.2s' }}>
              <Link to="/register">
                <Button variant="primary" size="lg">
                  File a Complaint
                  <ArrowRight className="w-5 h-5 ml-1" />
                </Button>
              </Link>
              <Link to="/login">
                <Button variant="outline" size="lg">
                  Track Your Complaint
                </Button>
              </Link>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-6 max-w-lg mx-auto mt-16 animate-slide-up" style={{ animationDelay: '0.3s' }}>
              <div className="text-center">
                <p className="text-2xl sm:text-3xl font-bold text-gradient">AI</p>
                <p className="text-xs sm:text-sm text-slate-500 mt-1">Classification</p>
              </div>
              <div className="text-center border-x border-slate-200">
                <p className="text-2xl sm:text-3xl font-bold text-gradient">24/7</p>
                <p className="text-xs sm:text-sm text-slate-500 mt-1">Availability</p>
              </div>
              <div className="text-center">
                <p className="text-2xl sm:text-3xl font-bold text-gradient">Real-time</p>
                <p className="text-xs sm:text-sm text-slate-500 mt-1">Tracking</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <span className="text-sm font-semibold text-primary-600 uppercase tracking-wider">Features</span>
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 mt-3 mb-4">
              Intelligent Complaint Management
            </h2>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto">
              Powered by cutting-edge AI to ensure every grievance is handled with precision and care.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                icon: <Brain className="w-6 h-6" />,
                title: 'AI Classification',
                description: 'Automatic categorization and priority assignment using natural language processing.',
                gradient: 'from-primary-500 to-primary-600',
              },
              {
                icon: <Eye className="w-6 h-6" />,
                title: 'Real-time Tracking',
                description: 'Track your complaint status in real-time with detailed timeline updates.',
                gradient: 'from-emerald-500 to-emerald-600',
              },
              {
                icon: <BarChart3 className="w-6 h-6" />,
                title: 'Smart Analytics',
                description: 'Comprehensive dashboards with insights into complaint patterns and resolution times.',
                gradient: 'from-violet-500 to-violet-600',
              },
              {
                icon: <Zap className="w-6 h-6" />,
                title: 'Fast Resolution',
                description: 'AI-driven routing ensures complaints reach the right department instantly.',
                gradient: 'from-amber-500 to-amber-600',
              },
              {
                icon: <Lock className="w-6 h-6" />,
                title: 'Secure & Private',
                description: 'End-to-end encryption and role-based access control protect your data.',
                gradient: 'from-rose-500 to-rose-600',
              },
              {
                icon: <Globe className="w-6 h-6" />,
                title: 'Transparent Process',
                description: 'Complete visibility into the complaint lifecycle from submission to resolution.',
                gradient: 'from-cyan-500 to-cyan-600',
              },
            ].map((feature, i) => (
              <div
                key={i}
                className="group relative bg-white rounded-2xl border border-slate-100 p-6 hover:shadow-glass-lg hover:-translate-y-1 transition-all duration-300"
              >
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${feature.gradient} flex items-center justify-center text-white mb-4 group-hover:scale-110 transition-transform duration-300`}>
                  {feature.icon}
                </div>
                <h3 className="text-lg font-semibold text-slate-800 mb-2">{feature.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section id="how-it-works" className="py-20 px-4 bg-gradient-to-b from-slate-50/80 to-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <span className="text-sm font-semibold text-primary-600 uppercase tracking-wider">Process</span>
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 mt-3 mb-4">
              How It Works
            </h2>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto">
              Simple, streamlined process from complaint submission to resolution.
            </p>
          </div>

          <div className="grid md:grid-cols-4 gap-8">
            {[
              {
                step: '01',
                icon: <FileText className="w-6 h-6" />,
                title: 'Submit Complaint',
                description: 'Fill out the complaint form with details and supporting documents.',
              },
              {
                step: '02',
                icon: <Brain className="w-6 h-6" />,
                title: 'AI Analysis',
                description: 'Our AI classifies, prioritizes, and routes your complaint automatically.',
              },
              {
                step: '03',
                icon: <Users className="w-6 h-6" />,
                title: 'Department Review',
                description: 'Assigned department reviews and works on resolving your grievance.',
              },
              {
                step: '04',
                icon: <CheckCircle2 className="w-6 h-6" />,
                title: 'Resolution',
                description: 'Get notified when your complaint is resolved with detailed feedback.',
              },
            ].map((step, i) => (
              <div key={i} className="relative text-center">
                {i < 3 && (
                  <div className="hidden md:block absolute top-10 left-[60%] right-[-40%]">
                    <div className="h-0.5 bg-gradient-to-r from-primary-300 to-primary-100 relative">
                      <ChevronRight className="absolute -right-1 -top-2 w-4 h-4 text-primary-300" />
                    </div>
                  </div>
                )}
                <div className="relative inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-primary-50 text-primary-600 mb-4">
                  {step.icon}
                  <span className="absolute -top-2 -right-2 w-7 h-7 rounded-full gradient-primary text-white text-xs font-bold flex items-center justify-center">
                    {step.step}
                  </span>
                </div>
                <h3 className="text-lg font-semibold text-slate-800 mb-2">{step.title}</h3>
                <p className="text-sm text-slate-600">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section id="benefits" className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <span className="text-sm font-semibold text-primary-600 uppercase tracking-wider">Benefits</span>
              <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 mt-3 mb-6">
                Why Choose Smart Grievance?
              </h2>
              <p className="text-lg text-slate-600 mb-8">
                Our platform transforms the way organizations handle complaints, making the process faster,
                more transparent, and data-driven.
              </p>

              <div className="space-y-4">
                {[
                  { icon: <Clock className="w-5 h-5" />, title: 'Faster Resolution Times', desc: 'AI reduces processing time by up to 60% compared to manual systems.' },
                  { icon: <TrendingUp className="w-5 h-5" />, title: 'Data-Driven Insights', desc: 'Analytics help identify recurring issues and improve service quality.' },
                  { icon: <Eye className="w-5 h-5" />, title: 'Complete Transparency', desc: 'Real-time status updates keep all stakeholders informed at every step.' },
                  { icon: <Users className="w-5 h-5" />, title: 'Improved Satisfaction', desc: 'Responsive handling builds trust and improves user experience.' },
                ].map((benefit, i) => (
                  <div key={i} className="flex items-start gap-4 p-4 rounded-xl hover:bg-white hover:shadow-glass transition-all duration-300">
                    <div className="w-10 h-10 rounded-xl bg-primary-50 text-primary-600 flex items-center justify-center flex-shrink-0">
                      {benefit.icon}
                    </div>
                    <div>
                      <h3 className="text-base font-semibold text-slate-800">{benefit.title}</h3>
                      <p className="text-sm text-slate-600 mt-0.5">{benefit.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative">
              <div className="bg-white rounded-2xl shadow-glass-lg border border-slate-100 p-8">
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 rounded-xl bg-success-50 border border-success-100">
                    <div className="flex items-center gap-3">
                      <CheckCircle2 className="w-5 h-5 text-success-600" />
                      <span className="text-sm font-medium text-success-700">Resolution Rate</span>
                    </div>
                    <span className="text-2xl font-bold text-success-700">95%</span>
                  </div>
                  <div className="flex items-center justify-between p-4 rounded-xl bg-primary-50 border border-primary-100">
                    <div className="flex items-center gap-3">
                      <Clock className="w-5 h-5 text-primary-600" />
                      <span className="text-sm font-medium text-primary-700">Avg. Response Time</span>
                    </div>
                    <span className="text-2xl font-bold text-primary-700">&lt;24h</span>
                  </div>
                  <div className="flex items-center justify-between p-4 rounded-xl bg-violet-50 border border-violet-100">
                    <div className="flex items-center gap-3">
                      <Brain className="w-5 h-5 text-violet-600" />
                      <span className="text-sm font-medium text-violet-700">AI Accuracy</span>
                    </div>
                    <span className="text-2xl font-bold text-violet-700">98%</span>
                  </div>
                  <div className="flex items-center justify-between p-4 rounded-xl bg-amber-50 border border-amber-100">
                    <div className="flex items-center gap-3">
                      <Users className="w-5 h-5 text-amber-600" />
                      <span className="text-sm font-medium text-amber-700">User Satisfaction</span>
                    </div>
                    <span className="text-2xl font-bold text-amber-700">4.8/5</span>
                  </div>
                </div>
              </div>
              {/* Decorative */}
              <div className="absolute -z-10 -top-4 -right-4 w-full h-full rounded-2xl bg-gradient-to-br from-primary-200/30 to-success-200/30 blur-sm" />
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <div className="gradient-primary rounded-3xl p-12 sm:p-16 relative overflow-hidden">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,rgba(255,255,255,0.1),transparent)] pointer-events-none" />
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4 relative">
              Ready to Get Started?
            </h2>
            <p className="text-lg text-primary-100 mb-8 max-w-xl mx-auto relative">
              Join the smart way of handling grievances. File your complaint today and experience transparent resolution.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 relative">
              <Link to="/register">
                <button className="px-8 py-3 bg-white text-primary-700 font-semibold rounded-xl hover:bg-primary-50 transition-colors shadow-lg cursor-pointer">
                  Create Account
                </button>
              </Link>
              <Link to="/login">
                <button className="px-8 py-3 border-2 border-white/30 text-white font-semibold rounded-xl hover:bg-white/10 transition-colors cursor-pointer">
                  Sign In
                </button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-12 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div className="md:col-span-2">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center">
                  <Shield className="w-5 h-5 text-white" />
                </div>
                <span className="text-lg font-bold text-white">Smart Grievance</span>
              </div>
              <p className="text-sm text-slate-500 max-w-sm">
                AI-powered complaint management system for transparent and efficient grievance redressal.
              </p>
            </div>
            <div>
              <h4 className="text-sm font-semibold text-white mb-3">Quick Links</h4>
              <ul className="space-y-2">
                <li><a href="#features" className="text-sm hover:text-white transition-colors">Features</a></li>
                <li><a href="#how-it-works" className="text-sm hover:text-white transition-colors">How it Works</a></li>
                <li><a href="#benefits" className="text-sm hover:text-white transition-colors">Benefits</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-sm font-semibold text-white mb-3">Legal</h4>
              <ul className="space-y-2">
                <li><span className="text-sm cursor-pointer hover:text-white transition-colors">Privacy Policy</span></li>
                <li><span className="text-sm cursor-pointer hover:text-white transition-colors">Terms of Service</span></li>
                <li><span className="text-sm cursor-pointer hover:text-white transition-colors">Contact</span></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-slate-800 pt-8 text-center">
            <p className="text-sm text-slate-500">
              © {new Date().getFullYear()} Smart Grievance Solution. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
