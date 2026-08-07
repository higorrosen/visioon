/* =========================================
   LÓGICA DA MALHA REATIVA (CANVAS)
   ========================================= */
const canvas = document.getElementById('networkCanvas');
const ctx = canvas.getContext('2d');
const heroSection = document.getElementById('inicio');

let particlesArray = [];
let mouse = { x: null, y: null };

// Capta a posição do mouse quando ele se move sobre o Hero
window.addEventListener('mousemove', (e) => {
    mouse.x = e.x;
    mouse.y = e.y;
});

// Reseta a posição do mouse se sair da janela
window.addEventListener('mouseout', () => {
    mouse.x = null;
    mouse.y = null;
});

// Recalcula o tamanho se a janela for redimensionada
window.addEventListener('resize', () => {
    canvas.width = window.innerWidth;
    canvas.height = heroSection.offsetHeight;
    initCanvas();
});

function initCanvas() {
    canvas.width = window.innerWidth;
    // O canvas vai ocupar a altura exata da Hero Section
    canvas.height = heroSection.offsetHeight; 
    
    particlesArray = [];
    // Densidade de pontos na tela
    let numberOfParticles = (canvas.width * canvas.height) / 12000; 
    
    for (let i = 0; i < numberOfParticles; i++) {
        let x = Math.random() * canvas.width;
        let y = Math.random() * canvas.height;
        let dirX = (Math.random() * 1.5) - 0.75;
        let dirY = (Math.random() * 1.5) - 0.75;
        let size = Math.random() * 2 + 1;
        particlesArray.push({ x, y, dirX, dirY, size });
    }
}

function animateCanvas() {
    requestAnimationFrame(animateCanvas);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    for (let i = 0; i < particlesArray.length; i++) {
        let p = particlesArray[i];
        p.x += p.dirX;
        p.y += p.dirY;
        
        // Rebater nas bordas suavemente
        if (p.x < 0 || p.x > canvas.width) p.dirX = -p.dirX;
        if (p.y < 0 || p.y > canvas.height) p.dirY = -p.dirY;
        
        // Desenha o nó (ponto)
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = '#ea5c15'; // Cor Laranja Principal
        ctx.fill();
        
        // Avalia conexões com os outros nós
        for (let j = i; j < particlesArray.length; j++) {
            let p2 = particlesArray[j];
            let distance = Math.sqrt((p.x - p2.x)**2 + (p.y - p2.y)**2);
            
            // Verifica a distância do mouse para fazer as linhas brilharem
            let mouseDist = 1000; // Valor alto padrão
            if(mouse.x != null && mouse.y != null) {
               mouseDist = Math.sqrt((mouse.x - p.x)**2 + (mouse.y - p.y)**2);
            }
            
            if (distance < 130) {
                ctx.beginPath();
                // Aumenta a opacidade (brilho) se estiver perto do mouse
                let opacity = mouseDist < 200 ? 0.9 : 0.15;
                ctx.strokeStyle = `rgba(234, 92, 21, ${opacity})`;
                ctx.lineWidth = 1;
                ctx.moveTo(p.x, p.y);
                ctx.lineTo(p2.x, p2.y);
                ctx.stroke();
            }
        }
    }
}

// Iniciar
initCanvas();
animateCanvas();

/* =========================================
   ANIMAÇÃO DOS CONTADORES DE IMPACTO
   ========================================= */
const counters = document.querySelectorAll('.stat-number');
const speed = 100; // Quanto menor o número, mais rápida a contagem

// O Observador verifica quando a seção aparece na tela
const observer = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const counter = entry.target;
            const target = +counter.getAttribute('data-target');
            const prefix = counter.getAttribute('data-prefix') || '';
            const suffix = counter.getAttribute('data-suffix') || '';
            
            const updateCount = () => {
                // Pega o valor atual (removendo pontos e prefixos para cálculo)
                const currentStr = counter.innerText.replace(/\D/g, '');
                const count = +currentStr;
                
                // Calcula o incremento
                const inc = target / speed;
                
                if (count < target) {
                    // Adiciona o incremento, formata com pontos e chama a função de novo
                    counter.innerText = prefix + Math.ceil(count + inc).toLocaleString('pt-BR') + suffix;
                    setTimeout(updateCount, 15);
                } else {
                    // Garante que o número final seja exato
                    counter.innerText = prefix + target.toLocaleString('pt-BR') + suffix;
                }
            };
            
            updateCount();
            observer.unobserve(counter); // Faz a animação acontecer apenas uma vez
        }
    });
}, { threshold: 0.5 }); // Só inicia quando 50% do card estiver visível

// Inicia a observação de cada número
counters.forEach(counter => {
    observer.observe(counter);
});
