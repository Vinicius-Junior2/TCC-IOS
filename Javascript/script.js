// ===== CONFIGURAÇÕES GERAIS =====
document.addEventListener('DOMContentLoaded', function() {
    // Inicializar todas as funcionalidades
    initNavigation();
    initCalculadoraSustentabilidade();
    initFiltrosProdutos();
    initModalOrcamento();
    initFormularios();
    initAnimaScroll();
    initTestimonialsSlider();
    
    console.log('EcoPack - Site carregado com sucesso!');
});

// ===== NAVEGAÇÃO MOBILE =====
function initNavigation() {
    const navToggle = document.querySelector('.nav-toggle');
    const navMenu = document.querySelector('.nav-menu');
    const navLinks = document.querySelectorAll('.nav-menu a');
    
    if (navToggle && navMenu) {
        navToggle.addEventListener('click', function() {
            const isExpanded = this.getAttribute('aria-expanded') === 'true';
            
            // Alternar menu mobile
            this.classList.toggle('active');
            navMenu.classList.toggle('mobile-active');
            this.setAttribute('aria-expanded', !isExpanded);
            
            // Alterar texto do botão para acessibilidade
            const label = isExpanded ? 'Abrir menu' : 'Fechar menu';
            this.setAttribute('aria-label', label);
        });
        
        // Fechar menu ao clicar em um link
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                navToggle.classList.remove('active');
                navMenu.classList.remove('mobile-active');
                navToggle.setAttribute('aria-expanded', 'false');
                navToggle.setAttribute('aria-label', 'Abrir menu');
            });
        });
        
        // Fechar menu ao clicar fora
        document.addEventListener('click', function(e) {
            if (!e.target.closest('.nav-container')) {
                navToggle.classList.remove('active');
                navMenu.classList.remove('mobile-active');
                navToggle.setAttribute('aria-expanded', 'false');
                navToggle.setAttribute('aria-label', 'Abrir menu');
            }
        });
    }
    
    // Header scroll effect
    window.addEventListener('scroll', function() {
        const header = document.querySelector('.header');
        if (window.scrollY > 100) {
            header.style.background = 'rgba(255, 255, 255, 0.95)';
            header.style.backdropFilter = 'blur(10px)';
        } else {
            header.style.background = 'var(--background-white)';
            header.style.backdropFilter = 'none';
        }
    });
}

// ===== CALCULADORA DE SUSTENTABILIDADE =====
function initCalculadoraSustentabilidade() {
    const calculatorForm = document.getElementById('sustainability-calculator');
    const calculatorResults = document.getElementById('calculator-results');
    const resetButton = document.getElementById('reset-calculator');
    
    if (!calculatorForm) return;
    
    // Fatores de conversão (valores fictícios para demonstração)
    const conversionFactors = {
        plastic: {
            co2: 0.15,    // kg CO² por unidade
            plastic: 0.02, // kg plástico por unidade
            trees: 0.001   // árvores equivalentes por unidade
        },
        isopor: {
            co2: 0.12,
            plastic: 0.015,
            trees: 0.0008
        },
        paper: {
            co2: 0.08,
            plastic: 0.005,
            trees: 0.0005
        }
    };
    
    calculatorForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const packagingType = document.getElementById('packaging-type').value;
        const monthlyUsage = parseInt(document.getElementById('monthly-usage').value);
        
        // Validar entradas
        if (!packagingType || !monthlyUsage || monthlyUsage <= 0) {
            showNotification('Por favor, preencha todos os campos corretamente.', 'error');
            return;
        }
        
        // Calcular impacto anual
        const annualUsage = monthlyUsage * 12;
        const factors = conversionFactors[packagingType];
        
        const co2Reduced = Math.round(annualUsage * factors.co2);
        const plasticReduced = Math.round(annualUsage * factors.plastic);
        const treesSaved = (annualUsage * factors.trees).toFixed(1);
        
        // Atualizar resultados
        document.getElementById('co2-reduced').textContent = co2Reduced;
        document.getElementById('plastic-reduced').textContent = plasticReduced;
        document.getElementById('trees-saved').textContent = treesSaved;
        
        // Mostrar resultados com animação
        calculatorResults.hidden = false;
        calculatorResults.classList.add('fade-in');
        
        // Rolar para os resultados
        calculatorResults.scrollIntoView({ 
            behavior: 'smooth', 
            block: 'center' 
        });
        
        // Mostrar mensagem motivacional
        showNotification(`Parabéns! Você pode reduzir ${co2Reduced}kg de CO² por ano! 🌱`, 'success');
    });
    
    // Botão reset
    if (resetButton) {
        resetButton.addEventListener('click', function() {
            calculatorForm.reset();
            calculatorResults.hidden = true;
            calculatorResults.classList.remove('fade-in');
        });
    }
}

// ===== FILTROS DE PRODUTOS =====
function initFiltrosProdutos() {
    const filterButtons = document.querySelectorAll('.filter-btn');
    const productCards = document.querySelectorAll('.product-card');
    
    filterButtons.forEach(button => {
        button.addEventListener('click', function() {
            const filter = this.getAttribute('data-filter');
            
            // Atualizar botões ativos
            filterButtons.forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');
            
            // Filtrar produtos
            productCards.forEach(card => {
                const category = card.getAttribute('data-category');
                
                if (filter === 'all' || category === filter) {
                    card.style.display = 'block';
                    setTimeout(() => {
                        card.classList.add('fade-in');
                    }, 50);
                } else {
                    card.classList.remove('fade-in');
                    card.style.display = 'none';
                }
            });
            
            // Animar grid
            const productsGrid = document.querySelector('.products-grid');
            productsGrid.classList.add('filtering');
            setTimeout(() => {
                productsGrid.classList.remove('filtering');
            }, 300);
        });
    });
}

// ===== MODAL DE ORÇAMENTO =====
function initModalOrcamento() {
    const modal = document.getElementById('budget-modal');
    const modalTriggers = document.querySelectorAll('[aria-label*="orçamento"], [aria-label*="Orçamento"]');
    const modalClose = document.querySelector('.modal-close');
    const budgetForm = document.querySelector('.budget-form');
    
    // Abrir modal
    modalTriggers.forEach(trigger => {
        trigger.addEventListener('click', function(e) {
            e.preventDefault();
            openModal();
        });
    });
    
    // Fechar modal
    if (modalClose) {
        modalClose.addEventListener('click', closeModal);
    }
    
    // Fechar modal clicando fora
    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            closeModal();
        }
    });
    
    // Fechar com ESC
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && modal.classList.contains('active')) {
            closeModal();
        }
    });
    
    // Enviar formulário
    if (budgetForm) {
        budgetForm.addEventListener('submit', function(e) {
            e.preventDefault();
            submitBudgetForm(this);
        });
    }
    
    function openModal() {
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
        modal.setAttribute('aria-hidden', 'false');
        
        // Focar no primeiro campo
        const firstInput = modal.querySelector('input, select, textarea');
        if (firstInput) {
            setTimeout(() => firstInput.focus(), 100);
        }
    }
    
    function closeModal() {
        modal.classList.remove('active');
        document.body.style.overflow = '';
        modal.setAttribute('aria-hidden', 'true');
    }
    
    function submitBudgetForm(form) {
        const formData = new FormData(form);
        const submitButton = form.querySelector('button[type="submit"]');
        
        // Simular envio
        submitButton.classList.add('loading');
        submitButton.disabled = true;
        
        setTimeout(() => {
            submitButton.classList.remove('loading');
            submitButton.disabled = false;
            
            showNotification('Orçamento solicitado com sucesso! Entraremos em contato em até 24h.', 'success');
            closeModal();
            form.reset();
        }, 2000);
    }
}

// ===== VALIDAÇÃO DE FORMULÁRIOS =====
function initFormularios() {
    const forms = document.querySelectorAll('form');
    
    forms.forEach(form => {
        // Validação em tempo real
        const inputs = form.querySelectorAll('input, select, textarea');
        
        inputs.forEach(input => {
            input.addEventListener('blur', validateField);
            input.addEventListener('input', clearFieldError);
        });
        
        // Submit com validação
        form.addEventListener('submit', function(e) {
            if (!validateForm(this)) {
                e.preventDefault();
                showNotification('Por favor, corrija os erros no formulário.', 'error');
            }
        });
    });
    
    function validateField(e) {
        const field = e.target;
        const value = field.value.trim();
        const formGroup = field.closest('.form-group');
        
        // Limpar estado anterior
        formGroup.classList.remove('success', 'error');
        const existingError = formGroup.querySelector('.error-message');
        if (existingError) existingError.remove();
        
        // Validar campo obrigatório
        if (field.hasAttribute('required') && !value) {
            setFieldError(formGroup, 'Este campo é obrigatório.');
            return;
        }
        
        // Validações específicas por tipo
        if (field.type === 'email' && value) {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(value)) {
                setFieldError(formGroup, 'Por favor, insira um e-mail válido.');
                return;
            }
        }
        
        if (field.type === 'tel' && value) {
            const phoneRegex = /^[\d\s\(\)\-]+$/;
            if (!phoneRegex.test(value) || value.replace(/\D/g, '').length < 10) {
                setFieldError(formGroup, 'Por favor, insira um telefone válido.');
                return;
            }
        }
        
        // Campo válido
        if (field.hasAttribute('required') || value) {
            formGroup.classList.add('success');
        }
    }
    
    function setFieldError(formGroup, message) {
        formGroup.classList.add('error');
        const errorElement = document.createElement('span');
        errorElement.className = 'error-message';
        errorElement.textContent = message;
        formGroup.appendChild(errorElement);
    }
    
    function clearFieldError(e) {
        const field = e.target;
        const formGroup = field.closest('.form-group');
        formGroup.classList.remove('error', 'success');
        const existingError = formGroup.querySelector('.error-message');
        if (existingError) existingError.remove();
    }
    
    function validateForm(form) {
        let isValid = true;
        const requiredFields = form.querySelectorAll('[required]');
        
        requiredFields.forEach(field => {
            field.dispatchEvent(new Event('blur'));
            if (field.closest('.form-group').classList.contains('error')) {
                isValid = false;
            }
        });
        
        return isValid;
    }
}

// ===== ANIMAÇÕES AO SCROLL =====
function initAnimaScroll() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('fade-in');
                
                // Animar stats na hero section
                if (entry.target.classList.contains('hero-stats')) {
                    animateStats();
                }
            }
        });
    }, observerOptions);
    
    // Observar elementos para animação
    const elementsToAnimate = document.querySelectorAll(
        '.benefit-card, .product-card, .testimonial-card, .blog-card, .hero-stats'
    );
    
    elementsToAnimate.forEach(element => {
        observer.observe(element);
    });
    
    function animateStats() {
        const statNumbers = document.querySelectorAll('.stat-number');
        
        statNumbers.forEach(stat => {
            const finalValue = parseInt(stat.textContent);
            const suffix = stat.textContent.replace(/[0-9]/g, '');
            let currentValue = 0;
            const duration = 2000;
            const increment = finalValue / (duration / 16);
            
            const timer = setInterval(() => {
                currentValue += increment;
                if (currentValue >= finalValue) {
                    stat.textContent = finalValue + suffix;
                    clearInterval(timer);
                } else {
                    stat.textContent = Math.floor(currentValue) + suffix;
                }
            }, 16);
        });
    }
}

// ===== SLIDER DE DEPOIMENTOS =====
function initTestimonialsSlider() {
    const slider = document.querySelector('.testimonials-slider');
    if (!slider) return;
    
    let currentIndex = 0;
    const testimonials = slider.querySelectorAll('.testimonial-card');
    const totalTestimonials = testimonials.length;
    
    // Criar controles do slider se houver mais de 1 depoimento
    if (totalTestimonials > 1) {
        createSliderControls();
        autoAdvanceSlider();
    }
    
    function createSliderControls() {
        const controls = document.createElement('div');
        controls.className = 'slider-controls';
        controls.innerHTML = `
            <button class="slider-prev" aria-label="Depoimento anterior">
                <i class="fas fa-chevron-left"></i>
            </button>
            <div class="slider-dots"></div>
            <button class="slider-next" aria-label="Próximo depoimento">
                <i class="fas fa-chevron-right"></i>
            </button>
        `;
        
        slider.parentNode.appendChild(controls);
        
        // Criar dots
        const dotsContainer = controls.querySelector('.slider-dots');
        for (let i = 0; i < totalTestimonials; i++) {
            const dot = document.createElement('button');
            dot.className = `slider-dot ${i === 0 ? 'active' : ''}`;
            dot.setAttribute('aria-label', `Ir para depoimento ${i + 1}`);
            dot.addEventListener('click', () => goToSlide(i));
            dotsContainer.appendChild(dot);
        }
        
        // Event listeners para controles
        controls.querySelector('.slider-prev').addEventListener('click', prevSlide);
        controls.querySelector('.slider-next').addEventListener('click', nextSlide);
    }
    
    function goToSlide(index) {
        currentIndex = index;
        updateSlider();
    }
    
    function nextSlide() {
        currentIndex = (currentIndex + 1) % totalTestimonials;
        updateSlider();
    }
    
    function prevSlide() {
        currentIndex = (currentIndex - 1 + totalTestimonials) % totalTestimonials;
        updateSlider();
    }
    
    function updateSlider() {
        const offset = -currentIndex * 100;
        slider.style.transform = `translateX(${offset}%)`;
        
        // Atualizar dots
        document.querySelectorAll('.slider-dot').forEach((dot, index) => {
            dot.classList.toggle('active', index === currentIndex);
        });
    }
    
    function autoAdvanceSlider() {
        setInterval(nextSlide, 5000);
    }
}

// ===== SISTEMA DE NOTIFICAÇÕES =====
function showNotification(message, type = 'info') {
    // Remover notificação existente
    const existingNotification = document.querySelector('.notification');
    if (existingNotification) {
        existingNotification.remove();
    }
    
    // Criar nova notificação
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.setAttribute('role', 'alert');
    notification.setAttribute('aria-live', 'polite');
    
    // Ícones por tipo
    const icons = {
        success: 'fas fa-check-circle',
        error: 'fas fa-exclamation-circle',
        info: 'fas fa-info-circle'
    };
    
    notification.innerHTML = `
        <i class="${icons[type] || icons.info}"></i>
        <span>${message}</span>
        <button class="notification-close" aria-label="Fechar notificação">
            <i class="fas fa-times"></i>
        </button>
    `;
    
    // Estilos da notificação
    Object.assign(notification.style, {
        position: 'fixed',
        top: '20px',
        right: '20px',
        background: type === 'success' ? 'var(--primary-green)' : 
                   type === 'error' ? '#e74c3c' : '#3498db',
        color: 'white',
        padding: '1rem 1.5rem',
        borderRadius: 'var(--border-radius)',
        boxShadow: 'var(--shadow-hover)',
        zIndex: '3000',
        display: 'flex',
        alignItems: 'center',
        gap: '0.75rem',
        maxWidth: '400px',
        transform: 'translateX(100%)',
        opacity: '0',
        transition: 'all 0.3s ease'
    });
    
    document.body.appendChild(notification);
    
    // Animar entrada
    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
        notification.style.opacity = '1';
    }, 100);
    
    // Botão fechar
    notification.querySelector('.notification-close').addEventListener('click', () => {
        hideNotification(notification);
    });
    
    // Auto-remover após 5 segundos
    setTimeout(() => {
        if (notification.parentNode) {
            hideNotification(notification);
        }
    }, 5000);
    
    function hideNotification(notif) {
        notif.style.transform = 'translateX(100%)';
        notif.style.opacity = '0';
        setTimeout(() => {
            if (notif.parentNode) {
                notif.remove();
            }
        }, 300);
    }
}

// ===== MÁSCARAS DE FORMULÁRIO =====
function initMascaras() {
    // Máscara de telefone
    const phoneInputs = document.querySelectorAll('input[type="tel"]');
    phoneInputs.forEach(input => {
        input.addEventListener('input', function(e) {
            let value = e.target.value.replace(/\D/g, '');
            
            if (value.length <= 10) {
                value = value.replace(/(\d{2})(\d{4})(\d{4})/, '($1) $2-$3');
            } else {
                value = value.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
            }
            
            e.target.value = value;
        });
    });
}

// ===== ANALYTICS E TRACKING =====
function initAnalytics() {
    // Track CTA clicks
    document.querySelectorAll('.btn, .blog-link, .nav-menu a').forEach(element => {
        element.addEventListener('click', function(e) {
            const action = this.textContent.trim() || this.getAttribute('aria-label');
            console.log('CTA Clicked:', action);
            
            // Aqui você integraria com Google Analytics
            // gtag('event', 'click', { 'event_category': 'CTA', 'event_label': action });
        });
    });
    
    // Track form submissions
    document.querySelectorAll('form').forEach(form => {
        form.addEventListener('submit', function() {
            const formName = this.getAttribute('id') || 'unknown_form';
            console.log('Form Submitted:', formName);
            
            // gtag('event', 'submit', { 'event_category': 'Form', 'event_label': formName });
        });
    });
}

// ===== PERFORMANCE OPTIMIZATIONS =====
function initPerformance() {
    // Lazy loading para imagens
    if ('IntersectionObserver' in window) {
        const imageObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    img.src = img.dataset.src;
                    img.classList.remove('lazy');
                    imageObserver.unobserve(img);
                }
            });
        });
        
        document.querySelectorAll('img[data-src]').forEach(img => {
            imageObserver.observe(img);
        });
    }
    
    // Debounce para eventos de scroll
    let scrollTimeout;
    window.addEventListener('scroll', function() {
        if (scrollTimeout) {
            clearTimeout(scrollTimeout);
        }
        scrollTimeout = setTimeout(() => {
            // Código que precisa rodar no scroll
        }, 100);
    });
}

// ===== INICIALIZAÇÃO FINAL =====
// Inicializar funcionalidades adicionais
initMascaras();
initAnalytics();
initPerformance();

// Service Worker para PWA (opcional)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', function() {
        navigator.serviceWorker.register('/sw.js')
            .then(function(registration) {
                console.log('ServiceWorker registrado com sucesso: ', registration.scope);
            })
            .catch(function(error) {
                console.log('Falha no registro do ServiceWorker: ', error);
            });
    });
}

// Exportar funções para uso global (se necessário)
window.EcoPack = {
    showNotification,
    openModal: () => openModal(),
    closeModal: () => closeModal()
};