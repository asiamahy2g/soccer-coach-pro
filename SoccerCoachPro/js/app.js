// Soccer Coach Pro - Main Application Script

// DOM Elements
const homeBtn = document.getElementById('home-btn');
const challengesBtn = document.getElementById('challenges-btn');
const recordBtn = document.getElementById('record-btn');
const progressBtn = document.getElementById('progress-btn');
const leaderboardBtn = document.getElementById('leaderboard-btn');
const getStartedBtn = document.getElementById('get-started-btn');

const homeScreen = document.getElementById('home-screen');
const challengesScreen = document.getElementById('challenges-screen');
const recordScreen = document.getElementById('record-screen');
const progressScreen = document.getElementById('progress-screen');
const leaderboardScreen = document.getElementById('leaderboard-screen');

const joinChallengeBtn = document.querySelector('.join-challenge-btn');
const challengeSelect = document.getElementById('challenge-select');

// App State
const appState = {
    currentScreen: 'home',
    currentChallenge: null,
    user: {
        name: 'Player',
        joinedChallenges: [],
        performances: []
    },
    challenges: [
        {
            id: 'keepy-uppie',
            name: '100 Keepy-Uppies Challenge',
            description: 'Complete 100 keepy-uppies in a single session by the end of the week.',
            endDate: new Date(new Date().getTime() + 5 * 24 * 60 * 60 * 1000), // 5 days from now
            participants: 12,
            prizes: ['Soccer Ball', 'Team Jersey', 'Water Bottle'],
            joined: false
        },
        {
            id: 'dribbling',
            name: 'Dribbling Speed Test',
            description: 'Dribble through a course as fast as possible.',
            startDate: new Date(new Date().getTime() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
            participants: 0,
            prizes: ['Gift Card', 'Training Cones', 'Water Bottle'],
            joined: false
        },
        {
            id: 'shot-power',
            name: 'Shot Power Challenge',
            description: 'Measure your shot power and accuracy.',
            startDate: new Date(new Date().getTime() + 14 * 24 * 60 * 60 * 1000), // 14 days from now
            participants: 0,
            prizes: ['Soccer Cleats', 'Training Session', 'Water Bottle'],
            joined: false
        }
    ],
    leaderboard: {
        'keepy-uppie': [
            { name: 'Alex', score: 92 },
            { name: 'Emma', score: 85 },
            { name: 'James', score: 79 },
            { name: 'Sarah', score: 72 },
            { name: 'Michael', score: 68 },
            { name: 'You', score: 65 },
            { name: 'David', score: 61 },
            { name: 'Olivia', score: 58 }
        ],
        'dribbling': [],
        'shot-power': []
    }
};

// Navigation Functions
function navigateTo(screen) {
    // Hide all screens
    homeScreen.classList.remove('active');
    challengesScreen.classList.remove('active');
    recordScreen.classList.remove('active');
    progressScreen.classList.remove('active');
    leaderboardScreen.classList.remove('active');
    
    // Remove active class from all nav buttons
    homeBtn.classList.remove('active');
    challengesBtn.classList.remove('active');
    recordBtn.classList.remove('active');
    progressBtn.classList.remove('active');
    leaderboardBtn.classList.remove('active');
    
    // Show selected screen and activate corresponding button
    switch(screen) {
        case 'home':
            homeScreen.classList.add('active');
            homeBtn.classList.add('active');
            break;
        case 'challenges':
            challengesScreen.classList.add('active');
            challengesBtn.classList.add('active');
            break;
        case 'record':
            recordScreen.classList.add('active');
            recordBtn.classList.add('active');
            initCamera(); // Initialize camera when navigating to record screen
            break;
        case 'progress':
            progressScreen.classList.add('active');
            progressBtn.classList.add('active');
            renderProgressCharts(); // Render charts when navigating to progress screen
            break;
        case 'leaderboard':
            leaderboardScreen.classList.add('active');
            leaderboardBtn.classList.add('active');
            updateLeaderboard(); // Update leaderboard when navigating to leaderboard screen
            break;
    }
    
    appState.currentScreen = screen;
}

// Event Listeners
homeBtn.addEventListener('click', () => navigateTo('home'));
challengesBtn.addEventListener('click', () => navigateTo('challenges'));
recordBtn.addEventListener('click', () => navigateTo('record'));
progressBtn.addEventListener('click', () => navigateTo('progress'));
leaderboardBtn.addEventListener('click', () => navigateTo('leaderboard'));
getStartedBtn.addEventListener('click', () => navigateTo('challenges'));

// Join Challenge
joinChallengeBtn.addEventListener('click', function() {
    const challenge = appState.challenges.find(c => c.id === 'keepy-uppie');
    if (challenge && !challenge.joined) {
        challenge.joined = true;
        challenge.participants++;
        appState.user.joinedChallenges.push(challenge.id);
        
        // Update UI
        this.textContent = 'Joined';
        this.disabled = true;
        
        // Add to activity list
        addActivity({
            type: 'challenge',
            name: 'Joined Challenge',
            description: `You joined the ${challenge.name}`,
            date: new Date()
        });
        
        // Show notification
        showNotification('You have joined the challenge!');
    }
});

// Challenge selector change
challengeSelect.addEventListener('change', function() {
    updateLeaderboard(this.value);
});

// Progress Charts
function renderProgressCharts() {
    // Weekly Progress Chart
    const weeklyCtx = document.getElementById('weekly-progress-chart').getContext('2d');
    const weeklyChart = new Chart(weeklyCtx, {
        type: 'line',
        data: {
            labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
            datasets: [{
                label: 'Keepy-Uppies',
                data: [45, 52, 60, 65, 78, 0, 0],
                borderColor: '#1e88e5',
                backgroundColor: 'rgba(30, 136, 229, 0.1)',
                tension: 0.3,
                fill: true
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }
    });
    
    // Skills Radar Chart
    const skillsCtx = document.getElementById('skills-radar-chart').getContext('2d');
    const skillsChart = new Chart(skillsCtx, {
        type: 'radar',
        data: {
            labels: ['Keepy-Uppies', 'Dribbling', 'Shooting', 'Passing', 'Speed', 'Stamina'],
            datasets: [{
                label: 'Your Skills',
                data: [65, 70, 55, 80, 60, 75],
                backgroundColor: 'rgba(30, 136, 229, 0.2)',
                borderColor: '#1e88e5',
                pointBackgroundColor: '#1e88e5',
                pointBorderColor: '#fff',
                pointHoverBackgroundColor: '#fff',
                pointHoverBorderColor: '#1e88e5'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                r: {
                    angleLines: {
                        display: true
                    },
                    suggestedMin: 0,
                    suggestedMax: 100
                }
            }
        }
    });
}

// Update Leaderboard
function updateLeaderboard(challengeId = 'keepy-uppie') {
    // Update challenge selector
    challengeSelect.value = challengeId;
    
    // Get leaderboard data
    const leaderboardData = appState.leaderboard[challengeId];
    
    // Update top performers
    const topPerformers = document.querySelectorAll('.performer');
    if (leaderboardData.length >= 3) {
        for (let i = 0; i < 3; i++) {
            const performer = topPerformers[i];
            const performerData = leaderboardData[i];
            
            performer.querySelector('.performer-name').textContent = performerData.name;
            performer.querySelector('.performer-score').textContent = performerData.score;
        }
    }
    
    // Update leaderboard table
    const tableBody = document.querySelector('.leaderboard-table tbody');
    let tableHTML = '';
    
    for (let i = 3; i < Math.min(leaderboardData.length, 8); i++) {
        const performer = leaderboardData[i];
        const isCurrentUser = performer.name === 'You';
        
        tableHTML += `
            <tr ${isCurrentUser ? 'class="current-user"' : ''}>
                <td>${i + 1}</td>
                <td>${performer.name}</td>
                <td>${performer.score}</td>
                <td><div class="progress-bar"><div class="progress" style="width: ${performer.score}%"></div></div></td>
            </tr>
        `;
    }
    
    tableBody.innerHTML = tableHTML;
}

// Helper Functions
function addActivity(activity) {
    // Add to user's activities
    appState.user.activities = appState.user.activities || [];
    appState.user.activities.unshift(activity);
    
    // Limit to 10 activities
    if (appState.user.activities.length > 10) {
        appState.user.activities.pop();
    }
    
    // Update UI if on progress screen
    if (appState.currentScreen === 'progress') {
        updateActivities();
    }
}

function updateActivities() {
    const activityList = document.querySelector('.activity-list');
    let activityHTML = '';
    
    if (appState.user.activities && appState.user.activities.length > 0) {
        appState.user.activities.forEach(activity => {
            const timeAgo = getTimeAgo(activity.date);
            
            activityHTML += `
                <div class="activity-item">
                    <div class="activity-icon"><i class="fas fa-${getActivityIcon(activity.type)}"></i></div>
                    <div class="activity-details">
                        <h4>${activity.name}</h4>
                        <p>${activity.description}</p>
                        <span class="activity-time">${timeAgo}</span>
                    </div>
                </div>
            `;
        });
    } else {
        activityHTML = '<p>No recent activities.</p>';
    }
    
    activityList.innerHTML = activityHTML;
}

function getActivityIcon(type) {
    switch(type) {
        case 'challenge': return 'trophy';
        case 'keepy-uppie': return 'futbol';
        case 'dribbling': return 'running';
        case 'shooting': return 'bullseye';
        default: return 'star';
    }
}

function getTimeAgo(date) {
    const now = new Date();
    const diff = now - date;
    
    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);
    
    if (days > 0) {
        return days === 1 ? '1 day ago' : `${days} days ago`;
    } else if (hours > 0) {
        return hours === 1 ? '1 hour ago' : `${hours} hours ago`;
    } else if (minutes > 0) {
        return minutes === 1 ? '1 minute ago' : `${minutes} minutes ago`;
    } else {
        return 'Just now';
    }
}

function showNotification(message) {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.textContent = message;
    
    // Add to body
    document.body.appendChild(notification);
    
    // Show notification
    setTimeout(() => {
        notification.classList.add('show');
    }, 10);
    
    // Hide and remove after 3 seconds
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

// Initialize app
document.addEventListener('DOMContentLoaded', function() {
    // Start on home screen
    navigateTo('home');
    
    // Add notification styles
    const style = document.createElement('style');
    style.textContent = `
        .notification {
            position: fixed;
            top: 20px;
            right: 20px;
            background-color: var(--primary-color);
            color: white;
            padding: 1rem;
            border-radius: var(--border-radius);
            box-shadow: var(--shadow);
            transform: translateX(120%);
            transition: transform 0.3s ease;
            z-index: 1000;
        }
        
        .notification.show {
            transform: translateX(0);
        }
    `;
    document.head.appendChild(style);
});