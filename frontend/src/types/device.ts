// 设备节点类型定义
export interface DeviceNode {
  id: string;
  name: string;
  status: 'online' | 'offline' | 'warning' | 'danger';
  temperature: number;
  vibration: number;
  pressure: number;
  humidity: number;
  safetyScore: number;
  lastUpdate: number;
  location: string;
}

// WebSocket消息类型
export interface WsMessage {
  type: string; // device_update, alert, heartbeat
  data: any;
}

// 设备状态更新消息
export interface DeviceStatusUpdate {
  nodeId: string;
  status: string;
  score: number;
  data: DeviceNode;
}

// 警报消息
export interface AlertMessage {
  nodeId: string;
  alertType: string; // temperature, vibration, pressure, etc.
  message: string;
  level: 'warning' | 'danger';
  timestamp: number;
}