import React, { useState, useEffect } from 'react';
import WebSocketService from './ws/WebSocketService';
import { DeviceNode, DeviceStatusUpdate, AlertMessage } from './types/device';
import DeviceCard from './components/DeviceCard';
import AlertList from './components/AlertList';
import { 
  LayoutGrid, 
  Settings, 
  Wifi, 
  WifiOff, 
  Shield, 
  AlertTriangle,
  CheckCircle,
  Activity
} from './components/Icons';
import './App.css';

const wsService = WebSocketService.getInstance();

function App() {
  const [devices, setDevices] = useState<DeviceNode[]>([]);
  const [alerts, setAlerts] = useState<AlertMessage[]>([]);
  const [connectionStatus, setConnectionStatus] = useState<'connecting' | 'connected' | 'disconnected'>('connecting');
  const [connectionMessage, setConnectionMessage] = useState('连接中...');
  const [activeTab, setActiveTab] = useState('dashboard');

  useEffect(() => {
    wsService.connect();

    const checkConnection = () => {
      if (wsService.isConnected()) {
        setConnectionStatus('connected');
        setConnectionMessage('已连接到监控服务器');
      } else {
        setConnectionStatus('disconnected');
        setConnectionMessage('正在重连...');
      }
    };

    wsService.subscribe('device_update', (data: DeviceStatusUpdate) => {
      setDevices(prevDevices => {
        const existingIndex = prevDevices.findIndex(d => d.id === data.nodeId);
        if (existingIndex !== -1) {
          const newDevices = [...prevDevices];
          newDevices[existingIndex] = data.data;
          return newDevices;
        } else {
          return [...prevDevices, data.data];
        }
      });
    });

    wsService.subscribe('alert', (data: AlertMessage) => {
      setAlerts(prevAlerts => {
        const newAlerts = [data, ...prevAlerts];
        return newAlerts.length > 50 ? newAlerts.slice(0, 50) : newAlerts;
      });
    });

    const connectionInterval = setInterval(checkConnection, 1000);
    checkConnection();

    return () => {
      clearInterval(connectionInterval);
      wsService.disconnect();
    };
  }, []);

  const onlineDevices = devices.filter(d => d.status === 'online').length;
  const warningDevices = devices.filter(d => d.status === 'warning').length;
  const dangerDevices = devices.filter(d => d.status === 'danger').length;
  const offlineDevices = devices.filter(d => d.status === 'offline').length;
  const totalDevices = devices.length;

  // Calculate system health score (simple average of all devices)
  const systemHealth = totalDevices > 0 
    ? Math.round(devices.reduce((acc, dev) => acc + dev.safetyScore, 0) / totalDevices) 
    : 0;

  return (
    <div className="flex h-screen bg-slate-100 text-slate-800 overflow-hidden font-sans">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 text-white flex flex-col shadow-xl z-20 hidden md:flex">
        <div className="p-6 border-b border-slate-800 flex items-center space-x-3">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center shadow-lg shadow-blue-900/50">
            <Shield className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-bold tracking-tight">SafetyMonitor</span>
        </div>
        
        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          <button 
            onClick={() => setActiveTab('dashboard')}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 ${
              activeTab === 'dashboard' 
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/20' 
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <LayoutGrid className="w-5 h-5" />
            <span className="font-medium">监控仪表盘</span>
          </button>
          
          <button 
            onClick={() => setActiveTab('alerts')}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 ${
              activeTab === 'alerts' 
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/20' 
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <AlertTriangle className="w-5 h-5" />
            <span className="font-medium">警报历史</span>
            {alerts.length > 0 && (
              <span className="ml-auto bg-rose-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                {alerts.length}
              </span>
            )}
          </button>

          <button 
            onClick={() => setActiveTab('settings')}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 ${
              activeTab === 'settings' 
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/20' 
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Settings className="w-5 h-5" />
            <span className="font-medium">系统设置</span>
          </button>
        </nav>

        <div className="p-4 border-t border-slate-800">
          <div className="bg-slate-800/50 rounded-lg p-3 flex items-center space-x-3">
            <div className={`w-2 h-2 rounded-full ${
              connectionStatus === 'connected' ? 'bg-emerald-500 animate-pulse' : 
              connectionStatus === 'connecting' ? 'bg-amber-500' : 'bg-rose-500'
            }`}></div>
            <div className="flex-1 overflow-hidden">
              <p className="text-xs font-medium text-slate-300 truncate">{connectionMessage}</p>
              <p className="text-[10px] text-slate-500">WebSocket {connectionStatus}</p>
            </div>
            {connectionStatus === 'connected' ? 
              <Wifi className="w-4 h-4 text-emerald-500" /> : 
              <WifiOff className="w-4 h-4 text-rose-500" />
            }
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full overflow-hidden bg-slate-50 relative">
        {/* Mobile Header */}
        <header className="bg-white border-b border-slate-200 h-16 flex items-center justify-between px-6 shadow-sm z-10">
          <h1 className="text-xl font-bold text-slate-800 flex items-center md:hidden">
            <Shield className="w-6 h-6 mr-2 text-blue-600" />
            SafetyMonitor
          </h1>
          <h1 className="text-xl font-bold text-slate-800 hidden md:block">
            {activeTab === 'dashboard' ? '工厂设备节点实时监控' : 
             activeTab === 'alerts' ? '警报中心' : '系统设置'}
          </h1>
          
          <div className="flex items-center space-x-4">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-bold text-slate-800">管理员</p>
              <p className="text-xs text-slate-500">Admin User</p>
            </div>
            <div className="w-10 h-10 bg-slate-200 rounded-full overflow-hidden border-2 border-white shadow-sm">
              <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Admin" alt="Admin" />
            </div>
          </div>
        </header>

        {/* Dashboard Content */}
        <div className="flex-1 overflow-y-auto p-6 scroll-smooth">
          <div className="max-w-7xl mx-auto space-y-6">
            
            {/* Stats Overview */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm flex items-center justify-between group hover:shadow-md transition-shadow">
                <div>
                  <p className="text-sm font-medium text-slate-500">在线设备</p>
                  <p className="text-2xl font-bold text-slate-800 mt-1">{onlineDevices}<span className="text-sm font-normal text-slate-400 ml-1">/ {totalDevices}</span></p>
                </div>
                <div className="w-12 h-12 bg-emerald-50 rounded-xl flex items-center justify-center group-hover:bg-emerald-100 transition-colors">
                  <CheckCircle className="w-6 h-6 text-emerald-500" />
                </div>
              </div>

              <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm flex items-center justify-between group hover:shadow-md transition-shadow">
                <div>
                  <p className="text-sm font-medium text-slate-500">系统健康度</p>
                  <p className="text-2xl font-bold text-slate-800 mt-1">{systemHealth}%</p>
                </div>
                <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center group-hover:bg-blue-100 transition-colors">
                  <Activity className="w-6 h-6 text-blue-500" />
                </div>
              </div>

              <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm flex items-center justify-between group hover:shadow-md transition-shadow">
                <div>
                  <p className="text-sm font-medium text-slate-500">警告状态</p>
                  <p className="text-2xl font-bold text-amber-600 mt-1">{warningDevices}</p>
                </div>
                <div className="w-12 h-12 bg-amber-50 rounded-xl flex items-center justify-center group-hover:bg-amber-100 transition-colors">
                  <AlertTriangle className="w-6 h-6 text-amber-500" />
                </div>
              </div>

              <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm flex items-center justify-between group hover:shadow-md transition-shadow">
                <div>
                  <p className="text-sm font-medium text-slate-500">危险警报</p>
                  <p className="text-2xl font-bold text-rose-600 mt-1">{dangerDevices}</p>
                </div>
                <div className="w-12 h-12 bg-rose-50 rounded-xl flex items-center justify-center group-hover:bg-rose-100 transition-colors">
                  <AlertTriangle className="w-6 h-6 text-rose-500" />
                </div>
              </div>
            </div>

            {/* Main Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-16rem)] min-h-[600px]">
              {/* Devices Grid - Left Side (2 cols) */}
              <div className="lg:col-span-2 space-y-4 flex flex-col">
                <div className="flex justify-between items-center">
                  <h2 className="text-lg font-bold text-slate-800 flex items-center">
                    <LayoutGrid className="w-5 h-5 mr-2 text-slate-500" />
                    设备概览
                  </h2>
                  <div className="flex space-x-2">
                    <span className="flex items-center text-xs text-slate-500">
                      <span className="w-2 h-2 bg-emerald-500 rounded-full mr-1"></span>
                      正常
                    </span>
                    <span className="flex items-center text-xs text-slate-500">
                      <span className="w-2 h-2 bg-amber-500 rounded-full mr-1"></span>
                      警告
                    </span>
                    <span className="flex items-center text-xs text-slate-500">
                      <span className="w-2 h-2 bg-rose-500 rounded-full mr-1"></span>
                      危险
                    </span>
                  </div>
                </div>
                
                {devices.length === 0 ? (
                  <div className="flex-1 bg-white rounded-xl border border-slate-200 border-dashed flex items-center justify-center text-slate-400">
                    等待设备数据接入...
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 overflow-y-auto pb-4 custom-scrollbar pr-2">
                    {devices.map(device => (
                      <DeviceCard key={device.id} device={device} />
                    ))}
                  </div>
                )}
              </div>

              {/* Alerts Panel - Right Side (1 col) */}
              <div className="lg:col-span-1 h-full">
                <AlertList alerts={alerts} />
              </div>
            </div>

          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
