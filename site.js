const WA = '5519993069898';
// textos do formulário por idioma (<html lang>)
const T = {
  pt: { err: 'Preencha nome, tipo de evento, data e cidade.', oi: 'Oi Gabriel! Quero um orçamento.', nome: 'Nome', evento: 'Evento', data: 'Data', cidade: 'Cidade', conv: 'Convidados', dur: 'Duração', som: 'Som e luz', det: 'Detalhes', assunto: 'Orçamento', copiada: 'Copiada!', mailCopiado: 'g.musi.br@gmail.com · copiado', mailAviso: 'Se o e-mail não abrir, a mensagem já foi copiada: cole e envie para g.musi.br@gmail.com.' },
  en: { err: 'Please fill in name, event type, date and city.', oi: 'Hi Gabriel! I would like a quote.', nome: 'Name', evento: 'Event', data: 'Date', cidade: 'City', conv: 'Guests', dur: 'Duration', som: 'Sound & light', det: 'Details', assunto: 'Quote', copiada: 'Copied!', mailCopiado: 'g.musi.br@gmail.com · copied', mailAviso: 'If your e-mail app does not open, the message is already copied: paste it and send to g.musi.br@gmail.com.' },
  es: { err: 'Completa nombre, tipo de evento, fecha y ciudad.', oi: '¡Hola Gabriel! Quiero un presupuesto.', nome: 'Nombre', evento: 'Evento', data: 'Fecha', cidade: 'Ciudad', conv: 'Invitados', dur: 'Duración', som: 'Sonido y luz', det: 'Detalles', assunto: 'Presupuesto', copiada: '¡Copiada!', mailCopiado: 'g.musi.br@gmail.com · copiado', mailAviso: 'Si tu e-mail no se abre, el mensaje ya está copiado: pégalo y envíalo a g.musi.br@gmail.com.' }
}[document.documentElement.lang.slice(0, 2)] ;
const form = document.getElementById('form');
const err = document.getElementById('form-err');
form.data.min = new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10); // data local, não UTC
document.getElementById('ano').textContent = new Date().getFullYear();

// botões dos cards pré-selecionam o tipo de evento
document.querySelectorAll('[data-tipo]').forEach(a => a.addEventListener('click', () => { form.tipo.value = a.dataset.tipo; }));
document.querySelectorAll('[data-pacote]').forEach(a => a.addEventListener('click', () => { form.projeto.value = a.dataset.pacote; }));

function mensagem() {
  for (const f of ['nome', 'tipo', 'data', 'cidade']) {
    if (!form[f].value.trim()) { err.textContent = T.err; form[f].focus(); return null; }
  }
  err.textContent = '';
  const v = n => form[n].value.trim();
  const data = v('data').split('-').reverse().join('/');
  return [
    T.oi,
    `${T.nome}: ${v('nome')}`,
    `${T.evento}: ${v('tipo')}`,
    `${T.data}: ${data}`,
    `${T.cidade}: ${v('cidade')}`,
    v('convidados') && `${T.conv}: ${v('convidados')}`,
    v('horas') && `${T.dur}: ${v('horas')}h`,
    `${form.projeto.labels[0].firstChild.textContent.trim()}: ${v('projeto')}`,
    `${T.som}: ${v('estrutura')}`,
    v('msg') && `${T.det}: ${v('msg')}`
  ].filter(Boolean).join('\n');
}
form.addEventListener('submit', e => {
  e.preventDefault();
  const m = mensagem(); if (m) window.open(`https://wa.me/${WA}?text=${encodeURIComponent(m)}`, '_blank', 'noopener');
});
document.getElementById('by-mail').addEventListener('click', () => {
  const m = mensagem(); if (!m) return;
  navigator.clipboard?.writeText(m);
  err.textContent = T.mailAviso;
  location.href = `mailto:g.musi.br@gmail.com?subject=${encodeURIComponent(T.assunto + ' — ' + form.tipo.value)}&body=${encodeURIComponent(m)}`;
});

// playlists: troca a aba e carrega o player do Spotify
const player = document.getElementById('player');
const tabs = document.querySelectorAll('.tabs button');
function tocar(b) {
  tabs.forEach(t => t.setAttribute('aria-selected', t === b));
  const tipo = b.dataset.pl ? 'playlist' : 'track';
  player.classList.toggle('track', tipo === 'track');
  player.innerHTML = `<iframe src="https://open.spotify.com/embed/${tipo}/${b.dataset.pl || b.dataset.tr}?theme=0" title="${b.textContent}" loading="lazy" allow="encrypted-media; clipboard-write; fullscreen; picture-in-picture"></iframe>`;
}
tabs.forEach(b => b.addEventListener('click', () => tocar(b)));
if (player) tocar(tabs[0]);

// entrada suave ao rolar
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12 });
document.querySelectorAll('.card, .proj, .vid, .kit, .steps div, .mini a').forEach(el => el.classList.add('rv'));
document.querySelectorAll('.rv').forEach(el => io.observe(el));

// vídeo só carrega no clique (site leve)
document.querySelectorAll('.vid').forEach(b => b.addEventListener('click', () => {
  b.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${b.dataset.yt}?autoplay=1" title="Set" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`;
  b.classList.add('on');
}, { once: true }));

// copiar bio: o texto é o parágrafo logo antes do botão
document.querySelectorAll('.bio-short button').forEach(b => b.addEventListener('click', async () => {
  await navigator.clipboard?.writeText(b.previousElementSibling.textContent);
  b.textContent = T.copiada;
}));

// e-mail: se o computador não tiver app de e-mail, o clique não faz nada; então copia o endereço e avisa
document.querySelectorAll('a[href^="mailto:"]').forEach(a => a.addEventListener('click', () => {
  navigator.clipboard?.writeText('g.musi.br@gmail.com');
  const t = a.textContent; a.textContent = T.mailCopiado;
  setTimeout(() => { a.textContent = t; }, 4000);
}));
