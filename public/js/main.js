// --- Kids Learn Dashboard State Engine ---
const state = {
    tasksDone: parseInt(localStorage.getItem('kid_tasks_done')) || 12,
    starsEarned: parseInt(localStorage.getItem('kid_stars_earned')) || 45,
    learningTime: parseInt(localStorage.getItem('kid_learning_time')) || 120, // in minutes
    selectedShape: null
};

document.addEventListener('DOMContentLoaded', () => {
    // --- Navigation Logic ---
    const btns = document.querySelectorAll('.nav-pill-custom');
    const views = document.querySelectorAll('.view-section');

    // Update stats immediately on load
    updateAnalyticsUI();

    btns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            btns.forEach(b => b.classList.remove('active'));
            views.forEach(v => v.classList.add('d-none'));

            btn.classList.add('active');
            const targetId = btn.getAttribute('href').substring(1);
            document.getElementById(targetId).classList.remove('d-none');

            // Refresh UI if switching to Analytics
            if (targetId === 'analytics') {
                updateAnalyticsUI();
            }
        });
    });

    // Make sure background blobs don't cause horizontal scrolling
    document.body.style.overflowX = 'hidden';
});

// Save state to LocalStorage and update dashboard text
function saveState() {
    localStorage.setItem('kid_tasks_done', state.tasksDone);
    localStorage.setItem('kid_stars_earned', state.starsEarned);
    localStorage.setItem('kid_learning_time', state.learningTime);
    updateAnalyticsUI();
}

function updateAnalyticsUI() {
    const statsTasks = document.getElementById('stats-tasks');
    const statsStars = document.getElementById('stats-stars');
    const statsTime = document.getElementById('stats-time');
    if (statsTasks) statsTasks.textContent = state.tasksDone;
    if (statsStars) statsStars.textContent = state.starsEarned;
    if (statsTime) statsTime.textContent = Math.round(state.learningTime / 60) + 'h';
}

// --- Activity Start Wrappers ---
function startActivity(type) {
    showActivityModal(type);
}

function showActivityModal(type) {
    let title = "Activity Time!";
    let content = "";

    if (type === 'shapes') {
        title = "Shapes Match Game 🟦 🔴 ⭐";
        content = `
            <div class="text-center py-2">
                <h3 class="mb-3 text-primary fw-bold">Match the Shapes!</h3>
                <p class="text-muted">Drag the shapes to their correct boxes, or <strong>click a shape and then click its box</strong>!</p>
                <div class="row text-center align-items-center mt-4 g-3">
                    <div class="col-md-4 mb-3">
                        <div class="p-3 bg-light rounded-4 border-dashed d-flex flex-md-column justify-content-center align-items-center gap-2">
                            <div class="draggable-item" draggable="true" data-val="circle" id="drag-circle">🔴</div>
                            <div class="draggable-item" draggable="true" data-val="square" id="drag-square">🟦</div>
                            <div class="draggable-item" draggable="true" data-val="star" id="drag-star">⭐</div>
                        </div>
                    </div>
                    <div class="col-md-8">
                        <div class="row justify-content-center g-3">
                            <div class="col-4">
                                <div class="drop-zone" data-target="circle" id="zone-circle">
                                    <span class="text-muted"><i class="far fa-circle fa-2x"></i></span>
                                </div>
                                <div class="mt-2 fw-bold text-secondary">Circle</div>
                            </div>
                            <div class="col-4">
                                <div class="drop-zone" data-target="square" id="zone-square">
                                    <span class="text-muted"><i class="far fa-square fa-2x"></i></span>
                                </div>
                                <div class="mt-2 fw-bold text-secondary">Square</div>
                            </div>
                            <div class="col-4">
                                <div class="drop-zone" data-target="star" id="zone-star">
                                    <span class="text-muted"><i class="far fa-star fa-2x"></i></span>
                                </div>
                                <div class="mt-2 fw-bold text-secondary">Star</div>
                            </div>
                        </div>
                    </div>
                </div>
                <div id="shapes-success-msg" class="mt-4 d-none">
                    <div class="alert alert-success border-0 rounded-pill py-2 px-4 d-inline-block animate__animated animate__bounceIn">
                        <i class="fas fa-gift me-2 text-warning"></i>Awesome job! You earned 10 Stars!
                    </div>
                </div>
            </div>`;
    } else if (type === 'counting' || type === 'quiz') {
        title = "Maths Challenge! ✏️";
        content = `
            <div class="text-center py-2">
                <div id="quiz-start-screen">
                    <h3 class="mb-3 text-primary fw-bold">Ready to Practice?</h3>
                    <p class="text-muted">Answer 5 questions. Earn stars for every correct answer!</p>
                    <button class="btn btn-warning btn-lg rounded-pill px-5 text-white fw-bold shadow-sm" onclick="startQuizFlow()">Start Quiz</button>
                </div>
                <div id="quiz-container-modal" class="d-none"></div>
            </div>
        `;
    }

    // Append and Show Bootstrap Modal
    const modalHtml = `
    <div class="modal fade" id="dynamicModal" tabindex="-1" aria-hidden="true">
        <div class="modal-dialog modal-lg modal-dialog-centered">
            <div class="modal-content border-0 shadow" style="border-radius: 25px;">
                <div class="modal-header bg-info text-white border-0 py-3" style="border-radius: 25px 25px 0 0;">
                    <h5 class="modal-title fw-bold fs-4">${title}</h5>
                    <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Close"></button>
                </div>
                <div class="modal-body p-4 bg-white" style="border-radius: 0 0 25px 25px;">
                    ${content}
                </div>
            </div>
        </div>
    </div>`;

    const existingModal = document.getElementById('dynamicModal');
    if (existingModal) existingModal.remove();

    document.body.insertAdjacentHTML('beforeend', modalHtml);
    const modal = new bootstrap.Modal(document.getElementById('dynamicModal'));
    modal.show();

    if (type === 'shapes') {
        setupDragAndDrop();
    }
}

// --- Drag and Drop + Click-to-Select Logic ---
function setupDragAndDrop() {
    const draggables = document.querySelectorAll('.draggable-item');
    const dropZones = document.querySelectorAll('.drop-zone');
    state.selectedShape = null;

    // 1. Drag & Drop events
    draggables.forEach(draggable => {
        draggable.addEventListener('dragstart', (e) => {
            draggable.classList.add('dragging');
            e.dataTransfer.setData('text/plain', draggable.getAttribute('data-val'));
        });

        draggable.addEventListener('dragend', () => {
            draggable.classList.remove('dragging');
        });

        // 2. Click-to-Select click handlers
        draggable.addEventListener('click', (e) => {
            e.stopPropagation();
            draggables.forEach(d => d.classList.remove('selected'));
            
            if (state.selectedShape === draggable) {
                state.selectedShape = null;
            } else {
                state.selectedShape = draggable;
                draggable.classList.add('selected');
            }
        });
    });

    dropZones.forEach(zone => {
        zone.addEventListener('dragover', (e) => {
            e.preventDefault();
            zone.classList.add('drag-over');
        });

        zone.addEventListener('dragleave', () => {
            zone.classList.remove('drag-over');
        });

        zone.addEventListener('drop', (e) => {
            e.preventDefault();
            zone.classList.remove('drag-over');

            const val = e.dataTransfer.getData('text/plain');
            handleMatchAttempt(val, zone);
        });

        // Click on drop zone handles click fallback
        zone.addEventListener('click', () => {
            if (state.selectedShape) {
                const val = state.selectedShape.getAttribute('data-val');
                const matched = handleMatchAttempt(val, zone);
                if (matched) {
                    state.selectedShape.classList.remove('selected');
                    state.selectedShape.style.display = 'none'; // hide completed shape
                    state.selectedShape = null;
                }
            }
        });
    });
}

function handleMatchAttempt(value, zone) {
    const targetVal = zone.getAttribute('data-target');

    if (value === targetVal) {
        if (zone.classList.contains('filled')) return true; // Already solved

        zone.classList.add('filled');
        zone.innerHTML = `<span class="h1 mb-0 animate__animated animate__bounceIn">
            ${value === 'square' ? '🟦' : value === 'circle' ? '🔴' : value === 'star' ? '⭐' : value}
        </span>`;
        
        // Hide the dragged element from the choices if matched by drag-n-drop
        const matchingDraggable = document.querySelector(`.draggable-item[data-val="${value}"]`);
        if (matchingDraggable) matchingDraggable.style.display = 'none';

        playSuccessSound();
        checkShapesCompletion();
        return true;
    } else {
        zone.classList.add('wrong');
        playErrorSound();
        setTimeout(() => zone.classList.remove('wrong'), 500);
        return false;
    }
}

function checkShapesCompletion() {
    const filledZones = document.querySelectorAll('.drop-zone.filled');
    if (filledZones.length === 3) {
        state.starsEarned += 10;
        state.tasksDone += 1;
        state.learningTime += 5;
        saveState();

        const msg = document.getElementById('shapes-success-msg');
        if (msg) msg.classList.remove('d-none');

        confettiEffect();
    }
}

// --- Quiz Logic ---
const questions = [
    { id: 1, question: "How many apples are there?", image: "🍎 🍎 🍎", options: ["Two (2)", "Three (3)", "Five (5)"], correct: 1 },
    { id: 2, question: "What is 2 + 2?", image: "", questionBigInfo: "2 + 2 = ?", options: ["3", "4", "5"], correct: 1 },
    { id: 3, question: "Which shape is a Circle?", image: "", options: ["🟦 Square", "🔴 Circle", "⭐ Star"], correct: 1 },
    { id: 4, question: "What color is the sky?", image: "☁️ ☀️", options: ["Green", "Blue", "Red"], correct: 1 },
    { id: 5, question: "Count the ducks!", image: "🦆 🦆", options: ["Two (2)", "One (1)", "Four (4)"], correct: 0 }
];

let currentQIndex = 0;
let answerCheckedInCurrentQuestion = false;

function startQuizFlow() {
    const startScreen = document.getElementById('quiz-start-screen');
    const quizContainer = document.getElementById('quiz-container-modal');
    if (startScreen) startScreen.classList.add('d-none');
    if (quizContainer) quizContainer.classList.remove('d-none');

    currentQIndex = 0;
    answerCheckedInCurrentQuestion = false;
    renderQuestion(currentQIndex, 'none', 'quiz-container-modal');
}

function renderQuestion(index, direction = 'none', containerId = 'quiz-container-modal') {
    const container = document.getElementById(containerId);
    if (!container) return;

    const q = questions[index];

    let visualHtml = '';
    if (q.image) {
        visualHtml = `<div class="display-1 mb-3 animate__animated animate__pulse animate__infinite">${q.image}</div>`;
    } else if (q.questionBigInfo) {
        visualHtml = `<div class="display-3 fw-bold text-primary mb-3">${q.questionBigInfo}</div>`;
    }

    const optionsHtml = q.options.map((opt, i) => {
        return `<button class="mcq-option" onclick="verifyAnswer(this, ${i}, ${q.correct})">${opt}</button>`;
    }).join('');

    const html = `
        <div class="row align-items-center animate__animated animate__fadeIn">
            <div class="col-md-5 text-center mb-3 mb-md-0">
                ${visualHtml}
                <h4 class="mt-2 text-dark fw-bold">${q.question}</h4>
            </div>
            <div class="col-md-7">
                <div id="quiz-options-wrapper">
                    ${optionsHtml}
                </div>
            </div>
        </div>
        <div class="mt-4 pt-3 border-top d-flex justify-content-between align-items-center">
             <button class="btn btn-outline-secondary rounded-pill px-3 fw-bold" onclick="prevQuestion('${containerId}')" ${index === 0 ? 'disabled' : ''}>
                 <i class="fas fa-chevron-left me-1"></i> Prev
             </button>
             <span class="badge bg-secondary rounded-pill px-3 py-2">Question ${index + 1} of ${questions.length}</span>
             <button id="next-q-btn" class="btn btn-primary rounded-pill px-4 fw-bold" onclick="nextQuestion('${containerId}')" disabled>
                 Next <i class="fas fa-chevron-right ms-1"></i>
             </button>
        </div>
    `;

    container.innerHTML = html;
}

function verifyAnswer(buttonElement, optionIndex, correctIndex) {
    if (answerCheckedInCurrentQuestion) return;

    const options = document.querySelectorAll('#quiz-options-wrapper .mcq-option');

    if (optionIndex === correctIndex) {
        buttonElement.classList.add('correct');
        answerCheckedInCurrentQuestion = true;

        options.forEach(opt => {
            opt.setAttribute('disabled', 'true');
            if (opt !== buttonElement) opt.style.opacity = '0.6';
        });

        // Rewards
        state.starsEarned += 5;
        state.tasksDone += 1;
        saveState();

        playSuccessSound();
        confettiEffect();

        const nextBtn = document.getElementById('next-q-btn');
        if (nextBtn) nextBtn.removeAttribute('disabled');
    } else {
        buttonElement.classList.add('wrong');
        buttonElement.setAttribute('disabled', 'true'); // Prevent clicking the wrong choice again
        playErrorSound();
    }
}

function nextQuestion(containerId) {
    if (currentQIndex < questions.length - 1) {
        currentQIndex++;
        answerCheckedInCurrentQuestion = false;
        renderQuestion(currentQIndex, 'next', containerId);
    } else {
        showQuizResults(containerId);
    }
}

function prevQuestion(containerId) {
    if (currentQIndex > 0) {
        currentQIndex--;
        answerCheckedInCurrentQuestion = true; 
        renderQuestion(currentQIndex, 'prev', containerId);
        
        // Allow passing in review mode
        const nextBtn = document.getElementById('next-q-btn');
        if (nextBtn) nextBtn.removeAttribute('disabled');
    }
}

function showQuizResults(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    state.learningTime += 5; // increment study time
    saveState();

    container.innerHTML = `
        <div class="text-center py-4 animate__animated animate__bounceIn">
            <div class="display-1 text-warning mb-3">🏆</div>
            <h2 class="fw-bold text-success">Quiz Completed!</h2>
            <p class="text-muted fs-5">Great job Explorer! You finished all the math questions.</p>
            <div class="card bg-light border-0 rounded-4 p-3 my-4 d-inline-block shadow-sm">
                <div class="d-flex align-items-center gap-4 text-start px-3">
                    <div>
                        <small class="text-muted d-block">Total Stars</small>
                        <strong class="fs-4 text-warning"><i class="fas fa-star me-1"></i> ${state.starsEarned}</strong>
                    </div>
                    <div class="border-start ps-4">
                        <small class="text-muted d-block">Tasks Done</small>
                        <strong class="fs-4 text-info"><i class="fas fa-check-circle me-1"></i> ${state.tasksDone}</strong>
                    </div>
                </div>
            </div>
            <div>
                <button class="btn btn-primary rounded-pill px-5 btn-lg fw-bold shadow-sm" data-bs-dismiss="modal">Back to Learning</button>
            </div>
        </div>
    `;
}

// --- Synthesized Sound Generators (Web Audio API) ---
function playSuccessSound() {
    try {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.type = 'sine';
        osc.frequency.setValueAtTime(523.25, ctx.currentTime); // C5
        osc.frequency.setValueAtTime(659.25, ctx.currentTime + 0.15); // E5

        gain.gain.setValueAtTime(0, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.3, ctx.currentTime + 0.05);
        gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.45);

        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + 0.45);
    } catch(e) {
        console.log("Ding!");
    }
}

function playErrorSound() {
    try {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(180, ctx.currentTime); // Low buzz
        osc.frequency.linearRampToValueAtTime(100, ctx.currentTime + 0.25);

        gain.gain.setValueAtTime(0, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.4, ctx.currentTime + 0.05);
        gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.25);

        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + 0.25);
    } catch(e) {
        console.log("Buzz!");
    }
}

// --- DOM Canvas Confetti Burst ---
function confettiEffect() {
    const colors = ['#FF70A6', '#70D6FF', '#FF9770', '#06D6A0', '#FFD166'];
    const container = document.body;
    for (let i = 0; i < 30; i++) {
        const confetti = document.createElement('div');
        confetti.style.position = 'fixed';
        confetti.style.width = Math.random() * 8 + 6 + 'px';
        confetti.style.height = Math.random() * 8 + 6 + 'px';
        confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        confetti.style.borderRadius = '50%';
        confetti.style.left = '50%';
        confetti.style.top = '40%';
        confetti.style.zIndex = '9999';
        confetti.style.pointerEvents = 'none';

        const angle = Math.random() * Math.PI * 2;
        const velocity = Math.random() * 8 + 4;
        const vx = Math.cos(angle) * velocity;
        const vy = Math.sin(angle) * velocity - 3;

        container.appendChild(confetti);

        let x = window.innerWidth / 2;
        let y = window.innerHeight * 0.4;
        let t = 0;

        const interval = setInterval(() => {
            x += vx;
            y += vy + t * 0.2; // Gravity
            t++;

            confetti.style.left = x + 'px';
            confetti.style.top = y + 'px';
            confetti.style.opacity = (1 - t / 40).toString();

            if (t > 40) {
                clearInterval(interval);
                confetti.remove();
            }
        }, 20);
    }
}
