const canvas = document.getElementById('particle-canvas');
const ctx = canvas.getContext('2d');

let particlesArray;

// Set canvas size
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

// Handle resize
window.addEventListener('resize', () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    init();
});

// Mouse interaction
const mouse = {
    x: null,
    y: null,
    radius: (canvas.height / 80) * (canvas.width / 80)
}

window.addEventListener('mousemove', (event) => {
    mouse.x = event.x;
    mouse.y = event.y;
});

window.addEventListener('mouseout', () => {
    mouse.x = undefined;
    mouse.y = undefined;
});

// Particle class
class Particle {
    constructor(x, y, directionX, directionY, size, color) {
        this.x = x;
        this.y = y;
        this.directionX = directionX;
        this.directionY = directionY;
        this.size = size;
        this.color = color;
    }

    // Method to draw individual particle
    draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2, false);
        ctx.fillStyle = this.color;
        ctx.fill();
    }

    // Check particle position, check mouse position, move the particle, draw the particle
    update() {
        // Check if particle is still within canvas
        if (this.x > canvas.width || this.x < 0) {
            this.directionX = -this.directionX;
        }
        if (this.y > canvas.height || this.y < 0) {
            this.directionY = -this.directionY;
        }

        // Move particle
        this.x += this.directionX;
        this.y += this.directionY;

        // Draw particle
        this.draw();
    }
}

// Create particle array
function init() {
    particlesArray = [];
    let numberOfParticles = (canvas.height * canvas.width) / 9000;
    for (let i = 0; i < numberOfParticles; i++) {
        let size = (Math.random() * 3) + 1;
        let x = (Math.random() * ((innerWidth - size * 2) - (size * 2)) + size * 2);
        let y = (Math.random() * ((innerHeight - size * 2) - (size * 2)) + size * 2);
        // Slower speed: reduced from 2 to 0.4
        let directionX = (Math.random() * 0.4) - 0.2;
        let directionY = (Math.random() * 0.4) - 0.2;
        let color = '#ffcc00';

        particlesArray.push(new Particle(x, y, directionX, directionY, size, color));
    }
}

// Animation loop
function animate() {
    requestAnimationFrame(animate);
    ctx.clearRect(0, 0, innerWidth, innerHeight);

    for (let i = 0; i < particlesArray.length; i++) {
        particlesArray[i].update();
    }
    connect();
}

// Check if particles are close enough to draw line
function connect() {
    let opacityValue = 1;
    for (let a = 0; a < particlesArray.length; a++) {
        // Connect to other particles
        for (let b = a; b < particlesArray.length; b++) {
            let distance = ((particlesArray[a].x - particlesArray[b].x) * (particlesArray[a].x - particlesArray[b].x))
                + ((particlesArray[a].y - particlesArray[b].y) * (particlesArray[a].y - particlesArray[b].y));
            if (distance < (canvas.width / 7) * (canvas.height / 7)) {
                opacityValue = 1 - (distance / 20000);
                ctx.strokeStyle = 'rgba(255, 204, 0,' + opacityValue + ')';
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.moveTo(particlesArray[a].x, particlesArray[a].y);
                ctx.lineTo(particlesArray[b].x, particlesArray[b].y);
                ctx.stroke();
            }
        }

        // Connect to mouse
        if (mouse.x && mouse.y) {
            let mouseDistance = ((particlesArray[a].x - mouse.x) * (particlesArray[a].x - mouse.x))
                + ((particlesArray[a].y - mouse.y) * (particlesArray[a].y - mouse.y));

            if (mouseDistance < (canvas.width / 7) * (canvas.height / 7)) {
                opacityValue = 1 - (mouseDistance / 20000);
                ctx.strokeStyle = 'rgba(255, 204, 0,' + opacityValue + ')';
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.moveTo(particlesArray[a].x, particlesArray[a].y);
                ctx.lineTo(mouse.x, mouse.y);
                ctx.stroke();
            }
        }
    }
}

init();
animate();

// Tab Switching Logic & 3D Tilt
document.addEventListener('DOMContentLoaded', () => {
    const navLinks = document.querySelectorAll('.nav-link');
    const tabContents = document.querySelectorAll('.tab-content');

    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();

            // Auth Guard
            const targetId = link.getAttribute('data-tab');

            if ((targetId === 'files' || targetId === 'databases') && !isLoggedIn) {
                showLoginModal(targetId);
                return;
            }

            // Remove active class from all links and contents
            navLinks.forEach(l => l.classList.remove('active'));
            tabContents.forEach(c => c.classList.remove('active'));

            // Add active class to clicked link
            link.classList.add('active');

            // Show target content
            document.getElementById(targetId).classList.add('active');
        });
    });

    // Auth & System Logic
    let isLoggedIn = false;
    const loginModal = document.getElementById('login-modal');
    const loginBtn = document.getElementById('login-btn');
    const usernameInput = document.getElementById('username');
    const passwordInput = document.getElementById('password');
    const loginError = document.getElementById('login-error');
    let pendingTab = null;

    function showLoginModal(targetTab) {
        pendingTab = targetTab;
        loginModal.classList.add('active');
        loginError.textContent = '';
        usernameInput.value = '';
        passwordInput.value = '';
    }

    loginBtn.addEventListener('click', () => {
        const user = usernameInput.value;
        const pass = passwordInput.value;

        if (user === 'MrLucid' && pass === '100085') {
            isLoggedIn = true;
            loginModal.classList.remove('active');

            // Activate pending tab
            if (pendingTab) {
                document.querySelector(`.nav-link[data-tab="${pendingTab}"]`).click();
            }
        } else {
            loginError.textContent = 'ACCESS DENIED: Invalid Credentials';
            loginModal.classList.add('shake');
            setTimeout(() => loginModal.classList.remove('shake'), 500);
        }
    });

    // Close modal on outside click
    window.addEventListener('click', (e) => {
        if (e.target === loginModal) {
            loginModal.classList.remove('active');
        }
    });

    // File System Logic
    const uploadBtn = document.getElementById('upload-btn');
    const fileList = document.getElementById('file-list');
    const FILE_STORAGE_BASE_PATH = 'Files/';

    // Helper to create file item with download button
    function createFileItem(name, size) {
        const item = document.createElement('div');
        item.className = 'file-item';
        item.innerHTML = `
            <div class="file-info">
                <span class="file-name">${name}</span>
                <span class="file-size">${size}</span>
            </div>
            <button class="download-btn" title="Download">⬇</button>
        `;

        // Add download functionality
        const btn = item.querySelector('.download-btn');
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            // Create a temporary link to trigger download
            const link = document.createElement('a');
            link.href = FILE_STORAGE_BASE_PATH + name;
            link.download = name;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        });

        return item;
    }

    // Function to fetch the file list and populate the UI
    async function loadFiles() {
        try {
            const response = await fetch(FILE_STORAGE_BASE_PATH + 'file_manifest.json');
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const files = await response.json();

            fileList.innerHTML = ''; // Clear the list

            files.forEach(file => {
                const fileItem = createFileItem(file.name, file.size);
                fileList.appendChild(fileItem);
            });

        } catch (error) {
            console.error('Could not load file manifest:', error);
            fileList.innerHTML = `<div style="color: #ef4444; padding: 1rem;">
                Error loading files. Ensure 'Files/file_manifest.json' exists.
            </div>`;
        }
    }

    // Call loadFiles when the page loads
    loadFiles();

    if (uploadBtn) {
        uploadBtn.addEventListener('click', () => {
            // --- SIMULATION ADJUSTMENT ---
            alert("This is a static site. To upload a file, please add it to the 'Files/' folder in Git and update 'Files/file_manifest.json' manually.");
        });
    }

    // Database Logic
    const createDbBtn = document.getElementById('create-db-btn');
    const dbList = document.getElementById('db-list');
    const dbModal = document.getElementById('db-modal');
    const dbModalTitle = document.getElementById('db-modal-title');
    const dbTableBody = document.getElementById('db-table-body');
    const closeDbBtn = document.getElementById('close-db-btn');

    function openDatabase(name) {
        dbModalTitle.textContent = `Viewing: ${name}`;
        dbTableBody.innerHTML = ''; // Clear previous data

        // Generate Mock Data
        const rowCount = Math.floor(Math.random() * 5) + 3;
        for (let i = 0; i < rowCount; i++) {
            const id = Math.floor(Math.random() * 9000) + 1000;
            const data = "0x" + Math.floor(Math.random() * 16777215).toString(16).toUpperCase();
            const time = new Date().toLocaleTimeString();

            const row = document.createElement('tr');
            row.innerHTML = `<td>#${id}</td><td>${data}</td><td>${time}</td>`;
            dbTableBody.appendChild(row);
        }

        dbModal.classList.add('active');
    }

    // Initialize existing DB click
    const existingDb = document.querySelector('.db-item');
    if (existingDb) {
        existingDb.addEventListener('click', () => {
            const name = existingDb.querySelector('.db-name').textContent;
            openDatabase(name);
        });
    }

    if (createDbBtn) {
        createDbBtn.addEventListener('click', () => {
            const dbName = prompt("Enter new database name:");
            if (dbName) {
                const item = document.createElement('div');
                item.className = 'db-item';
                item.innerHTML = `
                    <span class="db-name">${dbName}</span>
                    <span class="db-status online">ONLINE</span>
                `;
                item.addEventListener('click', () => openDatabase(dbName));
                dbList.prepend(item);
                alert(`Database created at /Database/${dbName}`);
            }
        });
    }

    // Close DB Modal
    if (closeDbBtn) {
        closeDbBtn.addEventListener('click', () => {
            dbModal.classList.remove('active');
        });
    }

    // Close DB modal on outside click
    window.addEventListener('click', (e) => {
        if (e.target === dbModal) {
            dbModal.classList.remove('active');
        }
    });

    // 3D Tilt Effect - REMOVED per user request
    // The card will now remain static.
});
