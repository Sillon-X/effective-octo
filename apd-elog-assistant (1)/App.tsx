
import React, { useState, useMemo } from 'react';
import OfficerFormatter from './components/OfficerFormatter';
import IncidentReportGenerator from './components/IncidentReportGenerator';
import FlightMonitoring from './components/FlightMonitoring';
import ShopVisits from './components/ShopVisits';
import AirlineVisits from './components/AirlineVisits';
import { 
  ShieldCheck, 
  ListChecks, 
  FileWarning, 
  PlaneTakeoff, 
  Menu, 
  X, 
  ChevronRight,
  UserCircle,
  Settings,
  HelpCircle,
  LogOut,
  Store,
  Building2
} from 'lucide-react';

type AppFeature = 'pace-check' | 'incident-report' | 'flight-monitoring' | 'shop-visits' | 'airline-visits';

const App: React.FC = () => {
  const [activeFeature, setActiveFeature] = useState<AppFeature>('pace-check');
  const [isSidebarOpen, setSidebarOpen] = useState(false);

  const features = [
    { id: 'pace-check', label: 'Pace Check', icon: ListChecks, description: 'Format officer records' },
    { id: 'incident-report', label: 'UB FIR Helper', icon: FileWarning, description: 'UB Facts & Return FIR' },
    { id: 'flight-monitoring', label: 'Flight Monitoring', icon: PlaneTakeoff, description: 'Real-time gate tracking' },
    { id: 'shop-visits', label: 'Shop Visits', icon: Store, description: 'Generate shop visit logs' },
    { id: 'airline-visits', label: 'Airline Visits', icon: Building2, description: 'Generate office visit logs' },
  ];

  const handleFeatureSelect = (id: AppFeature) => {
    setActiveFeature(id);
    setSidebarOpen(false);
  };

  // Shift Logic Calculation
  const shiftInfo = useMemo(() => {
    const now = new Date();
    const hour = now.getHours();
    
    const isDayShift = hour >= 8 && hour < 20;
    const shiftLabel = isDayShift ? 'Day Shift' : 'Night Shift';
    
    const displayDate = new Date(now);
    // If it's Night Shift and between 00:00 and 07:59, show the previous day
    if (!isDayShift && hour < 8) {
      displayDate.setDate(displayDate.getDate() - 1);
    }

    const d = displayDate.getDate().toString().padStart(2, '0');
    const m = (displayDate.getMonth() + 1).toString().padStart(2, '0');
    const y = displayDate.getFullYear();
    const formattedDate = `${d}/${m}/${y}`;

    return { label: shiftLabel, date: formattedDate, isDay: isDayShift };
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      {/* Top Navigation Bar */}
      <nav className="bg-white border-b border-slate-200 h-16 flex items-center justify-between px-4 sticky top-0 z-40">
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setSidebarOpen(true)}
            className="p-2 hover:bg-slate-100 rounded-xl text-slate-600 transition-colors active:scale-90"
            aria-label="Open menu"
          >
            <Menu className="w-6 h-6" />
          </button>
          
          <div className="flex items-center gap-2">
            <div className="bg-indigo-600 p-1.5 rounded-lg hidden sm:block">
              <ShieldCheck className="w-5 h-5 text-white" />
            </div>
            <span className="text-lg font-bold text-slate-900 tracking-tight">
              APD <span className="text-indigo-600">ELOG</span>
            </span>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex flex-col items-end mr-1 sm:mr-2 text-right">
            <span className={`text-[10px] font-black uppercase tracking-widest leading-tight ${shiftInfo.isDay ? 'text-amber-500' : 'text-indigo-600'}`}>
              {shiftInfo.label}
            </span>
            <span className="text-[11px] font-bold text-slate-400 whitespace-nowrap tracking-tighter sm:tracking-normal leading-tight">
              {shiftInfo.date}
            </span>
          </div>
          <div className="w-9 h-9 sm:w-10 sm:h-10 bg-slate-100 rounded-full border-2 border-white shadow-sm flex items-center justify-center text-slate-400">
            <UserCircle className="w-6 h-6" />
          </div>
        </div>
      </nav>

      {/* Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 animate-in fade-in duration-300"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar Drawer */}
      <aside className={`fixed top-0 left-0 h-full w-80 bg-white shadow-2xl z-[60] transform transition-transform duration-300 ease-out flex flex-col ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-indigo-600 p-1.5 rounded-lg">
              <ShieldCheck className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-slate-900">APD Assistant</span>
          </div>
          <button 
            onClick={() => setSidebarOpen(false)}
            className="p-2 hover:bg-slate-100 rounded-full text-slate-400"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-4 mb-2">Main Features</p>
          {features.map((feature) => (
            <button
              key={feature.id}
              onClick={() => handleFeatureSelect(feature.id as AppFeature)}
              className={`w-full flex items-center justify-between p-4 rounded-2xl transition-all group ${
                activeFeature === feature.id 
                  ? 'bg-indigo-50 text-indigo-600 shadow-sm ring-1 ring-indigo-100' 
                  : 'hover:bg-slate-50 text-slate-600'
              }`}
            >
              <div className="flex items-center gap-4">
                <div className={`p-2.5 rounded-xl transition-colors ${activeFeature === feature.id ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-400 group-hover:bg-slate-200'}`}>
                  <feature.icon className="w-5 h-5" />
                </div>
                <div className="text-left">
                  <p className="text-sm font-bold">{feature.label}</p>
                  <p className="text-[10px] opacity-70 font-medium">{feature.description}</p>
                </div>
              </div>
              <ChevronRight className={`w-4 h-4 transition-transform ${activeFeature === feature.id ? 'translate-x-0' : '-translate-x-2 opacity-0'}`} />
            </button>
          ))}

          <div className="pt-8 space-y-1">
             <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-4 mb-2">System</p>
             <button className="w-full flex items-center gap-4 p-4 rounded-2xl text-slate-500 hover:bg-slate-50 transition-colors">
                <Settings className="w-5 h-5" />
                <span className="text-sm font-bold">Preferences</span>
             </button>
             <button className="w-full flex items-center gap-4 p-4 rounded-2xl text-slate-500 hover:bg-slate-50 transition-colors">
                <HelpCircle className="w-5 h-5" />
                <span className="text-sm font-bold">Support Guide</span>
             </button>
          </div>
        </div>

        <div className="p-4 border-t border-slate-100">
           <button className="w-full flex items-center gap-4 p-4 rounded-2xl text-red-500 hover:bg-red-50 transition-colors font-bold">
              <LogOut className="w-5 h-5" />
              <span className="text-sm">Log Out System</span>
           </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-7xl mx-auto py-6">
          {activeFeature === 'pace-check' && <OfficerFormatter />}
          {activeFeature === 'incident-report' && <IncidentReportGenerator />}
          {activeFeature === 'flight-monitoring' && <FlightMonitoring />}
          {activeFeature === 'shop-visits' && <ShopVisits />}
          {activeFeature === 'airline-visits' && <AirlineVisits />}
        </div>
      </main>

      {/* Mobile Footer */}
      <footer className="py-6 px-6 border-t border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
          <p>&copy; 2026 APD ELOG System</p>
          <div className="flex items-center gap-4">
            <span>v2.10.0-DATE-FIX</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
