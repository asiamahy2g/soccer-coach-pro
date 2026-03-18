// Soccer Coach Pro - Camera Access and Recording

// DOM Elements
const cameraFeed = document.getElementById('camera-feed');
const startCameraBtn = document.getElementById('start-camera-btn');
const startRecordingBtn = document.getElementById('start-recording-btn');
const stopRecordingBtn = document.getElementById('stop-recording-btn');
const savePerformanceBtn = document.getElementById('save-performance-btn');
const keepyUppieCount = document.getElementById('keepy-uppie-count');
const durationElement = document.getElementById('duration');
const bestStreakElement = document.getElementById('best-streak');
const detectionBox = document.getElementById('detection-box');
const counter = document.getElementById('counter');

// Camera state
const cameraState = {
    stream: null,
    recorder: null,
    recordedChunks: [],
    isRecording: false,
    startTime: null,
    duration: 0,
    timerInterval: null,
    keepyUppies: 0,
    currentStreak: 0,
    bestStreak: 0
};

// Initialize camera
async function initCamera() {
    // Reset camera state if already initialized
    if (cameraState.stream) {
        resetCameraState();
    }
    
    // Update UI
    startCameraBtn.textContent = 'Starting Camera...';
    startCameraBtn.disabled = true;
    
    try {
        // Request camera access
        const constraints = {
            video: {
                width: { ideal: 1280 },
                height: { ideal: 720 },
                facingMode: 'environment' // Use back camera if available
            }
        };
        
        // Get user media
        cameraState.stream = await navigator.mediaDevices.getUserMedia(constraints);
        
        // Set video source
        cameraFeed.srcObject = cameraState.stream;
        
        // Wait for video to load
        await new Promise(resolve => {
            cameraFeed.onloadedmetadata = () => {
                resolve();
            };
        });
        
        // Play video
        await cameraFeed.play();
        
        // Update UI
        startCameraBtn.textContent = 'Camera Active';
        startRecordingBtn.disabled = false;
        
        // Log success
        console.log('Camera initialized successfully');
    } catch (error) {
        // Handle errors
        console.error('Error initializing camera:', error);
        startCameraBtn.textContent = 'Camera Error';
        startCameraBtn.disabled = false;
        
        // Show error notification
        showNotification('Camera access denied. Please check your permissions.');
    }
}

// Start recording
function startRecording() {
    if (!cameraState.stream) {
        console.error('Camera not initialized');
        return;
    }
    
    // Create media recorder
    const options = { mimeType: 'video/webm;codecs=vp9,opus' };
    try {
        cameraState.recorder = new MediaRecorder(cameraState.stream, options);
    } catch (e) {
        console.error('MediaRecorder not supported with these options, trying fallback');
        try {
            // Fallback to default options
            cameraState.recorder = new MediaRecorder(cameraState.stream);
        } catch (e) {
            console.error('MediaRecorder not supported:', e);
            showNotification('Recording not supported in this browser');
            return;
        }
    }
    
    // Set up recorder events
    cameraState.recorder.ondataavailable = handleDataAvailable;
    cameraState.recorder.onstop = handleRecordingStop;
    
    // Clear previous recording
    cameraState.recordedChunks = [];
    
    // Start recording
    cameraState.recorder.start(100); // Collect data every 100ms
    cameraState.isRecording = true;
    
    // Start timer
    cameraState.startTime = Date.now();
    cameraState.timerInterval = setInterval(updateTimer, 1000);
    
    // Reset counters
    cameraState.keepyUppies = 0;
    cameraState.currentStreak = 0;
    cameraState.bestStreak = 0;
    updateCounters();
    
    // Update UI
    startRecordingBtn.disabled = true;
    stopRecordingBtn.disabled = false;
    
    // Start detection
    startDetection();
    
    // Log
    console.log('Recording started');
}

// Stop recording
function stopRecording() {
    if (!cameraState.isRecording) {
        console.error('Not recording');
        return;
    }
    
    // Stop recorder
    cameraState.recorder.stop();
    cameraState.isRecording = false;
    
    // Stop timer
    clearInterval(cameraState.timerInterval);
    
    // Stop detection
    stopDetection();
    
    // Update UI
    stopRecordingBtn.disabled = true;
    savePerformanceBtn.disabled = false;
    
    // Log
    console.log('Recording stopped');
}

// Handle recorder data
function handleDataAvailable(event) {
    if (event.data && event.data.size > 0) {
        cameraState.recordedChunks.push(event.data);
    }
}

// Handle recording stop
function handleRecordingStop() {
    // Create blob from recorded chunks
    const blob = new Blob(cameraState.recordedChunks, {
        type: 'video/webm'
    });
    
    // Store blob in camera state
    cameraState.recordedBlob = blob;
    
    // Log
    console.log('Recording completed, size:', Math.round(blob.size / 1024 / 1024 * 100) / 100, 'MB');
}

// Save performance
function savePerformance() {
    if (!cameraState.recordedBlob) {
        console.error('No recording available');
        return;
    }
    
    // Create performance object
    const performance = {
        type: 'keepy-uppie',
        count: cameraState.keepyUppies,
        duration: cameraState.duration,
        bestStreak: cameraState.bestStreak,
        date: new Date(),
        videoBlob: cameraState.recordedBlob
    };
    
    // Add to user's performances
    appState.user.performances.push(performance);
    
    // Add activity
    addActivity({
        type: 'keepy-uppie',
        name: 'Keepy-Uppie Practice',
        description: `You completed ${performance.count} keepy-uppies`,
        date: performance.date
    });
    
    // Update challenge progress if joined
    const challenge = appState.challenges.find(c => c.id === 'keepy-uppie');
    if (challenge && challenge.joined) {
        // Update user's best score in leaderboard
        const userIndex = appState.leaderboard['keepy-uppie'].findIndex(p => p.name === 'You');
        if (userIndex >= 0) {
            appState.leaderboard['keepy-uppie'][userIndex].score = Math.max(
                appState.leaderboard['keepy-uppie'][userIndex].score,
                performance.count
            );
        }
        
        // Sort leaderboard
        appState.leaderboard['keepy-uppie'].sort((a, b) => b.score - a.score);
    }
    
    // Reset UI
    savePerformanceBtn.disabled = true;
    startRecordingBtn.disabled = false;
    
    // Show notification
    showNotification('Performance saved successfully!');
    
    // Log
    console.log('Performance saved:', performance);
}

// Update timer
function updateTimer() {
    if (!cameraState.startTime) return;
    
    const elapsed = Math.floor((Date.now() - cameraState.startTime) / 1000);
    cameraState.duration = elapsed;
    
    const minutes = Math.floor(elapsed / 60).toString().padStart(2, '0');
    const seconds = (elapsed % 60).toString().padStart(2, '0');
    
    durationElement.textContent = `${minutes}:${seconds}`;
}

// Update counters
function updateCounters() {
    keepyUppieCount.textContent = cameraState.keepyUppies;
    bestStreakElement.textContent = cameraState.bestStreak;
    counter.textContent = cameraState.keepyUppies;
}

// Reset camera state
function resetCameraState() {
    // Stop recording if active
    if (cameraState.isRecording) {
        stopRecording();
    }
    
    // Stop stream tracks
    if (cameraState.stream) {
        cameraState.stream.getTracks().forEach(track => track.stop());
    }
    
    // Clear video source
    cameraFeed.srcObject = null;
    
    // Reset state
    cameraState.stream = null;
    cameraState.recorder = null;
    cameraState.recordedChunks = [];
    cameraState.recordedBlob = null;
    cameraState.isRecording = false;
    cameraState.startTime = null;
    cameraState.duration = 0;
    clearInterval(cameraState.timerInterval);
    cameraState.timerInterval = null;
    
    // Reset counters
    cameraState.keepyUppies = 0;
    cameraState.currentStreak = 0;
    cameraState.bestStreak = 0;
    updateCounters();
    
    // Reset UI
    startCameraBtn.textContent = 'Start Camera';
    startCameraBtn.disabled = false;
    startRecordingBtn.disabled = true;
    stopRecordingBtn.disabled = true;
    savePerformanceBtn.disabled = true;
    durationElement.textContent = '00:00';
    
    // Stop detection
    stopDetection();
}

// Event listeners
startCameraBtn.addEventListener('click', initCamera);
startRecordingBtn.addEventListener('click', startRecording);
stopRecordingBtn.addEventListener('click', stopRecording);
savePerformanceBtn.addEventListener('click', savePerformance);

// Clean up when leaving record screen
function cleanupCamera() {
    resetCameraState();
}

// Simulate keepy-uppie detection (will be replaced by actual detection in tracking.js)
function startDetection() {
    // This is a placeholder for the actual detection logic
    // The real implementation will be in tracking.js using motion detection
    
    // For demo purposes, we'll simulate random keepy-uppie detections
    cameraState.detectionInterval = setInterval(() => {
        if (Math.random() > 0.7) { // 30% chance of detecting a keepy-uppie
            detectKeepyUppie();
        }
    }, 1000);
}

function stopDetection() {
    clearInterval(cameraState.detectionInterval);
    detectionBox.style.opacity = 0;
}

function detectKeepyUppie() {
    // Increment counters
    cameraState.keepyUppies++;
    cameraState.currentStreak++;
    
    // Update best streak
    if (cameraState.currentStreak > cameraState.bestStreak) {
        cameraState.bestStreak = cameraState.currentStreak;
    }
    
    // Update UI
    updateCounters();
    
    // Show detection box
    const videoWidth = cameraFeed.videoWidth;
    const videoHeight = cameraFeed.videoHeight;
    const feedWidth = cameraFeed.offsetWidth;
    const feedHeight = cameraFeed.offsetHeight;
    
    // Random position in lower half of the video
    const boxWidth = 100;
    const boxHeight = 100;
    const x = Math.random() * (feedWidth - boxWidth);
    const y = (feedHeight / 2) + Math.random() * (feedHeight / 2 - boxHeight);
    
    detectionBox.style.left = `${x}px`;
    detectionBox.style.top = `${y}px`;
    detectionBox.style.width = `${boxWidth}px`;
    detectionBox.style.height = `${boxHeight}px`;
    detectionBox.style.opacity = 1;
    
    // Hide detection box after a short delay
    setTimeout(() => {
        detectionBox.style.opacity = 0;
    }, 500);
}

// Reset streak if no keepy-uppie detected for 3 seconds
setInterval(() => {
    if (cameraState.isRecording && cameraState.currentStreak > 0) {
        cameraState.currentStreak = 0;
    }
}, 3000);