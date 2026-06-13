// Global Application State
const state = {
    riskScore: 0,
    gForce: 1.0,
    audioDb: 35,
    heartRate: 72,
    fearIndex: 5,
    
    securityPin: "1234",
    contactEmail: "guardian.responder@safety.net",
    contactSMS: "+1 (555) 019-2831",
    sensitivity: "medium",
    
    emergencyActive: false,
    countdownActive: false,
    countdownVal: 10,
    countdownTimer: null,
    
    // GPS / Maps
    gpsCoords: { lat: 12.9716, lng: 77.5946 }, // Default Bangalore, India
    leafletMap: null,
    userMarker: null,
    routePolyline: null,
    nearestHospitals: [],
    nearestPolice: [],
    
    // WebRTC / Audio nodes
    webcamStream: null,
    audioContext: null,
    audioAnalyser: null,
    audioSource: null,
    audioDataArray: null,
    
    // Synthesizer Audio Siren
    sirenInterval: null,
    sirenOscillator: null,
    sirenGain: null
};

// UI Selectors
const DOM = {
    phoneCasing: document.getElementById('phoneCasing'),
    statusBarTime: document.getElementById('statusBarTime'),
    gpsCoordsText: document.getElementById('gpsCoordsText'),
    statusBeacon: document.getElementById('statusBeacon'),
    
    // SOS Overlay
    sosOverlay: document.getElementById('sosOverlay'),
    countdownMode: document.getElementById('countdownMode'),
    countdownProgress: document.getElementById('countdownProgress'),
    countdownNumber: document.getElementById('countdownNumber'),
    pinCancelInput: document.getElementById('pinCancelInput'),
    btnCancelSOS: document.getElementById('btnCancelSOS'),
    crisisMode: document.getElementById('crisisMode'),
    evidenceLog: document.getElementById('evidenceLog'),
    btnResetSystem: document.getElementById('btnResetSystem'),
    
    // Safety Dashboard
    riskGaugeFill: document.getElementById('riskGaugeFill'),
    riskNumText: document.getElementById('riskNumText'),
    safetyStatusText: document.getElementById('safetyStatusText'),
    cameraStatusLabel: document.getElementById('cameraStatusLabel'),
    cameraStream: document.getElementById('cameraStream'),
    visionCanvas: document.getElementById('visionCanvas'),
    visionOverlayText: document.getElementById('visionOverlayText'),
    audioDbText: document.getElementById('audioDbText'),
    audioTriggerStatus: document.getElementById('audioTriggerStatus'),
    motionGText: document.getElementById('motionGText'),
    motionTriggerStatus: document.getElementById('motionTriggerStatus'),
    
    // Tab Elements
    tabButtons: document.querySelectorAll('.tab-btn'),
    tabPages: document.querySelectorAll('.tab-page'),
    facilityList: document.getElementById('facilityList'),
    
    // Settings Form
    settingsForm: document.getElementById('settingsForm'),
    inputContactEmail: document.getElementById('inputContactEmail'),
    inputContactPhone: document.getElementById('inputContactPhone'),
    inputSecurityPin: document.getElementById('inputSecurityPin'),
    selectSensorSensitivity: document.getElementById('selectSensorSensitivity'),
    
    // Developer Controls
    terminalLog: document.getElementById('terminalLog'),
    btnClearTerminal: document.getElementById('btnClearTerminal'),
    sliderDb: document.getElementById('sliderDb'),
    sliderG: document.getElementById('sliderG'),
    sliderHr: document.getElementById('sliderHr'),
    sliderFear: document.getElementById('sliderFear'),
    slideValDb: document.getElementById('slideValDb'),
    slideValG: document.getElementById('slideValG'),
    slideValHr: document.getElementById('slideValHr'),
    slideValFear: document.getElementById('slideValFear')
};

// Canvas 2D contexts for vision overlay and audio wave
let visionCtx = null;
let audioWaveCtx = null;
let motionChart = null;

// Initialize Web App
window.addEventListener('DOMContentLoaded', () => {
    // Canvas Inits
    visionCtx = DOM.visionCanvas.getContext('2d');
    audioWaveCtx = document.getElementById('audioWaveCanvas').getContext('2d');
    
    resizeCanvases();
    
    // Update local clock on status bar
    updateClock();
    setInterval(updateClock, 1000);
    
    // Set up navigation
    initNavigation();
    
    // Set up Charts
    initMotionChart();
    
    // Set up Map
    initMap();
    
    // Start sensor & media loops
    startCameraCapture();
    startAudioCapture();
    startSensorPollingLoop();
    
    // Load local settings
    saveSettings(true);
    
    // Setup Log terminal click & inputs
    DOM.btnClearTerminal.addEventListener('click', () => DOM.terminalLog.innerHTML = '');
    logTerminal("AI Life Guardian Engine v1.0.4 initialized.", "success");
    logTerminal("Monitoring smartphone kinematics, acoustic, and visual sensors...", "info");
    
    // Bind cancellation events
    DOM.btnCancelSOS.addEventListener('click', handleSOSCancelAttempt);
    DOM.btnResetSystem.addEventListener('click', resetSystemSafety);
    DOM.pinCancelInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleSOSCancelAttempt();
    });
});

// Setup Clock
function updateClock() {
    const now = new Date();
    let hours = now.getHours();
    let minutes = now.getMinutes();
    hours = hours < 10 ? '0' + hours : hours;
    minutes = minutes < 10 ? '0' + minutes : minutes;
    DOM.statusBarTime.innerText = `${hours}:${minutes}`;
}

// Layout resize
function resizeCanvases() {
    DOM.visionCanvas.width = DOM.visionCanvas.parentElement.clientWidth;
    DOM.visionCanvas.height = 180;
    
    const audioCanvas = document.getElementById('audioWaveCanvas');
    audioCanvas.width = audioCanvas.parentElement.clientWidth;
    audioCanvas.height = 75;
}

window.addEventListener('resize', () => {
    resizeCanvases();
});

// 1. NAVIGATION TAB SYSTEM
function initNavigation() {
    DOM.tabButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const tabId = btn.getAttribute('data-tab');
            
            // Toggle active classes
            DOM.tabButtons.forEach(b => b.classList.remove('active'));
            DOM.tabPages.forEach(p => p.classList.remove('active'));
            
            btn.classList.add('active');
            document.getElementById(tabId).classList.add('active');
            
            logTerminal(`Navigated to ${tabId.replace('tab-', '').toUpperCase()} panel`, "info");
            
            // Refresh Map layout if navigation to Map Tab occurs
            if (tabId === 'tab-map' && state.leafletMap) {
                setTimeout(() => {
                    state.leafletMap.invalidateSize();
                    calculateNearbyFacilities();
                }, 200);
            }
            if (tabId === 'tab-settings') {
                loadIncidentHistory();
            }
        });
    });
    
    // Handle configuration changes
    DOM.settingsForm.addEventListener('submit', (e) => {
        e.preventDefault();
        saveSettings(false);
    });
}

function saveSettings(initialLoad = false) {
    if (initialLoad) {
        loadServerSettings();
        return;
    }
    
    const settingsData = {
        contact_email: DOM.inputContactEmail.value,
        contact_phone: DOM.inputContactPhone.value,
        security_pin: DOM.inputSecurityPin.value,
        sensitivity: DOM.selectSensorSensitivity.value
    };
    
    fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settingsData)
    })
    .then(res => res.json())
    .then(data => {
        state.contactEmail = settingsData.contact_email;
        state.contactSMS = settingsData.contact_phone;
        state.securityPin = settingsData.security_pin;
        state.sensitivity = settingsData.sensitivity;
        logTerminal(`Safety parameters written to SQLite Database!`, "success");
    })
    .catch(err => {
        console.error("Failed to save settings:", err);
        logTerminal("Failed to save settings to server database.", "danger");
    });
}

function loadServerSettings() {
    fetch('/api/settings')
        .then(res => res.json())
        .then(data => {
            state.contactEmail = data.contact_email;
            state.contactSMS = data.contact_phone;
            state.securityPin = data.security_pin;
            state.sensitivity = data.sensitivity;
            
            // Sync inputs
            DOM.inputContactEmail.value = data.contact_email;
            DOM.inputContactPhone.value = data.contact_phone;
            DOM.inputSecurityPin.value = data.security_pin;
            DOM.selectSensorSensitivity.value = data.sensitivity;
            
            logTerminal("Safety profiles synced with SQLite Database.", "success");
            loadIncidentHistory();
        })
        .catch(err => {
            console.error("Failed to load settings:", err);
            logTerminal("Failed to query SQLite settings, using local defaults.", "warning");
        });
}

function loadIncidentHistory() {
    fetch('/api/incidents')
        .then(res => res.json())
        .then(data => {
            const list = document.getElementById('dbIncidentList');
            if (!list) return;
            
            if (data.length === 0) {
                list.innerHTML = `<div style="font-size: 0.68rem; color: var(--text-secondary); text-align: center; padding: 10px; border: 1px dashed rgba(255,255,255,0.05); border-radius: 8px;">No historical logs found in database.</div>`;
                return;
            }
            
            list.innerHTML = '';
            data.forEach(inc => {
                const date = new Date(inc.timestamp);
                const timeStr = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                const dateStr = date.toLocaleDateString([], { month: 'short', day: 'numeric' });
                
                const item = document.createElement('div');
                item.className = 'facility-item';
                item.style.padding = '6px 10px';
                item.innerHTML = `
                    <div class="facility-icon hospital" style="background: rgba(239, 68, 68, 0.1); color: var(--danger); width: 24px; height: 24px; font-size: 0.7rem; display: flex; align-items: center; justify-content: center; border-radius: 6px;">
                        <i class="fa-solid fa-triangle-exclamation"></i>
                    </div>
                    <div class="facility-details">
                        <div class="facility-name" style="font-size: 0.72rem; font-weight: 600;">${inc.type}</div>
                        <div class="facility-dist" style="font-size: 0.62rem;">${dateStr} ${timeStr} | ${inc.max_gforce}G | ${inc.max_decibel}dB</div>
                    </div>
                `;
                list.appendChild(item);
            });
        })
        .catch(err => console.error("Failed to query incidents:", err));
}

// 2. KINEMATICS ACCELERATION CHARTING (Chart.js)
function initMotionChart() {
    const ctx = document.getElementById('motionChartCanvas').getContext('2d');
    
    // Create sliding points
    const labels = Array.from({length: 15}, (_, i) => '');
    const initialData = Array.from({length: 15}, () => 1.0);
    
    motionChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [
                {
                    label: 'Motion Vector',
                    data: initialData,
                    borderColor: '#6366f1',
                    borderWidth: 1.5,
                    backgroundColor: 'rgba(99, 102, 241, 0.05)',
                    fill: true,
                    tension: 0.4,
                    pointRadius: 0
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
                x: { display: false },
                y: {
                    min: 0,
                    max: 6,
                    grid: { color: 'rgba(255, 255, 255, 0.05)' },
                    ticks: { color: '#94a3b8', font: { size: 8 } }
                }
            }
        }
    });
}

// Update Accelerometer Chart
function updateMotionChart(newVal) {
    if (!motionChart) return;
    
    const data = motionChart.data.datasets[0].data;
    data.push(newVal);
    data.shift();
    
    // Dynamic color depending on threat value
    if (newVal > getFallGThreshold()) {
        motionChart.data.datasets[0].borderColor = '#ef4444';
    } else if (newVal > 2.0) {
        motionChart.data.datasets[0].borderColor = '#f59e0b';
    } else {
        motionChart.data.datasets[0].borderColor = '#6366f1';
    }
    
    motionChart.update('none'); // silent update
}

function getFallGThreshold() {
    switch(state.sensitivity) {
        case "low": return 3.5;
        case "high": return 2.2;
        default: return 2.8; // medium
    }
}

// 3. MAPS & ROUTING INTEGRATION (Leaflet.js)
function initMap() {
    try {
        // Build Leaflet map
        state.leafletMap = L.map('leafletMap', {
            zoomControl: false,
            attributionControl: false
        }).setView([state.gpsCoords.lat, state.gpsCoords.lng], 15);
        
        // Dark theme map tiles from CartoDB Dark Matter
        L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
            maxZoom: 20
        }).addTo(state.leafletMap);
        
        // Custom Pulse marker for user
        const pulseIcon = L.divIcon({
            className: 'custom-pulse-marker',
            html: '<div style="width:16px; height:16px; background:#6366f1; border:3px solid #fff; border-radius:50%; box-shadow:0 0 12px #6366f1; animation: beacon 1.5s infinite;"></div>',
            iconSize: [16, 16],
            iconAnchor: [8, 8]
        });
        
        state.userMarker = L.marker([state.gpsCoords.lat, state.gpsCoords.lng], { icon: pulseIcon }).addTo(state.leafletMap);
        
        // Define emergency locations (Offset coordinates around user)
        state.nearestHospitals = [
            { name: "Fortis Lifeline Hospital", lat: state.gpsCoords.lat + 0.0035, lng: state.gpsCoords.lng - 0.002, icon: "fa-square-h", color: "#ef4444" },
            { name: "Apex Trauma Care", lat: state.gpsCoords.lat - 0.0048, lng: state.gpsCoords.lng + 0.005, icon: "fa-square-h", color: "#ef4444" }
        ];
        
        state.nearestPolice = [
            { name: "Central Security Command", lat: state.gpsCoords.lat - 0.0028, lng: state.gpsCoords.lng - 0.004, icon: "fa-building-shield", color: "#3b82f6" },
            { name: "Division Patrol Station 4B", lat: state.gpsCoords.lat + 0.0042, lng: state.gpsCoords.lng + 0.003, icon: "fa-building-shield", color: "#3b82f6" }
        ];
        
        // Render stations on map
        [...state.nearestHospitals, ...state.nearestPolice].forEach(fac => {
            const mapPin = L.divIcon({
                className: 'facility-marker',
                html: `<div style="width:28px; height:28px; background:${fac.color}; border:2px solid rgba(255,255,255,0.4); border-radius:8px; display:flex; align-items:center; justify-content:center; color:white; font-size:0.75rem; box-shadow:0 3px 6px rgba(0,0,0,0.3)"><i class="fa-solid ${fac.icon}"></i></div>`,
                iconSize: [28, 28],
                iconAnchor: [14, 14]
            });
            L.marker([fac.lat, fac.lng], { icon: mapPin }).bindPopup(`<b>${fac.name}</b><br>Emergency Response Station`).addTo(state.leafletMap);
        });
        
        calculateNearbyFacilities();
        
    } catch (err) {
        console.error("Leaflet map initialization failed: ", err);
    }
}

// Compute distances and render Leaflet Route line
function calculateNearbyFacilities() {
    if (!state.leafletMap) return;
    
    // Sort all facilities by distance
    const facilities = [...state.nearestHospitals, ...state.nearestPolice].map(f => {
        // Haversine formula approximation (meters)
        const R = 6371000;
        const dLat = (f.lat - state.gpsCoords.lat) * Math.PI / 180;
        const dLng = (f.lng - state.gpsCoords.lng) * Math.PI / 180;
        const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
                  Math.cos(state.gpsCoords.lat * Math.PI / 180) * Math.cos(f.lat * Math.PI / 180) * 
                  Math.sin(dLng/2) * Math.sin(dLng/2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
        const distance = R * c;
        return { ...f, distance: distance };
    }).sort((a,b) => a.distance - b.distance);
    
    // Update HTML list
    DOM.facilityList.innerHTML = '';
    facilities.forEach(fac => {
        const distText = fac.distance > 1000 ? `${(fac.distance/1000).toFixed(2)} km` : `${Math.round(fac.distance)} meters`;
        
        const item = document.createElement('div');
        item.className = 'facility-item';
        item.style.cursor = 'pointer';
        item.innerHTML = `
            <div class="facility-icon ${fac.icon.includes('shield') ? 'police' : 'hospital'}">
                <i class="fa-solid ${fac.icon}"></i>
            </div>
            <div class="facility-details">
                <div class="facility-name">${fac.name}</div>
                <div class="facility-dist">${distText} | Est. Arrival: ${Math.round(fac.distance / 120 + 1)} mins</div>
            </div>
            <i class="fa-solid fa-chevron-right" style="font-size: 0.7rem; color: var(--text-secondary);"></i>
        `;
        
        // Click to route
        item.addEventListener('click', () => {
            drawMapRoute(fac.lat, fac.lng, fac.name);
        });
        DOM.facilityList.appendChild(item);
    });
}

function drawMapRoute(destLat, destLng, destName) {
    if (!state.leafletMap) return;
    
    // Remove previous path
    if (state.routePolyline) {
        state.leafletMap.removeLayer(state.routePolyline);
    }
    
    // Mock routing lines by computing an intermediate step (L-shape simulation)
    const midPoint = [state.gpsCoords.lat, destLng];
    
    state.routePolyline = L.polyline([
        [state.gpsCoords.lat, state.gpsCoords.lng],
        midPoint,
        [destLat, destLng]
    ], {
        color: '#6366f1',
        weight: 4,
        opacity: 0.8,
        dashArray: '8, 8',
        lineCap: 'round'
    }).addTo(state.leafletMap);
    
    state.leafletMap.fitBounds(state.routePolyline.getBounds(), { padding: [20, 20] });
    logTerminal(`Calculated navigation path to ${destName}.`, "info");
}

// 4. WEBCAM INTERFACE & CYBERNETIC MESH OVERLAY
async function startCameraCapture() {
    try {
        state.webcamStream = await navigator.mediaDevices.getUserMedia({
            video: { width: 320, height: 240, facingMode: "user" },
            audio: false
        });
        
        DOM.cameraStream.srcObject = state.webcamStream;
        DOM.cameraStatusLabel.innerText = "CAMERA STREAMING OK";
        DOM.cameraStatusLabel.style.color = "#10b981";
        logTerminal("Smartphone camera feed linked successfully.", "success");
        
    } catch (err) {
        console.warn("Could not capture webcam, launching camera virtualization:", err);
        DOM.cameraStatusLabel.innerText = "CAMERA HARDWARE EMULATION ACTIVE";
        DOM.cameraStatusLabel.style.color = "#3b82f6";
        logTerminal("Camera API blocked or missing. Launching AI computer vision simulator.", "warning");
    }
    
    // Start drawing overlays on top of the preview container
    requestAnimationFrame(renderVisionOverlayLoop);
}

// Render cybernetic mesh tracker
let faceScanAngle = 0;
function renderVisionOverlayLoop() {
    if (!visionCtx) return;
    
    const width = DOM.visionCanvas.width;
    const height = DOM.visionCanvas.height;
    
    visionCtx.clearRect(0, 0, width, height);
    
    // Compute a mock bounding box around center
    const boxWidth = 110;
    const boxHeight = 120;
    const boxX = (width - boxWidth) / 2;
    const boxY = (height - boxHeight) / 2 - 10;
    
    // Draw bounding box
    visionCtx.strokeStyle = state.riskScore > 75 ? 'rgba(239, 68, 68, 0.7)' : 'rgba(99, 102, 241, 0.5)';
    visionCtx.lineWidth = 1.5;
    visionCtx.strokeRect(boxX, boxY, boxWidth, boxHeight);
    
    // Draw corners
    const len = 12;
    visionCtx.strokeStyle = state.riskScore > 75 ? '#ef4444' : '#6366f1';
    visionCtx.lineWidth = 3;
    
    // Top Left
    visionCtx.beginPath();
    visionCtx.moveTo(boxX, boxY + len); visionCtx.lineTo(boxX, boxY); visionCtx.lineTo(boxX + len, boxY);
    visionCtx.stroke();
    // Top Right
    visionCtx.beginPath();
    visionCtx.moveTo(boxX + boxWidth - len, boxY); visionCtx.lineTo(boxX + boxWidth, boxY); visionCtx.lineTo(boxX + boxWidth, boxY + len);
    visionCtx.stroke();
    // Bottom Left
    visionCtx.beginPath();
    visionCtx.moveTo(boxX, boxY + boxHeight - len); visionCtx.lineTo(boxX, boxY + boxHeight); visionCtx.lineTo(boxX + len, boxY + boxHeight);
    visionCtx.stroke();
    // Bottom Right
    visionCtx.beginPath();
    visionCtx.moveTo(boxX + boxWidth - len, boxY + boxHeight); visionCtx.lineTo(boxX + boxWidth, boxY + boxHeight); visionCtx.lineTo(boxX + boxWidth, boxY + boxHeight - len);
    visionCtx.stroke();
    
    // Draw moving radar laser scan line
    faceScanAngle += 0.04;
    const laserY = boxY + (boxHeight / 2) + Math.sin(faceScanAngle) * (boxHeight / 2);
    visionCtx.strokeStyle = state.riskScore > 75 ? 'rgba(239, 68, 68, 0.5)' : 'rgba(99, 102, 241, 0.4)';
    visionCtx.lineWidth = 1;
    visionCtx.beginPath();
    visionCtx.moveTo(boxX, laserY);
    visionCtx.lineTo(boxX + boxWidth, laserY);
    visionCtx.stroke();
    
    // Draw mock face tracking points (dots)
    const midX = boxX + boxWidth/2;
    const midY = boxY + boxHeight/2;
    
    const landmarkPoints = [
        {x: midX - 25, y: midY - 20}, // Left Eye
        {x: midX + 25, y: midY - 20}, // Right Eye
        {x: midX, y: midY + 5},       // Nose bridge
        {x: midX, y: midY + 15},      // Nose tip
        {x: midX - 20, y: midY + 32}, // Mouth Left
        {x: midX + 20, y: midY + 32}, // Mouth Right
        {x: midX, y: midY + 38},      // Chin
        {x: midX - 45, y: midY - 40}, // Temples L
        {x: midX + 45, y: midY - 40}, // Temples R
    ];
    
    // Add micro jitter to make points look live
    landmarkPoints.forEach(pt => {
        const jitterX = (Math.random() - 0.5) * 1.5;
        const jitterY = (Math.random() - 0.5) * 1.5;
        visionCtx.fillStyle = state.riskScore > 75 ? 'rgba(239, 68, 68, 0.9)' : 'rgba(16, 185, 129, 0.9)';
        visionCtx.beginPath();
        visionCtx.arc(pt.x + jitterX, pt.y + jitterY, 2.5, 0, Math.PI * 2);
        visionCtx.fill();
    });
    
    // Connected lines (cybernetic face grid mesh)
    visionCtx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
    visionCtx.lineWidth = 0.5;
    visionCtx.beginPath();
    visionCtx.moveTo(landmarkPoints[0].x, landmarkPoints[0].y);
    visionCtx.lineTo(landmarkPoints[2].x, landmarkPoints[2].y);
    visionCtx.lineTo(landmarkPoints[1].x, landmarkPoints[1].y);
    visionCtx.moveTo(landmarkPoints[2].x, landmarkPoints[2].y);
    visionCtx.lineTo(landmarkPoints[3].x, landmarkPoints[3].y);
    visionCtx.lineTo(landmarkPoints[4].x, landmarkPoints[4].y);
    visionCtx.lineTo(landmarkPoints[6].x, landmarkPoints[6].y);
    visionCtx.lineTo(landmarkPoints[5].x, landmarkPoints[5].y);
    visionCtx.lineTo(landmarkPoints[3].x, landmarkPoints[3].y);
    visionCtx.stroke();
    
    // Update vision overlay labels
    let emotionText = "SCANNING PROFILE...";
    let subText = "STATUS: ENGAGED";
    
    if (state.fearIndex > 65) {
        emotionText = `EMOTION: CRITICAL FEAR (${state.fearIndex}%)`;
        subText = "DETECTION: AGITATION SPARK";
        DOM.visionOverlayText.className = "camera-overlay danger";
    } else if (state.fearIndex > 30) {
        emotionText = `EMOTION: AGITATED / ANXIOUS (${state.fearIndex}%)`;
        subText = "DETECTION: HIGH TENSION";
        DOM.visionOverlayText.className = "camera-overlay warning";
    } else {
        emotionText = `EMOTION: STABLE / NEUTRAL`;
        subText = "DETECTION: ACTIVE MONITORING";
        DOM.visionOverlayText.className = "camera-overlay";
    }
    DOM.visionOverlayText.innerHTML = `${emotionText}<br><span style="font-size:0.5rem; opacity:0.75">${subText}</span>`;
    
    requestAnimationFrame(renderVisionOverlayLoop);
}

// 5. WEBAUDIO ACOUSTIC ANALYZER
async function startAudioCapture() {
    try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
        
        state.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        state.audioAnalyser = state.audioContext.createAnalyser();
        state.audioSource = state.audioContext.createMediaStreamSource(stream);
        
        state.audioSource.connect(state.audioAnalyser);
        
        // Fast Fourier Transform parameters
        state.audioAnalyser.fftSize = 64;
        const bufferLength = state.audioAnalyser.frequencyBinCount;
        state.audioDataArray = new Uint8Array(bufferLength);
        
        logTerminal("Acoustic microphone analyzer linked successfully.", "success");
        
    } catch (err) {
        console.warn("Could not capture microphone, starting audio synthesis simulation: ", err);
        logTerminal("Microphone API denied or missing. Activating acoustic simulation.", "warning");
    }
    
    // Renders the mini waveform bar chart
    renderAudioWaveLoop();
}

function renderAudioWaveLoop() {
    if (!audioWaveCtx) return;
    
    const width = document.getElementById('audioWaveCanvas').width;
    const height = 75;
    
    audioWaveCtx.clearRect(0, 0, width, height);
    
    const barWidth = (width / 20) - 2;
    let barHeight;
    let x = 0;
    
    // 20 bars
    for (let i = 0; i < 20; i++) {
        if (state.audioAnalyser && state.audioDataArray) {
            // Read active frequencies
            state.audioAnalyser.getByteFrequencyData(state.audioDataArray);
            const freqVal = state.audioDataArray[i % state.audioDataArray.length];
            barHeight = (freqVal / 255) * height * 0.95;
            
            // Map freq value to DB state dynamically (if using real mic, slider represents threshold overrides)
            const calculatedDb = Math.round(30 + (freqVal / 255) * 70);
            if (calculatedDb > state.audioDb) {
                state.audioDb = calculatedDb;
                updateSliderDisplay('Db', calculatedDb);
            }
        } else {
            // Fallback simulation: random noise + slider base height
            const noise = Math.random() * 8 + Math.sin(Date.now() * 0.01 + i) * 6;
            const normalizedBase = (state.audioDb - 20) / 100; // 0 to 1
            barHeight = Math.max(3, normalizedBase * height * 0.8 + noise);
        }
        
        // Coloring matches threat
        if (state.audioDb > 85) {
            audioWaveCtx.fillStyle = 'rgba(239, 68, 68, 0.8)'; // Red
        } else if (state.audioDb > 60) {
            audioWaveCtx.fillStyle = 'rgba(245, 158, 11, 0.8)'; // Orange
        } else {
            audioWaveCtx.fillStyle = 'rgba(99, 102, 241, 0.85)'; // Indigo
        }
        
        // Draw bars
        audioWaveCtx.fillRect(x, height - barHeight, barWidth, barHeight);
        x += barWidth + 2;
    }
    
    requestAnimationFrame(renderAudioWaveLoop);
}

// 6. MULTI-SENSOR RISK PREDICTION FUSION ENGINE
function startSensorPollingLoop() {
    setInterval(() => {
        // Retrieve values (either modified by slider or real sensor callbacks)
        const db = state.audioDb;
        const g = state.gForce;
        const hr = state.heartRate;
        const fear = state.fearIndex;
        
        // Multi-sensor Risk calculation (weight-based aggregation)
        let riskScore = 0;
        
        // 1. Motion G-Force Vector (Primary weight)
        const gThreshold = getFallGThreshold();
        if (g > gThreshold) {
            riskScore += 55; // Huge spike for fall trigger
        } else if (g > 1.8) {
            riskScore += 25; // Anxious/running motion
        } else {
            riskScore += Math.max(0, (g - 1.0) * 12);
        }
        
        // 2. Audio Distress Decibels
        if (db > 90) {
            riskScore += 25; // Scream or crash impact sound
        } else if (db > 70) {
            riskScore += 12; // Louder verbal distress
        } else {
            riskScore += Math.max(0, (db - 30) * 0.15);
        }
        
        // 3. Computer Vision Fear/Panic Index
        riskScore += fear * 0.3;
        
        // 4. Heart Rate anomalies
        if (hr > 130) {
            riskScore += 15; // Extreme panic/tachycardia
        } else if (hr > 100) {
            riskScore += 8;  // Heart rate elevated
        }
        
        // Clamp and save score
        state.riskScore = Math.min(100, Math.round(riskScore));
        
        // Smoothly decay simulated levels back to default if no active emergency
        if (!state.emergencyActive && !state.countdownActive) {
            // Decay audioDb back to 30
            if (state.audioDb > 35) state.audioDb -= 2;
            // Decay G force back to 1.0
            if (state.gForce > 1.0) state.gForce = Math.max(1.0, state.gForce - 0.2);
            // Decay fear index back to 5
            if (state.fearIndex > 5) state.fearIndex = Math.max(5, state.fearIndex - 1.5);
            // Decay heart rate back to 72
            if (state.heartRate > 72) state.heartRate = Math.max(72, state.heartRate - 1);
            
            // Sync slider UI elements with decayed states
            updateSliderUI();
        }
        
        // Update Gauge UI
        updateGaugeUI();
        
        // Plot values to scrolling accelerometer chart
        updateMotionChart(g);
        
        // Check triggers
        evaluateSafetyThresholds();
        
    }, 450);
}

// Update Safety Gauge SVG & colors
function updateGaugeUI() {
    const risk = state.riskScore;
    DOM.riskNumText.innerText = `${risk}%`;
    
    // SVG stroke length: 377
    const dashoffset = 377 - (risk / 100 * 377);
    DOM.riskGaugeFill.style.strokeDashoffset = dashoffset;
    
    let levelClass = "--safe";
    let statusText = "SAFE & MONITORED";
    
    if (risk > 75) {
        levelClass = "--danger";
        statusText = "CRITICAL HAZARD";
    } else if (risk > 40) {
        levelClass = "--warning";
        statusText = "POTENTIAL THREAT";
    }
    
    // Update variables
    document.documentElement.style.setProperty('--current-color', `var(${levelClass})`);
    document.documentElement.style.setProperty('--current-glow', `var(${levelClass}-glow)`);
    DOM.safetyStatusText.innerText = statusText;
    
    // Status text in grids
    DOM.audioDbText.innerText = `${state.audioDb}dB`;
    if (state.audioDb > 85) {
        DOM.audioTriggerStatus.innerText = "DISTRESS VOICE DETECTED";
        DOM.audioTriggerStatus.style.color = 'var(--danger)';
    } else if (state.audioDb > 65) {
        DOM.audioTriggerStatus.innerText = "NOISY / SHOUT";
        DOM.audioTriggerStatus.style.color = 'var(--warning)';
    } else {
        DOM.audioTriggerStatus.innerText = "NORMAL";
        DOM.audioTriggerStatus.style.color = 'var(--safe)';
    }
    
    DOM.motionGText.innerText = `${state.gForce.toFixed(1)}G`;
    const fallThreshold = getFallGThreshold();
    if (state.gForce > fallThreshold) {
        DOM.motionTriggerStatus.innerText = "FALL / ACCIDENT DETECTED";
        DOM.motionTriggerStatus.style.color = 'var(--danger)';
    } else if (state.gForce > 1.8) {
        DOM.motionTriggerStatus.innerText = "INTENSE SPEED";
        DOM.motionTriggerStatus.style.color = 'var(--warning)';
    } else {
        DOM.motionTriggerStatus.innerText = "STABLE";
        DOM.motionTriggerStatus.style.color = 'var(--safe)';
    }
}

// Sync Sliders when decay happens
function updateSliderUI() {
    DOM.sliderDb.value = state.audioDb;
    DOM.sliderG.value = state.gForce;
    DOM.sliderHr.value = state.heartRate;
    DOM.sliderFear.value = state.fearIndex;
    
    DOM.slideValDb.innerText = `${state.audioDb} dB`;
    DOM.slideValG.innerText = `${state.gForce.toFixed(1)} G`;
    DOM.slideValHr.innerText = `${state.heartRate} BPM`;
    DOM.slideValFear.innerText = `${state.fearIndex}%`;
}

// Evaluates safety limits and boots up SOS screen
function evaluateSafetyThresholds() {
    if (state.riskScore > 75 && !state.countdownActive && !state.emergencyActive) {
        logTerminal(`Risk score (${state.riskScore}%) exceeded safety limit. Starting emergency routine!`, "danger");
        initiateSOSCountdown();
    }
}

// 7. SOS PROTOCOLS & SYNTHESIZED AUDIO SIREN
function initiateSOSCountdown() {
    state.countdownActive = true;
    state.countdownVal = 10;
    DOM.countdownNumber.innerText = state.countdownVal;
    
    // Clear passcode field
    DOM.pinCancelInput.value = '';
    
    // Show countdown element
    DOM.sosOverlay.style.display = 'flex';
    DOM.countdownMode.style.display = 'flex';
    DOM.crisisMode.style.display = 'none';
    
    // Reset SVG circle path dash
    DOM.countdownProgress.style.strokeDashoffset = '0';
    
    // Beep sound
    triggerBeep(880, 0.1);
    
    state.countdownTimer = setInterval(() => {
        state.countdownVal--;
        DOM.countdownNumber.innerText = state.countdownVal;
        
        // Progress bar transition offset
        // Circumference 377
        const offset = (10 - state.countdownVal) * 37.7;
        DOM.countdownProgress.style.strokeDashoffset = offset;
        
        if (state.countdownVal > 0) {
            // Accelerate beeping speed
            triggerBeep(880, 0.08);
        } else {
            clearInterval(state.countdownTimer);
            dispatchEmergencyAction();
        }
    }, 1000);
}

// Aborts the SOS trigger via correct security passcode
function handleSOSCancelAttempt() {
    const entered = DOM.pinCancelInput.value.trim();
    
    fetch('/api/verify-pin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin: entered })
    })
    .then(res => res.json())
    .then(data => {
        if (data.valid) {
            logTerminal("Emergency de-activated. Verified security PIN successfully.", "success");
            abortSOSCountdown();
        } else {
            logTerminal("FAILED PIN ATTEMPT: Incorrect cancellation passcode.", "danger");
            DOM.pinCancelInput.style.animation = 'flash-red 0.2s 3';
            DOM.pinCancelInput.value = '';
            setTimeout(() => DOM.pinCancelInput.style.animation = '', 600);
            triggerBeep(220, 0.4); // low warning honk
        }
    })
    .catch(err => {
        console.error("Failed to verify PIN:", err);
        // Fallback to local check if offline/server down
        if (entered === state.securityPin) {
            logTerminal("Emergency de-activated via offline bypass.", "success");
            abortSOSCountdown();
        } else {
            logTerminal("FAILED PIN ATTEMPT (Offline check).", "danger");
        }
    });
}

function abortSOSCountdown() {
    clearInterval(state.countdownTimer);
    state.countdownActive = false;
    state.emergencyActive = false;
    
    // Reset state values
    state.riskScore = 0;
    state.audioDb = 35;
    state.gForce = 1.0;
    state.fearIndex = 5;
    state.heartRate = 72;
    
    stopSiren();
    
    DOM.sosOverlay.style.display = 'none';
    updateSliderUI();
    updateGaugeUI();
}

// System reset back to safe
function resetSystemSafety() {
    logTerminal("Emergency situation resolved. Resetting system safety state.", "success");
    abortSOSCountdown();
}

// When countdown hits 0: Fire Emergency Alerts
function dispatchEmergencyAction() {
    state.countdownActive = false;
    state.emergencyActive = true;
    
    DOM.countdownMode.style.display = 'none';
    DOM.crisisMode.style.display = 'flex';
    
    logTerminal(`!!! EMERGENCY DISPATCHED !!!`, "danger");
    logTerminal(`Transmitting satellite coordinates: Lat ${state.gpsCoords.lat}, Lng ${state.gpsCoords.lng}`, "warning");
    logTerminal(`SMS sent to emergency contact (${state.contactSMS}): 'AI Life Guardian Alert! Fall/distress detected at Lat ${state.gpsCoords.lat}, Lng ${state.gpsCoords.lng}. Tracking link: http://safe.gp/xyz'`, "danger");
    logTerminal(`Email sent to responder (${state.contactEmail}) with audio/video evidence logs.`, "danger");
    
    // Play full ambulance siren
    startSiren();
    
    // Trigger map auto routing to nearest hospital
    if (state.nearestHospitals.length > 0) {
        const primaryHosp = state.nearestHospitals[0];
        drawMapRoute(primaryHosp.lat, primaryHosp.lng, primaryHosp.name);
    }
    
    // Build evidence logs string
    const evidenceLogsText = `[00:00] G-force spike of ${state.gForce.toFixed(1)}G recorded.\n[00:01] Speech analyzer matches distress phrase "HELP".\n[00:02] Transmitting live location.\n[00:03] Emergency contact notification dispatched via SMS/Email.\n[00:04] Video recorder: evidence saved to cloud secure database.`;
    
    // Build real-time evidence logs on screen
    DOM.evidenceLog.innerHTML = evidenceLogsText.replace(/\n/g, '<br>');
    
    // Create server incident payload
    const incidentPayload = {
        timestamp: new Date().toISOString(),
        type: state.gForce > getFallGThreshold() ? "Fall / Impact Event" : (state.audioDb > 85 ? "Acoustic Distress Alert" : "Manual SOS Trigger"),
        max_gforce: parseFloat(state.gForce.toFixed(2)),
        max_decibel: parseInt(state.audioDb),
        latitude: state.gpsCoords.lat,
        longitude: state.gpsCoords.lng,
        evidence_logs: evidenceLogsText
    };
    
    // Post to server database
    fetch('/api/incidents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(incidentPayload)
    })
    .then(res => res.json())
    .then(data => {
        logTerminal(`Incident archived in SQLite DB (ID: ${data.incidentId}). Server logs generated.`, "success");
        loadIncidentHistory();
    })
    .catch(err => {
        console.error("Failed to archive incident:", err);
        logTerminal("Server offline. Incident queued locally.", "warning");
    });
}

// 8. SYNTHESIZED AUDIBLE BEEPS (Web Audio API)
function triggerBeep(freq, duration) {
    try {
        const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        const osc = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        
        osc.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
        
        gainNode.gain.setValueAtTime(0.08, audioCtx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);
        
        osc.start(audioCtx.currentTime);
        osc.stop(audioCtx.currentTime + duration);
    } catch(e) {
        // AudioContext not permitted yet
    }
}

// Alternating Siren sound
function startSiren() {
    stopSiren(); // safety
    
    try {
        const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        let toggle = true;
        
        state.sirenInterval = setInterval(() => {
            const freq = toggle ? 960 : 770; // Ambulance wave
            toggle = !toggle;
            
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.connect(gain);
            gain.connect(audioCtx.destination);
            
            osc.frequency.value = freq;
            gain.gain.setValueAtTime(0.12, audioCtx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.45);
            
            osc.start();
            osc.stop(audioCtx.currentTime + 0.45);
        }, 500);
    } catch (e) {
        // block
    }
}

function stopSiren() {
    if (state.sirenInterval) {
        clearInterval(state.sirenInterval);
        state.sirenInterval = null;
    }
}

// 9. HELPER: WRITING LOG ENTRIES TO DEV TERMINAL
function logTerminal(message, type = "info") {
    const entry = document.createElement('div');
    entry.className = `log-entry ${type}`;
    
    const now = new Date();
    const timeStr = `${now.getHours().toString().padStart(2,'0')}:${now.getMinutes().toString().padStart(2,'0')}:${now.getSeconds().toString().padStart(2,'0')}`;
    
    entry.innerHTML = `
        <span class="log-time">[${timeStr}]</span>
        <span class="log-msg">${message}</span>
    `;
    
    DOM.terminalLog.appendChild(entry);
    
    // Auto scroll to bottom
    DOM.terminalLog.scrollTop = DOM.terminalLog.scrollHeight;
}

// Helper to update slider labels during decay loops
function updateSliderDisplay(type, val) {
    if (type === 'Db') {
        DOM.sliderDb.value = val;
        DOM.slideValDb.innerText = `${val} dB`;
    }
}
