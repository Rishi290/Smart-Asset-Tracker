import React from 'react';
import { Link } from 'react-router-dom';
import { Shield, Activity, MapPin, Cpu, User, LayoutDashboard, Thermometer, Radio, Zap, Server, Wifi, Lock } from 'lucide-react';
import { useAuth } from '../firebase/auth';

const FeatureCard = ({ icon: Icon, title, desc }) => (
  <div className="group p-6 rounded-3xl bg-slate-900/40 backdrop-blur-xl border border-white/10 shadow-[0_8px_32px_rgba(0,0,0,0.3)] hover:bg-slate-800/40 hover:border-blue-500/20 transition-all duration-300">
    <div className="w-12 h-12 rounded-2xl bg-blue-500/20 flex items-center justify-center border border-blue-500/30 mb-6 group-hover:scale-110 transition-transform duration-300">
      <Icon className="w-6 h-6 text-blue-400" />
    </div>
    <h3 className="text-xl font-semibold text-white mb-2">{title}</h3>
    <p className="text-white/60 leading-relaxed">{desc}</p>
  </div>
);

const StatCard = ({ value, label }) => (
  <div className="text-center p-6">
    <div className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-400 mb-2">{value}</div>
    <div className="text-sm text-white/50 uppercase tracking-wider font-medium">{label}</div>
  </div>
);

const TechBadge = ({ icon: Icon, label }) => (
  <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 hover:border-blue-500/20 transition-colors">
    <Icon className="w-4 h-4 text-blue-400" />
    <span className="text-sm text-white/70 font-medium">{label}</span>
  </div>
);

const LandingPage = () => {
  const { currentUser } = useAuth();

  return (
    <div className="min-h-screen bg-[#0b1326] flex flex-col relative overflow-hidden bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(59,130,246,0.15),rgba(255,255,255,0))]">
      {/* Navbar */}
      <nav className="sticky top-0 z-50 flex items-center justify-between px-6 py-5 lg:px-12 bg-[#0b1326]/80 backdrop-blur-md border-b border-white/5">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-500/20 rounded-lg border border-blue-500/30">
            <Cpu className="w-6 h-6 text-blue-400" />
          </div>
          <span className="text-xl font-bold text-white tracking-tight">Asset Guardian</span>
        </div>

        {currentUser ? (
          /* ── Logged-in Navbar ── */
          <div className="flex items-center gap-4">
            <Link
              to="/dashboard"
              className="flex items-center gap-2 text-sm font-medium px-5 py-2.5 bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white rounded-full shadow-[0_0_20px_rgba(59,130,246,0.3)] transition-all"
            >
              <LayoutDashboard className="w-4 h-4" />
              Go to Dashboard
            </Link>
            <div className="flex items-center gap-3 pl-4 border-l border-white/10">
              <div className="hidden sm:block text-right">
                <div className="text-sm font-medium text-white/90">{currentUser.displayName || currentUser.email?.split('@')[0]}</div>
                <div className="text-xs text-white/40">{currentUser.email}</div>
              </div>
              <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-blue-600 to-blue-400 p-[2px]">
                <div className="w-full h-full bg-[#0b1326] rounded-full flex items-center justify-center overflow-hidden">
                  {currentUser.photoURL ? (
                    <img src={currentUser.photoURL} alt="Avatar" className="w-full h-full object-cover" />
                  ) : (
                    <User className="w-5 h-5 text-blue-400" />
                  )}
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* ── Guest Navbar ── */
          <div className="flex items-center gap-4">
            <Link to="/login" className="text-sm font-medium text-white/70 hover:text-white transition-colors">Sign In</Link>
            <Link to="/register" className="text-sm font-medium px-4 py-2 bg-white/10 hover:bg-white/20 border border-white/10 rounded-full text-white transition-all">Get Started</Link>
          </div>
        )}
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
          The command center for ESP32-powered IoT devices. Track GPS, environmental data, and motion events in real-time through a beautifully crafted glass interface.
        </p>
        
        <div className="flex flex-col sm:flex-row gap-4">
          {currentUser ? (
            <Link to="/dashboard" className="px-8 py-4 bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white rounded-full font-medium shadow-[0_0_30px_rgba(59,130,246,0.3)] transition-all flex items-center justify-center gap-2">
              Open Dashboard <LayoutDashboard className="w-4 h-4" />
            </Link>
          ) : (
            <>
              <Link to="/register" className="px-8 py-4 bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white rounded-full font-medium shadow-[0_0_30px_rgba(59,130,246,0.3)] transition-all flex items-center justify-center gap-2">
                Deploy Now <Activity className="w-4 h-4" />
              </Link>
              <Link to="/login" className="px-8 py-4 bg-white/5 hover:bg-white/10 border border-white/10 text-white rounded-full font-medium transition-all">
                Sign In to Continue
              </Link>
            </>
          )}
        </div>
      </main>

      {/* Stats Section */}
      <section className="px-6 lg:px-12 py-12 border-t border-white/5 relative z-10">
        <div className="max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard value="24/7" label="Monitoring" />
          <StatCard value="<50ms" label="Latency" />
          <StatCard value="5+" label="Sensor Types" />
          <StatCard value="99.9%" label="Uptime" />
        </div>
      </section>

      {/* Features Grid */}
      <section className="px-6 lg:px-12 py-24 bg-black/20 border-t border-white/5 relative z-10">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-white tracking-tight mb-4">Comprehensive Tracking Suite</h2>
            <p className="text-white/50 max-w-xl mx-auto">Everything you need to monitor, protect, and manage your physical assets from a single dashboard.</p>
          </div>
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
              desc="Detect unauthorized movement and tampering with bank-grade security."
            />
          </div>
        </div>
      </section>

      {/* Use Cases */}
      <section className="px-6 lg:px-12 py-24 border-t border-white/5 relative z-10">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-white tracking-tight mb-4">Target Use Cases</h2>
            <p className="text-white/50 max-w-xl mx-auto">Asset Guardian is versatile and adaptable to various industry needs.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <FeatureCard 
              icon={Server}
              title="Cold Chain Logistics"
              desc="Monitor temperature-sensitive shipments like pharmaceuticals or perishable goods in real-time."
            />
            <FeatureCard 
              icon={Lock}
              title="High-Value Security"
              desc="Track expensive equipment with GPS and motion sensors to prevent theft and unauthorized use."
            />
            <FeatureCard 
              icon={LayoutDashboard}
              title="Fleet Management"
              desc="Gain visibility into your fleet's operations, optimizing routes and ensuring accountability."
            />
          </div>
        </div>
      </section>

      {/* Tech Stack */}
      <section className="px-6 lg:px-12 py-24 bg-black/20 border-t border-white/5 relative z-10">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white tracking-tight mb-4">Built With Modern Tech</h2>
          <p className="text-white/50 max-w-xl mx-auto mb-12">A robust stack designed for reliability, speed, and scalability.</p>
          <div className="flex flex-wrap justify-center gap-3">
            <TechBadge icon={Cpu} label="ESP32" />
            <TechBadge icon={Zap} label="React + Vite" />
            <TechBadge icon={Server} label="Firebase RTDB" />
            <TechBadge icon={MapPin} label="Google Maps" />
            <TechBadge icon={Thermometer} label="DHT11 Sensor" />
            <TechBadge icon={Activity} label="MPU6050 IMU" />
            <TechBadge icon={Lock} label="Firebase Auth" />
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="px-6 lg:px-12 py-8 border-t border-white/5 relative z-10">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Cpu className="w-5 h-5 text-blue-400/50" />
            <span className="text-sm text-white/40 font-medium">Asset Guardian — IoT Telemetry Platform</span>
          </div>
          <p className="text-sm text-white/30">Smart Asset Tracker · 2026</p>
        </div>
      </footer>
      
      {/* Decorative Orbs */}
      <div className="absolute top-1/4 left-0 w-96 h-96 bg-blue-600/20 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-indigo-600/10 rounded-full blur-[120px] pointer-events-none"></div>
    </div>
  );
};

export default LandingPage;
