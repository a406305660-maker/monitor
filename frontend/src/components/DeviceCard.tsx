import React from 'react';
import { DeviceNode } from '../types/device';
import { 
  Thermometer, 
  Activity, 
  Gauge, 
  Droplets, 
  Clock, 
  Shield 
} from './Icons';

interface DeviceCardProps {
  device: DeviceNode;
}

const DeviceCard: React.FC<DeviceCardProps> = ({ device }) => {
  // 根据状态确定颜色
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'warning':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'danger':
        return 'bg-rose-100 text-rose-800 border-rose-200';
      case 'offline':
        return 'bg-slate-100 text-slate-800 border-slate-200';
      default:
        return 'bg-slate-100 text-slate-800 border-slate-200';
    }
  };

  // 根据安全评分确定颜色
  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-emerald-600';
    if (score >= 60) return 'text-amber-600';
    return 'text-rose-600';
  };

  const getScoreBgColor = (score: number) => {
    if (score >= 80) return 'bg-emerald-500';
    if (score >= 60) return 'bg-amber-500';
    return 'bg-rose-500';
  };

  // 格式化时间
  const formatTime = (timestamp: number) => {
    return new Date(timestamp * 1000).toLocaleTimeString();
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 hover:shadow-lg transition-all duration-300 overflow-hidden group">
      {/* Card Header */}
      <div className="p-5 border-b border-slate-100 flex justify-between items-start bg-slate-50/50">
        <div>
          <h3 className="font-bold text-lg text-slate-800 group-hover:text-blue-600 transition-colors">{device.name}</h3>
          <p className="text-xs text-slate-500 font-medium mt-1 flex items-center">
            <span className="w-1.5 h-1.5 rounded-full bg-slate-400 mr-2"></span>
            {device.location}
          </p>
        </div>
        <span className={`px-2.5 py-1 rounded-full text-xs font-bold border ${getStatusColor(device.status)} uppercase tracking-wider`}>
          {device.status === 'online' ? '在线' : 
           device.status === 'warning' ? '警告' : 
           device.status === 'danger' ? '危险' : '离线'}
        </span>
      </div>

      {/* Metrics Grid */}
      <div className="p-5 grid grid-cols-2 gap-4">
        <div className="flex items-center space-x-3 p-2 rounded-lg hover:bg-slate-50 transition-colors">
          <div className="p-2 bg-blue-50 text-blue-500 rounded-lg">
            <Thermometer className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">温度</p>
            <p className="font-bold text-slate-700">{device.temperature.toFixed(1)}°C</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-3 p-2 rounded-lg hover:bg-slate-50 transition-colors">
          <div className="p-2 bg-purple-50 text-purple-500 rounded-lg">
            <Activity className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">振动</p>
            <p className="font-bold text-slate-700">{device.vibration.toFixed(2)}</p>
          </div>
        </div>

        <div className="flex items-center space-x-3 p-2 rounded-lg hover:bg-slate-50 transition-colors">
          <div className="p-2 bg-orange-50 text-orange-500 rounded-lg">
            <Gauge className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">压力</p>
            <p className="font-bold text-slate-700">{device.pressure.toFixed(2)}</p>
          </div>
        </div>

        <div className="flex items-center space-x-3 p-2 rounded-lg hover:bg-slate-50 transition-colors">
          <div className="p-2 bg-cyan-50 text-cyan-500 rounded-lg">
            <Droplets className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">湿度</p>
            <p className="font-bold text-slate-700">{device.humidity.toFixed(1)}%</p>
          </div>
        </div>
      </div>

      {/* Safety Score & Footer */}
      <div className="px-5 pb-5">
        <div className="flex justify-between items-center mb-2">
          <div className="flex items-center text-sm text-slate-600 font-medium">
            <Shield className="w-4 h-4 mr-1.5 text-slate-400" />
            安全评分
          </div>
          <span className={`font-bold text-lg ${getScoreColor(device.safetyScore)}`}>
            {device.safetyScore}
          </span>
        </div>
        
        <div className="w-full bg-slate-100 rounded-full h-2 mb-4 overflow-hidden">
          <div 
            className={`h-full rounded-full transition-all duration-500 ease-out ${getScoreBgColor(device.safetyScore)}`} 
            style={{ width: `${device.safetyScore}%` }}
          ></div>
        </div>

        <div className="flex justify-end items-center text-xs text-slate-400 font-medium border-t border-slate-50 pt-3">
          <Clock className="w-3.5 h-3.5 mr-1.5" />
          更新: {formatTime(device.lastUpdate)}
        </div>
      </div>
    </div>
  );
};

export default DeviceCard;
