// Tele2Drive interface (no Node: only window.api via preload)
const $ = (id) => document.getElementById(id);
const api = window.api;
let estado = null;
const sPlatformPasta = () => !!(estado && (estado.platform === 'darwin' || estado.platform === 'linux'));
let telaAtual = 'unidade';
let aba = 'qr';
let qrPedido = false;
let editandoChave = false;   // public build: user asked to change the key from the login screen

const fmt = (b) => {
  if (!b) return '0 B';
  const u = ['B', 'KB', 'MB', 'GB', 'TB', 'PB'];
  const i = Math.min(Math.floor(Math.log(b) / Math.log(1024)), u.length - 1);
  return (b / 1024 ** i).toFixed(i ? 1 : 0) + ' ' + u[i];
};

function toast(msg, erro) {
  const t = $('toast');
  t.textContent = msg; t.className = 'toast' + (erro ? ' erro' : '');
  clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.add('oculto'), erro ? 7000 : 3500);
}

async function chamar(botao, fn, ...args) {
  if (botao) botao.disabled = true;
  const erroEl = botao && botao.closest('.cartao') ? botao.closest('.cartao').querySelector('.erro-inline') : null;
  if (erroEl) erroEl.classList.add('oculto');
  try {
    const r = await api[fn](...args);
    if (!r.ok) { toast(r.error, true); if (erroEl) { erroEl.textContent = r.error; erroEl.classList.remove('oculto'); } return null; }
    return r.data === undefined ? true : r.data;
  } finally { if (botao) botao.disabled = false; }
}

function mostrar(id) {
  for (const s of document.querySelectorAll('.tela')) s.classList.toggle('oculto', s.id !== id);
}

function render(s) {
  estado = s;
  const logado = s.status === 'conectado' || s.status === 'montado';
  if (s.versao) $('versaoApp').textContent = 'v' + s.versao;
  // The header carries navigation only after sign-in. Before that the window has a single job —
  // take the app key (public build) or show the QR code — so Options and Log stay out of the way.
  document.querySelector('nav').classList.toggle('oculto', !logado);
  document.querySelectorAll('.nav').forEach((b) => b.classList.remove('oculto'));
  $('usuario').innerHTML = s.user ? `Zalogowano jako<br><b></b>` : '';
  if (s.user) $('usuario').querySelector('b').textContent = s.user.name || s.user.phone;

  const semChave = !s.hasApi;
  const publico = s.variante === 'public';
  // The key form owns the screen when there is no key yet (first run of the public build) or when
  // the user asked to change it from the login screen.
  const formChave = semChave || editandoChave;
  $('semChave').classList.toggle('oculto', !semChave);
  $('telaLogin').classList.toggle('modo-chave', semChave);
  if (!logado) {
    telaAtual = 'unidade';   // nav is hidden while signed out: never leave a dead screen open
    mostrar('telaLogin');
    $('passoChave').classList.toggle('oculto', !formChave);
    $('btCancelarChave').classList.toggle('oculto', !editandoChave);
    $('linhaTrocarChave').classList.toggle('oculto', !(publico && !formChave));
    const reconectando = s.status === 'reconectando';
    $('passoReconectando').classList.toggle('oculto', !reconectando);
    $('dicaReconectando').textContent = s.semRede ? 'Brak połączenia z internetem lub Telegram nie odpowiada. Ponawianie próby... (Twoje dane logowania są nadal zapisane)' : 'Używam zapisanych danych logowania. Nie musisz ponownie skanować kodu.';
    const inicio = s.status === 'desconectado' || s.status === 'aguardando-qr';
    $('abas').classList.toggle('oculto', !inicio || formChave);
    $('passoQr').classList.toggle('oculto', formChave || !(inicio && aba === 'qr'));
    $('passoTel').classList.toggle('oculto', formChave || !(inicio && aba === 'tel'));
    $('passoCod').classList.toggle('oculto', s.status !== 'aguardando-codigo');
    $('passoSenha').classList.toggle('oculto', s.status !== 'aguardando-senha');
    document.querySelectorAll('.aba').forEach((x) => x.classList.toggle('ativo', x.dataset.aba === aba));
    if (s.qr) { $('qrImg').src = s.qr.dataUrl; $('qrCarregando').classList.add('oculto'); }
    else { $('qrImg').removeAttribute('src'); $('qrCarregando').classList.remove('oculto'); }
    // QR Code starts by itself, no clicking needed
    if (s.hasApi && !formChave && aba === 'qr' && s.status === 'desconectado' && !qrPedido) { qrPedido = true; api.qrIniciar(); }
    if (s.status === 'aguardando-qr') qrPedido = true;
  } else {
    qrPedido = false;
    mostrar({ unidade: 'telaUnidade', sync: 'telaSync', opcoes: 'telaOpcoes', registro: 'telaRegistro' }[telaAtual]);
    renderSync(s.sync);
  }

  // drive panel
  const m = s.mounted;
  $('disco').classList.toggle('montado', !!m);
  const pasta = s.platform === 'darwin' || s.platform === 'linux';
  const nome = s.driveName || 'Tele2Drive';
  $('discoTitulo').textContent = m ? (pasta ? nome : `${nome} (${m.letter}:)`) : nome;
  $('discoSub').textContent = m ? (pasta ? `Zamontowano w lokalizacji ${m.path || s.mountPoint}` : 'Zamontowano — otwórz dysk w Eksploratorze plików, tak jak zwykły dysk') : (logado ? 'Gotowy do zamontowania' : 'Rozłączono');
  $('discoUso').textContent = `${fmt(s.stats.bytes)} zajęte · nieograniczona przestrzeń`;
  $('btMontar').classList.toggle('oculto', !!m);
  $('btAbrir').classList.toggle('oculto', !m);
  $('btDesmontar').classList.toggle('oculto', !m);
  $('letra').closest('label').classList.toggle('oculto', pasta);
  $('btAbrir').textContent = s.platform === 'darwin' ? 'Otwórz w Finderze' : pasta ? 'Otwórz folder' : 'Otwórz w Eksploratorze plików';
  $('letra').disabled = !!m;
  const sel = $('letra');
  const letras = [...new Set([...(m ? [m.letter] : []), ...s.freeLetters])].sort();
  const atual = m ? m.letter : (sel.value || s.letter);
  if (sel.dataset.l !== letras.join()) {
    sel.innerHTML = letras.map((L) => `<option value="${L}">${L}:</option>`).join('');
    sel.dataset.l = letras.join();
  }
  sel.value = letras.includes(atual) ? atual : (letras.includes(s.letter) ? s.letter : letras[letras.length - 1] || '');
  $('nArq').textContent = s.stats.files.toLocaleString('pl-PL');
  $('nPastas').textContent = s.stats.dirs.toLocaleString('pl-PL');
  $('nUso').textContent = fmt(s.stats.bytes);
  $('nModo').textContent = m ? (m.mode === 'nfs' ? 'Finder' : m.mode === 'rclone' ? 'Pełny' : 'Natywny') : '—';
  $('avisoWinfsp').classList.toggle('oculto', pasta || s.winfsp);
  if (s.channel) $('nomeCanal').textContent = s.channel.title;
  const mi = s.miniaturas;
  $('infoMiniaturas').textContent = !mi || !mi.ligado ? 'Wyłączone.' : !s.mounted ? 'Uruchamia się po zamontowaniu dysku.'
    : mi.total ? `${mi.feitos.toLocaleString('pl-PL')} z ${mi.total.toLocaleString('pl-PL')} gotowych${mi.rodando ? '  — przygotowywanie...' : mi.feitos >= mi.total ? ' ✓' : ''}` : (mi.ativo ? 'Uruchamianie...' : '');
  $('infoPrevias').textContent = s.previas ? `W użyciu: ${fmt(s.previas.bytes)} of ${fmt(s.previas.limite)} (${s.previas.arquivos.toLocaleString('pl-PL')} podglądów)` : (s.cachePreviasMB === 0 ? 'Wyłączone: nic nie jest przechowywane na dysku.' : '');
  $('infoPastaCache').textContent = s.pastaCache || '';
  renderCifra(s.cifra);
  renderChave(s.apiKey);

  const at = $('atividade');
  if (!s.activity.length) at.innerHTML = '<p class="vazio">Brak transferów w tej chwili.</p>';
  else {
    at.innerHTML = '';
    for (const a of s.activity) {
      const pct = a.total ? Math.min(100, (a.done / a.total) * 100) : 0;
      const falhou = a.type === 'falhou';
      const el = document.createElement('div');
      el.className = 'item' + (falhou ? ' falhou' : '');
      el.innerHTML = `<span class="tipo"></span><span class="nome"></span><span class="medida"></span>${a.cancelavel ? '<button class="sec cancelar">Anuluj</button>' : a.descartavel ? '<button class="sec cancelar">Odrzuć</button>' : '<span></span>'}<div class="barra"><i style="width:${pct.toFixed(1)}%"></i></div>`;
      el.children[0].textContent = falhou ? 'failed' : a.type;
      el.children[1].textContent = a.name;
      el.children[1].title = a.name;
      el.children[2].textContent = falhou ? (a.error || 'Upload failed') : (a.total ? `${fmt(a.done)} / ${fmt(a.total)}` : fmt(a.done));
      if (falhou) el.children[2].title = a.error || 'Przesyłanie nie powiodło się';
      const bt = el.querySelector('.cancelar');
      if (bt) bt.onclick = () => chamar(null, a.descartavel ? 'descartarFalha' : 'cancelarTransferencia', a.id);
      at.appendChild(el);
    }
  }
  const log = $('log');
  const fim = log.scrollTop + log.clientHeight >= log.scrollHeight - 10;
  log.textContent = s.log.join('\n');
  if (fim) log.scrollTop = log.scrollHeight;
}

// ---------- events ----------
document.querySelectorAll('.nav').forEach((b) => b.addEventListener('click', async () => {
  document.querySelectorAll('.nav').forEach((x) => x.classList.toggle('ativo', x === b));
  telaAtual = b.dataset.tela;
  if (telaAtual === 'opcoes') carregarOpcoes();
  if (telaAtual === 'sync' && !conversas) carregarConversas();
  if (estado) render(estado);
}));

function normalizaTelefone(p) {
  let s = String(p || '').trim();
  let d = s.replace(/[^0-9]/g, '');
  if (s.startsWith('00')) d = d.slice(2); // 00xx -> +xx
  if (d.length < 8) return null;
  return '+' + d;
}

const previa = () => { const v = $('tel').value.trim(); const n = normalizaTelefone(v); $('telPrevia').textContent = v ? (n ? 'Kod zostanie wysłany na numer: ' + n : 'Niepełny numer: podaj numer kierunkowy kraju, np. +48 500 000 000.') : ''; };
$('tel').addEventListener('input', previa);
document.querySelectorAll('.aba').forEach((b) => b.addEventListener('click', () => {
  aba = b.dataset.aba;
  document.querySelectorAll('.aba').forEach((x) => x.classList.toggle('ativo', x === b));
  if (aba === 'tel') { api.qrCancelar(); setTimeout(() => $('tel').focus(), 50); }
  else qrPedido = false; // generates the QR again
  if (estado) render(estado);
}));
api.aoErro((m) => { toast(m, true); qrPedido = aba === 'qr'; setTimeout(() => { qrPedido = false; if (estado) render(estado); }, 5000); });
$('btCodigo').onclick = async () => {
  const r = await chamar($('btCodigo'), 'enviarCodigo', $('tel').value);
  if (r) { $('dicaCod').textContent = r.viaApp ? 'Kod dotarł w aplikacji Telegram (czat „Telegram”).' : 'Kod został wysłany SMS-em.'; setTimeout(() => $('cod').focus(), 50); }
};
$('btVoltarTel').onclick = () => { aba = 'tel'; render({ ...estado, status: 'desconectado' }); };
$('btEntrar').onclick = async () => {
  const r = await chamar($('btEntrar'), 'entrar', $('cod').value);
  if (r && !r.needPassword) toast('Zalogowano! Montowanie dysku...');
  if (r && r.needPassword) setTimeout(() => $('senha').focus(), 50);
};
$('btSenha').onclick = async () => {
  const r = await chamar($('btSenha'), 'senha', $('senha').value);
  $('senha').value = '';
  if (r) toast('Zalogowano! Montowanie dysku...');
};
for (const [inp, bt] of [['tel', 'btCodigo'], ['cod', 'btEntrar'], ['senha', 'btSenha']]) {
  $(inp).addEventListener('keydown', (e) => { if (e.key === 'Enter') $(bt).click(); });
}

$('btMontar').onclick = async () => {
  toast('Mounting the drive...');
  if (await chamar($('btMontar'), 'montar', sPlatformPasta() ? undefined : $('letra').value)) toast(sPlatformPasta() ? 'Zamontowano! Otwórz folder Tele2Drive.' : 'Dysk został zamontowany! Otwórz Eksplorator plików.');
};
$('btAbrir').onclick = () => api.abrirUnidade();
$('btOutraConta').onclick = () => { qrPedido = false; api.pararReconexao(); };
$('btWinfsp').onclick = async () => { toast('Instalowanie WinFsp... potwierdź komunikat systemu Windows.'); if (await chamar($('btWinfsp'), 'instalarWinfsp')) toast('WinFsp został zainstalowany! Dysk obsługuje teraz pliki o dowolnym rozmiarze.'); };
$('btDesmontar').onclick = () => chamar($('btDesmontar'), 'desmontar');
$('letra').addEventListener('focus', () => api.letras());

let pastaCacheEscolhida; // undefined = unchanged; '' = default
const modoEscolhido = () => (document.querySelector('input[name=modoEnvio]:checked') || {}).value || 'direto';
const atualizaModo = () => $('lblCache').classList.toggle('oculto', modoEscolhido() !== 'cache');
document.querySelectorAll('input[name=modoEnvio]').forEach((r) => r.addEventListener('change', atualizaModo));
async function carregarOpcoes() {
  const o = await chamar(null, 'opcoes');
  if (!o) return;
  $('optAutoMount').checked = o.autoMount;
  $('optAutoStart').checked = o.autoStart;
  $('optCache').value = o.cacheSizeGB;
  $('optDriveName').value = o.driveName;
  $('optMiniaturas').checked = o.miniaturas;
  document.querySelectorAll('input[name=modoEnvio]').forEach((r) => { r.checked = r.value === o.modoEnvio; });
  const sel = $('optPrevias');
  if (![...sel.options].some((x) => Number(x.value) === o.cachePreviasMB)) sel.add(new Option(`${o.cachePreviasMB} MB`, String(o.cachePreviasMB)));
  sel.value = String(o.cachePreviasMB);
  pastaCacheEscolhida = undefined;
  $('infoPastaCache').textContent = o.pastaCache;
  atualizaModo();
}
$('btPastaCache').onclick = async () => {
  const p = await chamar($('btPastaCache'), 'escolherPastaCache');
  if (p) { pastaCacheEscolhida = p; $('infoPastaCache').textContent = p + '  (kliknij Zapisz)'; }
};
$('btPastaPadrao').onclick = () => { pastaCacheEscolhida = ''; $('infoPastaCache').textContent = 'Folder domyślny (kliknij Zapisz'; };
$('btSalvarOpc').onclick = async () => {
  const o = { driveName: $('optDriveName').value, autoMount: $('optAutoMount').checked, autoStart: $('optAutoStart').checked, cacheSizeGB: Number($('optCache').value), miniaturas: $('optMiniaturas').checked, modoEnvio: modoEscolhido(), cachePreviasMB: Number($('optPrevias').value) };
  if (pastaCacheEscolhida !== undefined) o.pastaCache = pastaCacheEscolhida;
  const r = await chamar($('btSalvarOpc'), 'salvarOpcoes', o);
  if (!r) return;
  pastaCacheEscolhida = undefined;
  toast(r.remontar === 'feito' ? 'Zapisano ustawienia. Dysk został ponownie zamontowany z nowymi ustawieniami.' : r.remontar === 'depois' ? 'Zapisano ustawienia. Nowe ustawienia zostaną zastosowane po zakończeniu przesyłania plików i ponownym zamontowaniu dysku.' : 'Zapisano ustawienia.');
  carregarOpcoes();
};

// ---------- Telegram app key (api_id / api_hash) ----------
function renderChave(k) {
  if (!k) return;
  $('chaveStatus').textContent = k.source === 'user' ? `Używasz własnego klucza (api_id ${k.apiId}).`
    : k.source === 'builtin' ? `Używasz klucza wbudowanego w tę wersję programu (api_id ${k.apiId}).`
    : 'Brak klucza aplikacji: wpisz poniżej własny klucz, aby móc się zalogować.';
  $('chaveIntro').innerHTML = k.source === 'none'
    ? 'Ta kompilacja nie zawiera klucza aplikacji. Zarejestruj własny na stronie <a href="https://my.telegram.org/auth" target="_blank" rel="noopener">my.telegram.org</a> (narzędzia programistyczne API), a następnie wklej poniżej api_id i api_hash.'
    : 'Tele2Drive łączy się z Telegramem za pomocą klucza aplikacji (api_id i api_hash) zarejestrowanego na stronie <a href="https://my.telegram.org/auth" target="_blank" rel="noopener">my.telegram.org</a>. Ta wersja programu ma już wbudowany klucz, ale możesz użyć również własnego.';
  $('chaveDetalhes').open = k.source !== 'builtin';
  $('btLimparChave').disabled = k.source !== 'user';
}
const recarregarEstado = () => chamar(null, 'estado').then((x) => x && render(x));
async function salvarChave(idEl, hashEl, botao, primeiraVez) {
  const id = $(idEl).value.trim();
  const hash = $(hashEl).value.trim();
  if (!id || !hash) return toast('Wypełnij oba pola: api_id i api_hash.', true);
  if (!primeiraVez && !confirm('Zapisać ten klucz aplikacji? Jeśli jesteś zalogowany, nastąpi wylogowanie i konieczne będzie ponowne zeskanowanie kodu QR.')) return;
  const cartao = $(idEl).closest('.cartao');
  const erroEl = cartao && cartao.querySelector('.erro-inline');
  if (erroEl) erroEl.classList.add('oculto');
  const rotulo = botao && botao.textContent;
  if (primeiraVez && botao) { botao.disabled = true; botao.textContent = 'Sprawdzanie połączenia z Telegramem...'; }
  try {
    if (primeiraVez) {
      // Ask Telegram first: a wrong key would otherwise leave the user staring at a QR code
      // that never loads, with no hint about what is wrong.
      const r = await api.validarChaveApi(id, hash);
      if (!r.ok) {
        if (erroEl) { erroEl.textContent = r.error; erroEl.classList.remove('oculto'); }
        toast(r.error, true);
        return;
      }
    }
    if (await chamar(botao, 'salvarChaveApi', id, hash)) {
      $(idEl).value = ''; $(hashEl).value = '';
      toast('Klucz aplikacji został zaakceptowany. Zeskanuj kod QR, aby się zalogować.');
      editandoChave = false;
      telaAtual = 'unidade';       // the drive screen now shows the QR code
      qrPedido = false;            // let the QR code start on the next update
      carregarOpcoes(); recarregarEstado();
    }
  } finally {
    if (primeiraVez && botao) { botao.disabled = false; if (rotulo) botao.textContent = rotulo; }
  }
}
$('btSalvarChave').onclick = () => salvarChave('apiId', 'apiHash', $('btSalvarChave'), false);
$('btSalvarChaveLogin').onclick = () => salvarChave('apiIdLogin', 'apiHashLogin', $('btSalvarChaveLogin'), !(estado && estado.hasApi));
$('btTrocarChave').onclick = () => { editandoChave = true; recarregarEstado(); };
$('btCancelarChave').onclick = () => { editandoChave = false; qrPedido = false; recarregarEstado(); };
$('btLimparChave').onclick = async () => {
  if (!confirm('Czy przywrócić klucz aplikacji wbudowany w tę wersję programu? Jeśli jesteś zalogowany, nastąpi wylogowanie.')) return;
  if (await chamar($('btLimparChave'), 'limparChaveApi')) {
    toast('Przywrócono klucz wbudowany w tę wersję programu.');
    carregarOpcoes(); recarregarEstado();
  }
};

// ---------- optional encryption ----------
function renderCifra(c) {
  if (!c) return;
  $('cifraNova').classList.toggle('oculto', c.existe);
  $('cifraDesbloq').classList.toggle('oculto', !c.precisaSenha);
  $('cifraAtiva').classList.toggle('oculto', !(c.existe && c.desbloqueada));
  if (document.activeElement !== $('optCifrar')) $('optCifrar').checked = c.ligado;
  $('cifraStatus').textContent = !c.existe ? 'Wyłączone.'
    : c.precisaSenha ? 'To konto zawiera zaszyfrowane pliki. Wprowadź hasło, aby otworzyć je na tym komputerze.'
    : c.ligado ? '🔒 Włączone: kolejne przesyłane pliki będą szyfrowane.' : 'Wyłączone dla kolejnych przesyłanych plików (wcześniej zaszyfrowane pliki nadal będą otwierane).';
}
const limpaSenhas = () => ['cifraSenha1', 'cifraSenha2', 'cifraSenhaDesbloq', 'cifraAtual', 'cifraNova1', 'cifraNova2'].forEach((id) => { $(id).value = ''; });
$('btCifraLigar').onclick = async () => {
  if ($('cifraSenha1').value.length < 6) return toast('Hasło musi mieć co najmniej 6 znaków.', true);
  if ($('cifraSenha1').value !== $('cifraSenha2').value) return toast('Podane hasła nie są identyczne.', true);
  if (!confirm('Zapisz to hasło w bezpiecznym miejscu. Jeśli je zapomnisz, nikt nie będzie mógł otworzyć zaszyfrowanych plików. Włączyć szyfrowanie?')) return;
  if (await chamar($('btCifraLigar'), 'cifraLigar', $('cifraSenha1').value)) { limpaSenhas(); toast('Szyfrowanie zostało włączone.'); }
};
$('btCifraDesbloq').onclick = async () => {
  if (await chamar($('btCifraDesbloq'), 'cifraDesbloquear', $('cifraSenhaDesbloq').value)) { limpaSenhas(); toast('Hasło zaakceptowane: zaszyfrowane pliki są teraz dostępne na tym komputerze.'); }
};
$('optCifrar').onchange = async () => {
  const r = await chamar(null, $('optCifrar').checked ? 'cifraLigar' : 'cifraDesligar', '');
  if (r) toast($('optCifrar').checked ? 'Kolejne pliki będą szyfrowane.' : 'Szyfrowanie kolejnych przesyłanych plików zostało wyłączone.');
};
$('btCifraTrocar').onclick = async () => {
  if ($('cifraNova1').value !== $('cifraNova2').value) return toast('Nowe hasła nie są identyczne.', true);
  if (await chamar($('btCifraTrocar'), 'cifraTrocar', $('cifraAtual').value, $('cifraNova1').value)) { limpaSenhas(); toast('Hasło zostało zmienione.'); }
};
$('btBackup').onclick = async () => { if (await chamar($('btBackup'), 'backup')) toast('Indeks został zapisany na kanale.'); };
$('btDados').onclick = () => api.abrirDados();
$('btLimparPrevias').onclick = async () => { if (await chamar($('btLimparPrevias'), 'limparPrevias')) toast('Pamięć podręczna odczytu została wyczyszczona.'); };
$('btSair').onclick = async () => {
  if (!confirm('Czy chcesz się wylogować? Dysk zostanie odmontowany. Pliki pozostaną na kanale Telegrama..')) return;
  await chamar($('btSair'), 'sair');
};

// ---------- sync ----------
let conversas = null;
const quando = (t) => (t ? new Date(t).toLocaleString('pl-PL', { dateStyle: 'short', timeStyle: 'short' }) : '');
function renderSync(sy) {
  if (!sy) return;
  const st = $('syncStatus');
  if (sy.rodando) {
    const p = sy.progresso;
    st.textContent = p ? `Synchronizowanie "${p.conversa}"... ${p.vistos} sprawdzono: ${p.novos} nowych` : 'Synchronizowanie...';
  } else if (sy.ultimo) st.textContent = `Ostatnia synchronizacja: ${quando(sy.ultimo)} · wybrano czatów: ${sy.marcadas}`;
  else st.textContent = sy.marcadas ? `${sy.marcadas} czat(y) wybrano. Kliknij „Synchronizuj teraz”.` : 'Jeszcze nie zsynchronizowano. Wybierz czaty poniżej i kliknij „Synchronizuj teraz”.';
  $('syncBarra').classList.toggle('oculto', !sy.rodando);
  $('btSincronizar').disabled = !!sy.rodando;
  if (document.activeElement !== $('optSyncAuto')) $('optSyncAuto').checked = sy.auto;
  if (!agendaMexida) {
    $('syncModo').value = sy.modo;
    const si = $('syncIntervalo');
    if (![...si.options].some((x) => Number(x.value) === sy.intervaloMin)) si.add(new Option(`${sy.intervaloMin} minutes`, String(sy.intervaloMin)));
    si.value = String(sy.intervaloMin);
    $('syncHorario').value = sy.horario;
    atualizaAgenda();
  }
  $('syncProxima').textContent = !sy.auto ? 'Automatyczna synchronizacja jest wyłączona.' : !sy.marcadas ? 'Wybierz przynajmniej jeden czat, aby automatyczna synchronizacja działała.' : sy.proxima ? `Następna synchronizacja: ${quando(Math.max(sy.proxima, Date.now()))}` : '';
  desenharPastas(sy.pastas || []);
}
let pastasAssin = '';
function desenharPastas(lista) {
  const assin = JSON.stringify(lista);
  if (assin === pastasAssin) return;
  pastasAssin = assin;
  const el = $('listaPastas');
  if (!lista.length) { el.innerHTML = '<p class="vazio">Brak folderów. Utwórz folder na dysku lub kanał prywatny w Telegramie.</p>'; return; }
  el.innerHTML = '';
  for (const p of lista) {
    const row = document.createElement('div');
    row.className = 'conv';
    row.innerHTML = '<span class="t"></span><span class="tag"></span>';
    row.querySelector('.t').textContent = p.path.slice(1) + (p.title && p.title !== p.path.slice(1) ? `  (channel "${p.title}")` : '');
    row.querySelector('.tag').textContent = p.apagado ? 'kanał usunięty w Telegramie' : p.off ? 'poza dyskiem' : `${p.arquivos} plik(ów) · zsynchronizowano`;
    if (p.off && !p.apagado) {
      const b = document.createElement('button');
      b.className = 'sec'; b.textContent = 'Przywróć';
      b.onclick = async () => { if (await chamar(b, 'reativarPasta', p.chave)) toast('Folder został przywrócony na dysk. Pliki pojawią się w miarę ich wczytywania.'); };
      row.appendChild(b);
    }
    if (p.off || p.apagado) {
      const f = document.createElement('button');
      f.className = 'sec'; f.textContent = 'Usuń z listy';
      f.onclick = async () => {
        if (!confirm(`Usunąć "${p.path.slice(1)}" z tej listy? Kanał Telegrama nie zostanie zmieniony: jeśli nadal istnieje i zawiera pliki, pozostaną one na kanale.`)) return;
        if (await chamar(f, 'esquecerPasta', p.chave)) toast('Usunięto z listy..');
      };
      row.appendChild(f);
    }
    el.appendChild(row);
  }
}
const rotulo = { salvas: 'Zapisane wiadomości', canal: 'Kanał', grupo: 'Grupa' };
function desenharConversas() {
  const lista = $('listaConv');
  const f = $('filtroConv').value.trim().toLowerCase();
  lista.innerHTML = '';
  const mostrar = conversas.filter((c) => !f || c.title.toLowerCase().includes(f));
  if (!mostrar.length) { lista.innerHTML = '<p class="vazio">Nie znaleziono żadnych czatów.</p>'; return; }
  for (const c of mostrar) {
    const el = document.createElement('label');
    el.className = 'conv';
    el.innerHTML = '<input type="checkbox"><span class="t"></span><span class="tag"></span>';
    el.querySelector('input').checked = c.on;
    el.querySelector('input').onchange = (e) => { c.on = e.target.checked; };
    el.querySelector('.t').textContent = c.title;
    el.querySelector('.tag').textContent = [rotulo[c.kind], c.kind !== 'salvas' && c.criador ? 'Twój' : '', c.jaSincronizada ? 'zsynchronizowano' : ''].filter(Boolean).join(' · ');
    lista.appendChild(el);
  }
}
async function carregarConversas() {
  $('listaConv').innerHTML = '<p class="vazio">Wczytywanie Twoich czatów...</p>';
  const r = await chamar(null, 'conversas');
  if (!r) { $('listaConv').innerHTML = '<p class="vazio">Nie udało się wczytać czatów.</p>'; return; }
  conversas = r;
  desenharConversas();
}
const escolha = () => (conversas || []).map(({ key, title, kind, ref, on }) => ({ key, title, kind, ref, on }));
$('filtroConv').addEventListener('input', () => conversas && desenharConversas());
$('btMarcarMeus').onclick = () => { if (!conversas) return; conversas.forEach((c) => { c.on = c.kind === 'salvas' || c.criador; }); desenharConversas(); };
$('btDesmarcar').onclick = () => { if (!conversas) return; conversas.forEach((c) => { c.on = false; }); desenharConversas(); };
$('btSalvarConv').onclick = async () => { if (conversas && await chamar($('btSalvarConv'), 'salvarSync', { conversas: escolha() })) toast('Zapisano wybór.'); };
$('optSyncAuto').onchange = () => chamar(null, 'salvarSync', { conversas: [], auto: $('optSyncAuto').checked });
let agendaMexida = false;
function atualizaAgenda() {
  $('lblIntervalo').classList.toggle('oculto', $('syncModo').value !== 'intervalo');
  $('lblHorario').classList.toggle('oculto', $('syncModo').value !== 'horario');
}
for (const id of ['syncModo', 'syncIntervalo', 'syncHorario']) $(id).addEventListener('input', () => { agendaMexida = true; atualizaAgenda(); });
$('btSalvarAgenda').onclick = async () => {
  const r = await chamar($('btSalvarAgenda'), 'salvarSync', { conversas: [], auto: $('optSyncAuto').checked, modo: $('syncModo').value, intervaloMin: Number($('syncIntervalo').value), horario: $('syncHorario').value });
  if (r) { agendaMexida = false; toast($('syncModo').value === 'horario' ? `Zapisano harmonogram: codziennie o ${$('syncHorario').value}.` : 'Zapisano harmonogram.'); }
};
$('btSincronizar').onclick = async () => {
  if (conversas && !(await chamar($('btSincronizar'), 'salvarSync', { conversas: escolha() }))) return;
  if (conversas && !conversas.some((c) => c.on)) return toast('Wybierz przynajmniej jeden czat.', true);
  if (await chamar($('btSincronizar'), 'sincronizar')) toast('Synchronizowanie... pliki pojawią się w folderze Telegrama na dysku.');
};
$('btBuscar').onclick = async () => {
  const r = await chamar($('btBuscar'), 'buscarMudancas');
  if (r !== null) toast(r === true ? 'Zastosowano zmiany z drugiego komputera.' : 'Wszystko jest już aktualne.');
};

api.aoMudarEstado(render);
chamar(null, 'estado').then((s) => s && render(s));

// --- newer version banner --------------------------------------------------------------------
// The main process asks GitHub at most once a day and answers with { disponivel, versao, url }.
// Nothing is downloaded automatically: the user gets a link to the release page.
function mostrarAtualizacao(r) {
  const caixa = $('avisoAtualizacao');
  if (!caixa || !r || !r.disponivel) return;
  caixa.dataset.versao = r.versao;
  $('txtAtualizacao').textContent = `Dostępna jest wersja ${r.versao} — obecnie masz ${r.atual}.`;
  caixa.classList.remove('oculto');
}
async function checarAtualizacao(forcar = false, botao = null) {
  const r = await chamar(botao, 'verificarAtualizacao', forcar);
  if (!r) return;
  mostrarAtualizacao(r);
  if (forcar && !r.disponivel) toast(`Masz najnowszą wersję (v${r.atual}).`);
}
$('btChecarAtualizacao').onclick = () => checarAtualizacao(true, $('btChecarAtualizacao'));
$('btBaixarAtualizacao').onclick = () => chamar($('btBaixarAtualizacao'), 'abrirAtualizacao');
$('btIgnorarAtualizacao').onclick = async () => {
  const caixa = $('avisoAtualizacao');
  const versao = caixa.dataset.versao;
  caixa.classList.add('oculto');
  if (versao) await chamar(null, 'ignorarAtualizacao', versao);
};
checarAtualizacao();

// Used by build/verify-login-flow.js, which loads this page in a hidden window.
export { render, salvarChave, checarAtualizacao };
