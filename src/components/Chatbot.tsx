import { useState, useRef, useEffect, type KeyboardEvent, type FormEvent } from 'react';
import { MessageCircle, X, Send, Bot, User, Sparkles } from 'lucide-react';

// ---- Chatbot Response Engine (Frontend-only) ----

interface ChatMessage {
  id: string;
  text: string;
  sender: 'user' | 'bot';
  timestamp: Date;
}

const RESPONSES: { keywords: string[]; reply: string }[] = [
  {
    keywords: ['submit', 'file', 'new complaint', 'create complaint', 'lodge', 'register complaint', 'make complaint'],
    reply: '📝 To submit a complaint:\n\n1. Click **"Submit Complaint"** from the sidebar\n2. Enter a clear title describing your issue\n3. Provide a detailed description\n4. (Optional) Select a category — our AI will auto-detect it!\n5. Click **Submit**\n\nOur AI will automatically classify and route your complaint.',
  },
  {
    keywords: ['track', 'status', 'check', 'where', 'progress', 'update'],
    reply: '📊 To track your complaint:\n\n1. Go to **"My Complaints"** from the sidebar\n2. You\'ll see all your complaints with current status\n3. Click on any complaint to see the full timeline\n\nStatuses: 🟡 Pending → 🔵 In Progress → 🟢 Resolved',
  },
  {
    keywords: ['login', 'sign in', 'access', 'cannot login', 'password wrong'],
    reply: '🔐 Having trouble logging in?\n\n• Make sure your **email** and **password** are correct\n• Password must be at least **6 characters**\n• Check if Caps Lock is on\n• If you forgot your password, contact the admin\n\nStill stuck? Try registering a new account.',
  },
  {
    keywords: ['register', 'sign up', 'create account', 'new account', 'join'],
    reply: '👤 To create an account:\n\n1. Click **"Create Account"** on the login page\n2. Enter your full name, email, and password\n3. Confirm your password\n4. Click **"Create Account"**\n\nYou\'ll be automatically logged in!',
  },
  {
    keywords: ['hi', 'hello', 'hey', 'good morning', 'good afternoon', 'good evening'],
    reply: '👋 Hello! Welcome to Smart Grievance Support!\n\nI can help you with:\n• Submitting a complaint\n• Tracking complaint status\n• Login/registration issues\n• Understanding AI classification\n\nJust type your question!',
  },
  {
    keywords: ['ai', 'classify', 'classification', 'automatic', 'category', 'department', 'how does it work'],
    reply: '🤖 **AI Classification** works like this:\n\nWhen you submit a complaint, our AI analyzes your description and automatically:\n\n• **Categorizes** it (Technical, Administrative, Urgent)\n• Sets the **priority** (Low, Medium, High)\n• Routes it to the correct **department**\n\nThis happens instantly — no manual intervention needed!',
  },
  {
    keywords: ['priority', 'urgent', 'emergency', 'important', 'fast', 'quick'],
    reply: '⚡ Complaint priorities:\n\n• **Low** — General feedback, non-urgent issues\n• **Medium** — Standard issues needing attention\n• **High** — Important issues requiring quick resolution\n\nOur AI sets the priority automatically based on your description. Urgent keywords get flagged for faster review!',
  },
  {
    keywords: ['admin', 'response', 'reply', 'when', 'how long', 'waiting'],
    reply: '⏳ After submitting, the admin team will:\n\n1. Review your complaint\n2. Assign it to the right department\n3. Update the status to **In Progress**\n4. Provide a response\n5. Mark it as **Resolved** once handled\n\nYou can track all updates on the complaint details page.',
  },
  {
    keywords: ['dashboard', 'home', 'overview', 'stats', 'statistics'],
    reply: '📈 Your **Dashboard** shows:\n\n• Total complaints you\'ve submitted\n• Counts by status (Pending, In Progress, Resolved)\n• Status breakdown with percentages\n• Your most recent complaints\n\nAll data is real-time from the database!',
  },
  {
    keywords: ['delete', 'remove', 'cancel complaint'],
    reply: '🗑️ Currently, complaints cannot be deleted once submitted as they serve as official records. However, you can:\n\n• Contact admin to **close** a complaint\n• Leave a note explaining the situation\n\nThis ensures all grievances are properly documented.',
  },
  {
    keywords: ['thank', 'thanks', 'helpful', 'great', 'awesome', 'nice'],
    reply: '😊 You\'re welcome! Glad I could help.\n\nIf you have any other questions, feel free to ask. I\'m here 24/7 to assist you with the Smart Grievance system!',
  },
];

const DEFAULT_REPLY = '🤔 I\'m not sure I understand that. Try asking me about:\n\n• How to **submit** a complaint\n• How to **track** your complaint status\n• **Login** or **registration** issues\n• How **AI classification** works\n• Complaint **priorities**\n\nOr just say **"Hi"** to get started!';

function getBotResponse(userMessage: string): string {
  const lowerMessage = userMessage.toLowerCase().trim();

  for (const item of RESPONSES) {
    if (item.keywords.some((kw) => lowerMessage.includes(kw))) {
      return item.reply;
    }
  }

  return DEFAULT_REPLY;
}

// ---- Chatbot Component ----

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      text: '👋 Hi! I\'m the Smart Grievance Assistant.\n\nI can help you with submitting complaints, tracking status, and more. How can I help you today?',
      sender: 'bot',
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  // Focus input when opened
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 300);
    }
  }, [isOpen]);

  const sendDirectMessage = (text: string) => {
    if (!text.trim()) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      text: text.trim(),
      sender: 'user',
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    // Simulate typing delay for realism
    const delay = 600 + Math.random() * 800;
    setTimeout(() => {
      const botReply = getBotResponse(text.trim());
      const botMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        text: botReply,
        sender: 'bot',
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, botMsg]);
      setIsTyping(false);
    }, delay);
  };

  const sendMessage = () => {
    sendDirectMessage(input);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    sendMessage();
  };

  return (
    <>
      {/* Floating Chat Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`
          fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full
          flex items-center justify-center
          shadow-lg hover:shadow-xl
          transition-all duration-300 cursor-pointer
          ${isOpen
            ? 'bg-slate-700 hover:bg-slate-800 rotate-0'
            : 'gradient-primary hover:opacity-90 animate-pulse-soft'
          }
        `}
        id="chatbot-toggle"
        aria-label="Toggle chat assistant"
      >
        {isOpen ? (
          <X className="w-6 h-6 text-white" />
        ) : (
          <MessageCircle className="w-6 h-6 text-white" />
        )}
      </button>

      {/* Badge when closed */}
      {!isOpen && (
        <div className="fixed bottom-[84px] right-6 z-50 pointer-events-none animate-slide-up">
          <div className="bg-white rounded-xl shadow-lg px-3 py-2 text-xs font-medium text-slate-700 border border-slate-100">
            Need help? 💬
          </div>
        </div>
      )}

      {/* Chat Window */}
      <div
        className={`
          fixed bottom-24 right-6 z-50
          w-[380px] max-w-[calc(100vw-48px)]
          transition-all duration-300 origin-bottom-right
          ${isOpen
            ? 'scale-100 opacity-100 pointer-events-auto'
            : 'scale-75 opacity-0 pointer-events-none'
          }
        `}
      >
        <div className="rounded-2xl border border-slate-200/60 shadow-2xl overflow-hidden backdrop-blur-xl bg-white/95">
          {/* Header */}
          <div className="gradient-primary px-5 py-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white/15 backdrop-blur-sm flex items-center justify-center">
                <Bot className="w-5 h-5 text-white" />
              </div>
              <div className="flex-1">
                <h3 className="text-sm font-bold text-white">Smart Assistant</h3>
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="text-xs text-primary-100">Online • AI Powered</span>
                </div>
              </div>
              <Sparkles className="w-4 h-4 text-white/60" />
            </div>
          </div>

          {/* Messages */}
          <div className="h-[380px] overflow-y-auto px-4 py-4 space-y-4 bg-gradient-to-b from-slate-50/50 to-white scrollbar-thin">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-2.5 animate-slide-up ${
                  msg.sender === 'user' ? 'flex-row-reverse' : 'flex-row'
                }`}
              >
                {/* Avatar */}
                <div
                  className={`
                    w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 mt-1
                    ${msg.sender === 'bot'
                      ? 'bg-primary-100 text-primary-600'
                      : 'bg-slate-700 text-white'
                    }
                  `}
                >
                  {msg.sender === 'bot' ? (
                    <Bot className="w-3.5 h-3.5" />
                  ) : (
                    <User className="w-3.5 h-3.5" />
                  )}
                </div>

                {/* Bubble */}
                <div
                  className={`
                    max-w-[75%] px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed
                    ${msg.sender === 'bot'
                      ? 'bg-white border border-slate-100 text-slate-700 rounded-tl-md shadow-sm'
                      : 'gradient-primary text-white rounded-tr-md shadow-md'
                    }
                  `}
                >
                  {msg.text.split('\n').map((line, i) => (
                    <span key={i}>
                      {line.split(/(\*\*[^*]+\*\*)/).map((part, j) =>
                        part.startsWith('**') && part.endsWith('**') ? (
                          <strong key={j} className="font-semibold">{part.slice(2, -2)}</strong>
                        ) : (
                          <span key={j}>{part}</span>
                        )
                      )}
                      {i < msg.text.split('\n').length - 1 && <br />}
                    </span>
                  ))}
                </div>
              </div>
            ))}

            {/* Typing Indicator */}
            {isTyping && (
              <div className="flex gap-2.5 animate-slide-up">
                <div className="w-7 h-7 rounded-lg bg-primary-100 text-primary-600 flex items-center justify-center flex-shrink-0 mt-1">
                  <Bot className="w-3.5 h-3.5" />
                </div>
                <div className="bg-white border border-slate-100 rounded-2xl rounded-tl-md px-4 py-3 shadow-sm">
                  <div className="flex gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-slate-300 animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="w-2 h-2 rounded-full bg-slate-300 animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="w-2 h-2 rounded-full bg-slate-300 animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Quick Actions */}
          <div className="px-4 py-2 border-t border-slate-100 bg-slate-50/50">
            <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
              {['Submit complaint', 'Track status', 'Login help', 'AI features'].map((label) => (
                <button
                  key={label}
                  onClick={() => sendDirectMessage(label)}
                  className="flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-medium bg-white border border-slate-200 text-slate-600 hover:bg-primary-50 hover:text-primary-700 hover:border-primary-200 transition-all cursor-pointer"
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Input */}
          <form onSubmit={handleSubmit} className="px-4 py-3 border-t border-slate-100 bg-white">
            <div className="flex items-center gap-2">
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Type your question..."
                className="flex-1 px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-primary-400 transition-all"
              />
              <button
                type="submit"
                disabled={!input.trim()}
                className={`
                  w-10 h-10 rounded-xl flex items-center justify-center transition-all cursor-pointer
                  ${input.trim()
                    ? 'gradient-primary text-white shadow-md hover:shadow-lg hover:opacity-90'
                    : 'bg-slate-100 text-slate-400'
                  }
                `}
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
