(function() {
    'use strict';
    
    const $ = (selector) => document.querySelector(selector);
    const $$ = (selector) => document.querySelectorAll(selector);
    
    const animateOnScroll = () => {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('animate-in');
                }
            });
        }, { threshold: 0.1 });
        $$('.animate-on-scroll').forEach(el => observer.observe(el));
    };
    
    const initNavigation = () => {
        const mobileBtn = $('#mobile-menu');
        const navLinks = $('#nav-links');
        const navbar = $('.navbar');
        if (mobileBtn && navLinks) {
            mobileBtn.addEventListener('click', () => {
                const isActive = navLinks.classList.toggle('active');
                mobileBtn.setAttribute('aria-expanded', isActive);
                mobileBtn.innerHTML = isActive ? '<i class="fas fa-times" aria-hidden="true"></i>' : '<i class="fas fa-bars" aria-hidden="true"></i>';
            });
        }
        let lastScroll = 0;
        window.addEventListener('scroll', () => {
            const currentScroll = window.pageYOffset;
            if (currentScroll > 100) {
                navbar.classList.add('scrolled');
            } else {
                navbar.classList.remove('scrolled');
            }
            lastScroll = currentScroll;
        });
        const sections = $$('section[id]');
        const navItems = $$('.nav-links a[href^="#"]');
        const updateActiveNav = () => {
            const scrollY = window.pageYOffset;
            sections.forEach(section => {
                const sectionHeight = section.offsetHeight;
                const sectionTop = section.offsetTop - 100;
                const sectionId = section.getAttribute('id');
                if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
                    navItems.forEach(item => {
                        item.classList.remove('active');
                        if (item.getAttribute('href') === `#${sectionId}`) {
                            item.classList.add('active');
                        }
                    });
                }
            });
        };
        window.addEventListener('scroll', updateActiveNav);
        navItems.forEach(link => {
            link.addEventListener('click', function(e) {
                e.preventDefault();
                const targetId = this.getAttribute('href');
                if (targetId && targetId !== '#') {
                    const targetSection = $(targetId);
                    if (targetSection) {
                        const offsetTop = targetSection.offsetTop - 80;
                        window.scrollTo({
                            top: offsetTop,
                            behavior: 'smooth'
                        });
                        navLinks.classList.remove('active');
                        mobileBtn.setAttribute('aria-expanded', 'false');
                        mobileBtn.innerHTML = '<i class="fas fa-bars" aria-hidden="true"></i>';
                    }
                }
            });
        });
    };
    
    const initHeroButtons = () => {
        const heroButtons = $$('.hero-cta .btn');
        heroButtons.forEach(button => {
            button.addEventListener('click', function(e) {
                const targetId = this.getAttribute('href');
                if (targetId && !targetId.startsWith('#')) {
                    return;
                }
                e.preventDefault();
                if (targetId && targetId !== '#') {
                    const targetSection = $(targetId);
                    if (targetSection) {
                        const offsetTop = targetSection.offsetTop - 80;
                        window.scrollTo({
                            top: offsetTop,
                            behavior: 'smooth'
                        });
                    }
                }
            });
        });
    };
    
    const animateCounter = (element, target) => {
        const duration = 2000;
        const start = 0;
        const increment = target / (duration / 16);
        let current = start;
        const updateCounter = () => {
            current += increment;
            if (current < target) {
                element.textContent = Math.floor(current) + '+';
                requestAnimationFrame(updateCounter);
            } else {
                element.textContent = target + '+';
            }
        };
        updateCounter();
    };
    
    const initCounters = () => {
        const counters = $$('.stat-card[data-counter]');
        const counterObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const counter = entry.target;
                    const target = parseInt(counter.dataset.counter);
                    const numberElement = counter.querySelector('.stat-number');
                    if (numberElement && !counter.classList.contains('animated')) {
                        counter.classList.add('animated');
                        animateCounter(numberElement, target);
                    }
                }
            });
        }, { threshold: 0.5 });
        counters.forEach(counter => counterObserver.observe(counter));
    };
    
    const initNewsletterForm = () => {
        const form = $('#newsletterForm');
        const emailInput = $('#emailInput');
        const formMessage = $('#formMessage');
        if (!form) return;
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            const email = emailInput.value.trim();
            formMessage.classList.remove('success', 'error');
            formMessage.textContent = '';
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!email) {
                showFormMessage('Please enter your email address', 'error');
                return;
            }
            if (!emailRegex.test(email)) {
                showFormMessage('Please enter a valid email address', 'error');
                return;
            }
            const submitButton = form.querySelector('.btn');
            const originalText = submitButton.innerHTML;
            submitButton.innerHTML = '<i class="fas fa-spinner fa-spin"></i> <span>Subscribing...</span>';
            submitButton.disabled = true;
            setTimeout(() => {
                showFormMessage('Thank you for subscribing! Check your email for confirmation.', 'success');
                emailInput.value = '';
                submitButton.innerHTML = originalText;
                submitButton.disabled = false;
            }, 2000);
        });
        function showFormMessage(message, type) {
            formMessage.textContent = message;
            formMessage.classList.add(type);
            setTimeout(() => {
                formMessage.classList.remove(type);
                formMessage.textContent = '';
            }, 5000);
        }
    };
    
    const initParallax = () => {
        const heroSection = $('.hero');
        const bgIcons = $('.bg-icons');
        if (!heroSection || !bgIcons) return;
        window.addEventListener('scroll', () => {
            const scrolled = window.pageYOffset;
            const parallaxSpeed = 0.5;
            if (scrolled <= heroSection.offsetHeight) {
                bgIcons.style.transform = `translateY(${scrolled * parallaxSpeed}px)`;
            }
        });
    };
    
    const initMouseInteraction = () => {
        const bgIcons = $$('.bg-icon');
        document.addEventListener('mousemove', (e) => {
            const mouseX = e.clientX;
            const mouseY = e.clientY;
            bgIcons.forEach((icon, index) => {
                const rect = icon.getBoundingClientRect();
                const iconX = rect.left + rect.width / 2;
                const iconY = rect.top + rect.height / 2;
                const distanceX = mouseX - iconX;
                const distanceY = mouseY - iconY;
                const distance = Math.sqrt(distanceX * distanceX + distanceY * distanceY);
                if (distance < 200) {
                    const force = (200 - distance) / 200;
                    const moveX = (distanceX / distance) * force * 20;
                    const moveY = (distanceY / distance) * force * 20;
                    icon.style.transform = `translate(${-moveX}px, ${-moveY}px) rotate(${Math.random() * 10 - 5}deg)`;
                }
            });
        });
    };
    
    const createBackgroundIcons = () => {
        const bgContainer = $('#bgIconsContainer');
        if (!bgContainer) return;
        const marketingIcons = [
            "fas fa-rocket", "fas fa-chart-line", "fas fa-bullhorn", "fas fa-envelope-open-text", 
            "fas fa-chart-pie", "fas fa-target", "fas fa-hashtag", "fas fa-megaphone",
            "fas fa-ad", "fas fa-poll", "fas fa-share-alt", "fas fa-trend-up",
            "fas fa-funnel-dollar", "fas fa-mail-bulk", "fas fa-chart-simple", "fas fa-display",
            "fas fa-lightbulb", "fas fa-fire", "fas fa-star", "fas fa-gem", "fas fa-crown",
            "fas fa-bolt", "fas fa-sparkles", "fas fa-magic", "fas fa-atom"
        ];
        const NUMBER_OF_ICONS = 30;
        const bgIcons = [];
        function getRandomPosition() {
            return { left: Math.random() * 100, top: Math.random() * 100 };
        }
        function getRandomSize() {
            const sizes = [30, 40, 50, 60, 70, 80, 90, 100, 110];
            return sizes[Math.floor(Math.random() * sizes.length)];
        }
        function getRandomOpacity() {
            return 0.05 + Math.random() * 0.25;
        }
        function getRandomRotation() {
            return Math.random() * 360;
        }
        function getRandomAnimationDuration() {
            return 8 + Math.random() * 12;
        }
        function getRandomAnimationDelay() {
            return Math.random() * -8;
        }
        function getRandomFloatPattern() {
            const patterns = ['floatUp', 'floatDown', 'floatDiagonal', 'floatCircular', 'floatWave'];
            return patterns[Math.floor(Math.random() * patterns.length)];
        }
        const colorSchemes = [
            ['#FF6B35', '#F7931E', '#FFB347'],
            ['#4ECDC4', '#44A08D', '#3A8B7C'],
            ['#667EEA', '#764BA2', '#8B5CF6'],
            ['#F093FB', '#F5576C', '#FF6B9D'],
            ['#4FACFE', '#00F2FE', '#43E97B'],
            ['#FA709A', '#FEE140', '#F7B731'],
            ['#30CFD0', '#330867', '#5F27CD']
        ];
        for (let i = 0; i < NUMBER_OF_ICONS; i++) {
            const iconDiv = document.createElement('div');
            iconDiv.className = 'bg-icon';
            const iconClass = marketingIcons[i % marketingIcons.length];
            const iconElement = document.createElement('i');
            iconElement.className = iconClass;
            iconDiv.appendChild(iconElement);
            const size = getRandomSize();
            const pos = getRandomPosition();
            const opacityVal = getRandomOpacity();
            const rotation = getRandomRotation();
            const animDuration = getRandomAnimationDuration();
            const animDelay = getRandomAnimationDelay();
            const colorScheme = colorSchemes[Math.floor(Math.random() * colorSchemes.length)];
            const primaryColor = colorScheme[Math.floor(Math.random() * colorScheme.length)];
            const floatPattern = getRandomFloatPattern();
            iconDiv.style.cssText = `
                position: absolute;
                left: ${pos.left}%;
                top: ${pos.top}%;
                width: ${size}px;
                height: ${size}px;
                font-size: ${size * 0.5}px;
                opacity: ${opacityVal};
                transform: rotate(${rotation}deg);
                animation-duration: ${animDuration}s;
                animation-delay: ${animDelay}s;
                animation-name: ${floatPattern};
                background: linear-gradient(135deg, ${primaryColor}22, ${primaryColor}11);
                backdrop-filter: blur(${6 + Math.random() * 10}px);
                box-shadow: 0 8px 32px ${primaryColor}33, 0 0 0 1px ${primaryColor}44, inset 0 0 20px ${primaryColor}11;
                color: ${primaryColor};
                border-radius: 50%;
            `;
            bgContainer.appendChild(iconDiv);
            bgIcons.push(iconDiv);
        }
        for (let i = 0; i < 6; i++) {
            const iconDiv = document.createElement('div');
            iconDiv.className = 'bg-icon';
            const iconClass = marketingIcons[(i * 3) % marketingIcons.length];
            const iconElement = document.createElement('i');
            iconElement.className = iconClass;
            iconDiv.appendChild(iconElement);
            const size = 110 + Math.random() * 40;
            const pos = getRandomPosition();
            iconDiv.style.cssText = `
                position: absolute;
                left: ${pos.left}%;
                top: ${pos.top}%;
                width: ${size}px;
                height: ${size}px;
                font-size: ${size * 0.45}px;
                opacity: ${0.04 + Math.random() * 0.08};
                transform: rotate(${Math.random() * 360}deg);
                animation-duration: ${18 + Math.random() * 10}s;
                animation-delay: ${Math.random() * -8}s;
                background: rgba(0, 0, 0, 0.08);
                backdrop-filter: blur(12px);
                color: #333333;
            `;
            bgContainer.appendChild(iconDiv);
            bgIcons.push(iconDiv);
        }
        bgIcons.forEach((icon, idx) => {
            const originalOpacity = icon.style.opacity;
            const originalTransform = icon.style.transform;
            icon.style.opacity = '0';
            icon.style.transform = `scale(0.7) ${originalTransform}`;
            setTimeout(() => {
                icon.style.transition = 'opacity 0.8s cubic-bezier(0.2, 0.9, 0.4, 1.1), transform 0.8s ease';
                icon.style.opacity = originalOpacity;
                icon.style.transform = `scale(1) ${originalTransform}`;
            }, 50 + (idx * 15));
        });
        setTimeout(() => {
            bgIcons.forEach(icon => {
                icon.style.transition = '';
            });
        }, 1000);
    };
    
    const initPortfolioFiltering = () => {
        const filterButtons = $$('.filter-btn');
        const portfolioItems = $$('.portfolio-item');
        if (filterButtons.length === 0 || portfolioItems.length === 0) return;
        filterButtons.forEach(button => {
            button.addEventListener('click', function() {
                const filter = this.getAttribute('data-filter');
                filterButtons.forEach(btn => btn.classList.remove('active'));
                this.classList.add('active');
                portfolioItems.forEach(item => {
                    const category = item.getAttribute('data-category');
                    if (filter === 'all' || category === filter) {
                        item.style.display = 'block';
                        setTimeout(() => {
                            item.style.opacity = '1';
                            item.style.transform = 'scale(1)';
                        }, 50);
                    } else {
                        item.style.opacity = '0';
                        item.style.transform = 'scale(0.8)';
                        setTimeout(() => {
                            item.style.display = 'none';
                        }, 300);
                    }
                });
            });
        });
        portfolioItems.forEach(item => {
            item.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
        });
    };
    
    const init = () => {
        initNavigation();
        initHeroButtons();
        initCounters();
        initNewsletterForm();
        initParallax();
        createBackgroundIcons();
        initMouseInteraction();
        initPortfolioFiltering();
        animateOnScroll();
        $$('.about-text').forEach(el => el.classList.add('animate-on-scroll'));
        $$('.stat-card').forEach(el => el.classList.add('animate-on-scroll'));
        $$('.package-card').forEach(el => el.classList.add('animate-on-scroll'));
        $$('.testimonial-card').forEach(el => el.classList.add('animate-on-scroll'));
        console.log('Spark Marketing Agency - Enhanced functionality loaded successfully');
    };
    
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();