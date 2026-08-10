import React, { useEffect } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { Toaster, toast } from 'react-hot-toast';
import { mockRealtime } from '../services/mock/mockRealtime';
import { useUiStore } from '../stores/uiStore';
import { useRealtimeStore } from '../stores/realtimeStore';
import { 
  LayoutDashboard, 
  Map, 
  Settings2, 
  AlertTriangle, 
  Activity, 
  BrainCircuit, 
  PlaySquare, 
  Server,
  Menu,
  X,
  Database
} from 'lucide-react';
import { clsx } from 'clsx';
import { useLiveSensorReadings } from '../hooks/useLiveSensorReadings';

const navItems = [
  { path: '/', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/farms', label: 'Farms', icon: Map },
  { path: '/sensors', label: 'Sensors', icon: Settings2 },
  { path: '/alerts', label: 'Alerts', icon: AlertTriangle },
  { path: '/anomalies', label: 'Anomalies', icon: Activity },
  { path: '/insights', label: 'AI Insights', icon: BrainCircuit },
  { path: '/simulation', label: 'Simulation', icon: PlaySquare },
  { path: '/system', label: 'System Health', icon: Server },
  { path: '/realtime-data', label: 'Real Time Data', icon: Database },
];

export function Layout() {
  const { sidebarOpen, toggleSidebar } = useUiStore();
  const location = useLocation();
  const status = useRealtimeStore((state) => state.status);
  
  // Initialize realtime connection globally
  useLiveSensorReadings();

  // Listen for global mock alerts to show toasts
  useEffect(() => {
    const handleAlert = (alert: any) => {
      toast.error(`${alert.message}`, {
        duration: 5000,
        position: 'top-right',
        icon: '🚨'
      });
    };
    
    mockRealtime.on('ALERT', handleAlert);
    
    return () => {
      mockRealtime.off('ALERT', handleAlert);
    };
  }, []);

  const getStatusColor = () => {
    switch(status) {
      case 'LIVE': return 'bg-green-500';
      case 'CONNECTING': 
      case 'RECONNECTING': return 'bg-yellow-500 animate-pulse';
      case 'ERROR': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50">
      <Toaster />
      {/* Sidebar */}
      <aside className={clsx(
        "bg-white border-r border-gray-200 transition-all duration-300 flex flex-col",
        sidebarOpen ? "w-64" : "w-16"
      )}>
        <div className="h-16 flex items-center justify-between px-4 border-b border-gray-200">
          {sidebarOpen && <span className="font-bold text-xl text-primary-dark">AgriSense AI</span>}
          <button onClick={toggleSidebar} className="p-1 rounded-md hover:bg-gray-100 text-gray-500 mx-auto">
            {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
        
        <nav className="flex-1 overflow-y-auto py-4">
          <ul className="space-y-1 px-2">
            {navItems.map((item) => {
              const isActive = location.pathname === item.path || (item.path !== '/' && location.pathname.startsWith(item.path));
              return (
                <li key={item.path}>
                  <Link 
                    to={item.path}
                    className={clsx(
                      "flex items-center gap-3 px-3 py-2 rounded-lg transition-colors",
                      isActive 
                        ? "bg-primary-dark text-white" 
                        : "text-gray-600 hover:bg-gray-100"
                    )}
                    title={!sidebarOpen ? item.label : undefined}
                  >
                    <item.icon size={20} className={isActive ? "text-white" : "text-gray-500"} />
                    {sidebarOpen && <span>{item.label}</span>}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full overflow-hidden">
        {/* Header */}
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 shrink-0">
          <div className="flex items-center gap-2">
            <h2 className="font-semibold text-gray-800 hidden md:block">
              {navItems.find(i => i.path === location.pathname)?.label || 'AgriSense'}
            </h2>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <span className={clsx("w-2 h-2 rounded-full", getStatusColor())}></span>
              {status}
            </div>
            <div className="text-sm text-gray-500">
              {new Date().toLocaleDateString()}
            </div>
            <div className="w-8 h-8 rounded-full bg-primary-dark text-white flex items-center justify-center font-bold">
              OP
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="flex-1 overflow-auto p-6 bg-gray-50">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
