import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { User, Mail, Phone, Code, Link as LinkIcon, FileText, Video } from "lucide-react";

export default function Dashboard() {
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/profile")
      .then(res => res.json())
      .then(data => setProfile(data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="text-slate-500 flex items-center gap-2"><div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div> Loading Data Core...</div>;
  if (!profile) return <div className="text-red-500">Error loading profile data.</div>;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <header className="mb-10">
        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Operator Overview</h1>
        <p className="text-sm text-slate-500 uppercase tracking-widest mt-1">System Status: Online</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Identity Card */}
        <div className="lg:col-span-1 bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="h-32 bg-slate-900 relative">
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
          </div>
          <div className="px-6 pb-6 relative">
            <img 
              src={profile.photo} 
              alt="Profile" 
              className="w-24 h-24 rounded-xl border-4 border-white shadow-lg -mt-12 mb-4 bg-slate-100 object-cover"
              referrerPolicy="no-referrer"
            />
            <h2 className="text-2xl font-bold text-slate-900">{profile.name}</h2>
            <p className="text-blue-600 font-medium text-sm mb-4">Senior Systems Engineer</p>
            
            <div className="space-y-3 mt-6">
              {profile.emails.map((email: string, idx: number) => (
                <div key={idx} className="flex items-center gap-3 text-sm text-slate-600">
                  <Mail size={16} className="text-slate-400" />
                  <span>{email}</span>
                </div>
              ))}
              <div className="flex items-center gap-3 text-sm text-slate-600">
                <Phone size={16} className="text-slate-400" />
                <span>{profile.phone}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Details & Skills */}
        <div className="lg:col-span-2 space-y-6">
          {/* About */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
            <div className="flex items-center gap-2 mb-4">
              <FileText size={20} className="text-blue-600" />
              <h3 className="text-lg font-bold text-slate-900">Executive Summary</h3>
            </div>
            <p className="text-slate-600 leading-relaxed">
              {profile.about}
            </p>
          </div>

          {/* Skills */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
            <div className="flex items-center gap-2 mb-4">
              <Code size={20} className="text-blue-600" />
              <h3 className="text-lg font-bold text-slate-900">Technical Competencies</h3>
            </div>
            <div className="flex flex-wrap gap-2">
              {profile.skills.map((skill: string, idx: number) => (
                <span 
                  key={idx} 
                  className="px-3 py-1 bg-slate-100 border border-slate-200 text-slate-700 text-sm font-medium rounded-md"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>

          {/* Video Intro */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
            <div className="flex items-center gap-2 mb-4">
              <Video size={20} className="text-blue-600" />
              <h3 className="text-lg font-bold text-slate-900">Visual Briefing</h3>
            </div>
            <div className="aspect-video bg-slate-900 rounded-xl overflow-hidden border border-slate-800">
              <video 
                src={profile.video} 
                controls 
                className="w-full h-full object-cover"
              >
                Your browser does not support the video tag.
              </video>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
