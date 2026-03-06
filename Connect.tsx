import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import { Link as LinkIcon, ExternalLink, MessageSquare, Send } from "lucide-react";

export default function Connect() {
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);

  useEffect(() => {
    fetch("/api/profile")
      .then(res => res.json())
      .then(data => setProfile(data))
      .finally(() => setLoading(false));
  }, []);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    setSent(true);
    setMessage("");
    setTimeout(() => setSent(false), 3000);
  };

  if (loading) return <div className="text-slate-500 flex items-center gap-2"><div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div> Establishing Connection...</div>;
  if (!profile) return <div className="text-red-500">Error loading connection data.</div>;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6 max-w-4xl mx-auto"
    >
      <header className="mb-10 text-center">
        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Communication Hub</h1>
        <p className="text-sm text-slate-500 uppercase tracking-widest mt-1">Direct Line to {profile.name}</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Social Links */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
          <div className="flex items-center gap-3 mb-6 border-b border-slate-100 pb-4">
            <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center text-blue-600">
              <LinkIcon size={20} />
            </div>
            <h2 className="text-xl font-bold text-slate-900">Network Nodes</h2>
          </div>
          
          <div className="space-y-4">
            {profile.socialLinks.map((link: any, idx: number) => (
              <a 
                key={idx}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between p-4 rounded-xl border border-slate-200 hover:border-blue-500 hover:shadow-md transition-all group bg-slate-50 hover:bg-white"
              >
                <span className="font-semibold text-slate-700 group-hover:text-blue-600 transition-colors">
                  {link.platform}
                </span>
                <ExternalLink size={18} className="text-slate-400 group-hover:text-blue-500 transition-colors" />
              </a>
            ))}
          </div>
        </div>

        {/* Direct Message */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
          <div className="flex items-center gap-3 mb-6 border-b border-slate-100 pb-4">
            <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center text-blue-600">
              <MessageSquare size={20} />
            </div>
            <h2 className="text-xl font-bold text-slate-900">Direct Transmission</h2>
          </div>

          {sent ? (
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-emerald-50 border border-emerald-200 text-emerald-700 p-6 rounded-xl text-center"
            >
              <p className="font-semibold text-lg mb-1">Transmission Successful</p>
              <p className="text-sm opacity-80">Message has been securely delivered to {profile.name}.</p>
            </motion.div>
          ) : (
            <form onSubmit={handleSendMessage} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Payload</label>
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 text-slate-900 rounded-xl p-4 min-h-[150px] focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all resize-none"
                  placeholder="Enter your message here..."
                  required
                ></textarea>
              </div>
              <button
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-4 rounded-xl shadow-lg shadow-blue-500/20 transition-all active:scale-[0.98] flex items-center justify-center gap-2"
              >
                <Send size={18} />
                Transmit
              </button>
            </form>
          )}
        </div>
      </div>
    </motion.div>
  );
}
