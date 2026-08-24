# BharatRetail Edge AI 🛒🤖

> **Edge AI Retail Intelligence Platform** running on local microcomputers (**Radxa 03W**) inside retail stores for automated backroom shelf inventory monitoring, checkout queue management, missing cashier alerts, and shoplifting incident detection.

Designed specifically for modern **Indian enterprise retail chains** (such as Reliance Smart, D-Mart, Spencer's, and modern Kirana networks).

---

## 🌟 Key Features

- **Overview Control Center (`/`)**: Real-time KPI cards, dynamic top alert strip with HTML5 Web Audio API chime notifications, live storefront camera feed with ROI bounding box canvas simulator.
- **Backroom Inventory Manager (`/inventory`)**: Monitored by Raspberry Pi NoIR Camera (`Pi-Cam-NoIR-01`) with fill capacity bars (100-75% Green, 75-30% Amber, <30% Red), status badges, scan timestamps, and resupply actions.
- **Queue & Cashier Analytics (`/queue`)**: Automated cashier presence monitoring, queue congestion detection, interactive threshold sliders, operational escalation logs.
- **Security & Shoplifting Incident Log (`/security`)**: Keyframe snapshot cards with AI model confidence scores (`92.4%`), event audit trail, and high-resolution snapshot modal inspection viewer.
- **Radxa Edge Hardware Health (`/settings`)**: SBC telemetry (CPU Temp, RAM utilization, NPU FPS, storage), video feed diagnostics, live FastAPI WebSocket manager (`ws://192.168.1.100:8000/ws`), and architecture comments.

---

## 🎨 Enterprise Indian Retail Aesthetic

- **Color Palette**: Warm Sand Background (`#FDFBF7`), Deep Royal Slate Header (`#0F172A`), Warm Saffron/Marigold Accents (`#D97706`), Forest Emerald (`#166534`), and Deep Crimson (`#991B1B`).
- **High Data-Density UI**: Crisp typography, high data utility, clear section dividers, and zero generic sci-fi glowing dark glassmorphism tropes.

---

## 🚀 How to Run Locally

### Option 1: Direct Browser Launch
Simply open `index.html` in any modern web browser (Chrome, Edge, Firefox, Safari).

### Option 2: Local HTTP Dev Server
```bash
# Using Python
python -m http.server 8000

# Or using Node.js npx
npx serve .
```

Open `http://localhost:8000` in your browser.

---

## 🔌 FastAPI WebSocket Integration Schema

The dashboard connects to Member 5's FastAPI WebSocket server hosted on the Radxa 03W microcomputer at `ws://192.168.1.100:8000/ws`.

```json
{
  "timestamp": "2026-08-24T21:50:00Z",
  "camera_id": "Pi-Cam-NoIR-01",
  "queue_count": 4,
  "cashier_present": false,
  "cashier_absent_duration_sec": 52,
  "system_health": { "cpu_temp_c": 42.4, "fps": 12.4, "ram_mb": 1150 },
  "shelf_detections": [
     { "shelf_id": "SH-01", "fill_percent": 15, "status": "NEEDS RESUPPLY" }
  ]
}
```

If the WebSocket server is unreachable, the built-in `MockDataEngine` automatically engages to provide a 100% interactive standalone demonstration mode.
