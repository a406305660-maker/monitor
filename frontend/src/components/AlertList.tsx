import React from 'react';
import { AlertMessage } from '../types/device';
import { AlertTriangle, AlertOctagon, Thermometer, Activity, Gauge, Bell } from './Icons';

interface AlertListProps {
  alerts: AlertMessage[];
}

const AlertList: React.FC<AlertListProps> = ({ alerts }) => {
  // 根据警报级别确定颜色
  const getAlertColor = (level: string) => {
    switch (level) {
      case 'danger':
        return 'bg-rose-50 border-rose-100 hover:bg-rose-100';
      case 'warning':
        return 'bg-amber-50 border-amber-100 hover:bg-amber-100';
      default:
        return 'bg-slate-50 border-slate-100 hover:bg-slate-100';
    }
  };

  const getAlertIconColor = (level: string) => {
    switch (level) {
      case 'danger':
        return 'text-rose-500 bg-rose-100';
      case 'warning':
        return 'text-amber-500 bg-amber-100';
      default:
        return 'text-slate-500 bg-slate-100';
    }
  };

  // 根据警报类型确定图标
  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'temperature':
        return <Thermometer className="w-5 h-5" />;
      case 'vibration':
        return <Activity className="w-5 h-5" />;
      case 'pressure':
        return <Gauge className="w-5 h-5" />;
      default:
        return <AlertTriangle className="w-5 h-5" />;
    }
  };

  // 格式化时间
  const formatTime = (timestamp: number) => {
    return new Date(timestamp * 1000).toLocaleTimeString();
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden h-full flex flex-col">
      <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
        <h2 className="text-lg font-bold text-slate-800 flex items-center">
          <Bell className="w-5 h-5 mr-2 text-slate-500" />
          实时警报
        </h2>
        <span className="bg-rose-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
          {alerts.length}
        </span>
      </div>
      
      {alerts.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-slate-400">
          <Bell className="w-12 h-12 mb-3 opacity-20" />
          <p className="text-sm">暂无安全警报</p>
        </div>
      ) : (
        <div className="overflow-y-auto flex-1 p-2 space-y-2 custom-scrollbar">
          {alerts.map((alert, index) => (
            <div 
              key={index} 
              className={`p-3 rounded-lg border transition-all duration-200 ${getAlertColor(alert.level)}`}
            >
              <div className="flex items-start space-x-3">
                <div className={`p-2 rounded-lg flex-shrink-0 ${getAlertIconColor(alert.level)}`}>
                  {getAlertIcon(alert.alertType)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-start">
                    <h3 className="text-sm font-bold text-slate-800 truncate pr-2">{alert.message}</h3>
                    <span className="text-xs text-slate-400 whitespace-nowrap">{formatTime(alert.timestamp)}</span>
                  </div>
                  <div className="mt-1 flex justify-between items-center">
                    <span className="text-xs font-medium text-slate-500 bg-white/50 px-1.5 py-0.5 rounded">
                      设备: {alert.nodeId}
                    </span>
                    <span className={`text-xs font-bold px-1.5 py-0.5 rounded capitalize ${
                      alert.level === 'danger' ? 'text-rose-600' : 'text-amber-600'
                    }`}>
                      {alert.level === 'danger' ? '危险' : '警告'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AlertList;
