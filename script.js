document.addEventListener('DOMContentLoaded', () => {
    
    // --- 1. NAVBAR LOGIC ---
    const navbar = document.getElementById('navbar');

    function checkNavbar() {
        if (window.scrollY > 10) {
            navbar.classList.add('navbar-hidden');
        } else {
            navbar.classList.remove('navbar-hidden');
        }
    }

    window.addEventListener('scroll', checkNavbar, { passive: true });
    checkNavbar();


    // --- 2. CARD 3D TILT ---
    const cardContainer = document.getElementById('cardContainer');
    const cardWrapper = document.getElementById('businessCard');
    const glare = document.querySelector('.glare');
    const tiltMax = 15;
    
    // Pause float animation on hover for easier interaction
    cardContainer.addEventListener('mouseenter', () => {
        cardContainer.style.animationPlayState = 'paused';
    });
    
    cardContainer.addEventListener('mouseleave', () => {
        cardContainer.style.animationPlayState = 'running';
        handleLeave();
    });
    
    function handleMove(clientX, clientY) {
        const rect = cardContainer.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        
        const x = clientX - centerX;
        const y = clientY - centerY;
        
        const pctX = x / (rect.width / 2);
        const pctY = y / (rect.height / 2);
        
        const rotateX = -pctY * tiltMax; 
        const rotateY = pctX * tiltMax;
        
        cardWrapper.classList.remove('smooth-return');
        cardWrapper.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
        
        const glareX = 50 + (pctX * 40);
        const glareY = 50 + (pctY * 40);
        glare.style.background = `radial-gradient(circle at ${glareX}% ${glareY}%, rgba(255,255,255,0.3) 0%, rgba(255,255,255,0) 80%)`;
        glare.style.opacity = '1';
    }

    function handleLeave() {
        cardWrapper.classList.add('smooth-return');
        cardWrapper.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg)`;
        glare.style.opacity = '0';
    }

    cardContainer.addEventListener('mousemove', (e) => handleMove(e.clientX, e.clientY));

    cardContainer.addEventListener('touchmove', (e) => {
        const touch = e.touches[0];
        handleMove(touch.clientX, touch.clientY);
    }, { passive: true });

    cardContainer.addEventListener('touchend', () => {
        handleLeave();
        cardContainer.style.animationPlayState = 'running';
    });


    // --- 3. SCROLL REVEAL ANIMATIONS ---
    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                observer.unobserve(entry.target);
            }
        });
    }, {
        root: null,
        threshold: 0.15
    });

    document.querySelectorAll('.reveal-text, .reveal-image').forEach(el => revealObserver.observe(el));


    // --- 4. VERTICAL STACKING EFFECT ---
    const stickySections = document.querySelectorAll('.sticky-section');
    
    function animateStacking() {
        stickySections.forEach((section, index) => {
            const nextSection = stickySections[index + 1];
            if (nextSection) {
                const rect = section.getBoundingClientRect();
                const nextRect = nextSection.getBoundingClientRect();
                const distanceToTop = nextRect.top;
                const windowHeight = window.innerHeight;
                
                if (distanceToTop <= windowHeight) {
                    const factor = 1 - (distanceToTop / windowHeight);
                    const scale = 1 - (factor * 0.05); 
                    const brightness = 1 - (factor * 0.4); 
                    
                    section.style.transform = `scale(${scale})`;
                    section.style.filter = `brightness(${brightness})`;
                } else {
                    section.style.transform = 'scale(1)';
                    section.style.filter = 'brightness(1)';
                }
            }
        });
        requestAnimationFrame(animateStacking);
    }
    requestAnimationFrame(animateStacking);


    // --- 5. HORIZONTAL SCROLL LOGIC ---
    const servicesSection = document.getElementById('services-section');
    const horizontalTrack = document.getElementById('horizontal-track');

    function handleHorizontalScroll() {
        if (!servicesSection || !horizontalTrack) return;

        const rect = servicesSection.getBoundingClientRect();
        const sectionTop = rect.top;
        const sectionHeight = rect.height;
        const viewportHeight = window.innerHeight;

        const scrollableDistance = sectionHeight - viewportHeight;
        const scrolled = -sectionTop;

        if (scrolled >= 0 && scrolled <= scrollableDistance) {
            const progress = scrolled / scrollableDistance;
            const trackWidth = horizontalTrack.scrollWidth;
            const amountToMove = trackWidth - window.innerWidth;
            const translateX = -(progress * amountToMove);
            horizontalTrack.style.transform = `translate3d(${translateX}px, 0, 0)`;
        } 
        else if (scrolled < 0) {
            horizontalTrack.style.transform = `translate3d(0px, 0, 0)`;
        } 
        else {
            const trackWidth = horizontalTrack.scrollWidth;
            const amountToMove = trackWidth - window.innerWidth;
            horizontalTrack.style.transform = `translate3d(-${amountToMove}px, 0, 0)`;
        }
        
        requestAnimationFrame(handleHorizontalScroll);
    }
    requestAnimationFrame(handleHorizontalScroll);


    // --- 6. FOOTER REVEAL LOGIC & ANIMATION ---
    const footer = document.getElementById('footer-reveal');
    
    function checkFooterReveal() {
        const totalHeight = document.documentElement.scrollHeight;
        const currentPos = window.scrollY + window.innerHeight;
        const distanceBottom = totalHeight - currentPos;
        
        // Ajustado para disparar a animação quando o rodapé começa a ficar visível
        const footerHeight = window.innerHeight;
        
        // Se a distância para o fundo for menor que a altura do rodapé (significa que ele está visível)
        if (distanceBottom < footerHeight * 0.8) {
           footer.classList.add('active-footer');
        } else {
           footer.classList.remove('active-footer');
        }
    }

    window.addEventListener('scroll', checkFooterReveal, { passive: true });

    // ... Código anterior do Tilt ...

    // --- LOGICA DO FLIP (VIRAR) ---
    const cardFlipInner = document.getElementById('cardFlipInner');
    
    // Adiciona o evento de clique ao container principal
    cardContainer.addEventListener('click', () => {
        cardFlipInner.classList.toggle('is-flipped');
    });

    // Opcional: Se quiser que o cartão desvire automaticamente quando o mouse sair
    /*
    cardContainer.addEventListener('mouseleave', () => {
        // Remove o flip se o mouse sair (opcional, remova os comentários se quiser esse comportamento)
        // cardFlipInner.classList.remove('is-flipped');
        
        // Mantém a lógica original de resetar o tilt
        cardContainer.style.animationPlayState = 'running';
        handleLeave();
    });
    */
});