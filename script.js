// Elementos del DOM
const envelopeWrapper = document.querySelector('.envelope-wrapper');
const envelope = document.querySelector('.envelope');
const letter = document.querySelector('.letter');
const heart = document.querySelector('.heart');
const mainContainer = document.querySelector('#main-container');
const finalHeartContainer = document.querySelector('#final-heart-container');
const particlesContainer = document.querySelector('#particles-container');

let isOpen = false;
let timerStarted = false;

// --- Animaciones Iniciales (GSAP) ---

// Latido del corazón inicial
gsap.to(heart, {
    scale: 1.2,
    duration: 0.6,
    repeat: -1,
    yoyo: true,
    ease: "power1.inOut"
});

// Efecto flotante para el sobre
gsap.to(envelopeWrapper, {
    y: -20,
    rotation: 2,
    duration: 2,
    repeat: -1,
    yoyo: true,
    ease: "power1.inOut"
});

// --- Lógica de Partículas ---

function createParticle() {
    const particle = document.createElement('div');
    particle.className = 'particle';
    particle.innerHTML = '❤️';
    particle.style.left = Math.random() * 100 + 'vw';
    particle.style.fontSize = (Math.random() * 20 + 10) + 'px';
    particlesContainer.appendChild(particle);

    gsap.fromTo(particle, 
        { y: '100vh', opacity: 0 },
        { 
            y: '-10vh', 
            opacity: 0.8, 
            duration: Math.random() * 3 + 2, 
            ease: "none",
            onComplete: () => particle.remove()
        }
    );
}

// Crear partículas periódicamente
const particleInterval = setInterval(createParticle, 400); // Un poco más lento para móviles

// --- Lógica de Apertura ---

const openLetter = () => {
    if (isOpen) return;
    isOpen = true;

    const tl = gsap.timeline();

    // 1. Mover el corazón
    tl.to(heart, {
        scale: 1.5,
        duration: 0.3,
        ease: "back.out(1.7)"
    })
    .to(heart, {
        y: -100, // Menos desplazamiento en móvil
        opacity: 0,
        duration: 0.5,
        ease: "power2.in"
    }, "+=0.2");

    // 2. Abrir la solapa
    tl.to('.envelope', {
        onStart: () => envelope.classList.add('flap-open'),
        duration: 0.1
    }, "-=0.3");

    // 3. Sacar la carta
    tl.to(letter, {
        y: '-110%', // Usar porcentaje para mejor adaptabilidad
        zIndex: 10,
        duration: 0.8,
        ease: "power2.out"
    }, "+=0.2");

    // 4. Animación de texto (revelar párrafos uno por uno)
    tl.from('.text strong, .text p', {
        opacity: 0,
        y: 20,
        stagger: 0.3,
        duration: 0.8,
        ease: "power2.out"
    }, "-=0.2");

    // Iniciar cronómetro de 15 segundos
    if (!timerStarted) {
        timerStarted = true;
        setTimeout(showFinalSurprise, 15000);
    }
};

const showFinalSurprise = () => {
    // Detener la generación de partículas pequeñas para ahorrar recursos
    clearInterval(particleInterval);

    // Desvanecer todo lo actual
    gsap.to(['#main-container', 'h1'], {
        opacity: 0,
        duration: 1.5,
        stagger: 0.2,
        onComplete: () => {
            mainContainer.style.display = 'none';
            document.querySelector('h1').style.display = 'none';
            
            // Mostrar sorpresa final
            finalHeartContainer.style.display = 'flex';
            gsap.to(finalHeartContainer, {
                opacity: 1,
                duration: 1.5,
                ease: "power2.inOut"
            });

            // Animación de entrada para el corazón gigante y mensaje
            gsap.from('.big-heart', {
                scale: 0,
                duration: 1.2,
                ease: "back.out(1.5)"
            });
            gsap.from('.final-message', {
                y: 30,
                opacity: 0,
                duration: 1,
                delay: 0.8
            });
        }
    });
};

// --- Eventos ---

envelopeWrapper.addEventListener('click', openLetter);

// Estilos extra para la solapa (inyectados para control total con GSAP si fuera necesario, 
// pero usaremos una clase simple para el pseudo-elemento)
const style = document.createElement('style');
style.textContent = `
    .envelope.flap-open::before {
        transform: rotateX(180deg);
        z-index: 0;
        transition: transform 0.6s ease-in-out;
    }
`;
document.head.appendChild(style);
