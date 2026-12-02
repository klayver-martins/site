/* =========================================================
   Lipplus · Landing v2
   - Monta os mockups de celular a partir dos <template>
   - Menu mobile, FAQ, carrossel de depoimentos
   - Ícones (Lucide) e animações pontuais (GSAP + ScrollTrigger)
   ========================================================= */

/* ---------- Celulares (templates reutilizados) ---------- */
document.querySelectorAll('[data-phone]').forEach((el) => {
  const tpl = document.getElementById('tpl-' + el.dataset.phone);
  if (tpl) el.appendChild(tpl.content.cloneNode(true));
});

/* ---------- Menu mobile ---------- */
const menuBtn = document.getElementById('menuBtn');
const menu = document.getElementById('mobileMenu');
menuBtn.addEventListener('click', () => {
  const open = !menu.classList.toggle('hidden');
  menuBtn.setAttribute('aria-expanded', open);
});
menu.addEventListener('click', (e) => {
  if (e.target.closest('a')) {
    menu.classList.add('hidden');
    menuBtn.setAttribute('aria-expanded', 'false');
  }
});

/* ---------- FAQ ---------- */
const FAQ = [
  ['Quem pode usar o Lipplus?', 'O Lipplus é exclusivo para estabelecimentos clientes da Lippaus Distribuidora, como bares, restaurantes, mercados, mercearias, adegas e conveniências.'],
  ['Como faço meu primeiro acesso?', 'Baixe o app, informe o CPF ou CNPJ do seu cadastro e siga as instruções de acesso. Se tiver dificuldade, seu vendedor Lippaus ajuda no cadastro.'],
  ['Ainda não sou cliente Lippaus. Posso usar?', 'Primeiro é preciso se cadastrar como cliente da Lippaus. Clique em Seja cliente, no topo do site, e preencha o formulário: a equipe comercial entra em contato.'],
  ['Os preços do app são os mesmos do vendedor?', 'Sim. O app mostra os preços e condições da sua tabela, além de ofertas exclusivas para pedidos feitos pelo Lipplus quando houver campanha ativa.'],
  ['Como funciona o Clube Lipplus?', 'O Clube Lipplus é exclusivo para compras feitas pelo app: a cada R$ 1,00 gasto em produtos participantes você acumula 1 ponto. Os pontos são liberados em até 2 dias úteis após a confirmação da entrega e podem ser trocados por produtos resgatáveis. O regulamento completo e os produtos que pontuam estão disponíveis dentro do app.'],
  ['O app tem algum custo?', 'Não. O Lipplus é gratuito para clientes Lippaus, na Google Play e na App Store.'],
  ['Continuo sendo atendido pelo meu vendedor?', 'Sim. O app é mais um canal de compra: você pode pedir sozinho quando quiser e continuar contando com o seu vendedor.'],
];

const faqEl = document.getElementById('faq');
faqEl.innerHTML = FAQ.map(([q, a], i) => `
  <details name="faq" class="group rounded-[20px] px-6 py-5 transition-colors open:border open:border-line open:bg-white open:shadow-card md:px-7" ${i === 0 ? 'open' : ''}>
    <summary class="flex cursor-pointer items-center justify-between gap-4 text-[17px] font-semibold">
      <span>${q}</span>
      <span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-ink transition-colors group-open:bg-brand-500 group-open:text-white">
        <i data-lucide="plus" class="faq-plus h-[18px] w-[18px]" stroke-width="2.5"></i>
        <i data-lucide="minus" class="faq-minus h-[18px] w-[18px]" stroke-width="2.5"></i>
      </span>
    </summary>
    <div class="faq-answer overflow-hidden"><p class="pr-10 pt-3 text-sm leading-relaxed text-mute">${a}</p></div>
  </details>`).join('');

/* ---------- Carrossel de depoimentos (mobile) ---------- */
const tGrid = document.getElementById('tGrid');
document.querySelectorAll('[data-t]').forEach((b) =>
  b.addEventListener('click', () => {
    tGrid.scrollBy({ left: Number(b.dataset.t) * tGrid.clientWidth * 0.85, behavior: 'smooth' });
  })
);

/* ---------- Ícones (Lucide) ---------- */
// Roda depois dos templates e do FAQ, para pegar todos os <i data-lucide>.
if (window.lucide) lucide.createIcons();

/* =========================================================
   Animações (GSAP)
   Pontos escolhidos — o resto da página fica parado de propósito:
   1. Hero: entrada do texto e dos celulares + brilho de fundo "respirando"
   2. Títulos de seção: sobem ao entrar na tela (uma vez)
   3. Grupos de cards/listas: entram em sequência (stagger)
   4. Celulares das seções: leve parallax no scroll
   5. Selo "24h por dia": flutua devagar
   6. Clube: contador de pontos 0 → 3.926 e selo "R$ 1,00 = 1 ponto"
   7. FAQ: abre/fecha com altura animada
   Respeita "reduzir movimento" do sistema operacional.
   ========================================================= */
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (window.gsap && !reduceMotion) {
  gsap.registerPlugin(ScrollTrigger);
  gsap.defaults({ ease: 'power3.out', duration: 0.8 });

  /* 0. ROLAGEM SUAVE (Lenis) ----------------------------- */
  // Inércia leve na rolagem, sincronizada com o ScrollTrigger.
  if (window.Lenis) {
    const lenis = new Lenis({ duration: 1.15, easing: (t) => 1 - Math.pow(1 - t, 3), smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);

    // Links internos (#secao) também deslizam suavemente
    document.querySelectorAll('a[href^="#"]').forEach((a) => {
      a.addEventListener('click', (e) => {
        const target = document.querySelector(a.getAttribute('href'));
        if (!target) return;
        e.preventDefault();
        lenis.scrollTo(target, { offset: a.getAttribute('href') === '#topo' ? 0 : -16, duration: 1.4 });
      });
    });
  }

  /* 1. HERO -------------------------------------------- */
  const heroItems = document.querySelectorAll('[data-hero] > *');
  const heroPhones = gsap.utils.toArray('[data-hero-phones] .phone');

  gsap.timeline({ delay: 0.1 })
    .from('nav', { y: -20, autoAlpha: 0, duration: 0.6 })
    .from(heroItems, { y: 32, autoAlpha: 0, stagger: 0.1 }, '-=0.3')
    // celular do meio primeiro, os laterais logo depois
    .from(heroPhones[1] || [], { y: 140, autoAlpha: 0, duration: 1 }, '-=0.5')
    .from([heroPhones[0], heroPhones[2]].filter(Boolean), { y: 180, autoAlpha: 0, duration: 1, stagger: 0.08 }, '-=0.8')
    // anima o contêiner (os <a> têm transition do Tailwind, que brigaria com o GSAP)
    .from('[data-hero-badges]', { y: 16, autoAlpha: 0, duration: 0.5 }, '-=0.5');

  // brilhos do fundo se movendo devagar (dá vida sem chamar atenção)
  gsap.utils.toArray('[data-drift]').forEach((el, i) => {
    gsap.to(el, { x: i ? 60 : -50, y: i ? -40 : 50, scale: 1.12, duration: 9 + i * 2, ease: 'sine.inOut', yoyo: true, repeat: -1 });
  });

  // celulares laterais do hero sobem um pouco mais rápido no scroll
  if (heroPhones.length === 3) {
    [heroPhones[0], heroPhones[2]].forEach((p) =>
      gsap.to(p, { yPercent: -8, ease: 'none', scrollTrigger: { trigger: '[data-hero-phones]', start: 'top 70%', end: 'bottom top', scrub: true } })
    );
  }

  /* 2. TÍTULOS / BLOCOS ---------------------------------- */
  gsap.utils.toArray('[data-reveal]').forEach((el) => {
    gsap.from(el, { y: 40, autoAlpha: 0, scrollTrigger: { trigger: el, start: 'top 85%', once: true } });
  });

  /* 3. GRUPOS EM SEQUÊNCIA ------------------------------- */
  gsap.utils.toArray('[data-stagger]').forEach((group) => {
    gsap.from(group.children, {
      y: 36, autoAlpha: 0, stagger: 0.12, duration: 0.7,
      scrollTrigger: { trigger: group, start: 'top 82%', once: true },
    });
  });

  /* 4. PARALLAX DOS CELULARES DAS SEÇÕES ----------------- */
  gsap.utils.toArray('#para-quem [data-phone] .phone, #clube [data-phone] .phone, #download [data-phone] .phone').forEach((p) => {
    gsap.fromTo(p, { y: 40 }, { y: -40, ease: 'none', scrollTrigger: { trigger: p.closest('section'), start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  /* 5. SELO FLUTUANTE ------------------------------------ */
  gsap.to('[data-float]', { y: -12, duration: 2.4, ease: 'sine.inOut', yoyo: true, repeat: -1 });

  /* 6. CLUBE: CONTADOR + SELO ---------------------------- */
  const counter = document.querySelector('#clube [data-count]');
  if (counter) {
    const target = Number(counter.dataset.count);
    const obj = { v: 0 };
    gsap.to(obj, {
      v: target, duration: 1.8, ease: 'power2.out',
      onUpdate: () => { counter.textContent = Math.round(obj.v).toLocaleString('pt-BR'); },
      scrollTrigger: { trigger: counter, start: 'top 80%', once: true },
    });
  }
  gsap.from('[data-pop]', {
    scale: 0.85, autoAlpha: 0, duration: 0.7, ease: 'back.out(1.8)',
    scrollTrigger: { trigger: '[data-pop]', start: 'top 85%', once: true },
  });

  /* 7. FAQ: ABRIR / FECHAR COM ALTURA -------------------- */
  faqEl.querySelectorAll('details').forEach((d) => {
    const summary = d.querySelector('summary');
    const answer = d.querySelector('.faq-answer');
    summary.addEventListener('click', (e) => {
      e.preventDefault();
      if (d.open) {
        gsap.to(answer, { height: 0, autoAlpha: 0, duration: 0.35, ease: 'power2.inOut', onComplete: () => { d.open = false; gsap.set(answer, { clearProps: 'all' }); } });
      } else {
        // fecha o que estiver aberto (comportamento de acordeão)
        faqEl.querySelectorAll('details[open]').forEach((o) => { o.open = false; });
        d.open = true;
        gsap.from(answer, { height: 0, autoAlpha: 0, duration: 0.45, ease: 'power2.out', clearProps: 'all' });
      }
    });
  });
}
