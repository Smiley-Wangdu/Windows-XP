/**
 * WINDOWS XP PORTFOLIO - INTERACTIVE LOGIC
 * Author: Rijan Maharjan
 * Description: Simulates Windows XP interface functionality including
 *              window management, taskbar integration, and desktop interactions.
 */

// ==========================================
// GLOBAL STATE MANAGEMENT
// ==========================================
const State = {
    windows: {},           // Tracks open windows by ID
    zIndexCounter: 100,    // Ensures active windows stay on top
    isStartMenuOpen: false,
    selectedDesktopIcon: null,
    draggedWindow: null,
    dragOffset: { x: 0, y: 0 }
};

// ==========================================
// INITIALIZATION
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
    initializeClock();
    setupGlobalEventListeners();
    
    // Auto-open My Computer to demonstrate functionality
    // setTimeout(() => {
    //     openWindow('my-computer');
    // }, 800);
});

// ==========================================
// CLOCK FUNCTIONALITY
// ==========================================
function initializeClock() {
    updateClock();
    setInterval(updateClock, 1000);
}

function updateClock() {
    const now = new Date();
    let hours = now.getHours();
    const ampm = hours >= 12 ? 'PM' : 'AM';
    
    // Convert to 12-hour format
    hours = hours % 12;
    hours = hours ? hours : 12;
    
    const minutes = now.getMinutes().toString().padStart(2, '0');
    const timeString = `${hours}:${minutes} ${ampm}`;
    
    document.getElementById('clock').textContent = timeString;
}

// ==========================================
// DESKTOP ICON MANAGEMENT
// ==========================================
/**
 * Selects a desktop icon (single click)
 * @param {HTMLElement} element - The icon element clicked
 */
function selectIcon(element) {
    // Deselect previous icon
    if (State.selectedDesktopIcon) {
        State.selectedDesktopIcon.classList.remove('selected');
    }
    
    // Select new icon
    State.selectedDesktopIcon = element;
    element.classList.add('selected');
}

/**
 * Deselects all desktop icons when clicking empty desktop space
 * @param {Event} event - Click event
 */
function deselectIcons(event) {
    if (event.target.id === 'desktop') {
        if (State.selectedDesktopIcon) {
            State.selectedDesktopIcon.classList.remove('selected');
            State.selectedDesktopIcon = null;
        }
        closeStartMenu();
    }
}

// ==========================================
// WINDOW MANAGEMENT SYSTEM
// ==========================================
/**
 * Opens or restores a window
 * @param {string} windowId - Unique identifier for the window (e.g., 'my-computer')
 */
function openWindow(windowId) {
    const windowEl = document.getElementById(`win-${windowId}`);
    if (!windowEl) {
        console.error(`Window ${windowId} not found`);
        return;
    }

    // If window already open, just focus it
    if (State.windows[windowId]) {
        if (windowEl.style.display === 'none') {
            // Was minimized, restore it
            restoreWindow(windowId);
        } else {
            // Already visible, just focus
            focusWindow(windowId);
        }
        return;
    }

    // Initialize new window
    windowEl.style.display = 'flex';
    windowEl.style.zIndex = ++State.zIndexCounter;
    
    // Position with cascade effect based on number of open windows
    const openCount = Object.keys(State.windows).length;
    windowEl.style.left = `${50 + (openCount * 30)}px`;
    windowEl.style.top = `${50 + (openCount * 30)}px`;
    
    // Make visible and track
    windowEl.classList.add('active-focus');
    State.windows[windowId] = {
        element: windowEl,
        minimized: false
    };

    // Add to taskbar
    addTaskbarItem(windowId);
    focusWindow(windowId);
    
    // Close start menu if open
    closeStartMenu();
}

/**
 * Closes a window completely
 * @param {string} windowId - Window to close
 */
function closeWindow(windowId) {
    const windowEl = document.getElementById(`win-${windowId}`);
    if (!windowEl) return;

    windowEl.style.display = 'none';
    windowEl.classList.remove('active-focus');
    
    delete State.windows[windowId];
    removeTaskbarItem(windowId);
}

/**
 * Minimizes window to taskbar
 * @param {string} windowId - Window to minimize
 */
function minimizeWindow(windowId) {
    const windowEl = document.getElementById(`win-${windowId}`);
    if (!windowEl) return;

    windowEl.style.display = 'none';
    State.windows[windowId].minimized = true;
    
    // Update taskbar appearance
    const taskItem = document.getElementById(`task-${windowId}`);
    if (taskItem) {
        taskItem.classList.remove('active');
    }
}

/**
 * Restores minimized window
 * @param {string} windowId - Window to restore
 */
function restoreWindow(windowId) {
    const windowEl = document.getElementById(`win-${windowId}`);
    if (!windowEl) return;

    windowEl.style.display = 'flex';
    State.windows[windowId].minimized = false;
    focusWindow(windowId);
}

/**
 * Brings window to front and sets active state
 * @param {string} windowId - Window to focus
 */
function focusWindow(windowId) {
    const windowEl = document.getElementById(`win-${windowId}`);
    if (!windowEl || State.windows[windowId]?.minimized) return;

    // Update z-index to bring to front
    windowEl.style.zIndex = ++State.zIndexCounter;
    
    // Update visual states
    document.querySelectorAll('.xp-window').forEach(w => {
        w.classList.remove('active-focus');
    });
    windowEl.classList.add('active-focus');
    
    // Update taskbar
    document.querySelectorAll('.task-item').forEach(t => t.classList.remove('active'));
    const taskItem = document.getElementById(`task-${windowId}`);
    if (taskItem) taskItem.classList.add('active');
}

// ==========================================
// PROJECT LINK HANDLING - NEW FUNCTION
// ==========================================
/**
 * Opens a project in a new tab
 * @param {string} url - The URL of the project to open
 */
function openProject(url) {
    window.open(url, '_blank');
}

// ==========================================
// TASKBAR MANAGEMENT
// ==========================================
/**
 * Adds a button to the taskbar for an open window
 * @param {string} windowId - Window identifier
 */
function addTaskbarItem(windowId) {
    const windowEl = document.getElementById(`win-${windowId}`);
    const title = windowEl.getAttribute('data-title');
    const icon = windowEl.getAttribute('data-icon');
    
    const taskItem = document.createElement('div');
    taskItem.className = 'task-item active';
    taskItem.id = `task-${windowId}`;
    taskItem.innerHTML = `
        <span aria-hidden="true">${icon}</span>
        <span class="task-label">${title}</span>
    `;
    
    // Click handler toggles between focus and minimize
    taskItem.addEventListener('click', () => toggleWindowState(windowId));
    
    document.getElementById('task-items').appendChild(taskItem);
}

/**
 * Removes taskbar button when window closes
 * @param {string} windowId - Window identifier
 */
function removeTaskbarItem(windowId) {
    const taskItem = document.getElementById(`task-${windowId}`);
    if (taskItem) taskItem.remove();
}

/**
 * Toggles window between focused and minimized state
 * @param {string} windowId - Window to toggle
 */
function toggleWindowState(windowId) {
    const windowData = State.windows[windowId];
    if (!windowData) return;
    
    if (windowData.minimized || !document.getElementById(`win-${windowId}`).classList.contains('active-focus')) {
        restoreWindow(windowId);
    } else {
        minimizeWindow(windowId);
    }
}

// ==========================================
// WINDOW DRAGGING FUNCTIONALITY
// ==========================================
/**
 * Initiates window drag operation
 * @param {MouseEvent} event - Mousedown event
 * @param {string} windowId - Window to drag
 */
function startDrag(event, windowId) {
    // Don't drag if clicking control buttons
    if (event.target.closest('.window-controls')) return;
    
    const windowEl = document.getElementById(windowId);
    State.draggedWindow = windowEl;
    
    // Calculate offset from mouse to window top-left
    State.dragOffset.x = event.clientX - windowEl.offsetLeft;
    State.dragOffset.y = event.clientY - windowEl.offsetTop;
    
    // Bring to front immediately
    focusWindow(windowId.replace('win-', ''));
}

// Global mouse move handler for dragging
document.addEventListener('mousemove', (event) => {
    if (!State.draggedWindow) return;
    
    event.preventDefault();
    State.draggedWindow.style.left = `${event.clientX - State.dragOffset.x}px`;
    State.draggedWindow.style.top = `${event.clientY - State.dragOffset.y}px`;
});

// Global mouse up handler to stop dragging
document.addEventListener('mouseup', () => {
    State.draggedWindow = null;
});

// ==========================================
// START MENU FUNCTIONALITY
// ==========================================
function toggleStartMenu() {
    const startMenu = document.getElementById('start-menu');
    const startBtn = document.getElementById('start-btn');
    
    State.isStartMenuOpen = !State.isStartMenuOpen;
    
    if (State.isStartMenuOpen) {
        startMenu.classList.add('open');
        startBtn.setAttribute('aria-expanded', 'true');
        startMenu.setAttribute('aria-expanded', 'true');
    } else {
        closeStartMenu();
    }
}

function closeStartMenu() {
    const startMenu = document.getElementById('start-menu');
    const startBtn = document.getElementById('start-btn');
    
    State.isStartMenuOpen = false;
    startMenu.classList.remove('open');
    startBtn.setAttribute('aria-expanded', 'false');
    startMenu.setAttribute('aria-expanded', 'false');
}

/**
 * Opens a program from the start menu
 * @param {string} windowId - Program to open
 */
function openFromStart(windowId) {
    openWindow(windowId);
    closeStartMenu();
}

// ==========================================
// FILE SELECTION WITHIN WINDOWS
// ==========================================
/**
 * Selects a file item inside an explorer window
 * @param {Event} event - Click event
 * @param {HTMLElement} element - File element clicked
 */
function selectFile(event, element) {
    event.stopPropagation();
    
    // Deselect siblings
    const parent = element.parentElement;
    parent.querySelectorAll('.file-item').forEach(item => {
        item.classList.remove('selected');
    });
    
    element.classList.add('selected');
}

/**
 * Deselects files when clicking empty space in explorer
 * @param {Event} event - Click event
 */
function deselectFiles(event) {
    if (event.target.classList.contains('explorer-main') || 
        event.target.classList.contains('file-grid')) {
        event.currentTarget.querySelectorAll('.file-item').forEach(item => {
            item.classList.remove('selected');
        });
    }
}

// ==========================================
// CONTACT FORM HANDLING
// ==========================================
function sendMessage() {
    const from = document.getElementById('sender-email').value;
    const subject = document.getElementById('message-subject').value;
    const message = document.getElementById('message-body').value;
    
    // Basic validation
    if (!from || !subject || !message) {
        alert('Please fill in all fields.\n\nAll fields are required to send your message.');
        return;
    }
    
    // Simulate sending (in production, this would connect to a backend)
    alert(`Message sent successfully!\n\nTo: rizjanmaharjan@gmail.com\nFrom: ${from}\nSubject: ${subject}\n\nThank you for your message. I will get back to you soon.`);
    
    closeWindow('contact');
    
    // Clear form
    document.getElementById('sender-email').value = '';
    document.getElementById('message-subject').value = '';
    document.getElementById('message-body').value = '';
}

// ==========================================
// SYSTEM UTILITIES (Start Menu Extras)
// ==========================================
function openHelp() {
    alert('Windows XP Portfolio Help\n\n' +
          'This portfolio is designed to look and function like Windows XP.\n\n' +
          'Available Programs:\n' +
          '• My Computer - System information and desktop view\n' +
          '• My Projects - Portfolio project showcase\n' +
          '• Resume.txt - CV in Notepad format\n' +
          '• Contact.exe - Send me a message\n\n' +
          'Tips:\n' +
          '- Double-click icons to open programs\n' +
          '- Drag windows by their title bars\n' +
          '- Use the taskbar to switch between windows');
    closeStartMenu();
}

function openSearch() {
    const term = prompt('What would you like to search for?\n\nTry: React, JavaScript, Projects, or Resume');
    if (term && term.trim()) {
        const results = ['React', 'JavaScript', 'Projects', 'Resume'].filter(
            item => item.toLowerCase().includes(term.toLowerCase())
        );
        
        if (results.length > 0) {
            alert(`Search results for "${term}":\n\n${results.join('\n')}\n\n${results.length} item(s) found.`);
        } else {
            alert(`No results found for "${term}".\n\nTry searching for: React, JavaScript, Projects, or Resume`);
        }
    }
    closeStartMenu();
}

function openRun() {
    const cmd = prompt('Type the name of a program, folder, document, or Internet resource, and Windows will open it for you.\n\nExamples: cmd, notepad, calc, github');
    
    if (!cmd) return;
    
    const command = cmd.toLowerCase().trim();
    
    switch(command) {
        case 'github':
            window.open('https://github.com', '_blank');
            break;
        case 'cmd':
        case 'command':
            alert('Microsoft Windows XP [Version 5.1.2600]\n(C) Copyright 1985-2001 Microsoft Corp.\n\nC:\\Documents and Settings\\Rijan> dir\n\n Directory of C:\\Documents and Settings\\Rijan\n\n02/20/2024  09:30 AM    <DIR>          .\n02/20/2024  09:30 AM    <DIR>          ..\n02/20/2024  09:30 AM               482 skills.txt\n02/20/2024  09:30 AM             1,024 resume.doc\n               2 File(s)          1,506 bytes\n               2 Dir(s)  41,234,567,890 bytes free');
            break;
        case 'notepad':
            openWindow('resume');
            break;
        case 'calc':
        case 'calculator':
            alert('Calculator\n\nComputer Science Graduate\nExpected Salary: Competitive\nLocation: Kathmandu, Nepal\n\nClick Contact.exe to negotiate! 😊');
            break;
        default:
            alert(`Windows cannot find '${cmd}'. Make sure you typed the name correctly, and then try again.`);
    }
    closeStartMenu();
}

function showSystemInfo() {
    alert('System Properties\n\n' +
          'OS: Windows XP Professional SP3 (Simulated)\n' +
          'Registered to: Rijan Maharjan\n' +
          'Computer: Desktop\n' +
          'Memory: 4.00 GB RAM\n' +
          'Processor: Fresh CS Graduate\n' +
          'Status: Available for hire immediately');
}

// ==========================================
// SHUTDOWN / LOGOFF FUNCTIONS
// ==========================================
function logOff() {
    if (confirm('Are you sure you want to log off?\n\nWindows will close all programs and prepare your settings.')) {
        document.body.innerHTML = `
            <div style="background: #003399; color: white; height: 100vh; display: flex; flex-direction: column; align-items: center; justify-content: center; font-family: Tahoma;">
                <div style="font-size: 16px; margin-bottom: 20px;">Saving your settings...</div>
                <div style="font-size: 20px; font-weight: bold;">Rijan Maharjan</div>
                <div style="margin-top: 20px; font-size: 12px;">Logging off...</div>
            </div>
        `;
        setTimeout(() => location.reload(), 2500);
    }
    closeStartMenu();
}

function turnOff() {
    if (confirm('Turn off computer?\n\nIf you have open programs, you might lose work.')) {
        document.body.innerHTML = `
            <div style="background: black; color: white; height: 100vh; display: flex; flex-direction: column; align-items: center; justify-content: center; font-family: Tahoma;">
                <div style="font-size: 14px; margin-bottom: 30px; color: #999;">Saving your settings...</div>
                <div style="font-size: 20px; font-weight: bold; margin-bottom: 10px;">Rijan Maharjan</div>
                <div style="font-size: 12px; margin-bottom: 50px; color: #666;">Thank you for visiting my portfolio!</div>
                <div style="font-size: 18px;">It is now safe to turn off your computer.</div>
            </div>
        `;
    }
    closeStartMenu();
}

// ==========================================
// GLOBAL EVENT LISTENERS
// ==========================================
function setupGlobalEventListeners() {
    // Click outside start menu to close it
    document.addEventListener('click', (event) => {
        const startMenu = document.getElementById('start-menu');
        const startBtn = document.getElementById('start-btn');
        
        if (!startMenu.contains(event.target) && !startBtn.contains(event.target) && State.isStartMenuOpen) {
            closeStartMenu();
        }
    });

    // Keyboard shortcuts
    document.addEventListener('keydown', (event) => {
        // ESC closes start menu
        if (event.key === 'Escape' && State.isStartMenuOpen) {
            closeStartMenu();
        }
    });
}

// ==========================================
// MAXIMIZE WINDOW FUNCTIONALITY
// ==========================================
/**
 * Toggles window between normal and maximized state
 * @param {string} windowId - Window to maximize/restore
 */
function maximizeWindow(windowId) {
    const windowEl = document.getElementById(`win-${windowId}`);
    if (!windowEl) return;

    // Check if window is already maximized
    if (windowEl.classList.contains('maximized')) {
        // Restore to previous position and size
        windowEl.style.width = windowEl.dataset.prevWidth || '';
        windowEl.style.height = windowEl.dataset.prevHeight || '';
        windowEl.style.top = windowEl.dataset.prevTop || '';
        windowEl.style.left = windowEl.dataset.prevLeft || '';
        windowEl.classList.remove('maximized');
    } else {
        // Save current position and size before maximizing
        windowEl.dataset.prevWidth = windowEl.style.width;
        windowEl.dataset.prevHeight = windowEl.style.height;
        windowEl.dataset.prevTop = windowEl.style.top;
        windowEl.dataset.prevLeft = windowEl.style.left;
        
        // Maximize to fill desktop (minus taskbar)
        windowEl.style.width = '100%';
        windowEl.style.height = 'calc(100% - 30px)';
        windowEl.style.top = '0';
        windowEl.style.left = '0';
        windowEl.classList.add('maximized');
    }
    
    focusWindow(windowId);
}