/**
 * Мобильный оптимизатор для NeuroMail
 * Версия: 2.0.0
 * Оптимизирует производительность и UX на мобильных устройствах
 */

class MobileOptimizer {
    constructor() {
        this.isMobile = this.detectMobile();
        this.touchStartY = 0;
        this.touchEndY = 0;
        this.lastScrollTop = 0;
        this.scrollTimeout = null;
        this.isScrolling = false;
        
        this.init();
    }
    
    /**
     * Определяет мобильное устройство
     */
    detectMobile() {
        return window.innerWidth <= 768 || 
               /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    }
    
    /**
     * Инициализация оптимизатора
     */
    init() {
        if (!this.isMobile) return;
        
        this.setupViewport();
        this.optimizeTouchEvents();
        this.optimizeScroll();
        this.optimizeForms();
        this.optimizeImages();
        this.setupPerformanceOptimizations();
        this.setupAccessibility();
        
        console.log('📱 Mobile Optimizer initialized');
    }
    
    /**
     * Настройка viewport для предотвращения масштабирования
     */
    setupViewport() {
        const viewport = document.querySelector('meta[name="viewport"]');
        if (viewport) {
            viewport.setAttribute('content', 
                'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover'
            );
        }
    }
    
    /**
     * Оптимизация сенсорных событий
     */
    optimizeTouchEvents() {
        // Предотвращение двойного тапа для масштабирования
        let lastTouchEnd = 0;
        document.addEventListener('touchend', (e) => {
            const now = Date.now();
            if (now - lastTouchEnd <= 300) {
                e.preventDefault();
            }
            lastTouchEnd = now;
        }, false);
        
        // Улучшение отзывчивости кнопок
        const buttons = document.querySelectorAll('.btn, .clickable-element, .mobile-nav-item');
        buttons.forEach(button => {
            button.addEventListener('touchstart', (e) => {
                button.style.transform = 'scale(0.98)';
                button.style.transition = 'transform 0.1s ease';
            });
            
            button.addEventListener('touchend', (e) => {
                button.style.transform = 'scale(1)';
                
                // Тактильная обратная связь
                if (navigator.vibrate) {
                    navigator.vibrate(30);
                }
            });
            
            button.addEventListener('touchcancel', (e) => {
                button.style.transform = 'scale(1)';
            });
        });
        
        // Оптимизация свайпов
        this.setupSwipeGestures();
    }
    
    /**
     * Настройка жестов свайпа
     */
    setupSwipeGestures() {
        const mobileNav = document.querySelector('.mobile-fixed-nav');
        if (!mobileNav) return;
        
        mobileNav.addEventListener('touchstart', (e) => {
            this.touchStartY = e.changedTouches[0].screenY;
        });
        
        mobileNav.addEventListener('touchend', (e) => {
            this.touchEndY = e.changedTouches[0].screenY;
            this.handleSwipe();
        });
    }
    
    /**
     * Обработка свайпов
     */
    handleSwipe() {
        const swipeThreshold = 50;
        const diff = this.touchStartY - this.touchEndY;
        
        if (Math.abs(diff) > swipeThreshold) {
            if (diff > 0) {
                // Свайп вверх - скрыть навигацию
                document.body.classList.add('nav-hidden');
            } else {
                // Свайп вниз - показать навигацию
                document.body.classList.remove('nav-hidden');
            }
        }
    }
    
    /**
     * Оптимизация скроллинга
     */
    optimizeScroll() {
        let ticking = false;
        
        const handleScroll = () => {
            if (!ticking) {
                requestAnimationFrame(() => {
                    this.updateScrollState();
                    ticking = false;
                });
                ticking = true;
            }
        };
        
        window.addEventListener('scroll', handleScroll, { passive: true });
        
        // Оптимизация для iOS
        if (/iPad|iPhone|iPod/.test(navigator.userAgent)) {
            document.body.style.webkitOverflowScrolling = 'touch';
        }
    }
    
    /**
     * Обновление состояния скролла
     */
    updateScrollState() {
        const currentScroll = window.pageYOffset || document.documentElement.scrollTop;
        const scrollDirection = currentScroll > this.lastScrollTop ? 'down' : 'up';
        
        // Показываем навигацию при прокрутке вверх или в начале страницы
        if (scrollDirection === 'up' || currentScroll < 100) {
            document.body.classList.remove('nav-hidden');
        } 
        // Скрываем при прокрутке вниз
        else if (scrollDirection === 'down' && currentScroll > 200) {
            document.body.classList.add('nav-hidden');
        }
        
        this.lastScrollTop = currentScroll <= 0 ? 0 : currentScroll;
        
        // Показываем навигацию через 2 секунды после окончания скролла
        clearTimeout(this.scrollTimeout);
        this.scrollTimeout = setTimeout(() => {
            document.body.classList.remove('nav-hidden');
        }, 2000);
    }
    
    /**
     * Оптимизация форм
     */
    optimizeForms() {
        const inputs = document.querySelectorAll('input, select, textarea');
        
        inputs.forEach(input => {
            // Предотвращение масштабирования на iOS
            input.style.fontSize = '16px';
            
            // Улучшение фокуса
            input.addEventListener('focus', (e) => {
                // Прокрутка к элементу при фокусе
                setTimeout(() => {
                    input.scrollIntoView({ 
                        behavior: 'smooth', 
                        block: 'center' 
                    });
                }, 300);
            });
            
            // Оптимизация для числовых полей
            if (input.type === 'number') {
                input.addEventListener('input', (e) => {
                    // Предотвращение появления клавиатуры с символами
                    if (e.target.value.length > 0 && !/^\d+$/.test(e.target.value)) {
                        e.target.value = e.target.value.replace(/\D/g, '');
                    }
                });
            }
        });
    }
    
    /**
     * Оптимизация изображений
     */
    optimizeImages() {
        const images = document.querySelectorAll('img');
        
        images.forEach(img => {
            // Ленивая загрузка для изображений
            if ('IntersectionObserver' in window) {
                const imageObserver = new IntersectionObserver((entries, observer) => {
                    entries.forEach(entry => {
                        if (entry.isIntersecting) {
                            const image = entry.target;
                            if (image.dataset.src) {
                                image.src = image.dataset.src;
                                image.classList.remove('lazy');
                                observer.unobserve(image);
                            }
                        }
                    });
                });
                
                imageObserver.observe(img);
            }
            
            // Оптимизация для Retina дисплеев
            if (window.devicePixelRatio > 1) {
                img.style.imageRendering = 'crisp-edges';
            }
        });
    }
    
    /**
     * Настройка оптимизаций производительности
     */
    setupPerformanceOptimizations() {
        // Отключение анимаций при низкой производительности
        if (navigator.hardwareConcurrency && navigator.hardwareConcurrency < 4) {
            document.documentElement.style.setProperty('--transition-speed', '0.1s');
        }
        
        // Оптимизация для устройств с ограниченной памятью
        if (navigator.deviceMemory && navigator.deviceMemory < 4) {
            // Уменьшаем количество одновременных анимаций
            const style = document.createElement('style');
            style.textContent = `
                * {
                    animation-duration: 0.2s !important;
                    transition-duration: 0.2s !important;
                }
            `;
            document.head.appendChild(style);
        }
        
        // Оптимизация для медленных соединений
        if (navigator.connection && navigator.connection.effectiveType === 'slow-2g') {
            // Отключаем тяжелые анимации
            document.documentElement.classList.add('reduced-motion');
        }
    }
    
    /**
     * Настройка доступности
     */
    setupAccessibility() {
        // Улучшение для пользователей с ограниченными возможностями
        const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
        
        if (prefersReducedMotion.matches) {
            document.documentElement.classList.add('reduced-motion');
        }
        
        // Улучшение контрастности для темной темы
        const prefersDarkScheme = window.matchMedia('(prefers-color-scheme: dark)');
        
        if (prefersDarkScheme.matches) {
            document.documentElement.classList.add('dark-theme');
        }
        
        // Увеличение области касания для важных элементов
        const importantElements = document.querySelectorAll('.btn-primary, .mobile-nav-item');
        importantElements.forEach(element => {
            element.style.minHeight = '44px';
            element.style.minWidth = '44px';
        });
    }
    
    /**
     * Оптимизация модальных окон для мобильных
     */
    optimizeModals() {
        const modals = document.querySelectorAll('.modal');
        
        modals.forEach(modal => {
            // Предотвращение прокрутки фона
            modal.addEventListener('show', () => {
                document.body.style.overflow = 'hidden';
                document.body.style.position = 'fixed';
                document.body.style.width = '100%';
            });
            
            modal.addEventListener('hide', () => {
                document.body.style.overflow = '';
                document.body.style.position = '';
                document.body.style.width = '';
            });
        });
    }
    
    /**
     * Оптимизация таблиц для мобильных
     */
    optimizeTables() {
        const tables = document.querySelectorAll('.data-table');
        
        tables.forEach(table => {
            // Добавляем горизонтальную прокрутку
            const wrapper = document.createElement('div');
            wrapper.className = 'table-wrapper';
            wrapper.style.overflowX = 'auto';
            wrapper.style.webkitOverflowScrolling = 'touch';
            
            table.parentNode.insertBefore(wrapper, table);
            wrapper.appendChild(table);
            
            // Скрываем менее важные колонки на маленьких экранах
            if (window.innerWidth < 480) {
                const firstColumn = table.querySelectorAll('th:first-child, td:first-child');
                firstColumn.forEach(cell => {
                    cell.style.display = 'none';
                });
            }
        });
    }
    
    /**
     * Обновление при изменении размера окна
     */
    handleResize() {
        const newIsMobile = this.detectMobile();
        
        if (newIsMobile !== this.isMobile) {
            this.isMobile = newIsMobile;
            
            if (this.isMobile) {
                this.init();
            } else {
                // Очистка мобильных оптимизаций
                this.cleanup();
            }
        }
        
        // Оптимизация таблиц при изменении размера
        this.optimizeTables();
    }
    
    /**
     * Очистка мобильных оптимизаций
     */
    cleanup() {
        // Удаление обработчиков событий
        window.removeEventListener('scroll', this.updateScrollState);
        window.removeEventListener('resize', this.handleResize);
        
        // Восстановление стилей
        document.body.style.overflow = '';
        document.body.style.position = '';
        document.body.style.width = '';
    }
}

// Инициализация при загрузке DOM
document.addEventListener('DOMContentLoaded', () => {
    window.mobileOptimizer = new MobileOptimizer();
    
    // Обработка изменения размера окна
    window.addEventListener('resize', () => {
        if (window.mobileOptimizer) {
            window.mobileOptimizer.handleResize();
        }
    });
});

// Экспорт для использования в других модулях
if (typeof module !== 'undefined' && module.exports) {
    module.exports = MobileOptimizer;
}
