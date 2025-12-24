// WebSocket服务类，用于处理与后端的实时通信
class WebSocketService {
  private static instance: WebSocketService;
  private ws: WebSocket | null = null;
  private url: string;
  private eventHandlers: { [key: string]: ((data: any) => void)[] } = {};
  private reconnectInterval: number = 5000;
  private reconnectAttempts: number = 0;
  private maxReconnectAttempts: number = 10;
  private heartbeatInterval: number | null = null;

  constructor(url: string = `ws://localhost:8888/ws`) {
    this.url = url;
  }

  public static getInstance(url?: string): WebSocketService {
    if (!WebSocketService.instance) {
      WebSocketService.instance = new WebSocketService(url);
    }
    return WebSocketService.instance;
  }

  public connect(): void {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      return;
    }

    this.ws = new WebSocket(this.url);

    this.ws.onopen = () => {
      console.log('WebSocket连接已建立');
      this.reconnectAttempts = 0; // 重置重连计数
      this.startHeartbeat();
    };

    this.ws.onmessage = (event) => {
      // 处理可能包含多条JSON消息的情况
      const messages: string[] = event.data.split('\n').filter((msg: string) => msg.trim() !== '');
      
      messages.forEach((msg: string) => {
        try {
          const trimmedMsg: string = msg.trim();
          if (trimmedMsg) {
            const message: any = JSON.parse(trimmedMsg);
            this.handleMessage(message);
          }
        } catch (error) {
          console.error('解析WebSocket消息失败:', error, '数据:', msg);
        }
      });
    };

    this.ws.onclose = () => {
      console.log('WebSocket连接已关闭');
      this.stopHeartbeat();
      this.attemptReconnect();
    };

    this.ws.onerror = (error) => {
      console.error('WebSocket错误:', error);
    };
  }

  private startHeartbeat(): void {
    this.stopHeartbeat(); // 清除可能存在的定时器
    this.heartbeatInterval = window.setInterval(() => {
      this.sendHeartbeat();
    }, 30000); // 每30秒发送一次心跳
  }

  private stopHeartbeat(): void {
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
      this.heartbeatInterval = null;
    }
  }

  private sendHeartbeat(): void {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.send({
        type: 'heartbeat',
        data: { timestamp: Date.now() }
      });
    }
  }

  private attemptReconnect(): void {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      console.log(`尝试重连 (${this.reconnectAttempts}/${this.maxReconnectAttempts})...`);
      setTimeout(() => {
        this.connect();
      }, this.reconnectInterval);
    } else {
      console.error('达到最大重连次数，停止重连');
    }
  }

  private handleMessage(message: any): void {
    const { type, data } = message;
    
    if (this.eventHandlers[type]) {
      this.eventHandlers[type].forEach(handler => {
        handler(data);
      });
    }
  }

  public send(message: any): void {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(message));
    } else {
      console.warn('WebSocket未连接，无法发送消息');
    }
  }

  public subscribe(eventType: string, handler: (data: any) => void): void {
    if (!this.eventHandlers[eventType]) {
      this.eventHandlers[eventType] = [];
    }
    this.eventHandlers[eventType].push(handler);
  }

  public unsubscribe(eventType: string, handler: (data: any) => void): void {
    if (this.eventHandlers[eventType]) {
      const index = this.eventHandlers[eventType].indexOf(handler);
      if (index !== -1) {
        this.eventHandlers[eventType].splice(index, 1);
      }
    }
  }

  public disconnect(): void {
    this.stopHeartbeat();
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }

  public isConnected(): boolean {
    return this.ws !== null && this.ws.readyState === WebSocket.OPEN;
  }
}

export default WebSocketService;