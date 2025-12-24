package handler

import (
	"net/http"

	"factory-monitor/internal/svc"

	"github.com/zeromicro/go-zero/rest"
)

func RegisterHandlers(server *rest.Server, serverCtx *svc.ServiceContext) {
	// 注册WebSocket处理器
	server.AddRoute(rest.Route{
		Method:  http.MethodGet,
		Path:    "/ws",
		Handler: WsHandler(Hub),
	})

	// 可以在这里添加其他HTTP API处理器
	// 例如：设备状态查询、警报历史等
}
