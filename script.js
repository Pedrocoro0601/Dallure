document.addEventListener('DOMContentLoaded', () => {
    
    // --- 1. NAVBAR HIDE ON SCROLL ---
    let lastScrollTop = 0;
    const navbar = document.getElementById('navbar');

    window.addEventListener('scroll', () => {
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        
        // Se a página for rolada mais de 50px
        if (scrollTop > 50) {
            if (scrollTop > lastScrollTop) {
                // Rolando para baixo -> Esconde
                navbar.style.transform = 'translateY(-100%)';
            } else {
                // Rolando para cima -> Mostra
                navbar.style.transform = 'translateY(0)';
            }
        } else {
            // No topo da página -> Mostra
            navbar.style.transform = 'translateY(0)';
        }
        
        // Evita valores negativos em navegadores mobile (bounce effect)
        lastScrollTop = scrollTop <= 0 ? 0 : scrollTop;
    }, { passive: true });


    // --- 2. CARD 3D INTERACTION (FLIP + TILT) ---
    const cardContainer = document.getElementById('cardContainer');
    const cardWrapper = document.getElementById('businessCard');
    const glares = document.querySelectorAll('.glare');
    
    let isFlipped = false;
    let mouseLeaveTimeout;

    // Função central para aplicar as transformações
    function updateCardTransform(tiltX, tiltY) {
        // Se estiver virado, a base é 180deg no Y, senão 0.
        // Adicionamos o tilt do mouse por cima.
        const baseRotateY = isFlipped ? 180 : 0;
        
        // tiltX (rotação no eixo X causada pelo movimento vertical do mouse)
        // tiltY (rotação no eixo Y causada pelo movimento horizontal do mouse)
        // Somamos tiltY ao baseRotateY.
        
        cardWrapper.style.transform = `rotateX(${tiltX}deg) rotateY(${baseRotateY + tiltY}deg)`;
    }

    // Clique para virar
    cardContainer.addEventListener('click', () => {
        isFlipped = !isFlipped;
        // Ao clicar, mantemos o tilt atual se o mouse estiver em cima, 
        // mas recalculamos a base de 180deg.
        // Para simplificar no clique, zeramos o tilt momentaneamente para garantir o flip limpo
        // ou deixamos o mousemove retomar o tilt.
        updateCardTransform(0, 0); 
    });

    // Movimento do Mouse (Tilt)
    cardContainer.addEventListener('mousemove', (e) => {
        if (window.innerWidth < 768) return; 

        // Limpa timeout de saída se voltar rápido
        clearTimeout(mouseLeaveTimeout);

        const rect = cardContainer.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        
        // Percentual de -1 a 1
        const pctX = (x - centerX) / centerX;
        const pctY = (y - centerY) / centerY;

        // Limite máximo de inclinação (tilt)
        const tiltMax = 15; 
        
        const rotateX = pctY * -tiltMax; // Inverte Y para tilt correto
        const rotateY = pctX * tiltMax;

        updateCardTransform(rotateX, rotateY);

        // Atualiza o brilho (Glare)
        glares.forEach(glare => {
            const glareX = 50 + (pctX * 20);
            const glareY = 50 + (pctY * 20);
            glare.style.background = `radial-gradient(circle at ${glareX}% ${glareY}%, rgba(255,255,255,0.3) 0%, rgba(255,255,255,0) 50%)`;
        });
    });

    // Saída do Mouse
    cardContainer.addEventListener('mouseleave', () => {
        // Pequeno delay ou transição suave para resetar o tilt
        // Mantém apenas o estado do Flip (0 ou 180)
        mouseLeaveTimeout = setTimeout(() => {
            updateCardTransform(0, 0);
            glares.forEach(glare => {
                glare.style.background = `radial-gradient(circle at 50% 50%, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0) 60%)`;
            });
        }, 100);
    });


    // --- 3. SCROLL ANIMATIONS (TEXT & IMAGE) ---
    // Usando IntersectionObserver para melhor performance
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.2 // Dispara quando 20% do elemento estiver visível
    };

    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                observer.unobserve(entry.target); // Anima apenas uma vez
            }
        });
    }, observerOptions);

    // Seleciona elementos para animar
    const revealElements = document.querySelectorAll('.reveal-text, .reveal-image');
    revealElements.forEach(el => revealObserver.observe(el));


    // --- 4. VERTICAL 3D SCROLL (STACKING EFFECT) ---
    const stickySections = document.querySelectorAll('.sticky-section');
    
    window.addEventListener('scroll', () => {
        // Lógica existente mantida...
        stickySections.forEach((section, index) => {
            const nextSection = stickySections[index + 1];
            if (nextSection) {
                const nextRect = nextSection.getBoundingClientRect();
                const distanceToTop = nextRect.top;
                
                if (distanceToTop <= window.innerHeight && distanceToTop >= 0) {
                    const factor = 1 - (distanceToTop / window.innerHeight);
                    const scale = 1 - (factor * 0.1); 
                    const brightness = 1 - (factor * 0.5); 

                    section.style.transform = `scale(${scale})`;
                    section.style.filter = `brightness(${brightness})`;
                } else if (distanceToTop > window.innerHeight) {
                    section.style.transform = 'scale(1)';
                    section.style.filter = 'brightness(1)';
                }
            }
        });
    });


    // --- 5. HORIZONTAL SCROLL LOGIC ---
    const servicesSection = document.getElementById('services-section');
    const horizontalTrack = document.getElementById('horizontal-track');

    if (servicesSection && horizontalTrack) {
        window.addEventListener('scroll', () => {
            const rect = servicesSection.getBoundingClientRect();
            const sectionTop = rect.top;
            const sectionHeight = rect.height;
            const viewportHeight = window.innerHeight;

            const scrollDist = sectionHeight - viewportHeight;
            const scrolled = -sectionTop;

            if (scrolled > 0 && scrolled < scrollDist) {
                const progress = scrolled / scrollDist;
                const trackWidth = horizontalTrack.scrollWidth;
                const maxTranslate = trackWidth - window.innerWidth;
                const translateX = -(progress * maxTranslate);
                horizontalTrack.style.transform = `translateX(${translateX}px)`;
            } else if (scrolled <= 0) {
                horizontalTrack.style.transform = `translateX(0px)`;
            } else {
                const trackWidth = horizontalTrack.scrollWidth;
                const maxTranslate = trackWidth - window.innerWidth;
                horizontalTrack.style.transform = `translateX(-${maxTranslate}px)`;
            }
        });
    }

    // --- 6. FOOTER REVEAL 3D EFFECT ---
    const footer = document.getElementById('footer-reveal');
    
    window.addEventListener('scroll', () => {
        const distanceToBottom = document.documentElement.scrollHeight - window.scrollY - window.innerHeight;
        
        if (distanceToBottom < 50) {
            footer.classList.add('active-footer');
        } else {
            footer.classList.remove('active-footer');
        }
    });

});