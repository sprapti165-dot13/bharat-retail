/**
 * BharatRetail Edge AI - Application Controller & SPA Renderer
 * Handles DOM rendering, interactive navigation, canvas camera simulation, and modals.
 */

document.addEventListener('DOMContentLoaded', () => {
  let currentTab = 'overview'; // overview | inventory | queue | security | settings
  let animFrameId = null;

  // Global UI references
  const mainContentArea = document.getElementById('mainContentArea');
  const alertBanner = document.getElementById('topAlertBanner');
  const alertBannerText = document.getElementById('alertBannerText');
  const muteBtn = document.getElementById('btnToggleMute');
  const muteIcon = document.getElementById('muteIcon');
  const dismissAlertBtn = document.getElementById('btnDismissAlert');

  // Initialize Audio Toggle state
  updateMuteButtonUI();

  // Navigation Event Listeners
  document.querySelectorAll('.nav-tab-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const tabName = btn.getAttribute('data-tab');
      switchTab(tabName);
    });
  });

  // Mute audio button event listener
  muteBtn.addEventListener('click', () => {
    const isMuted = window.audioService.toggleMute();
    updateMuteButtonUI();
  });

  // Dismiss alert banner
  dismissAlertBtn.addEventListener('click', () => {
    window.mockDataEngine.dismissAlert();
  });

  // Subscribe to Mock Data Engine updates
  window.mockDataEngine.subscribe((state) => {
    renderTopAlertBanner(state.activeAlert);
    renderCurrentTab();
  });

  // Initial tab switch
  switchTab('overview');

  // -------------------------------------------------------------
  // TAB SWITCHING & ROUTING
  // -------------------------------------------------------------
  function switchTab(tabName) {
    currentTab = tabName;
    
    // Update active tab buttons
    document.querySelectorAll('.nav-tab-btn').forEach(btn => {
      if (btn.getAttribute('data-tab') === tabName) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });

    renderCurrentTab();
  }

  function renderCurrentTab() {
    const state = window.mockDataEngine.state;

    // Stop canvas animation if leaving overview
    if (animFrameId) {
      cancelAnimationFrame(animFrameId);
      animFrameId = null;
    }

    if (currentTab === 'overview') {
      mainContentArea.innerHTML = getOverviewPageHTML(state);
      initOverviewCanvas();
    } else if (currentTab === 'inventory') {
      mainContentArea.innerHTML = getInventoryPageHTML(state);
      attachInventoryEventListeners();
    } else if (currentTab === 'queue') {
      mainContentArea.innerHTML = getQueuePageHTML(state);
      attachQueueEventListeners();
    } else if (currentTab === 'security') {
      mainContentArea.innerHTML = getSecurityPageHTML(state);
      attachSecurityEventListeners();
    } else if (currentTab === 'settings') {
      mainContentArea.innerHTML = getSettingsPageHTML(state);
      attachSettingsEventListeners();
    }
  }

  function updateMuteButtonUI() {
    if (window.audioService.isMuted) {
      muteIcon.className = "fas fa-volume-mute text-red-400";
      muteBtn.title = "Unmute Alert Chime";
    } else {
      muteIcon.className = "fas fa-volume-up text-amber-300";
      muteBtn.title = "Mute Alert Chime";
    }
  }

  function renderTopAlertBanner(alert) {
    if (alert) {
      alertBanner.classList.remove('hidden');
      alertBannerText.textContent = alert.message;
      if (alert.severity === 'critical') {
        alertBanner.className = "bg-red-900 text-white px-4 py-2.5 shadow-md flex items-center justify-between animate-alert-pulse border-b border-red-700";
      } else {
        alertBanner.className = "bg-amber-800 text-white px-4 py-2.5 shadow-md flex items-center justify-between border-b border-amber-700";
      }
    } else {
      alertBanner.classList.add('hidden');
    }
  }

  // =============================================================
  // PAGE 1: OVERVIEW CONTROL CENTER
  // =============================================================
  function getOverviewPageHTML(state) {
    const cashierBadge = state.cashierPresent 
      ? `<span class="badge-emerald font-semibold px-2.5 py-1 rounded text-xs inline-flex items-center gap-1.5"><i class="fas fa-user-check"></i> PRESENT</span>`
      : `<span class="badge-crimson font-bold px-2.5 py-1 rounded text-xs inline-flex items-center gap-1.5 animate-pulse"><i class="fas fa-user-slash"></i> ABSENT (${state.cashierAbsentDuration}s)</span>`;

    const lowStockCount = state.inventory.filter(i => i.fillPercent < 30).length;
    const unresolvedIncidents = state.incidents.filter(i => i.status === 'Pending Review').length;

    const quickInventoryCards = state.inventory.slice(0, 4).map(item => {
      const fillClass = item.fillPercent < 30 ? 'bg-fill-danger' : item.fillPercent < 75 ? 'bg-fill-warn' : 'bg-fill-good';
      const badgeClass = item.fillPercent < 30 ? 'badge-crimson' : item.fillPercent < 75 ? 'badge-amber' : 'badge-emerald';
      return `
        <div class="retail-card p-4 flex flex-col justify-between">
          <div class="flex items-start justify-between">
            <div>
              <span class="text-xs font-semibold text-amber-800 uppercase tracking-wider">${item.id}</span>
              <h4 class="text-sm font-bold text-slate-800 line-clamp-1">${item.product}</h4>
              <p class="text-xs text-slate-500">${item.location}</p>
            </div>
            <span class="${badgeClass} px-2 py-0.5 rounded text-[11px] font-bold">${item.status}</span>
          </div>
          <div class="mt-3">
            <div class="flex justify-between text-xs mb-1 font-medium text-slate-700">
              <span>Stock Level</span>
              <span class="font-bold">${item.fillPercent}%</span>
            </div>
            <div class="w-full bg-slate-100 rounded-full h-2 overflow-hidden border border-slate-200">
              <div class="${fillClass} h-2 rounded-full" style="width: ${item.fillPercent}%"></div>
            </div>
          </div>
        </div>
      `;
    }).join('');

    return `
      <div class="space-y-6">
        <!-- Top Title Bar -->
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-4 rounded-lg border border-slate-200 shadow-sm">
          <div>
            <div class="flex items-center gap-2">
              <span class="bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded text-xs">STORE #402 - BENGALURU SOUTH</span>
              <span class="text-xs text-slate-500"><i class="fas fa-microchip text-slate-400"></i> Radxa 03W Edge Microcomputer</span>
            </div>
            <h1 class="text-xl font-bold text-slate-900 mt-1">Overview Control Center</h1>
          </div>
          <div class="flex items-center gap-3">
            <button onclick="window.mockDataEngine.toggleCashierPresence()" class="px-3 py-1.5 bg-slate-800 text-white text-xs font-semibold rounded hover:bg-slate-700 transition">
              <i class="fas fa-user-clock mr-1"></i> Simulate Cashier Toggle
            </button>
            <button onclick="window.audioService.playAlertChime('critical')" class="px-3 py-1.5 bg-amber-600 text-white text-xs font-semibold rounded hover:bg-amber-700 transition">
              <i class="fas fa-bell mr-1"></i> Test Operational Chime
            </button>
          </div>
        </div>

        <!-- 4 Key Performance Metric Cards -->
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <!-- Card 1: Queue Length -->
          <div class="retail-card p-4 flex items-center gap-4 border-l-4 border-amber-600">
            <div class="w-12 h-12 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center text-xl shrink-0">
              <i class="fas fa-users"></i>
            </div>
            <div>
              <p class="text-xs font-bold text-slate-500 uppercase tracking-wider">Live Checkout Queue</p>
              <h3 class="text-2xl font-black text-slate-900">${state.currentQueueCount} <span class="text-xs font-normal text-slate-500">Customers</span></h3>
              <p class="text-[11px] text-amber-700 font-medium"><i class="fas fa-exclamation-triangle"></i> Threshold: &ge; 3 Waiting</p>
            </div>
          </div>

          <!-- Card 2: Cashier Status -->
          <div class="retail-card p-4 flex items-center gap-4 border-l-4 ${state.cashierPresent ? 'border-emerald-600' : 'border-red-600'}">
            <div class="w-12 h-12 rounded-lg ${state.cashierPresent ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'} flex items-center justify-center text-xl shrink-0">
              <i class="fas ${state.cashierPresent ? 'fa-user-check' : 'fa-user-slash'}"></i>
            </div>
            <div>
              <p class="text-xs font-bold text-slate-500 uppercase tracking-wider">Cashier Counter Status</p>
              <div class="mt-1">${cashierBadge}</div>
              <p class="text-[11px] text-slate-500 mt-1">ROI Zone: Counter Desk 01</p>
            </div>
          </div>

          <!-- Card 3: Backroom Stock Alert -->
          <div class="retail-card p-4 flex items-center gap-4 border-l-4 ${lowStockCount > 0 ? 'border-amber-600' : 'border-emerald-600'}">
            <div class="w-12 h-12 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center text-xl shrink-0">
              <i class="fas fa-boxes"></i>
            </div>
            <div>
              <p class="text-xs font-bold text-slate-500 uppercase tracking-wider">Backroom Resupply Alert</p>
              <h3 class="text-2xl font-black text-slate-900">${lowStockCount} <span class="text-xs font-normal text-slate-500">Shelves Low</span></h3>
              <p class="text-[11px] text-slate-500">Monitored by Pi NoIR Cam</p>
            </div>
          </div>

          <!-- Card 4: Security Flags -->
          <div class="retail-card p-4 flex items-center gap-4 border-l-4 ${unresolvedIncidents > 0 ? 'border-red-600' : 'border-emerald-600'}">
            <div class="w-12 h-12 rounded-lg bg-red-50 text-red-700 flex items-center justify-center text-xl shrink-0">
              <i class="fas fa-shield-alt"></i>
            </div>
            <div>
              <p class="text-xs font-bold text-slate-500 uppercase tracking-wider">Security Flags Today</p>
              <h3 class="text-2xl font-black text-slate-900">${unresolvedIncidents} <span class="text-xs font-normal text-slate-500">Pending Review</span></h3>
              <p class="text-[11px] text-slate-500">4 Total Events Captured</p>
            </div>
          </div>
        </div>

        <!-- Main Live Monitor Canvas & Backroom Quick Grid -->
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <!-- Left 2 Columns: Live Storefront Camera Feed Canvas Simulator -->
          <div class="lg:col-span-2 retail-card p-4">
            <div class="flex items-center justify-between mb-3 border-b border-slate-100 pb-3">
              <div>
                <h3 class="font-bold text-slate-900 flex items-center gap-2">
                  <span class="w-2.5 h-2.5 rounded-full bg-red-600 animate-ping"></span>
                  Live Storefront ROI Camera Feed
                </h3>
                <p class="text-xs text-slate-500">Radxa 03W MIPI-CSI Input • Model: MobileNetV3-Retail-Detect</p>
              </div>
              <div class="flex items-center gap-2 text-xs">
                <span class="bg-slate-900 text-white font-mono px-2 py-1 rounded text-[11px]">1080p @ 30 FPS</span>
                <span class="bg-emerald-100 text-emerald-800 font-bold px-2 py-1 rounded text-[11px]">ROI: ACTIVE</span>
              </div>
            </div>

            <!-- Canvas Container -->
            <div class="camera-feed-box relative aspect-video w-full border border-slate-800 rounded-md">
              <canvas id="overviewCamCanvas" width="800" height="450" class="w-full h-auto"></canvas>
            </div>

            <div class="mt-3 flex items-center justify-between text-xs text-slate-600 bg-slate-50 p-2.5 rounded border border-slate-200">
              <div class="flex items-center gap-4">
                <span><i class="fas fa-vector-square text-amber-600"></i> Yellow Box: Queue ROI Area</span>
                <span><i class="fas fa-user-tag text-emerald-600"></i> Green Box: Cashier Desk ROI</span>
              </div>
              <span class="font-mono text-slate-500">Latency: 80.6ms</span>
            </div>
          </div>

          <!-- Right 1 Column: Backroom Inventory Quick View Cards -->
          <div class="retail-card p-4 flex flex-col justify-between">
            <div>
              <div class="flex items-center justify-between mb-3 border-b border-slate-100 pb-3">
                <h3 class="font-bold text-slate-900 flex items-center gap-2">
                  <i class="fas fa-warehouse text-amber-700"></i> Backroom Stock Quick View
                </h3>
                <button onclick="switchTab('inventory')" class="text-xs text-amber-700 font-semibold hover:underline">View All &rarr;</button>
              </div>
              <div class="space-y-3">
                ${quickInventoryCards}
              </div>
            </div>

            <div class="mt-4 pt-3 border-t border-slate-100">
              <button onclick="switchTab('inventory')" class="w-full py-2 bg-amber-50 text-amber-800 font-bold text-xs rounded border border-amber-200 hover:bg-amber-100 transition">
                Open Detailed Inventory Manager &rarr;
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  // =============================================================
  // CANVAS RENDERER FOR OVERVIEW CAMERA FEED
  // =============================================================
  function initOverviewCanvas() {
    const canvas = document.getElementById('overviewCamCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let frameCount = 0;

    function renderFrame() {
      frameCount++;
      const state = window.mockDataEngine.state;

      // Clear Canvas Background (Simulated Surveillance Camera Scene)
      ctx.fillStyle = "#0B0F19";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw Store Counter Floor Grid & Perspective Lines
      ctx.strokeStyle = "#1E293B";
      ctx.lineWidth = 1;
      for (let x = 0; x < canvas.width; x += 40) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
      }
      for (let y = 0; y < canvas.height; y += 40) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
      }

      // Draw Cashier Desk Counter Box (Simulated Retail Checkout Counter)
      ctx.fillStyle = "#1E293B";
      ctx.fillRect(520, 140, 240, 220);
      ctx.strokeStyle = "#475569";
      ctx.lineWidth = 2;
      ctx.strokeRect(520, 140, 240, 220);

      // Cashier Register POS Monitor
      ctx.fillStyle = "#334155";
      ctx.fillRect(550, 160, 60, 45);
      ctx.fillStyle = "#38BDF8";
      ctx.fillRect(555, 165, 50, 35);
      ctx.fillStyle = "#0F172A";
      ctx.font = "10px monospace";
      ctx.fillText("POS-01", 560, 185);

      // Cashier Presence / Absence Rendering in ROI
      const cashierRoiColor = state.cashierPresent ? "#10B981" : "#EF4444";
      ctx.strokeStyle = cashierRoiColor;
      ctx.lineWidth = 3;
      ctx.setLineDash([6, 4]);
      ctx.strokeRect(620, 170, 110, 150); // Cashier Chair ROI Bounding Box
      ctx.setLineDash([]);

      if (state.cashierPresent) {
        // Draw Cashier Person Head & Shoulders
        ctx.fillStyle = "#10B981";
        ctx.beginPath();
        ctx.arc(675, 210, 22, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(650, 235, 50, 60);

        ctx.fillStyle = "#FFFFFF";
        ctx.font = "bold 11px sans-serif";
        ctx.fillText("CASHIER: OK", 630, 162);
      } else {
        // Draw Red Warning ROI for Missing Cashier
        ctx.fillStyle = "rgba(239, 68, 68, 0.15)";
        ctx.fillRect(620, 170, 110, 150);

        ctx.fillStyle = "#EF4444";
        ctx.font = "bold 12px sans-serif";
        ctx.fillText(`! CASHIER ABSENT (${state.cashierAbsentDuration}s)`, 570, 162);

        // Draw Empty Chair Silhouette
        ctx.strokeStyle = "#EF4444";
        ctx.beginPath();
        ctx.arc(675, 220, 18, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Draw Queue ROI Area (Yellow Line)
      ctx.strokeStyle = "#F59E0B";
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 4]);
      ctx.strokeRect(60, 120, 420, 260);
      ctx.setLineDash([]);
      ctx.fillStyle = "#F59E0B";
      ctx.font = "bold 11px sans-serif";
      ctx.fillText("QUEUE MONITOR ROI ZONE (Aisle 1 Checkout)", 65, 112);

      // Draw Queue Customers (Dynamic Person Objects based on currentQueueCount)
      const startX = 380;
      const count = Math.min(6, state.currentQueueCount);
      for (let i = 0; i < count; i++) {
        const px = startX - (i * 60) + Math.sin(frameCount * 0.05 + i) * 3;
        const py = 220 + (i * 12);

        // Person Bounding Box
        ctx.strokeStyle = "#38BDF8";
        ctx.lineWidth = 2;
        ctx.strokeRect(px - 20, py - 40, 40, 90);

        // Person Silhouette
        ctx.fillStyle = "#0284C7";
        ctx.beginPath();
        ctx.arc(px, py - 22, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(px - 15, py - 6, 30, 42);

        // Detection Label
        ctx.fillStyle = "#0284C7";
        ctx.fillRect(px - 20, py - 54, 55, 14);
        ctx.fillStyle = "#FFFFFF";
        ctx.font = "9px monospace";
        ctx.fillText(`P#${i+1} 94%`, px - 18, py - 43);
      }

      // Live Timestamp Overlay on Top Right of Camera
      const nowStr = new Date().toISOString().replace('T', ' ').substring(0, 19) + " IST";
      ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
      ctx.fillRect(10, 10, 360, 26);
      ctx.fillStyle = "#F8FAFC";
      ctx.font = "bold 11px monospace";
      ctx.fillText(`CAM-01 • RADXA 03W • ${nowStr}`, 18, 27);

      animFrameId = requestAnimationFrame(renderFrame);
    }

    renderFrame();
  }

  // =============================================================
  // PAGE 2: BACKROOM INVENTORY MANAGER
  // =============================================================
  function getInventoryPageHTML(state) {
    const tableRows = state.inventory.map(item => {
      const fillClass = item.fillPercent < 30 ? 'bg-fill-danger' : item.fillPercent < 75 ? 'bg-fill-warn' : 'bg-fill-good';
      const badgeClass = item.fillPercent < 30 ? 'badge-crimson' : item.fillPercent < 75 ? 'badge-amber' : 'badge-emerald';

      return `
        <tr>
          <td class="font-bold text-slate-800">
            <div>${item.id}</div>
            <div class="text-xs font-normal text-slate-500">${item.location}</div>
          </td>
          <td>
            <div class="font-bold text-slate-900">${item.product}</div>
            <div class="text-xs text-amber-800 font-semibold">${item.category}</div>
          </td>
          <td class="w-48">
            <div class="flex justify-between text-xs mb-1 font-bold text-slate-700">
              <span>${item.unitCount} / ${item.maxCapacity} Units</span>
              <span>${item.fillPercent}%</span>
            </div>
            <div class="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden border border-slate-200">
              <div class="${fillClass} h-2.5 rounded-full" style="width: ${item.fillPercent}%"></div>
            </div>
          </td>
          <td>
            <span class="${badgeClass} font-bold px-2.5 py-1 rounded text-xs inline-block">${item.status}</span>
          </td>
          <td class="font-mono text-xs text-slate-600">
            <div>${item.lastScan}</div>
            <div class="text-[11px] text-slate-400"><i class="fas fa-camera"></i> ${item.camId}</div>
          </td>
          <td>
            <div class="flex items-center gap-2">
              <button onclick="window.mockDataEngine.markResupplied('${item.id}')" class="px-2.5 py-1 bg-emerald-700 text-white text-xs font-semibold rounded hover:bg-emerald-800 transition">
                <i class="fas fa-check-circle"></i> Mark Resupplied
              </button>
              <button onclick="window.mockDataEngine.triggerRescan('${item.id}')" class="px-2.5 py-1 bg-slate-100 text-slate-700 text-xs font-semibold rounded border border-slate-300 hover:bg-slate-200 transition">
                <i class="fas fa-sync"></i> Re-scan
              </button>
            </div>
          </td>
        </tr>
      `;
    }).join('');

    return `
      <div class="space-y-6">
        <!-- Header -->
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-4 rounded-lg border border-slate-200 shadow-sm">
          <div>
            <div class="flex items-center gap-2">
              <span class="bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded text-xs">PI NoIR CAMERA STREAM</span>
              <span class="text-xs text-slate-500">Raspberry Pi NoIR Sensor connected via MIPI-CSI</span>
            </div>
            <h1 class="text-xl font-bold text-slate-900 mt-1">Backroom Inventory Manager</h1>
          </div>
          <div class="flex items-center gap-3">
            <span class="text-xs font-semibold text-slate-600"><i class="fas fa-box"></i> 6 Monitored Storage Racks</span>
          </div>
        </div>

        <!-- Inventory Table -->
        <div class="retail-card overflow-hidden">
          <div class="p-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
            <h3 class="font-bold text-slate-800">Storage Rack Capacity & Automated Computer Vision Scans</h3>
            <span class="text-xs text-slate-500 font-medium">Auto-updated via Edge AI object count</span>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-left enterprise-table border-collapse">
              <thead>
                <tr>
                  <th>Shelf ID & Location</th>
                  <th>Category & Product</th>
                  <th>Fill Capacity Bar</th>
                  <th>Status</th>
                  <th>Last Camera Scan</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                ${tableRows}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  }

  function attachInventoryEventListeners() {}

  // =============================================================
  // PAGE 3: QUEUE & CASHIER ANALYTICS
  // =============================================================
  function getQueuePageHTML(state) {
    const queueRows = state.queueLogs.map(log => {
      const alertBadge = log.alertTriggered
        ? `<span class="badge-crimson font-bold px-2 py-0.5 rounded text-xs">YES - CRITICAL</span>`
        : `<span class="badge-slate font-medium px-2 py-0.5 rounded text-xs">NO</span>`;

      const cashierClass = log.cashierStatus === 'ABSENT' ? 'text-red-700 font-bold' : 'text-emerald-700 font-semibold';

      return `
        <tr>
          <td class="font-mono text-xs font-bold text-slate-800">${log.logId}</td>
          <td class="font-mono text-xs text-slate-600">${log.timestamp}</td>
          <td class="font-bold text-slate-900">${log.queueCount} Customers</td>
          <td class="${cashierClass}">${log.cashierStatus}</td>
          <td class="font-mono text-xs text-slate-700">${log.unattendedWaitSec}s</td>
          <td>${alertBadge}</td>
          <td class="text-xs font-semibold text-slate-800">${log.actionTaken}</td>
        </tr>
      `;
    }).join('');

    return `
      <div class="space-y-6">
        <!-- Header -->
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-4 rounded-lg border border-slate-200 shadow-sm">
          <div>
            <span class="bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded text-xs">LIVE QUEUE TELEMETRY</span>
            <h1 class="text-xl font-bold text-slate-900 mt-1">Queue & Cashier Analytics</h1>
          </div>
        </div>

        <!-- Threshold Control Panel & Live State Controls -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <!-- Left: Threshold Controls -->
          <div class="retail-card p-4">
            <h3 class="font-bold text-slate-900 mb-2 border-b border-slate-100 pb-2 flex items-center gap-2">
              <i class="fas fa-sliders-h text-amber-600"></i> Dynamic Alert Threshold Configurator
            </h3>
            <p class="text-xs text-slate-500 mb-4">Adjust trigger thresholds to simulate operational escalations.</p>

            <div class="space-y-4">
              <div>
                <div class="flex justify-between text-xs font-bold text-slate-700 mb-1">
                  <label for="queueThresholdSlider">Min Queue Length Threshold</label>
                  <span id="queueThresholdVal" class="text-amber-700">${window.mockDataEngine.thresholds.maxQueue} Customers</span>
                </div>
                <input id="queueThresholdSlider" type="range" min="1" max="8" value="${window.mockDataEngine.thresholds.maxQueue}" class="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-amber-600" />
              </div>

              <div>
                <div class="flex justify-between text-xs font-bold text-slate-700 mb-1">
                  <label for="absentThresholdSlider">Cashier Absence Threshold (Sec)</label>
                  <span id="absentThresholdVal" class="text-amber-700">${window.mockDataEngine.thresholds.maxCashierAbsentSec}s</span>
                </div>
                <input id="absentThresholdSlider" type="range" min="10" max="120" step="5" value="${window.mockDataEngine.thresholds.maxCashierAbsentSec}" class="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-amber-600" />
              </div>
            </div>
          </div>

          <!-- Right: Interactive Live Controls -->
          <div class="retail-card p-4 flex flex-col justify-between">
            <div>
              <h3 class="font-bold text-slate-900 mb-2 border-b border-slate-100 pb-2 flex items-center gap-2">
                <i class="fas fa-gamepad text-amber-600"></i> Operational Live Simulation Triggers
              </h3>
              <p class="text-xs text-slate-500 mb-4">Directly manipulate queue parameters for evaluation.</p>

              <div class="grid grid-cols-2 gap-3">
                <button id="btnIncQueue" class="p-3 bg-amber-50 border border-amber-200 rounded-md text-amber-900 font-bold text-xs hover:bg-amber-100 transition">
                  <i class="fas fa-user-plus text-base mb-1 block"></i> +1 Customer Arrived
                </button>
                <button id="btnDecQueue" class="p-3 bg-slate-50 border border-slate-200 rounded-md text-slate-900 font-bold text-xs hover:bg-slate-100 transition">
                  <i class="fas fa-user-minus text-base mb-1 block"></i> -1 Customer Billed
                </button>
              </div>
            </div>

            <div class="mt-4">
              <button onclick="window.mockDataEngine.toggleCashierPresence()" class="w-full py-2 bg-slate-900 text-white font-bold text-xs rounded hover:bg-slate-800 transition">
                Toggle Cashier Desk Attendance (${state.cashierPresent ? 'Currently Present' : 'Currently Absent'})
              </button>
            </div>
          </div>
        </div>

        <!-- Operational Queue Log Table -->
        <div class="retail-card overflow-hidden">
          <div class="p-4 border-b border-slate-200 bg-slate-50">
            <h3 class="font-bold text-slate-800">Operational Queue Escalation Logs</h3>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-left enterprise-table border-collapse">
              <thead>
                <tr>
                  <th>Log ID</th>
                  <th>Timestamp</th>
                  <th>Queue Count</th>
                  <th>Cashier Status</th>
                  <th>Unattended Duration</th>
                  <th>Alert Triggered</th>
                  <th>Action Taken</th>
                </tr>
              </thead>
              <tbody>
                ${queueRows}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  }

  function attachQueueEventListeners() {
    const qSlider = document.getElementById('queueThresholdSlider');
    const aSlider = document.getElementById('absentThresholdSlider');
    const qVal = document.getElementById('queueThresholdVal');
    const aVal = document.getElementById('absentThresholdVal');

    if (qSlider) {
      qSlider.addEventListener('input', (e) => {
        qVal.textContent = `${e.target.value} Customers`;
        window.mockDataEngine.updateThresholds(e.target.value, aSlider.value);
      });
    }

    if (aSlider) {
      aSlider.addEventListener('input', (e) => {
        aVal.textContent = `${e.target.value}s`;
        window.mockDataEngine.updateThresholds(qSlider.value, e.target.value);
      });
    }

    const btnInc = document.getElementById('btnIncQueue');
    const btnDec = document.getElementById('btnDecQueue');

    if (btnInc) {
      btnInc.addEventListener('click', () => {
        window.mockDataEngine.setQueueCount(window.mockDataEngine.state.currentQueueCount + 1);
      });
    }
    if (btnDec) {
      btnDec.addEventListener('click', () => {
        window.mockDataEngine.setQueueCount(window.mockDataEngine.state.currentQueueCount - 1);
      });
    }
  }

  // =============================================================
  // PAGE 4: SECURITY & SHOPLIFTING INCIDENT LOG
  // =============================================================
  function getSecurityPageHTML(state) {
    const incidentCards = state.incidents.map(inc => {
      const badgeClass = inc.status === 'Pending Review' ? 'badge-amber' : inc.status === 'Investigated' ? 'badge-emerald' : 'badge-slate';

      return `
        <div class="retail-card p-4 flex flex-col justify-between border-l-4 ${inc.status === 'Pending Review' ? 'border-amber-500' : 'border-slate-400'}">
          <div>
            <div class="flex items-start justify-between mb-2">
              <div>
                <span class="text-xs font-mono font-bold text-amber-800">${inc.id}</span>
                <h4 class="font-bold text-slate-900 text-sm">${inc.eventType}</h4>
              </div>
              <span class="${badgeClass} px-2 py-0.5 rounded text-[11px] font-bold">${inc.status}</span>
            </div>

            <!-- Simulated High-Res Keyframe Box -->
            <div class="bg-slate-900 rounded p-4 text-center my-3 relative aspect-video flex flex-col items-center justify-center border border-slate-800">
              <i class="fas fa-user-secret text-slate-500 text-3xl mb-2"></i>
              <span class="text-amber-400 text-xs font-mono font-bold">CONFIDENCE: ${inc.confidence}</span>
              <span class="text-slate-400 text-[10px] font-mono mt-1">${inc.zone}</span>
              <div class="absolute bottom-2 left-2 bg-slate-950/80 px-2 py-0.5 rounded text-[10px] text-white font-mono">
                ${inc.keyframe}
              </div>
            </div>

            <p class="text-xs text-slate-600 line-clamp-2">${inc.details}</p>
          </div>

          <div class="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
            <span class="text-[11px] text-slate-500">${inc.timestamp}</span>
            <button onclick="openIncidentModal('${inc.id}')" class="px-3 py-1 bg-amber-600 text-white text-xs font-bold rounded hover:bg-amber-700 transition">
              Inspect Keyframe &rarr;
            </button>
          </div>
        </div>
      `;
    }).join('');

    const incidentRows = state.incidents.map(inc => {
      const badgeClass = inc.status === 'Pending Review' ? 'badge-amber' : inc.status === 'Investigated' ? 'badge-emerald' : 'badge-slate';

      return `
        <tr>
          <td class="font-mono text-xs font-bold text-slate-800">${inc.id}</td>
          <td class="font-mono text-xs text-slate-600">${inc.timestamp}</td>
          <td class="text-xs font-semibold text-slate-800">${inc.zone}</td>
          <td class="font-bold text-slate-900">${inc.eventType}</td>
          <td class="font-mono text-xs font-bold text-amber-700">${inc.confidence}</td>
          <td><span class="${badgeClass} px-2 py-0.5 rounded text-xs font-bold">${inc.status}</span></td>
          <td>
            <button onclick="openIncidentModal('${inc.id}')" class="px-2.5 py-1 bg-slate-100 text-slate-700 text-xs font-semibold rounded border border-slate-300 hover:bg-slate-200 transition">
              Review
            </button>
          </td>
        </tr>
      `;
    }).join('');

    return `
      <div class="space-y-6">
        <!-- Header -->
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-4 rounded-lg border border-slate-200 shadow-sm">
          <div>
            <span class="bg-red-100 text-red-800 font-bold px-2 py-0.5 rounded text-xs">CCTV AI LOSS PREVENTION</span>
            <h1 class="text-xl font-bold text-slate-900 mt-1">Security & Shoplifting Incident Log</h1>
          </div>
          <div class="text-xs font-semibold text-slate-600">
            Model: MobileNetV3-Security-Detect (Radxa Local Inference)
          </div>
        </div>

        <!-- Snapshots Grid -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          ${incidentCards}
        </div>

        <!-- Comprehensive Table -->
        <div class="retail-card overflow-hidden">
          <div class="p-4 border-b border-slate-200 bg-slate-50">
            <h3 class="font-bold text-slate-800">Complete Event Audit Trail</h3>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-left enterprise-table border-collapse">
              <thead>
                <tr>
                  <th>Incident ID</th>
                  <th>Timestamp</th>
                  <th>Zone / Camera</th>
                  <th>Event Type</th>
                  <th>AI Confidence</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                ${incidentRows}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- Incident Inspection Modal Container -->
      <div id="incidentModal" class="hidden fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
        <div class="bg-white rounded-lg max-w-2xl w-full border border-slate-200 shadow-xl overflow-hidden">
          <div id="modalContent"></div>
        </div>
      </div>
    `;
  }

  function attachSecurityEventListeners() {}

  // Global modal function
  window.openIncidentModal = (incId) => {
    const inc = window.mockDataEngine.state.incidents.find(i => i.id === incId);
    if (!inc) return;

    const modal = document.getElementById('incidentModal');
    const content = document.getElementById('modalContent');

    content.innerHTML = `
      <div class="p-4 bg-slate-900 text-white flex items-center justify-between">
        <div>
          <span class="text-amber-400 font-mono font-bold text-xs">${inc.id}</span>
          <h3 class="font-bold text-base">${inc.eventType}</h3>
        </div>
        <button onclick="closeIncidentModal()" class="text-slate-400 hover:text-white text-lg"><i class="fas fa-times"></i></button>
      </div>

      <div class="p-6 space-y-4">
        <div class="bg-slate-950 rounded p-6 text-center border border-slate-800 relative">
          <i class="fas fa-camera text-slate-600 text-4xl mb-2"></i>
          <p class="text-amber-400 font-mono text-sm font-bold">RADXA HIGH-RES AI SNAPSHOT KEYFRAME</p>
          <p class="text-slate-400 font-mono text-xs mt-1">${inc.keyframe} • ${inc.zone}</p>
          <div class="mt-3 inline-block bg-red-900/60 border border-red-700 text-red-200 text-xs px-3 py-1 rounded font-mono font-bold">
            CONFIDENCE SCORE: ${inc.confidence}
          </div>
        </div>

        <div>
          <h4 class="font-bold text-xs text-slate-500 uppercase">Detection Summary</h4>
          <p class="text-sm text-slate-800 font-medium mt-1">${inc.details}</p>
        </div>

        <div class="grid grid-cols-2 gap-4 bg-slate-50 p-3 rounded border border-slate-200 text-xs">
          <div>
            <span class="text-slate-500">Capture Time:</span>
            <p class="font-mono font-bold text-slate-800">${inc.timestamp}</p>
          </div>
          <div>
            <span class="text-slate-500">Current Status:</span>
            <p class="font-bold text-amber-800">${inc.status}</p>
          </div>
        </div>

        <div class="flex items-center justify-between pt-4 border-t border-slate-200">
          <div class="flex gap-2">
            <button onclick="window.mockDataEngine.updateIncidentStatus('${inc.id}', 'Investigated'); closeIncidentModal();" class="px-3 py-1.5 bg-emerald-700 text-white text-xs font-bold rounded hover:bg-emerald-800 transition">
              Mark Investigated
            </button>
            <button onclick="window.mockDataEngine.updateIncidentStatus('${inc.id}', 'False Positive'); closeIncidentModal();" class="px-3 py-1.5 bg-slate-200 text-slate-800 text-xs font-bold rounded hover:bg-slate-300 transition">
              Mark False Positive
            </button>
          </div>
          <button onclick="closeIncidentModal()" class="px-4 py-1.5 bg-slate-800 text-white text-xs font-bold rounded hover:bg-slate-700 transition">
            Close
          </button>
        </div>
      </div>
    `;

    modal.classList.remove('hidden');
  };

  window.closeIncidentModal = () => {
    const modal = document.getElementById('incidentModal');
    if (modal) modal.classList.add('hidden');
  };

  // =============================================================
  // PAGE 5: RADXA EDGE HARDWARE & SYSTEM HEALTH
  // =============================================================
  function getSettingsPageHTML(state) {
    const hw = state.hardware;
    const wsLogs = window.webSocketService ? window.webSocketService.logs.slice(0, 10).join('\n') : "No WebSocket logs recorded yet.";

    return `
      <div class="space-y-6">
        <!-- Header -->
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-4 rounded-lg border border-slate-200 shadow-sm">
          <div>
            <span class="bg-slate-900 text-white font-bold px-2 py-0.5 rounded text-xs">HARDWARE TELEMETRY</span>
            <h1 class="text-xl font-bold text-slate-900 mt-1">Radxa Edge Hardware & System Health</h1>
          </div>
          <div class="flex items-center gap-2 text-xs">
            <span class="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping"></span>
            <span class="font-mono font-bold text-slate-800">Radxa 03W SBC Online</span>
          </div>
        </div>

        <!-- Hardware Diagnostic Cards -->
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div class="retail-card p-4">
            <p class="text-xs font-bold text-slate-500 uppercase">CPU Temperature</p>
            <h3 class="text-2xl font-black text-slate-900 mt-1">${hw.cpuTemp} &deg;C</h3>
            <p class="text-[11px] text-emerald-700 font-semibold mt-1"><i class="fas fa-check-circle"></i> Thermal Normal (&lt; 65&deg;C)</p>
          </div>

          <div class="retail-card p-4">
            <p class="text-xs font-bold text-slate-500 uppercase">RAM Utilization</p>
            <h3 class="text-2xl font-black text-slate-900 mt-1">${hw.ramUsedGb} / ${hw.ramTotalGb} GB</h3>
            <p class="text-[11px] text-slate-500 mt-1">57.5% Memory Allocated</p>
          </div>

          <div class="retail-card p-4">
            <p class="text-xs font-bold text-slate-500 uppercase">NPU Inference Speed</p>
            <h3 class="text-2xl font-black text-slate-900 mt-1">${hw.fps} FPS</h3>
            <p class="text-[11px] text-slate-500 mt-1">Latency: ${hw.npuLatencyMs} ms</p>
          </div>

          <div class="retail-card p-4">
            <p class="text-xs font-bold text-slate-500 uppercase">MicroSD Storage</p>
            <h3 class="text-2xl font-black text-slate-900 mt-1">${hw.diskUsedGb} / ${hw.diskTotalGb} GB</h3>
            <p class="text-[11px] text-slate-500 mt-1">Storage Health Good</p>
          </div>
        </div>

        <!-- Video Stream Telemetry & WebSocket Configurator -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <!-- Left: WebSocket Endpoint Settings -->
          <div class="retail-card p-4">
            <h3 class="font-bold text-slate-900 mb-2 border-b border-slate-100 pb-2 flex items-center gap-2">
              <i class="fas fa-network-wired text-amber-600"></i> Live FastAPI WebSocket Endpoint Config
            </h3>
            <p class="text-xs text-slate-500 mb-4">Connect frontend to Member 5's live FastAPI backend stream on Radxa 03W.</p>

            <div class="space-y-3">
              <div>
                <label for="wsIpInput" class="text-xs font-bold text-slate-700 block mb-1">WebSocket Endpoint URL</label>
                <div class="flex gap-2">
                  <input id="wsIpInput" type="text" value="${hw.wsEndpoint}" class="flex-1 px-3 py-1.5 border border-slate-300 rounded font-mono text-xs focus:outline-none focus:border-amber-600" />
                  <button id="btnConnectWs" class="px-4 py-1.5 bg-amber-600 text-white font-bold text-xs rounded hover:bg-amber-700 transition">
                    Connect Live
                  </button>
                </div>
              </div>

              <div class="p-3 bg-slate-50 rounded border border-slate-200 text-xs">
                <span class="text-slate-500 font-bold">Status:</span>
                <span class="font-mono font-bold text-amber-800 ml-2">${hw.wsStatus}</span>
              </div>

              <div>
                <span class="text-xs font-bold text-slate-700 block mb-1">WebSocket Console Logs</span>
                <textarea readonly class="w-full h-32 p-2 bg-slate-900 text-amber-400 font-mono text-[11px] rounded border border-slate-800 leading-tight focus:outline-none">${wsLogs}</textarea>
              </div>
            </div>
          </div>

          <!-- Right: Video Stream Telemetry & Backend Integration Documentation -->
          <div class="retail-card p-4">
            <h3 class="font-bold text-slate-900 mb-2 border-b border-slate-100 pb-2 flex items-center gap-2">
              <i class="fas fa-video text-amber-600"></i> Hardware Camera Interface Telemetry
            </h3>

            <div class="space-y-3 text-xs text-slate-700">
              <div class="flex justify-between p-2.5 bg-slate-50 rounded border border-slate-200">
                <span class="font-bold">Pi NoIR Camera (Backroom)</span>
                <span class="font-mono text-emerald-700 font-bold">MIPI-CSI Active (1080p@30fps)</span>
              </div>

              <div class="flex justify-between p-2.5 bg-slate-50 rounded border border-slate-200">
                <span class="font-bold">Storefront Checkout CCTV</span>
                <span class="font-mono text-emerald-700 font-bold">RTSP Active (1080p@25fps)</span>
              </div>

              <div class="mt-4 p-3 bg-amber-50 rounded border border-amber-200">
                <h4 class="font-bold text-amber-900 text-xs mb-1"><i class="fas fa-code-branch"></i> Member 6 & Member 5 Integration Architecture</h4>
                <p class="text-[11px] text-amber-800 leading-relaxed">
                  Member 6 (Frontend Lead) designed this dashboard to bind seamlessly to Member 5's FastAPI WebSocket server hosted directly on the Radxa 03W board (`ws://192.168.1.100:8000/ws`). If offline, the built-in mock simulation engine provides continuous 100% interactive demo capability.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function attachSettingsEventListeners() {
    const btnWs = document.getElementById('btnConnectWs');
    const inputWs = document.getElementById('wsIpInput');

    if (btnWs && inputWs) {
      btnWs.addEventListener('click', () => {
        window.webSocketService.connect(inputWs.value);
      });
    }
  }
});
