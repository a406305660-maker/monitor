package ws

import (
	"encoding/json"
	"log"
	"net/http"
	"sync"
	"time"

	"factory-monitor/internal/types"

	"github.com/gorilla/websocket"
)

const (
	// Time allowed to write a message to the peer.
	writeWait = 10 * time.Second

	// Time allowed to read the next pong message from the peer.
	pongWait = 60 * time.Second

	// Send pings to peer with this period. Must be less than pongWait.
	pingPeriod = (pongWait * 9) / 10

	// Maximum message size allowed from peer.
	maxMessageSize = 512
)

var (
	newline = []byte{'\n'}
	space   = []byte{' '}
)

var upgrader = websocket.Upgrader{
	ReadBufferSize:  1024,
	WriteBufferSize: 1024,
	CheckOrigin: func(r *http.Request) bool {
		// 允许所有源，生产环境应更严格
		return true
	},
}

// Client 是WebSocket客户端的中心抽象
type Client struct {
	hub *Hub

	// The websocket connection.
	conn *websocket.Conn

	// Buffered channel of outbound messages.
	send chan []byte
}

// Hub 维护所有活动客户端和广播消息
type Hub struct {
	// Registered clients.
	clients map[*Client]bool

	// Inbound messages from the clients.
	broadcast chan []byte

	// Register requests from the clients.
	register chan *Client

	// Unregister requests from clients.
	unregister chan *Client

	// 保护clients映射的互斥锁
	mutex sync.RWMutex

	// 设备管理器
	DeviceManager *DeviceManager
}

func NewHub() *Hub {
	hub := &Hub{
		broadcast:  make(chan []byte),
		register:   make(chan *Client),
		unregister: make(chan *Client),
		clients:    make(map[*Client]bool),
	}
	// 初始化设备管理器
	hub.DeviceManager = NewDeviceManager(hub)
	return hub
}

func (h *Hub) Run() {
	for {
		select {
		case client := <-h.register:
			h.mutex.Lock()
			h.clients[client] = true
			h.mutex.Unlock()
		case client := <-h.unregister:
			h.mutex.Lock()
			if _, ok := h.clients[client]; ok {
				delete(h.clients, client)
				close(client.send)
			}
			h.mutex.Unlock()
		case message := <-h.broadcast:
			h.mutex.RLock()
			for client := range h.clients {
				select {
				case client.send <- message:
				default:
					close(client.send)
					delete(h.clients, client)
				}
			}
			h.mutex.RUnlock()
		}
	}
}

func (c *Client) readPump() {
	defer func() {
		c.hub.unregister <- c
		c.conn.Close()
	}()

	c.conn.SetReadLimit(maxMessageSize)
	c.conn.SetReadDeadline(time.Now().Add(pongWait))
	c.conn.SetPongHandler(func(string) error { c.conn.SetReadDeadline(time.Now().Add(pongWait)); return nil })

	for {
		_, message, err := c.conn.ReadMessage()
		if err != nil {
			if websocket.IsUnexpectedCloseError(err, websocket.CloseGoingAway, websocket.CloseAbnormalClosure) {
				log.Printf("error: %v", err)
			}
			break
		}

		// 处理收到的消息
		var wsMsg types.WsMessage
		if err := json.Unmarshal(message, &wsMsg); err != nil {
			log.Printf("error unmarshaling message: %v", err)
			continue
		}

		// 根据消息类型处理
		switch wsMsg.Type {
		case "heartbeat":
			// 心跳消息，直接返回确认
			response := types.WsMessage{
				Type: "heartbeat_response",
				Data: map[string]interface{}{"timestamp": time.Now().Unix()},
			}
			responseBytes, _ := json.Marshal(response)
			c.send <- responseBytes
		default:
			log.Printf("unknown message type: %s", wsMsg.Type)
		}
	}
}

func (c *Client) writePump() {
	ticker := time.NewTicker(pingPeriod)
	defer func() {
		ticker.Stop()
		c.conn.Close()
	}()

	for {
		select {
		case message, ok := <-c.send:
			c.conn.SetWriteDeadline(time.Now().Add(writeWait))
			if !ok {
				// The hub closed the channel.
				c.conn.WriteMessage(websocket.CloseMessage, []byte{})
				return
			}

			w, err := c.conn.NextWriter(websocket.TextMessage)
			if err != nil {
				return
			}
			// 只发送单条消息，避免多条消息合并导致JSON解析错误
			w.Write(message)

			if err := w.Close(); err != nil {
				return
			}
		case <-ticker.C:
			c.conn.SetWriteDeadline(time.Now().Add(writeWait))
			if err := c.conn.WriteMessage(websocket.PingMessage, nil); err != nil {
				return
			}
		}
	}
}

// ServeWs 用于处理WebSocket连接
func (h *Hub) ServeWs(conn *websocket.Conn) {
	client := &Client{
		hub:  h,
		conn: conn,
		send: make(chan []byte, 256),
	}

	client.hub.register <- client

	// 启动goroutine来写入消息
	go client.writePump()
	// 启动goroutine来读取消息
	client.readPump()
}

// 广播设备状态更新
func (h *Hub) BroadcastDeviceUpdate(update types.DeviceStatusUpdate) {
	wsMsg := types.WsMessage{
		Type: "device_update",
		Data: update,
	}
	messageBytes, _ := json.Marshal(wsMsg)
	h.broadcast <- messageBytes
}

// 广播警报消息
func (h *Hub) BroadcastAlert(alert types.AlertMessage) {
	wsMsg := types.WsMessage{
		Type: "alert",
		Data: alert,
	}
	messageBytes, _ := json.Marshal(wsMsg)
	h.broadcast <- messageBytes
}

// 广播心跳
func (h *Hub) BroadcastHeartbeat() {
	wsMsg := types.WsMessage{
		Type: "heartbeat",
		Data: map[string]interface{}{"timestamp": time.Now().Unix()},
	}
	messageBytes, _ := json.Marshal(wsMsg)
	h.broadcast <- messageBytes
}
