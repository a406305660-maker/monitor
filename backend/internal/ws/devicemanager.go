package ws

import (
	"math/rand"
	"sync"
	"time"

	"factory-monitor/internal/types"
)

// DeviceManager 管理所有设备节点
type DeviceManager struct {
	devices map[string]*types.DeviceNode
	mutex   sync.RWMutex
	hub     *Hub
}

// NewDeviceManager 创建新的设备管理器
func NewDeviceManager(hub *Hub) *DeviceManager {
	dm := &DeviceManager{
		devices: make(map[string]*types.DeviceNode),
		hub:     hub,
	}

	// 初始化一些模拟设备
	dm.initializeMockDevices()

	// 启动模拟数据更新
	go dm.startMockDataUpdate()

	return dm
}

// 初始化模拟设备
func (dm *DeviceManager) initializeMockDevices() {
	mockDevices := []types.DeviceNode{
		{
			ID:          "device-001",
			Name:        "冲压机 #1",
			Status:      "online",
			Temperature: 65.0,
			Vibration:   2.3,
			Pressure:    1.8,
			Humidity:    45.0,
			SafetyScore: 95,
			LastUpdate:  time.Now().Unix(),
			Location:    "A区-生产线1",
		},
		{
			ID:          "device-002",
			Name:        "注塑机 #2",
			Status:      "online",
			Temperature: 72.0,
			Vibration:   1.8,
			Pressure:    2.1,
			Humidity:    50.0,
			SafetyScore: 88,
			LastUpdate:  time.Now().Unix(),
			Location:    "B区-生产线2",
		},
		{
			ID:          "device-003",
			Name:        "焊接机器人 #3",
			Status:      "online",
			Temperature: 68.5,
			Vibration:   3.2,
			Pressure:    1.5,
			Humidity:    42.0,
			SafetyScore: 92,
			LastUpdate:  time.Now().Unix(),
			Location:    "C区-装配线",
		},
		{
			ID:          "device-004",
			Name:        "CNC加工中心 #4",
			Status:      "warning",
			Temperature: 85.0, // 高温警告
			Vibration:   4.5,  // 高振动警告
			Pressure:    2.8,
			Humidity:    55.0,
			SafetyScore: 70,
			LastUpdate:  time.Now().Unix(),
			Location:    "D区-精密加工",
		},
		{
			ID:          "device-005",
			Name:        "传送带系统 #5",
			Status:      "offline",
			Temperature: 0,
			Vibration:   0,
			Pressure:    0,
			Humidity:    0,
			SafetyScore: 0,
			LastUpdate:  time.Now().Unix(),
			Location:    "E区-物流",
		},
	}

	dm.mutex.Lock()
	for _, device := range mockDevices {
		dm.devices[device.ID] = &device
	}
	dm.mutex.Unlock()
}

// startMockDataUpdate 启动模拟数据更新
func (dm *DeviceManager) startMockDataUpdate() {
	ticker := time.NewTicker(5 * time.Second) // 每5秒更新一次
	defer ticker.Stop()

	for {
		select {
		case <-ticker.C:
			dm.updateMockDeviceData()
		}
	}
}

// updateMockDeviceData 更新模拟设备数据
func (dm *DeviceManager) updateMockDeviceData() {
	dm.mutex.Lock()
	defer dm.mutex.Unlock()

	for id, device := range dm.devices {
		// 随机更新设备数据，模拟真实环境
		if device.Status != "offline" {
			// 更新温度（在合理范围内波动）
			device.Temperature += (rand.Float64() - 0.5) * 3.0
			if device.Temperature < 20 {
				device.Temperature = 20 + rand.Float64()*5
			}
			if device.Temperature > 100 {
				device.Temperature = 95 - rand.Float64()*5
			}

			// 更新振动
			device.Vibration += (rand.Float64() - 0.5) * 0.5
			if device.Vibration < 0 {
				device.Vibration = 0
			}
			if device.Vibration > 10 {
				device.Vibration = 10
			}

			// 更新压力
			device.Pressure += (rand.Float64() - 0.5) * 0.2
			if device.Pressure < 0 {
				device.Pressure = 0
			}
			if device.Pressure > 5 {
				device.Pressure = 5
			}

			// 更新湿度
			device.Humidity += (rand.Float64() - 0.5) * 2.0
			if device.Humidity < 0 {
				device.Humidity = 0
			}
			if device.Humidity > 100 {
				device.Humidity = 100
			}

			// 根据参数计算安全评分
			device.SafetyScore = calculateSafetyScore(device)

			// 根据参数确定状态
			device.Status = determineDeviceStatus(device)

			device.LastUpdate = time.Now().Unix()

			// 创建状态更新消息并广播
			update := types.DeviceStatusUpdate{
				NodeID: id,
				Status: device.Status,
				Score:  device.SafetyScore,
				Data:   *device,
			}

			// 检查是否需要发送警报
			dm.checkForAlerts(id, device)

			// 广播设备状态更新
			dm.hub.BroadcastDeviceUpdate(update)
		}
	}
}

// calculateSafetyScore 计算安全评分
func calculateSafetyScore(device *types.DeviceNode) int {
	score := 100

	// 温度影响 (理想温度范围: 30-70°C)
	if device.Temperature < 30 || device.Temperature > 70 {
		deviation := 0.0
		if device.Temperature < 30 {
			deviation = 30 - device.Temperature
		} else {
			deviation = device.Temperature - 70
		}
		score -= int(deviation * 1.5)
	}

	// 振动影响 (理想振动范围: 0-3)
	if device.Vibration > 3 {
		score -= int((device.Vibration - 3) * 10)
	}

	// 压力影响 (理想压力范围: 1-3)
	if device.Pressure < 1 || device.Pressure > 3 {
		deviation := 0.0
		if device.Pressure < 1 {
			deviation = 1 - device.Pressure
		} else {
			deviation = device.Pressure - 3
		}
		score -= int(deviation * 8)
	}

	// 湿度影响 (理想湿度范围: 30-70%)
	if device.Humidity < 30 || device.Humidity > 70 {
		deviation := 0.0
		if device.Humidity < 30 {
			deviation = 30 - device.Humidity
		} else {
			deviation = device.Humidity - 70
		}
		score -= int(deviation * 0.5)
	}

	// 确保评分在0-100范围内
	if score < 0 {
		score = 0
	}
	if score > 100 {
		score = 100
	}

	return score
}

// determineDeviceStatus 确定设备状态
func determineDeviceStatus(device *types.DeviceNode) string {
	if device.SafetyScore >= 80 {
		return "online"
	} else if device.SafetyScore >= 60 {
		return "warning"
	} else {
		return "danger"
	}
}

// checkForAlerts 检查是否需要发送警报
func (dm *DeviceManager) checkForAlerts(nodeID string, device *types.DeviceNode) {
	// 检查温度警报
	if device.Temperature > 80 {
		alert := types.AlertMessage{
			NodeID:    nodeID,
			AlertType: "temperature",
			Message:   "设备温度过高，请检查冷却系统",
			Level:     "warning",
			Timestamp: time.Now().Unix(),
		}
		dm.hub.BroadcastAlert(alert)
	} else if device.Temperature > 90 {
		alert := types.AlertMessage{
			NodeID:    nodeID,
			AlertType: "temperature",
			Message:   "设备温度严重超标，建议立即停机检查",
			Level:     "danger",
			Timestamp: time.Now().Unix(),
		}
		dm.hub.BroadcastAlert(alert)
	}

	// 检查振动警报
	if device.Vibration > 5 {
		alert := types.AlertMessage{
			NodeID:    nodeID,
			AlertType: "vibration",
			Message:   "设备振动异常，可能存在机械故障",
			Level:     "warning",
			Timestamp: time.Now().Unix(),
		}
		dm.hub.BroadcastAlert(alert)
	} else if device.Vibration > 7 {
		alert := types.AlertMessage{
			NodeID:    nodeID,
			AlertType: "vibration",
			Message:   "设备振动严重超标，建议立即停机检修",
			Level:     "danger",
			Timestamp: time.Now().Unix(),
		}
		dm.hub.BroadcastAlert(alert)
	}

	// 检查压力警报
	if device.Pressure > 4 {
		alert := types.AlertMessage{
			NodeID:    nodeID,
			AlertType: "pressure",
			Message:   "设备压力过高，检查压力调节系统",
			Level:     "warning",
			Timestamp: time.Now().Unix(),
		}
		dm.hub.BroadcastAlert(alert)
	} else if device.Pressure > 4.5 {
		alert := types.AlertMessage{
			NodeID:    nodeID,
			AlertType: "pressure",
			Message:   "设备压力严重超标，存在安全风险",
			Level:     "danger",
			Timestamp: time.Now().Unix(),
		}
		dm.hub.BroadcastAlert(alert)
	}
}

// GetDevice 获取指定设备
func (dm *DeviceManager) GetDevice(id string) (*types.DeviceNode, bool) {
	dm.mutex.RLock()
	defer dm.mutex.RUnlock()

	device, exists := dm.devices[id]
	if !exists {
		return nil, false
	}

	// 创建副本以避免并发问题
	deviceCopy := *device
	return &deviceCopy, true
}

// GetAllDevices 获取所有设备
func (dm *DeviceManager) GetAllDevices() []types.DeviceNode {
	dm.mutex.RLock()
	defer dm.mutex.RUnlock()

	devices := make([]types.DeviceNode, 0, len(dm.devices))
	for _, device := range dm.devices {
		// 创建副本以避免并发问题
		deviceCopy := *device
		devices = append(devices, deviceCopy)
	}

	return devices
}

// UpdateDeviceStatus 更新设备状态
func (dm *DeviceManager) UpdateDeviceStatus(id, status string) bool {
	dm.mutex.Lock()
	defer dm.mutex.Unlock()

	device, exists := dm.devices[id]
	if !exists {
		return false
	}

	device.Status = status
	device.LastUpdate = time.Now().Unix()

	return true
}
