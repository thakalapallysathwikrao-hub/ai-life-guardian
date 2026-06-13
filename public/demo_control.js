// Developer Simulator Controls binding to app state
window.addEventListener('DOMContentLoaded', () => {
    
    // 1. SIMULATED SCENARIO INJECTORS
    
    // Scenario 1: Elderly Slip & Fall
    document.getElementById('btnSimFall').addEventListener('click', () => {
        logTerminal("Triggering Scenario: Elderly Slip & Fall...", "warning");
        
        // 1. Spike G-Force (Impact)
        state.gForce = 4.2;
        updateSliderValues('G', 4.2);
        logTerminal("Sensor Spike: Acceleration peaks at 4.2G [Impact]", "danger");
        
        // 2. Heart rate elevates
        state.heartRate = 138;
        updateSliderValues('Hr', 138);
        
        // 3. Shock/Fear index peaks
        state.fearIndex = 80;
        updateSliderValues('Fear', 80);
        
        // 4. Flatline motion after 800ms (unconscious/motionless simulation)
        setTimeout(() => {
            state.gForce = 0.1; 
            updateSliderValues('G', 0.1);
            logTerminal("Sensor Status: Acceleration flatlines at 0.1G [Motionless]", "warning");
            logTerminal("Risk Prediction: Accel-Peak + Quiet-Phase matches Fall Signature.", "danger");
        }, 800);
    });

    // Scenario 2: Vocal Distress Signal
    document.getElementById('btnSimScream').addEventListener('click', () => {
        logTerminal("Triggering Scenario: Vocal Distress Signal...", "warning");
        
        // 1. Spikes Sound level
        state.audioDb = 95;
        updateSliderValues('Db', 95);
        logTerminal("Acoustic Alert: Sound magnitude peaks at 95dB [Scream]", "danger");
        
        // 2. Set heart rate
        state.heartRate = 125;
        updateSliderValues('Hr', 125);
        
        // 3. Mock voice processor matches word list
        setTimeout(() => {
            logTerminal("Voice Recognition: Spoken phrase matches distress database: 'HELP ME!'", "danger");
            state.fearIndex = 90;
            updateSliderValues('Fear', 90);
        }, 300);
    });

    // Scenario 3: Vehicle Collision
    document.getElementById('btnSimCrash').addEventListener('click', () => {
        logTerminal("Triggering Scenario: High-G Vehicle Collision...", "warning");
        
        // 1. Extreme deceleration spike
        state.gForce = 5.8;
        updateSliderValues('G', 5.8);
        logTerminal("Kinematics Alert: Impact sensor registers 5.8G deceleration", "danger");
        
        // 2. Sound spike
        state.audioDb = 105;
        updateSliderValues('Db', 105);
        
        // 3. Heart rate spikes
        state.heartRate = 162;
        updateSliderValues('Hr', 162);
        
        logTerminal("Risk Prediction: Simultaneous Deceleration & Acoustic collision profiles matched.", "danger");
    });

    // Scenario 4: Computer Vision Panic State
    document.getElementById('btnSimPanic').addEventListener('click', () => {
        logTerminal("Triggering Scenario: Facial Panic State...", "warning");
        
        // 1. CV Fear parameters spike
        state.fearIndex = 95;
        updateSliderValues('Fear', 95);
        logTerminal("Computer Vision: Panic pattern registered on user face.", "danger");
        
        // 2. Heart rate elevates due to panic
        state.heartRate = 145;
        updateSliderValues('Hr', 145);
    });

    // 2. MANUAL SENSOR OVERRIDES (SLIDERS)
    
    // Db Audio
    DOM.sliderDb.addEventListener('input', (e) => {
        const val = parseInt(e.target.value);
        state.audioDb = val;
        DOM.slideValDb.innerText = `${val} dB`;
        logManualOverride('Audio Decibel', `${val}dB`);
    });

    // G-Force Motion
    DOM.sliderG.addEventListener('input', (e) => {
        const val = parseFloat(e.target.value);
        state.gForce = val;
        DOM.slideValG.innerText = `${val.toFixed(1)} G`;
        logManualOverride('Acceleration Vector', `${val.toFixed(1)}G`);
    });

    // Heart Rate
    DOM.sliderHr.addEventListener('input', (e) => {
        const val = parseInt(e.target.value);
        state.heartRate = val;
        DOM.slideValHr.innerText = `${val} BPM`;
        logManualOverride('Pulse Heart Rate', `${val}BPM`);
    });

    // Face Fear Index
    DOM.sliderFear.addEventListener('input', (e) => {
        const val = parseInt(e.target.value);
        state.fearIndex = val;
        DOM.slideValFear.innerText = `${val}%`;
        logManualOverride('Facial Fear Index', `${val}%`);
    });
});

// Helper: updates the slider values on screen when scenarios execute
function updateSliderValues(type, value) {
    if (type === 'G') {
        DOM.sliderG.value = value;
        DOM.slideValG.innerText = `${value.toFixed(1)} G`;
    } else if (type === 'Db') {
        DOM.sliderDb.value = value;
        DOM.slideValDb.innerText = `${value} dB`;
    } else if (type === 'Hr') {
        DOM.sliderHr.value = value;
        DOM.slideValHr.innerText = `${value} BPM`;
    } else if (type === 'Fear') {
        DOM.sliderFear.value = value;
        DOM.slideValFear.innerText = `${value}%`;
    }
}

// Throttle manual override logs to prevent terminal flooding
let overrideLogTimers = {};
function logManualOverride(sensor, val) {
    if (overrideLogTimers[sensor]) clearTimeout(overrideLogTimers[sensor]);
    
    overrideLogTimers[sensor] = setTimeout(() => {
        logTerminal(`Sensor override: ${sensor} set to ${val}`, "info");
    }, 800);
}
