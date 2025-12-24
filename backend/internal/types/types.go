package types

// 设备节点信息
type DeviceNode struct {
	ID          string  `json:"id"`
	Name        string  `json:"name"`
	Status      string  `json:"status"`      // online, offline, warning, danger
	Temperature float64 `json:"temperature"` // 温度
	Vibration   float64 `json:"vibration"`   // 振动
	Pressure    float64 `json:"pressure"`    // 压力
	Humidity    float64 `json:"humidity"`    // 湿度
	SafetyScore int     `json:"safetyScore"` // 安全评分
	LastUpdate  int64   `json:"lastUpdate"`  // 最后更新时间戳
	Location    string  `json:"location"`    // 位置
}

// WebSocket消息
type WsMessage struct {
	Type string      `json:"type"` // device_update, alert, heartbeat
	Data interface{} `json:"data"`
}

// 设备状态更新消息
type DeviceStatusUpdate struct {
	NodeID string     `json:"nodeId"`
	Status string     `json:"status"`
	Score  int        `json:"score"`
	Data   DeviceNode `json:"data"`
}

// 警报消息
type AlertMessage struct {
	NodeID    string `json:"nodeId"`
	AlertType string `json:"alertType"` // temperature, vibration, pressure, etc.
	Message   string `json:"message"`
	Level     string `json:"level"` // warning, danger
	Timestamp int64  `json:"timestamp"`
}
