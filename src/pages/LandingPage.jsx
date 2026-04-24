import React from 'react';
import { Link } from 'react-router-dom';
import { Shield, Activity, MapPin, Cpu } from 'lucide-react';

const FeatureCard = ({ icon: Icon, title, desc }) => (
  <div className="p-6 rounded-3xl bg-slate-900/40 backdrop-blur-xl border border-white/10 shadow-[0_8px_32px_rgba(0,0,0,0.3)] hover:bg-slate-800/40 transition-all">
    <div className="w-12 h-12 rounded-2xl bg-blue-500/20 flex items-center justify-center border border-blue-500/30 mb-6">
      <Icon className="w-6 h-6 text-blue-400" />
    </div>
    <h3 className="text-xl font-semibold text-white mb-2">{title}</h3>
    <p className="text-white/60 leading-relaxed">{desc}</p>
  </div>
);

const LandingPage = () => {
  return (
    <div className="min-h-screen bg-[#0b1326] flex flex-col relative overflow-hidden bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(59,130,246,0.15),rgba(255,255,255,0))]">
      {/* Navbar */}
      <nav className="flex items-center justify-between px-6 py-6 lg:px-12 relative z-10">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-500/20 rounded-lg border border-blue-500/30">
            <Cpu className="w-6 h-6 text-blue-400" />
          </div>
          <span className="text-xl font-bold text-white tracking-tight">Asset Guardian</span>
        </div>
        <div className="flex items-center gap-4">
          <Link to="/login" className="text-sm font-medium text-white/70 hover:text-white transition-colors">Sign In</Link>
          <Link to="/register" className="text-sm font-medium px-4 py-2 bg-white/10 hover:bg-white/20 border border-white/10 rounded-full text-white transition-all">Get Started</Link>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="flex-1 flex flex-col items-center justify-center px-6 text-center relative z-10 pt-20 pb-32">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-sm font-medium mb-8">
          <span className="w-2 h-2 rounded-full bg-blue-400 animate-pulse"></span>
          IoT Telemetry Platform v2.0
        </div>
        
        <h1 className="text-5xl md:text-7xl font-bold text-white tracking-tighter max-w-4xl leading-[1.1] mb-8">
          Monitor your physical assets with <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-400">ethereal precision</span>.
        </h1>
        
        <p className="text-lg md:text-xl text-white/50 max-w-2xl mb-12 leading-relaxed">
          The command center for ESP32-powered IoT devices. Track GPS, environmental data, motion events, and RFID access in real-time through a beautifully crafted glass interface.
        </p>
        
        <div className="flex flex-col sm:flex-row gap-4">
          <Link to="/register" className="px-8 py-4 bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white rounded-full font-medium shadow-[0_0_30px_rgba(59,130,246,0.3)] transition-all flex items-center justify-center gap-2">
            Deploy Now <Activity className="w-4 h-4" />
          </Link>
          <Link to="/dashboard" className="px-8 py-4 bg-white/5 hover:bg-white/10 border border-white/10 text-white rounded-full font-medium transition-all">
            View Live Demo
          </Link>
        </div>
      </main>

      {/* Features Grid */}
      <section className="px-6 lg:px-12 py-24 bg-black/20 border-t border-white/5 relative z-10">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <FeatureCard 
              icon={MapPin}
              title="Live GPS Tracking"
              desc="Pinpoint your assets anywhere in the world with real-time location data and geofence alerts."
            />
            <FeatureCard 
              icon={Activity}
              title="Environmental Data"
              desc="Monitor temperature and humidity with precision sensors. Get notified instantly when thresholds are breached."
            />
            <FeatureCard 
              icon={Shield}
              title="Advanced Security"
              desc="Detect unauthorized movement, tampering, and log all RFID access attempts with bank-grade security."
            />
          </div>
        </div>
      </section>
      
      {/* Decorative Orbs */}
      <div className="absolute top-1/4 left-0 w-96 h-96 bg-blue-600/20 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-indigo-600/10 rounded-full blur-[120px] pointer-events-none"></div>
    </div>
  );
};

export default LandingPage;
