package handler

import (
	"net/http"

	"factory-monitor/internal/ws"

	"github.com/gorilla/websocket"
)

var Hub *ws.Hub

func init() {
	Hub = ws.NewHub()
	go Hub.Run()
}

func WsHandler(hub *ws.Hub) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		// 升级HTTP连接到WebSocket连接
		conn, err := upgrader.Upgrade(w, r, nil)
		if err != nil {
			http.Error(w, "WebSocket upgrade failed", http.StatusBadRequest)
			return
		}

		// 使用Hub处理WebSocket连接
		hub.ServeWs(conn)
	}
}

var upgrader = websocket.Upgrader{
	ReadBufferSize:  1024,
	WriteBufferSize: 1024,
	CheckOrigin: func(r *http.Request) bool {
		// 允许所有源，生产环境应更严格
		return true
	},
}
