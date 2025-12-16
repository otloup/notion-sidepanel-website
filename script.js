// Simple SPA Router and Navigation
class NotionTaskTrackerApp {
    constructor() {
        this.currentPage = 'home';
        this.init();
    }

    init() {
        this.setupNavigation();
        this.setupInstallButton();
        this.loadPageFromHash();
    }

    setupNavigation() {
        // Handle navigation link clicks
        const navLinks = document.querySelectorAll('.nav-link, .footer-links a[data-page]');
        navLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const page = link.getAttribute('data-page');
                if (page) {
                    this.navigateToPage(page);
                }
            });
        });

        // Handle browser back/forward buttons
        window.addEventListener('hashchange', () => {
            this.loadPageFromHash();
        });
    }

    setupInstallButton() {
        const installButton = document.getElementById('installExtension');
        if (installButton) {
            installButton.addEventListener('click', () => {
                this.handleInstallClick();
            });
        }
    }

    navigateToPage(page) {
        // Update active navigation
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('data-page') === page) {
                link.classList.add('active');
            }
        });

        // Hide all pages
        document.querySelectorAll('.page').forEach(pageElement => {
            pageElement.classList.remove('active');
        });

        // Show selected page
        const targetPage = document.getElementById(page);
        if (targetPage) {
            targetPage.classList.add('active');
            this.currentPage = page;
        }

        // Update URL hash
        window.location.hash = page;

        // Scroll to top
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    loadPageFromHash() {
        const hash = window.location.hash.slice(1) || 'home';
        const validPages = ['home', 'privacy', 'terms'];
        
        if (validPages.includes(hash)) {
            this.navigateToPage(hash);
        } else {
            this.navigateToPage('home');
        }
    }

    handleInstallClick() {
        // For now, we'll show a modal with instructions
        this.showInstallModal();
    }

    showInstallModal() {
        // Create modal overlay
        const modalOverlay = document.createElement('div');
        modalOverlay.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.5);
            display: flex;
            justify-content: center;
            align-items: center;
            z-index: 1000;
        `;

        // Create modal content
        const modalContent = document.createElement('div');
        modalContent.style.cssText = `
            background: white;
            padding: 2rem;
            border-radius: 12px;
            max-width: 500px;
            width: 90%;
            text-align: center;
            box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1);
        `;

        modalContent.innerHTML = `
            <h3 style="margin-bottom: 1rem; color: #333;">🚧 Extension Coming Soon!</h3>
            <p style="margin-bottom: 1.5rem; color: #666; line-height: 1.6;">
                The Notion Task Tracker Chrome extension is currently under development. 
                You'll be able to install it from the Chrome Web Store once it's ready.
            </p>
            <p style="margin-bottom: 1.5rem; color: #666; line-height: 1.6;">
                <strong>Features to expect:</strong><br>
                • Direct Notion database integration<br>
                • Task creation and management<br>
                • Real-time synchronization<br>
                • Privacy-focused design
            </p>
            <button id="closeModal" style="
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                color: white;
                border: none;
                padding: 0.75rem 1.5rem;
                border-radius: 6px;
                cursor: pointer;
                font-weight: 600;
            ">
                Got it!
            </button>
        `;

        modalOverlay.appendChild(modalContent);
        document.body.appendChild(modalOverlay);

        // Close modal when clicking outside or on close button
        modalOverlay.addEventListener('click', (e) => {
            if (e.target === modalOverlay || e.target.id === 'closeModal') {
                document.body.removeChild(modalOverlay);
            }
        });

        // Close modal with Escape key
        const handleEscape = (e) => {
            if (e.key === 'Escape') {
                document.body.removeChild(modalOverlay);
                document.removeEventListener('keydown', handleEscape);
            }
        };
        document.addEventListener('keydown', handleEscape);
    }

    // Utility function to check if running as extension
    static isChromeExtension() {
        return typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.id;
    }

    // Future: Notion API integration helper
    static async connectToNotion(apiToken, databaseId) {
        try {
            const response = await fetch(`https://api.notion.com/v1/databases/${databaseId}/query`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${apiToken}`,
                    'Content-Type': 'application/json',
                    'Notion-Version': '2022-06-28'
                },
                body: JSON.stringify({
                    page_size: 100
                })
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            return await response.json();
        } catch (error) {
            console.error('Error connecting to Notion:', error);
            throw error;
        }
    }

    // Future: Task management functions
    static async createTask(apiToken, databaseId, taskData) {
        try {
            const response = await fetch('https://api.notion.com/v1/pages', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${apiToken}`,
                    'Content-Type': 'application/json',
                    'Notion-Version': '2022-06-28'
                },
                body: JSON.stringify({
                    parent: {
                        database_id: databaseId
                    },
                    properties: taskData
                })
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            return await response.json();
        } catch (error) {
            console.error('Error creating task:', error);
            throw error;
        }
    }

    static async updateTask(apiToken, pageId, taskData) {
        try {
            const response = await fetch(`https://api.notion.com/v1/pages/${pageId}`, {
                method: 'PATCH',
                headers: {
                    'Authorization': `Bearer ${apiToken}`,
                    'Content-Type': 'application/json',
                    'Notion-Version': '2022-06-28'
                },
                body: JSON.stringify({
                    properties: taskData
                })
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            return await response.json();
        } catch (error) {
            console.error('Error updating task:', error);
            throw error;
        }
    }
}

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new NotionTaskTrackerApp();
});

// Add some smooth scrolling behavior
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const href = this.getAttribute('href');
        if (href !== '#' && !this.hasAttribute('data-page')) {
            e.preventDefault();
            const target = document.querySelector(href);
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        }
    });
});

// Add parallax effect to hero section (subtle)
window.addEventListener('scroll', () => {
    const scrolled = window.pageYOffset;
    const hero = document.querySelector('.hero');
    if (hero && scrolled < 600) {
        hero.style.transform = `translateY(${scrolled * 0.1}px)`;
    }
});