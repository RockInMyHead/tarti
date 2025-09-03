// Mobile Navigation Toggle
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM loaded, initializing navigation');

    const navToggle = document.querySelector('.nav-toggle');
    const navMenu = document.querySelector('.nav-menu');

    console.log('Navigation elements found:', { navToggle, navMenu });

    if (navToggle) {
        navToggle.addEventListener('click', function() {
            console.log('Mobile menu toggle clicked');
            navMenu.classList.toggle('active');
            navToggle.classList.toggle('active');
            console.log('Menu classes after toggle:', navMenu.className);
        });
    }

    // Close mobile menu when clicking on a link
    const navLinks = document.querySelectorAll('.nav-menu a');
    console.log('Found navigation links:', navLinks.length);

    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            console.log('Navigation link clicked, closing mobile menu');
            navMenu.classList.remove('active');
            navToggle.classList.remove('active');
        });
    });
});

// Smooth scrolling for navigation links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const href = this.getAttribute('href');
        console.log('Navigation link clicked:', href);

        const target = document.querySelector(href);
        console.log('Target element:', target);

        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
            console.log('Scrolling to:', href);
        } else {
            console.error('Target element not found for:', href);
        }
    });
});

// Header background on scroll
window.addEventListener('scroll', function() {
    const header = document.querySelector('.header');
    if (window.scrollY > 100) {
        header.style.background = 'rgba(245, 245, 240, 0.98)';
        header.style.boxShadow = '0 2px 20px rgba(0, 0, 0, 0.1)';
    } else {
        header.style.background = 'rgba(245, 245, 240, 0.95)';
        header.style.boxShadow = 'none';
    }
});

// Intersection Observer for animations
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver(function(entries) {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

// Observe elements for animation
document.addEventListener('DOMContentLoaded', function() {
    const animatedElements = document.querySelectorAll('.team-member, .service-card, .portfolio-item, .timeline-item');
    
    animatedElements.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(el);
    });
});

// ElevenLabs Widget Initialization
document.addEventListener('DOMContentLoaded', function() {
    console.log('Initializing ElevenLabs widget...');

    // Wait for ElevenLabs script to load
    function initElevenLabsWidget() {
        const container = document.getElementById('elevenlabs-widget-container');
        console.log('ElevenLabs container found:', container);

        if (container) {
            // Remove any existing widgets first
            const existingWidgets = container.querySelectorAll('elevenlabs-convai');
            existingWidgets.forEach(widget => widget.remove());

            console.log('Creating ElevenLabs widget element...');
            const widgetElement = document.createElement('elevenlabs-convai');
            widgetElement.setAttribute('agent-id', 'agent_1901k224ss7jfkatyv353hwd1cmb');
            widgetElement.style.width = '100%';
            widgetElement.style.height = '100%';
            widgetElement.style.borderRadius = '15px';
            widgetElement.style.display = 'block';

            container.appendChild(widgetElement);
            console.log('ElevenLabs widget element created and added to container');
        } else {
            console.warn('ElevenLabs container not found');
        }
    }

    // Alternative initialization method
    function alternativeInit() {
        console.log('Trying alternative ElevenLabs initialization...');
        const container = document.getElementById('elevenlabs-widget-container');
        if (container && !container.querySelector('elevenlabs-convai')) {
            const widgetHtml = '<elevenlabs-convai agent-id="agent_1901k224ss7jfkatyv353hwd1cmb" style="width: 100%; height: 100%; border-radius: 15px;"></elevenlabs-convai>';
            container.innerHTML = widgetHtml;
            console.log('ElevenLabs widget added via innerHTML');
        }
    }

    // Check if ElevenLabs script is already loaded
    if (window.ElevenLabsConvai || document.querySelector('script[src*="elevenlabs"]')) {
        console.log('ElevenLabs script detected, initializing...');
        setTimeout(initElevenLabsWidget, 1500);
        setTimeout(alternativeInit, 3000); // Backup method
    } else {
        console.log('Waiting for ElevenLabs script to load...');
        // Wait for the script to load
        const checkElevenLabs = setInterval(() => {
            if (window.ElevenLabsConvai || document.querySelector('script[src*="elevenlabs"]')) {
                clearInterval(checkElevenLabs);
                console.log('ElevenLabs script loaded, initializing...');
                setTimeout(initElevenLabsWidget, 1500);
                setTimeout(alternativeInit, 3000); // Backup method
            }
        }, 200);

        // Timeout after 10 seconds
        setTimeout(() => {
            clearInterval(checkElevenLabs);
            console.log('ElevenLabs script loading timeout, trying alternative method...');
            alternativeInit();
        }, 10000);
    }
});

// Form submission handling
document.addEventListener('DOMContentLoaded', function() {
    const contactForm = document.querySelector('.contact-form form');

    if (contactForm) {
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // Get form data
            const formData = new FormData(this);
            const name = this.querySelector('input[type="text"]').value;
            const email = this.querySelector('input[type="email"]').value;
            const message = this.querySelector('textarea').value;
            
            // Simple validation
            if (!name || !email || !message) {
                alert('Пожалуйста, заполните все поля');
                return;
            }
            
            // Simulate form submission
            const submitButton = this.querySelector('button[type="submit"]');
            const originalText = submitButton.textContent;
            
            submitButton.textContent = 'Отправляется...';
            submitButton.disabled = true;
            
            setTimeout(() => {
                alert('Спасибо! Ваше сообщение отправлено.');
                this.reset();
                submitButton.textContent = originalText;
                submitButton.disabled = false;
            }, 2000);
        });
    }
});

// Parallax effect for hero section
window.addEventListener('scroll', function() {
    const scrolled = window.pageYOffset;
    const heroCircle = document.querySelector('.hero-circle');
    const heroLines = document.querySelector('.hero-lines');
    
    if (heroCircle && heroLines) {
        heroCircle.style.transform = `translateY(${scrolled * 0.1}px)`;
        heroLines.style.transform = `translateY(${scrolled * 0.05}px)`;
    }
    
    // Parallax effect for function plotter
    const functionGraph = document.querySelector('.function-graph');
    if (functionGraph) {
        functionGraph.style.transform = `translateY(${scrolled * 0.01}px) scale(1)`;
    }
});

// Add interactive effects for function plotter
document.addEventListener('DOMContentLoaded', function() {
    const mathFunctions = document.querySelectorAll('.math-function');

    // Add hover effects for mathematical functions
    mathFunctions.forEach(func => {
        func.addEventListener('mouseenter', function() {
            this.style.strokeWidth = '4';
            this.style.filter = 'drop-shadow(0 0 15px rgba(0, 0, 0, 0.3))';
        });

        func.addEventListener('mouseleave', function() {
            this.style.strokeWidth = '3';
            this.style.filter = 'drop-shadow(0 0 8px rgba(0, 0, 0, 0.1))';
        });
    });
});

// Add active class to navigation links based on scroll position
window.addEventListener('scroll', function() {
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-menu a');
    
    let current = '';
    
    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.clientHeight;
        
        if (window.pageYOffset >= sectionTop - 200) {
            current = section.getAttribute('id');
        }
    });
    
    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${current}`) {
            link.classList.add('active');
        }
    });
});

// Add hover effects for interactive elements
document.addEventListener('DOMContentLoaded', function() {
    const interactiveElements = document.querySelectorAll('.service-card, .portfolio-item, .team-member');
    
    interactiveElements.forEach(el => {
        el.addEventListener('mouseenter', function() {
            this.style.borderColor = '#ff0000';
        });
        
        el.addEventListener('mouseleave', function() {
            this.style.borderColor = '#000';
        });
    });
});

// Loading animation
window.addEventListener('load', function() {
    document.body.classList.add('loaded');
});

// Add CSS for mobile menu
const style = document.createElement('style');
style.textContent = `
    @media (max-width: 768px) {
        .nav-menu {
            position: fixed;
            top: 100%;
            left: 0;
            right: 0;
            background: rgba(245, 245, 240, 0.98);
            backdrop-filter: blur(10px);
            flex-direction: column;
            padding: 2rem;
            transform: translateY(-100%);
            transition: transform 0.3s ease;
            border-top: 3px solid #000;
        }
        
        .nav-menu.active {
            transform: translateY(0);
        }
        
        .nav-toggle.active span:nth-child(1) {
            transform: rotate(45deg) translate(5px, 5px);
        }
        
        .nav-toggle.active span:nth-child(2) {
            opacity: 0;
        }
        
        .nav-toggle.active span:nth-child(3) {
            transform: rotate(-45deg) translate(7px, -6px);
        }
        
        .nav-menu a {
            padding: 1rem 0;
            border-bottom: 1px solid #000;
            width: 100%;
            text-align: center;
        }
        
        .nav-menu a:last-child {
            border-bottom: none;
        }
    }
    
    .nav-menu a.active {
        color: #ff0000;
        font-weight: 700;
    }
    
    body.loaded .hero-text,
    body.loaded .hero-visual {
        animation: fadeInUp 1s ease-out;
    }
`;

document.head.appendChild(style); 