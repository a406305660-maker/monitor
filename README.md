# 工厂设备节点安全监控系统

这是一个基于Go-zero后端框架和React前端的实时工厂设备监控系统，使用WebSocket进行实时数据传输。

## 技术栈

- **后端**: Go-zero框架
- **前端**: React + TypeScript
- **实时通信**: WebSocket
- **样式**: Tailwind CSS (v3)

## 功能特性

### 后端功能
- 实时WebSocket连接管理
- 设备节点数据模拟和更新
- 安全评分算法
- 警报生成机制
- 设备状态监控

### 前端功能
- 实时设备状态展示
- 安全评分可视化
- 警报列表显示
- 连接状态监控
- 响应式UI设计

## 运行项目

### 后端服务
```bash
cd backend
go run factorymonitor.go -f etc/factorymonitor.yaml
```

服务将在 `http://localhost:8888` 启动，WebSocket端点为 `/ws`。

### 前端应用
```bash
cd frontend
npm start
```

前端将在 `http://localhost:3000` 启动。

## 系统架构

1. **后端**：
   - 使用Go-zero框架提供REST API
   - WebSocket Hub管理所有客户端连接
   - 设备管理器模拟工厂设备数据
   - 实时计算设备安全评分和状态

2. **前端**：
   - WebSocket服务管理与后端的连接
   - 实时更新设备状态显示
   - 警报消息展示
   - 用户友好的监控界面

## 数据模型

### 设备节点 (DeviceNode)
- ID: 设备唯一标识
- Name: 设备名称
- Status: 设备状态 (online, offline, warning, danger)
- Temperature: 温度
- Vibration: 振动
- Pressure: 压力
- Humidity: 湿度
- SafetyScore: 安全评分 (0-100)
- LastUpdate: 最后更新时间
- Location: 设备位置

### WebSocket消息类型
- `device_update`: 设备状态更新
- `alert`: 警报消息
- `heartbeat`: 心跳消息

## 安全监控逻辑

系统通过以下参数评估设备安全：
- 温度范围 (理想: 30-70°C)
- 振动水平 (理想: 0-3)
- 压力范围 (理想: 1-3)
- 湿度范围 (理想: 30-70%)

根据这些参数计算综合安全评分，自动生成相应级别的警报。

## 警报机制

- **警告级别**: 参数超出正常范围但未达到危险程度
- **危险级别**: 参数严重超标，需要立即处理

警报类型包括：
- 温度异常
- 振动异常
- 压力异常