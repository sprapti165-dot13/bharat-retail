/**
 * BharatRetail Edge AI - Mock Data Engine & Live Simulator
 * Stores realistic Indian enterprise retail data and simulates live Edge AI detections.
 */

class MockDataEngine {
  constructor() {
    this.subscribers = [];
    
    // Core Operational Thresholds
    this.thresholds = {
      maxQueue: 3,
      maxCashierAbsentSec: 30
    };

    // Current State
    this.state = {
      cashierPresent: false,
      cashierAbsentDuration: 52, // Seconds cashier has been absent
      currentQueueCount: 4,
      totalQueueServedToday: 342,
      avgWaitTimeSec: 145,
      activeAlert: null,

      // Hardware Radxa 03W status
      hardware: {
        board: "Radxa 03W SBC (Quad-core Cortex-A53 + NPU)",
        cpuTemp: 42.4,
        ramUsedGb: 1.15,
        ramTotalGb: 2.0,
        fps: 12.4,
        npuLatencyMs: 80.6,
        diskUsedGb: 14.2,
        diskTotalGb: 32.0,
        miipiCameraConnected: true,
        rtspStreamConnected: true,
        wsEndpoint: "ws://192.168.1.100:8000/ws",
        wsStatus: "SIMULATED_LOCAL" // SIMULATED_LOCAL | CONNECTED | CONNECTING | DISCONNECTED
      },

      // Backroom Inventory Shelves (Pi NoIR Camera monitored)
      inventory: [
        {
          id: "SH-01",
          location: "Aisle 2 Backroom - Rack A",
          category: "Pulses & Grains",
          product: "Fortune Basmati Rice 5kg",
          fillPercent: 15,
          status: "NEEDS RESUPPLY",
          lastScan: "2026-08-24 21:50:12 IST",
          camId: "Pi-Cam-NoIR-01",
          unitCount: 3,
          maxCapacity: 20
        },
        {
          id: "SH-02",
          location: "Aisle 1 Backroom - Oil Bay",
          category: "Edible Oils",
          product: "Fortune Sunflower Oil 1L Pouch",
          fillPercent: 28,
          status: "NEEDS RESUPPLY",
          lastScan: "2026-08-24 21:48:45 IST",
          camId: "Pi-Cam-NoIR-01",
          unitCount: 7,
          maxCapacity: 25
        },
        {
          id: "SH-03",
          location: "Aisle 3 Backroom - Rack C",
          category: "Spices & Masala",
          product: "Catch Turmeric Powder 100g",
          fillPercent: 85,
          status: "FULL",
          lastScan: "2026-08-24 21:52:01 IST",
          camId: "Pi-Cam-NoIR-02",
          unitCount: 34,
          maxCapacity: 40
        },
        {
          id: "SH-04",
          location: "Cold Storage Room - Rack D",
          category: "Dairy & Cold Chain",
          product: "Amul Taaza Toned Milk 1L",
          fillPercent: 60,
          status: "HALF",
          lastScan: "2026-08-24 21:51:30 IST",
          camId: "Pi-Cam-NoIR-02",
          unitCount: 18,
          maxCapacity: 30
        },
        {
          id: "SH-05",
          location: "Aisle 2 Backroom - Heavy Bulk",
          category: "Flour & Atta",
          product: "Aashirvaad Whole Wheat Atta 10kg",
          fillPercent: 90,
          status: "FULL",
          lastScan: "2026-08-24 21:49:10 IST",
          camId: "Pi-Cam-NoIR-01",
          unitCount: 18,
          maxCapacity: 20
        },
        {
          id: "SH-06",
          location: "Aisle 4 Backroom - Rack B",
          category: "Snacks & Packaged Food",
          product: "Parle-G Gold Biscuits Family Pack",
          fillPercent: 42,
          status: "HALF",
          lastScan: "2026-08-24 21:47:05 IST",
          camId: "Pi-Cam-NoIR-03",
          unitCount: 21,
          maxCapacity: 50
        }
      ],

      // Operational Queue Log
      queueLogs: [
        {
          logId: "Q-LOG-1048",
          timestamp: "21:54:10 IST",
          queueCount: 4,
          cashierStatus: "ABSENT",
          unattendedWaitSec: 52,
          alertTriggered: true,
          actionTaken: "Pending Dispatch"
        },
        {
          logId: "Q-LOG-1047",
          timestamp: "21:40:15 IST",
          queueCount: 5,
          cashierStatus: "ABSENT",
          unattendedWaitSec: 42,
          alertTriggered: true,
          actionTaken: "Floor Manager Notified"
        },
        {
          logId: "Q-LOG-1046",
          timestamp: "21:22:00 IST",
          queueCount: 2,
          cashierStatus: "PRESENT",
          unattendedWaitSec: 0,
          alertTriggered: false,
          actionTaken: "Normal Operation"
        },
        {
          logId: "Q-LOG-1045",
          timestamp: "21:05:44 IST",
          queueCount: 4,
          cashierStatus: "ABSENT",
          unattendedWaitSec: 36,
          alertTriggered: true,
          actionTaken: "Backup Cashier Assigned"
        },
        {
          logId: "Q-LOG-1044",
          timestamp: "20:48:12 IST",
          queueCount: 1,
          cashierStatus: "PRESENT",
          unattendedWaitSec: 0,
          alertTriggered: false,
          actionTaken: "Normal Operation"
        }
      ],

      // Security Incident Snapshots & Log
      incidents: [
        {
          id: "SEC-2026-0892",
          timestamp: "24 Aug 2026, 21:14:05 IST",
          zone: "CCTV Counter 01 - High Theft Zone",
          eventType: "Rapid Concealment Detected",
          confidence: "92.4%",
          status: "Pending Review",
          thumbnailSvg: "concealment",
          details: "Subject detected rapidly transferring 2 items into deep personal jacket pocket near checkout end-cap.",
          keyframe: "Keyframe #1420 - High Speed Reaching Action"
        },
        {
          id: "SEC-2026-0888",
          timestamp: "24 Aug 2026, 20:30:18 IST",
          zone: "CCTV Counter 01 - Till Desk",
          eventType: "Cashier Counter Unattended",
          confidence: "98.1%",
          status: "Investigated",
          thumbnailSvg: "cashier_till",
          details: "Cashier register till drawer left unlocked while staff left seat for > 45s during peak customer footprint.",
          keyframe: "Keyframe #0890 - Empty Desk Detection"
        },
        {
          id: "SEC-2026-0879",
          timestamp: "24 Aug 2026, 19:12:40 IST",
          zone: "CCTV Aisle 04 - High-Value Cosmetics",
          eventType: "Shelf Sweep Anomaly",
          confidence: "88.6%",
          status: "False Positive",
          thumbnailSvg: "shelf_sweep",
          details: "Customer picked up 4 small skin lotion bottles simultaneously for bulk basket loading. Verified by staff.",
          keyframe: "Keyframe #0312 - Multi-item Grab"
        },
        {
          id: "SEC-2026-0871",
          timestamp: "24 Aug 2026, 18:05:00 IST",
          zone: "CCTV Storage Hall - Backroom Access",
          eventType: "Unauthorized Area Entrance",
          confidence: "94.2%",
          status: "Investigated",
          thumbnailSvg: "unauthorized_entry",
          details: "Non-staff individual crossed yellow security marking into stock loading area without badge.",
          keyframe: "Keyframe #9821 - Boundary Breach"
        }
      ]
    };

    // Evaluate initial alert status
    this.evaluateAlerts();

    // Start live simulation tick loop
    this.startSimulationLoop();
  }

  subscribe(callback) {
    this.subscribers.push(callback);
  }

  notify() {
    this.subscribers.forEach(cb => cb(this.state));
  }

  evaluateAlerts() {
    const isUnattendedLine = (!this.state.cashierPresent) && 
      (this.state.currentQueueCount >= this.thresholds.maxQueue) && 
      (this.state.cashierAbsentDuration >= this.thresholds.maxCashierAbsentSec);

    if (isUnattendedLine) {
      const message = `ALERT: Cashier missing for ${this.state.cashierAbsentDuration}s while ${this.state.currentQueueCount} customers wait in line!`;
      if (!this.state.activeAlert || this.state.activeAlert.type !== 'CASHIER_ABSENT') {
        this.state.activeAlert = {
          id: Date.now(),
          type: 'CASHIER_ABSENT',
          severity: 'critical',
          message: message,
          timestamp: new Date().toLocaleTimeString()
        };
        // Play chime via audioService if available
        if (window.audioService) {
          window.audioService.playAlertChime('critical');
        }
      } else {
        this.state.activeAlert.message = message;
      }
    } else {
      // Check if low stock resupply alert exists
      const lowStockCount = this.state.inventory.filter(i => i.fillPercent < 30).length;
      if (lowStockCount > 0 && (!this.state.activeAlert || this.state.activeAlert.type !== 'CASHIER_ABSENT')) {
        this.state.activeAlert = {
          id: Date.now(),
          type: 'STOCK_RESUPPLY',
          severity: 'warning',
          message: `WARNING: ${lowStockCount} Backroom Shelves require immediate resupply!`,
          timestamp: new Date().toLocaleTimeString()
        };
      }
    }
  }

  dismissAlert() {
    this.state.activeAlert = null;
    this.notify();
  }

  // Resupply shelf action
  markResupplied(shelfId) {
    const shelf = this.state.inventory.find(s => s.id === shelfId);
    if (shelf) {
      shelf.fillPercent = 95;
      shelf.status = "FULL";
      shelf.unitCount = shelf.maxCapacity;
      shelf.lastScan = new Date().toISOString().replace('T', ' ').substring(0, 19) + " IST";
      
      if (window.audioService) {
        window.audioService.playAlertChime('info');
      }

      this.evaluateAlerts();
      this.notify();
    }
  }

  // Trigger manual rescan
  triggerRescan(shelfId) {
    const shelf = this.state.inventory.find(s => s.id === shelfId);
    if (shelf) {
      shelf.lastScan = new Date().toISOString().replace('T', ' ').substring(0, 19) + " IST";
      this.notify();
    }
  }

  // Update threshold settings
  updateThresholds(queueThreshold, absentSecThreshold) {
    this.thresholds.maxQueue = parseInt(queueThreshold);
    this.thresholds.maxCashierAbsentSec = parseInt(absentSecThreshold);
    this.evaluateAlerts();
    this.notify();
  }

  // Simulation Trigger: Toggle Cashier Presence
  toggleCashierPresence() {
    this.state.cashierPresent = !this.state.cashierPresent;
    if (this.state.cashierPresent) {
      this.state.cashierAbsentDuration = 0;
      if (this.state.activeAlert && this.state.activeAlert.type === 'CASHIER_ABSENT') {
        this.state.activeAlert = null;
      }
    } else {
      this.state.cashierAbsentDuration = 1;
    }
    this.evaluateAlerts();
    this.notify();
  }

  // Simulation Trigger: Change Queue Count
  setQueueCount(count) {
    this.state.currentQueueCount = Math.max(0, parseInt(count));
    this.evaluateAlerts();
    this.notify();
  }

  // Resolve security incident
  updateIncidentStatus(incidentId, newStatus) {
    const inc = this.state.incidents.find(i => i.id === incidentId);
    if (inc) {
      inc.status = newStatus;
      this.notify();
    }
  }

  // Live simulation tick loop (Runs every 2.5 seconds to make dashboard feel alive)
  startSimulationLoop() {
    setInterval(() => {
      // Fluctuate hardware temp & FPS slightly
      this.state.hardware.cpuTemp = (41.8 + Math.random() * 2.5).toFixed(1);
      this.state.hardware.fps = (11.8 + Math.random() * 1.2).toFixed(1);

      // Increment cashier absent timer if absent
      if (!this.state.cashierPresent) {
        this.state.cashierAbsentDuration += 2;
      }

      // Small random queue updates occasionally
      if (Math.random() > 0.7) {
        const delta = Math.random() > 0.5 ? 1 : -1;
        this.state.currentQueueCount = Math.max(1, Math.min(8, this.state.currentQueueCount + delta));
      }

      this.evaluateAlerts();
      this.notify();
    }, 2500);
  }
}

// Global Singleton Export
window.mockDataEngine = new MockDataEngine();
