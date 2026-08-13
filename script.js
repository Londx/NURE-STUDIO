// ===== Stars background =====
const starsWrap = document.getElementById('stars');
if(starsWrap){
  for(let i=0;i<60;i++){
    const s = document.createElement('span');
    s.style.top = Math.random()*100+'%';
    s.style.left = Math.random()*100+'%';
    s.style.animationDelay = (Math.random()*4)+'s';
    s.style.width = s.style.height = (Math.random()*2+1)+'px';
    starsWrap.appendChild(s);
  }
}

// ===== Navbar on scroll =====
const header = document.getElementById('header');
if(header){
  window.addEventListener('scroll', ()=>{
    header.classList.toggle('scrolled', window.scrollY > 30);
  });
}

// ===== Nav indicator (desliza atrás do link) =====
const navLinks = document.getElementById('navLinks');
const navIndicator = document.getElementById('navIndicator');
const navItems = Array.from(navLinks.querySelectorAll('a'));

function moveIndicatorTo(el){
  if(!el) return;
  const wrapRect = navLinks.getBoundingClientRect();
  const r = el.getBoundingClientRect();
  navIndicator.style.left = (r.left - wrapRect.left - 10) + 'px';
  navIndicator.style.width = (r.width + 20) + 'px';
}

let activeLink = navItems[0];

navItems.forEach(a=>{
  a.addEventListener('mouseenter', ()=> moveIndicatorTo(a));
});
navLinks.addEventListener('mouseleave', ()=> moveIndicatorTo(activeLink));

// posiciona o indicador assim que a fonte carrega e no load
window.addEventListener('load', ()=>{
  moveIndicatorTo(activeLink);
  navLinks.classList.add('ready');
});
window.addEventListener('resize', ()=> moveIndicatorTo(activeLink));

// ===== Scroll-spy: destaca o link da seção visível =====
const spySections = navItems
  .map(a => document.getElementById(a.dataset.section))
  .filter(Boolean);

const spyObserver = new IntersectionObserver((entries)=>{
  entries.forEach(entry=>{
    if(entry.isIntersecting){
      const id = entry.target.id;
      const link = navItems.find(a => a.dataset.section === id);
      if(link){
        navItems.forEach(a=>a.classList.remove('active'));
        link.classList.add('active');
        activeLink = link;
        moveIndicatorTo(link);
      }
    }
  });
}, {rootMargin:'-45% 0px -50% 0px', threshold:0});

spySections.forEach(sec => spyObserver.observe(sec));

// ===== Scroll reveal =====
const revealEls = document.querySelectorAll('.reveal, .feature, .card, .lab-card');
const io = new IntersectionObserver((entries)=>{
  entries.forEach(e=>{
    if(e.isIntersecting){
      e.target.classList.add('in');
      io.unobserve(e.target);
    }
  });
}, {threshold:.15});
revealEls.forEach(el=>io.observe(el));

// ===== Laptop tilt on mouse move (só existe na home) =====
const laptop = document.getElementById('laptop');
const laptopWrap = document.querySelector('.laptop-wrap');
if(laptop && laptopWrap){
  laptopWrap.addEventListener('mousemove',(e)=>{
    const rect = laptopWrap.getBoundingClientRect();
    const x = (e.clientX - rect.left)/rect.width - .5;
    const y = (e.clientY - rect.top)/rect.height - .5;
    laptop.style.transform = `rotateX(${8 - y*10}deg) rotateY(${-10 + x*14}deg)`;
  });
  laptopWrap.addEventListener('mouseleave',()=>{
    laptop.style.transform = 'rotateX(8deg) rotateY(-10deg)';
  });
}

// ===== Magnetic buttons =====
document.querySelectorAll('.btn').forEach(btn=>{
  btn.addEventListener('mousemove',(e)=>{
    const r = btn.getBoundingClientRect();
    const x = e.clientX - r.left - r.width/2;
    const y = e.clientY - r.top - r.height/2;
    btn.style.transform = `translate(${x*0.18}px, ${y*0.35}px)`;
  });
  btn.addEventListener('mouseleave',()=>{ btn.style.transform=''; });
});

// ===== Card tilt =====
document.querySelectorAll('.card').forEach(card=>{
  card.addEventListener('mousemove',(e)=>{
    const r = card.getBoundingClientRect();
    const x = (e.clientX - r.left)/r.width - .5;
    const y = (e.clientY - r.top)/r.height - .5;
    card.style.transform = `translateY(-10px) rotateX(${-y*6}deg) rotateY(${x*8}deg)`;
  });
  card.addEventListener('mouseleave',()=>{ card.style.transform=''; });
});

// ===== Global cursor particle trail =====
(function(){
  const canvas = document.getElementById('particleCanvas');
  if(!canvas) return;
  const ctx = canvas.getContext('2d');
  function resize(){ canvas.width = innerWidth; canvas.height = innerHeight; }
  resize(); window.addEventListener('resize', resize);
  let particles = [];
  let mx=-100, my=-100;
  window.addEventListener('mousemove', (e)=>{
    mx=e.clientX; my=e.clientY;
    for(let i=0;i<2;i++){
      particles.push({
        x:mx, y:my,
        vx:(Math.random()-.5)*1.4, vy:(Math.random()-.5)*1.4,
        life:1, r: Math.random()*2+1
      });
    }
    if(particles.length>140) particles.splice(0, particles.length-140);
  });
  function loop(){
    ctx.clearRect(0,0,canvas.width,canvas.height);
    particles.forEach(p=>{
      p.x+=p.vx; p.y+=p.vy; p.life-=.02;
      const radius = Math.max(0, p.r*p.life);
      if(radius <= 0) return;
      ctx.beginPath();
      ctx.arc(p.x,p.y,radius,0,Math.PI*2);
      ctx.fillStyle = `rgba(139,92,246,${Math.max(0,p.life)*.7})`;
      ctx.fill();
    });
    particles = particles.filter(p=>p.life>0.001);
    requestAnimationFrame(loop);
  }
  loop();
})();

// ================================================================
// PÁGINA: EXPLORAR — tilt 3D e reveal dos cards de universo
// (querySelectorAll retorna lista vazia em páginas sem .uni-card,
// então isso não quebra em nenhuma outra página)
// ================================================================
document.querySelectorAll('.uni-card').forEach(card=>{
  card.addEventListener('mousemove',(e)=>{
    const r = card.getBoundingClientRect();
    const x = (e.clientX - r.left)/r.width - .5;
    const y = (e.clientY - r.top)/r.height - .5;
    card.style.transform = `translateY(-12px) rotateX(${-y*6}deg) rotateY(${x*8}deg)`;
  });
  card.addEventListener('mouseleave',()=>{ card.style.transform=''; });
});

const uniIo = new IntersectionObserver((entries)=>{
  entries.forEach(e=>{
    if(e.isIntersecting){ e.target.classList.add('in'); uniIo.unobserve(e.target); }
  });
}, {threshold:.15});
document.querySelectorAll('.uni-card').forEach(el=>uniIo.observe(el));

// ================================================================
// PÁGINA: PARA MEU NEGÓCIO — reveal dos service-cards + clique nas
// perguntas de "Qual combina com você?" destaca e rola até o card
// (querySelectorAll vazio em outras páginas = não faz nada, sem erro)
// ================================================================
const serviceIo = new IntersectionObserver((entries)=>{
  entries.forEach(e=>{
    if(e.isIntersecting){ e.target.classList.add('in'); serviceIo.unobserve(e.target); }
  });
}, {threshold:.15});
document.querySelectorAll('.service-card').forEach(el=>serviceIo.observe(el));

document.querySelectorAll('.match-row').forEach(row=>{
  row.addEventListener('click', ()=>{
    const targetId = row.dataset.target;
    const target = document.getElementById(targetId);
    if(!target) return;
    target.scrollIntoView({behavior:'smooth', block:'center'});
    document.querySelectorAll('.service-card').forEach(c=>c.classList.remove('highlight'));
    // pequeno delay pra garantir que o scroll já começou antes do highlight
    setTimeout(()=>{
      target.classList.add('highlight');
      setTimeout(()=> target.classList.remove('highlight'), 1200);
    }, 300);
  });
});