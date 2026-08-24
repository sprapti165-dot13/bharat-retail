/**
 * BharatRetail Edge AI - Real-time WebSocket Service
 * 
 * INTEGRATION ARCHITECTURE NOTE (Member 6 -> Member 5 FastAPI Backend):
 * ====================================================================
 * This module connects the single-page dashboard frontend (Member 6) to
 * Member 5's FastAPI WebSocket server hosted on the Radxa 03W board at:
 * `ws://192.168.1.100:8000/ws`
 * 
 * Expected JSON payload schema from Member 5's Edge AI inference pipeline:
 * {
 *   "timestamp": "2026-08-24T21:50:00Z",
 *   "camera_id": "Pi-Cam-NoIR-01",
 *   "queue_count": 4,
 *   "cashier_present": false,
 *   "cashier_absent_duration_sec": 52,
 *   "system_health": { "cpu_temp_c": 42.4, "fps": 12.4, "ram_mb": 1150 },
 *   "shelf_detections": [
 *      { "shelf_id": "SH-01", "fill_percent": 15, "status": "NEEDS RESUPPLY" }
 *   ],
 *   "security_alerts": []
 * }
 */

class EdgeWebSocketService {
  constructor() {
    this.ws = null;
    this.endpoint = "ws://192.168.1.100:8000/ws";
    this.reconnectInterval = 5000;
    this.logs = [];
    this.statusListeners = [];
  }

  connect(customEndpoint) {
    if (customEndpoint) {
      this.endpoint = customEndpoint;
    }

    this.log(`Attempting connection to Radxa 03W Edge AI at ${this.endpoint}...`);
    this.updateStatus("CONNECTING");

    try {
      this.ws = new WebSocket(this.endpoint);

      this.ws.onopen = () => {
        this.log(`WebSocket Connected successfully to ${this.endpoint}`);
        this.updateStatus("CONNECTED");
        window.mockDataEngine.state.hardware.wsStatus = "CONNECTED";
        window.mockDataEngine.notify();
      };

      this.ws.onmessage = (event) => {
        try {
          const payload = JSON.parse(event.data);
          this.log(`Inbound Frame Payload: Queue=${payload.queue_count}, Cashier=${payload.cashier_present ? 'Present' : 'Absent'}`);
          
          // Ingest telemetry into local data store
          if (payload.queue_count !== undefined) {
            window.mockDataEngine.state.currentQueueCount = payload.queue_count;
          }
          if (payload.cashier_present !== undefined) {
            window.mockDataEngine.state.cashierPresent = payload.cashier_present;
          }
          if (payload.cashier_absent_duration_sec !== undefined) {
            window.mockDataEngine.state.cashierAbsentDuration = payload.cashier_absent_duration_sec;
          }
          if (payload.system_health) {
            window.mockDataEngine.state.hardware.cpuTemp = payload.system_health.cpu_temp_c || 42.4;
            window.mockDataEngine.state.hardware.fps = payload.system_health.fps || 12.4;
          }

          window.mockDataEngine.evaluateAlerts();
          window.mockDataEngine.notify();

        } catch (err) {
          this.log(`Error parsing WebSocket payload: ${err.message}`);
        }
      };

      this.ws.onerror = (err) => {
        this.log(`WebSocket Error encountered on ${this.endpoint}`);
      };

      this.ws.onclose = () => {
        this.log(`WebSocket Connection closed. Falling back to local Radxa simulation mode.`);
        this.updateStatus("SIMULATED_LOCAL");
        window.mockDataEngine.state.hardware.wsStatus = "SIMULATED_LOCAL";
        window.mockDataEngine.notify();
      };

    } catch (e) {
      this.log(`Connection failed: ${e.message}. Active fallback mode engaged.`);
      this.updateStatus("SIMULATED_LOCAL");
    }
  }

  disconnect() {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this.updateStatus("SIMULATED_LOCAL");
  }

  log(msg) {
    const entry = `[${new Date().toLocaleTimeString()}] ${msg}`;
    this.logs.unshift(entry);
    if (this.logs.length > 50) this.logs.pop();
    this.notifyStatus();
  }

  updateStatus(status) {
    if (window.mockDataEngine) {
      window.mockDataEngine.state.hardware.wsStatus = status;
    }
    this.notifyStatus();
  }

  onStatusChange(callback) {
    this.statusListeners.push(callback);
  }

  notifyStatus() {
    this.statusListeners.forEach(cb => cb({
      status: window.mockDataEngine ? window.mockDataEngine.state.hardware.wsStatus : 'SIMULATED_LOCAL',
      logs: this.logs
    }));
  }
}

// Global Singleton Export
window.webSocketService = new EdgeWebSocketService();
