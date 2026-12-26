/* =====================================================================
   STEFANY GOURMET — lógica do site (JavaScript puro)
   Páginas: index (home), catalogo e pedido. Cada uma é iniciada no final do
   arquivo conforme <body data-page="...">. Dados comerciais: js/config.js.
   ===================================================================== */
"use strict";
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const brl = v => Number(v).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const KEY = "stefany_cart_v1", MAX_QTD = 99;
const prod = id => CONFIG.produtos.find(p => p.id === id);


/* ---------- ilustrações (SVG) usadas quando o produto não tem foto ---------- */
/* Ilustrações SVG: usadas quando o produto não tem foto (campo "imagem" vazio) */
const ARTE = {
  bolo: '<ellipse cx="50" cy="86" rx="38" ry="6" fill="#f3cfdc"/><rect x="20" y="58" width="60" height="26" rx="6" fill="#f8c9d9"/><rect x="28" y="38" width="44" height="22" rx="6" fill="#fff" stroke="#f3cfdc"/><path d="M28 44h44v3q-3 7-7 1t-7 0-7 0-7 0-7 0-9-4z" fill="#d6537f"/><circle cx="50" cy="31" r="6" fill="#c62828"/><path d="M50 25q1-7 8-8" stroke="#2e7d4f" stroke-width="2" fill="none"/>',
  brigadeiro: '<path d="M26 66h48l-6 18H32z" fill="#f8c9d9" stroke="#d6537f"/><circle cx="50" cy="52" r="22" fill="#6b3a2a"/><g fill="#fbe3ec"><rect x="38" y="42" width="7" height="2.5" rx="1" transform="rotate(-30 38 42)"/><rect x="52" y="38" width="7" height="2.5" rx="1" transform="rotate(25 52 38)"/><rect x="58" y="52" width="7" height="2.5" rx="1" transform="rotate(-50 58 52)"/><rect x="40" y="56" width="7" height="2.5" rx="1" transform="rotate(40 40 56)"/><rect x="50" y="62" width="7" height="2.5" rx="1" transform="rotate(-10 50 62)"/></g>',
  cupcake: '<path d="M28 58h44l-6 28H34z" fill="#d6537f"/><path d="M38 58l2 28M50 58v28M62 58l-2 28" stroke="#fbe3ec" stroke-width="1.5"/><path d="M24 58q0-14 14-16 0-14 12-18 12 4 12 18 14 2 14 16z" fill="#fbe3ec" stroke="#f3cfdc"/><circle cx="50" cy="22" r="5" fill="#c62828"/>',
  laco: '<path d="M50 52L16 30v44zM50 52l34-22v44z" fill="#f8c9d9" stroke="#d6537f" stroke-width="2"/><circle cx="50" cy="52" r="9" fill="#d6537f"/><path d="M46 60l-8 24M54 60l8 24" stroke="#d6537f" stroke-width="5" stroke-linecap="round"/>',
  pudim: '<ellipse cx="50" cy="84" rx="36" ry="6" fill="#f3cfdc"/><path d="M24 82q-4-30 14-38h24q18 8 14 38z" fill="#f2c36b"/><path d="M26 58q24 10 48 0 2 6 2 12-26 10-52 0 0-6 2-12z" fill="#a8581f"/><path d="M34 44h32q2 6 0 12-16 6-32 0-2-6 0-12z" fill="#a8581f" opacity=".6"/>',
  biscoito: '<circle cx="50" cy="54" r="32" fill="#e8b878" stroke="#c98c4a" stroke-width="2"/><g fill="#6b3a2a"><circle cx="40" cy="44" r="4"/><circle cx="58" cy="40" r="3.5"/><circle cx="62" cy="58" r="4"/><circle cx="44" cy="64" r="3.5"/><circle cx="50" cy="52" r="3"/></g>'
};
const arte = (k, emo) => ARTE[k] ? `<svg viewBox="0 0 100 100" role="img" aria-label="Ilustração" style="width:70%;height:70%">${ARTE[k]}</svg>` : esc(emo || "🍰");

/* ---------- carrinho: persistido no localStorage (chave KEY) para sobreviver a recarregar/navegar ---------- */
/** Lê o carrinho do localStorage (só id + quantidade). Retorna [] se vazio ou corrompido. */
function getCart() {
  try { const c = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(c) ? c.filter(itemValido) : []; }
  catch { return []; }
}
/** Item válido: produto comum (id + qtd) ou caixa personalizada (uid + sabores cuja soma = qtd). */
function itemValido(i) {
  if (!i || typeof i.id !== "string" || !Number.isInteger(i.qtd) || i.qtd < 1) return false;
  if (!i.sabores) return true;
  const v = Object.values(i.sabores);
  return typeof i.uid === "string" && v.every(n => Number.isInteger(n) && n > 0) && v.reduce((s, n) => s + n, 0) === i.qtd;
}
/** Grava o carrinho no localStorage e atualiza o contador do cabeçalho. */
function saveCart(c) { try { localStorage.setItem(KEY, JSON.stringify(c)); } catch { toast("Não foi possível salvar o carrinho neste navegador.", "erro"); } updateBadge(); }
/** Itens do carrinho com dados do produto. Preços vêm sempre de CONFIG (nunca do localStorage). */
function linhas() { // preços sempre vêm da CONFIG; caixas personalizadas carregam uid + sabores
  return getCart().map(i => ({ p: prod(i.id), qtd: i.sabores ? i.qtd : Math.min(i.qtd, MAX_QTD), uid: i.uid, sabores: i.sabores }))
    .filter(l => l.p && l.p.disponivel && !l.p.personalizado && !!l.sabores === !!l.p.montavel);
}
/** Soma preço × quantidade de todos os itens. */
const subtotal = () => linhas().reduce((s, l) => s + l.p.preco * l.qtd, 0);
/** Adiciona 1 unidade (máx. 99). Ignora produtos indisponíveis ou personalizados. */
function addCart(id) {
  const p = prod(id); if (!p || !p.disponivel || p.personalizado || p.montavel) return;
  const c = getCart(), it = c.find(i => i.id === id);
  if (it) it.qtd = Math.min(it.qtd + 1, MAX_QTD); else c.push({ id, qtd: 1 });
  saveCart(c); toast(`${p.nome} adicionado ao carrinho.`, "ok");
}
/** Define a quantidade; abaixo de 1 remove o item. Impede valores negativos. */
function setQtd(id, q) {
  let c = getCart();
  if (q < 1) c = c.filter(i => i.id !== id); else c.forEach(i => { if (i.id === id) i.qtd = Math.min(q, MAX_QTD); });
  saveCart(c);
}
/** Atualiza o número no ícone do carrinho e o rótulo de acessibilidade. */
function updateBadge() {
  const n = linhas().reduce((s, l) => s + (l.sabores ? 1 : l.qtd), 0); // cada caixa personalizada conta como 1 item
  $$(".badge").forEach(b => { b.textContent = n || ""; b.dataset.n = n; });
  const l = $(".carrinho-link"); if (l) l.setAttribute("aria-label", `Carrinho, ${n} ${n === 1 ? "item" : "itens"}`);
}
/** Mostra mensagem rápida (tipo "ok" ou "erro") por 3,5 s. */
function toast(msg, tipo = "ok") {
  const box = $("#toast"), t = document.createElement("div");
  t.className = "toast " + tipo; t.textContent = msg; box.append(t); setTimeout(() => t.remove(), 3500);
}

/* ---------- WhatsApp ---------- */
/** WhatsApp Click to Chat: abre https://wa.me/NUMERO?text=MENSAGEM (texto codificado com encodeURIComponent). */
function abrirWhats(texto) {
  const num = String(CONFIG.whatsapp).replace(/\D/g, "");
  if (num.length < 12) { toast("O número de WhatsApp da confeitaria ainda não foi configurado (js/config.js).", "erro"); return false; }
  const w = window.open(`https://wa.me/${num}?text=${encodeURIComponent(texto)}`, "_blank", "noopener");
  if (!w) toast("O navegador bloqueou a nova aba. Permita pop-ups e tente de novo.", "erro");
  return !!w;
}
/** Mensagem para produtos personalizados (orçamento/personalização). */
const msgPersonalizado = p => `Olá! Tenho interesse no produto personalizado "${p.nome}". Podem me passar informações sobre a personalização e o orçamento?`;

/* ---------- layout compartilhado ---------- */
/** Monta cabeçalho (logo, menu, carrinho) e rodapé; liga o botão do menu mobile. */
function layout() {
  const pg = document.body.dataset.page;
  const cur = n => pg === n ? ' aria-current="page"' : "";
  $("#topo").innerHTML = `<div class="wrap">
    <a class="logo" href="index.html" aria-label="${esc(CONFIG.nome)} — início">Stefany<small>GOURMET</small></a>
    <button class="hamb" aria-label="Abrir menu" aria-expanded="false" aria-controls="menu">☰</button>
    <nav class="menu" id="menu" aria-label="Principal">
      <a href="index.html"${cur("home")}>Início</a><a href="catalogo.html"${cur("catalogo")}>Catálogo</a>
      <a href="index.html#sobre">Sobre</a><a href="index.html#categorias">Categorias</a><a href="#contato">Contato</a></nav>
    <a class="carrinho-link" href="pedido.html" aria-label="Carrinho">🛒<span class="badge" data-n="0"></span></a></div>`;
  $("#rodape").innerHTML = rodape();
  const h = $(".hamb"), m = $("#menu");
  h.addEventListener("click", () => { const a = m.classList.toggle("aberto"); h.setAttribute("aria-expanded", a); });
  updateBadge();
}

/* ---------- cards ---------- */
/** Gera o HTML de um card de produto. opt.fav = visual de "queridinho". */
function card(p, opt = {}) {
  const foto = p.imagem ? `<img src="${esc(p.imagem)}" alt="${esc(p.nome)}" loading="lazy">` : arte(p.arte, p.emoji);
  const preco = p.personalizado ? '<span class="preco">Sob orçamento</span>' : `<span class="preco">${brl(p.preco)}${p.montavel ? " <small>por unidade</small>" : ""}</span>`;
  let acao;
  if (!p.disponivel) acao = '<button class="btn peq" disabled>Indisponível</button>';
  else if (p.montavel) acao = `<button class="btn peq" data-montar="${esc(p.id)}">Montar caixa</button>`;
  else if (p.personalizado) acao = `<button class="btn peq wpp" data-whats="${esc(p.id)}">Falar com a confeiteira</button>`;
  else acao = `<button class="btn peq" data-add="${esc(p.id)}">Adicionar ao carrinho</button>`;
  return `<article class="card ${p.disponivel ? "" : "indisp"}"><div class="foto">${foto}${opt.fav ? '<span class="tag fav">★ Queridinho</span>' : ""}${p.disponivel ? "" : '<span class="tag">Indisponível</span>'}${(p.personalizado || p.montavel) && p.disponivel ? '<span class="tag">Personalizado</span>' : ""}</div>
    <div class="info"><span class="cat">${esc(p.categoria)}</span><h3>${opt.fav ? `<a class="plink" href="catalogo.html?q=${encodeURIComponent(p.nome)}">${esc(p.nome)}</a>` : esc(p.nome)}</h3><p>${esc(p.descricao)}</p>${preco}${acao}</div></article>`;
}
/* Evento global: botões "Adicionar ao carrinho" e "Falar com a confeiteira" (delegação de eventos) */
document.addEventListener("click", e => {
  const a = e.target.closest("[data-add]"), w = e.target.closest("[data-whats]"), m = e.target.closest("[data-montar]");
  if (a) addCart(a.dataset.add);
  if (m) abrirMontagem(m.dataset.montar);
  if (w) { const p = prod(w.dataset.whats); if (p) abrirWhats(msgPersonalizado(p)); }
});

/* ---------- páginas ---------- */
const arteCat = { "Bolos": "bolo", "Brigadeiros": "brigadeiro", "Doces para festas": "cupcake", "Doces personalizados": "laco", "Sobremesas": "pudim", "Outros produtos": "biscoito" };
/** Página inicial: banner, queridinhos, sobre e categorias. */
function home() {
  // Se a foto não carregar, mostra a ilustração como alternativa
  $(".hero-img img")?.addEventListener("error", () => { $(".hero-img").innerHTML = `<svg viewBox="0 0 100 100" style="width:62%" role="img" aria-label="Ilustração de bolo">${ARTE.bolo}</svg>`; });
  // "Os queridinhos": IDs listados em CONFIG.queridinhos (se vazio, usa produtos com destaque: true)
  const ids = CONFIG.queridinhos?.length ? CONFIG.queridinhos : CONFIG.produtos.filter(p => p.destaque).map(p => p.id);
  $("#destaques").innerHTML = ids.map(prod).filter(Boolean).map(p => card(p, { fav: true })).join("");
  sobre();
  const emo = {}; CONFIG.produtos.forEach(p => emo[p.categoria] ??= p.emoji);
  $("#catlista").innerHTML = CONFIG.categorias.map(c => `<a href="catalogo.html?cat=${encodeURIComponent(c)}"><span aria-hidden="true"><svg viewBox="0 0 100 100" width="56" height="56">${ARTE[arteCat[c]] || ARTE.brigadeiro}</svg></span>${esc(c)}</a>`).join("");
}
/** Catálogo: filtro por categoria (?cat=), busca por nome (?q=) sem acentos e mensagem de "nada encontrado". */
function catalogo() {
  const qs = new URLSearchParams(location.search);
  let cat = qs.get("cat") || "Todos", busca = qs.get("q") || "";
  if (cat !== "Todos" && !CONFIG.categorias.includes(cat)) cat = "Todos";
  const chips = $("#chips"), lista = $("#lista");
  $("#busca").value = busca;
  const draw = () => {
    chips.innerHTML = ["Todos", ...CONFIG.categorias].map(c => `<button class="chip" aria-pressed="${c === cat}" data-c="${esc(c)}">${esc(c)}</button>`).join("");
    const norm = s => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    const r = CONFIG.produtos.filter(p => (cat === "Todos" || p.categoria === cat) && norm(p.nome).includes(norm(busca.trim())));
    lista.innerHTML = r.length ? r.map(card).join("") : `<div class="vazio" style="grid-column:1/-1"><div class="ico">🔍</div><p>Nenhum produto encontrado. Tente outro nome ou veja todas as categorias.</p></div>`;
    $("#contagem").textContent = `${r.length} ${r.length === 1 ? "produto encontrado" : "produtos encontrados"}`;
  };
  chips.addEventListener("click", e => { const b = e.target.closest("[data-c]"); if (b) { cat = b.dataset.c; draw(); } });
  $("#busca").addEventListener("input", e => { busca = e.target.value; draw(); });
  draw();
}

/* ---- pedido: carrinho → dados → revisão → whatsapp ---- */
let dados = null;
/** Mostra apenas a etapa do pedido indicada e move o foco para o título. */
function etapa(n) { ["carrinho", "dados", "revisao", "confirma"].forEach(e => $("#etapa-" + e).hidden = e !== n); window.scrollTo({ top: 0, behavior: "smooth" }); $("#etapa-" + n + " h2").focus(); }
/** Taxa de entrega (CONFIG.taxaEntrega) aplicada só quando a modalidade é "Entrega". */
const taxa = () => (dados && dados.entrega === "Entrega") ? Number(CONFIG.taxaEntrega) || 0 : 0;
/** Lista os itens com botões +/−/remover e atualiza subtotal e total. */
function desenharCarrinho() {
  const ls = linhas(), box = $("#itens");
  if (!ls.length) {
    box.innerHTML = `<div class="vazio"><div class="ico">🛒</div><p>Seu carrinho está vazio. Escolha seus doces no catálogo.</p></div>`;
    $("#totais").hidden = true; $("#btn-seguir").hidden = true; return;
  }
  $("#totais").hidden = false; $("#btn-seguir").hidden = false;
  box.innerHTML = ls.map(itemCarrinho).join("");
  $("#t-sub").textContent = brl(subtotal());
  $("#t-total").textContent = brl(subtotal());
  $("#t-aviso").textContent = Number(CONFIG.taxaEntrega) > 0 ? `Taxa de entrega de ${brl(CONFIG.taxaEntrega)} será somada se você escolher entrega.` : "";
}
/** Valida o formulário (nome, telefone com DDD, data futura, entrega/retirada, endereço, pagamento) e exibe erros por campo. */
function validar(f) {
  const erros = {}, v = n => f.elements[n].value.trim(), dig = s => s.replace(/\D/g, "");
  if (v("nome").length < 3) erros.nome = "Informe seu nome completo.";
  if (!/^\d{10,11}$/.test(dig(v("telefone")))) erros.telefone = "Informe o telefone com DDD (10 ou 11 dígitos).";
  const hoje = new Date(); hoje.setHours(0, 0, 0, 0);
  if (!v("data")) erros.data = "Escolha a data desejada.";
  else if (new Date(v("data") + "T00:00:00") < hoje) erros.data = "A data não pode estar no passado.";
  const ent = f.elements.entrega.value;
  if (!ent) erros.entrega = "Escolha entrega ou retirada.";
  if (ent === "Entrega") {
    if (dig(v("cep")).length !== 8) erros.cep = "CEP deve ter 8 dígitos.";
    ["rua", "numero", "bairro", "cidade"].forEach(n => { if (!v(n)) erros[n] = "Campo obrigatório."; });
  }
  if (!f.elements.pagamento.value) erros.pagamento = "Escolha a forma de pagamento.";
  $$(".err", f).forEach(s => s.textContent = ""); $$("[aria-invalid]", f).forEach(i => i.removeAttribute("aria-invalid"));
  Object.entries(erros).forEach(([k, m]) => { const s = $(`.err[data-for="${k}"]`, f); if (s) s.textContent = m; const i = f.elements[k]; if (i && i.setAttribute) i.setAttribute("aria-invalid", "true"); });
  const first = Object.keys(erros)[0]; if (first) { const el = f.elements[first]; (el.focus ? el : el[0]).focus(); }
  return !Object.keys(erros).length;
}
/** Lê os campos do formulário e monta o objeto de dados do pedido. */
function coletar(f) {
  const v = n => f.elements[n].value.trim(), ent = f.elements.entrega.value;
  return { nome: v("nome"), telefone: v("telefone"), data: v("data").split("-").reverse().join("/"), entrega: ent, pagamento: f.elements.pagamento.value, obs: v("obs"),
    endereco: ent === "Entrega" ? `${v("rua")}, ${v("numero")}${v("complemento") ? " — " + v("complemento") : ""}\n${v("bairro")} — ${v("cidade")}\nCEP ${v("cep")}${v("referencia") ? "\nReferência: " + v("referencia") : ""}` : "" };
}
/** Tela de revisão: dados, produtos, valores, taxa, data, endereço e pagamento. */
function desenharRevisao() {
  const ls = linhas(), t = taxa(), tot = subtotal() + t;
  $("#resumo").innerHTML = `<dl>
    <dt>Cliente</dt><dd>${esc(dados.nome)}\n${esc(dados.telefone)}</dd>
    <dt>Produtos</dt><dd>${ls.map(l => esc(textoItem(l))).join("\n")}</dd>
    <dt>Valores</dt><dd>Subtotal: ${brl(subtotal())}\nTaxa de entrega: ${brl(t)}\nTotal: ${brl(tot)}</dd>
    <dt>${esc(dados.entrega)} em</dt><dd>${esc(dados.data)}${dados.endereco ? "\n" + esc(dados.endereco) : ""}</dd>
    <dt>Pagamento</dt><dd>${esc(dados.pagamento)}</dd>
    <dt>Observações</dt><dd>${esc(dados.obs || "—")}</dd></dl>`;
}
/** Gera o texto do pedido no formato do WhatsApp (negrito com *asteriscos*). */
function montarMensagem() {
  const ls = linhas(), t = taxa();
  return [`*NOVO PEDIDO — ${CONFIG.nome.toUpperCase()}*`, "", "*DADOS DO CLIENTE*", `Nome: ${dados.nome}`, `Telefone: ${dados.telefone}`, "",
    "*PRODUTOS*", ...ls.flatMap(msgItem), "",
    "*RESUMO FINANCEIRO*", `Subtotal: ${brl(subtotal())}`, `Taxa de entrega: ${brl(t)}`, `Total: ${brl(subtotal() + t)}`, "",
    "*RECEBIMENTO*", `Modalidade: ${dados.entrega}`, `Data desejada: ${dados.data}`, ...(dados.endereco ? [`Endereço: ${dados.endereco}`] : []), "",
    "*PAGAMENTO*", `Forma de pagamento: ${dados.pagamento}`, "", "*OBSERVAÇÕES*", dados.obs || "Sem observações."].join("\n");
}
/** Fluxo do pedido: eventos do carrinho, formulário, revisão, envio e limpeza do carrinho após a confirmação do cliente. */
function pedido() {
  const f = $("#form");
  $("#pagamentos").innerHTML = CONFIG.pagamentos.map((p, i) => `<label><input type="radio" name="pagamento" value="${esc(p)}" ${i === 0 ? "required" : ""}>${esc(p)}</label>`).join("");
  const hoje = new Date(), iso = new Date(hoje - hoje.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); f.elements.data.min = iso;
  desenharCarrinho();
  $("#itens").addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    const q = id => (getCart().find(i => i.id === id) || { qtd: 0 }).qtd;
    if (b.dataset.mais) setQtd(b.dataset.mais, q(b.dataset.mais) + 1);
    if (b.dataset.menos) setQtd(b.dataset.menos, q(b.dataset.menos) - 1);
    if (b.dataset.rem) setQtd(b.dataset.rem, 0);
    if (b.dataset.remUid) saveCart(getCart().filter(i => i.uid !== b.dataset.remUid)); // remove só esta encomenda
    if (b.dataset.editUid) { const it = getCart().find(i => i.uid === b.dataset.editUid); if (it) abrirMontagem(it.id, it.uid); return; }
    desenharCarrinho();
  });
  $("#btn-seguir").addEventListener("click", () => etapa("dados"));
  $("#voltar-carrinho").addEventListener("click", () => etapa("carrinho"));
  $$('input[name="entrega"]', f).forEach(r => r.addEventListener("change", () => { $("#endereco").hidden = f.elements.entrega.value !== "Entrega"; }));
  f.addEventListener("submit", e => { e.preventDefault(); if (!validar(f)) return; dados = coletar(f); desenharRevisao(); etapa("revisao"); });
  $("#corrigir").addEventListener("click", () => etapa("dados"));
  $("#enviar").addEventListener("click", () => { if (!linhas().length) return toast("Seu carrinho está vazio.", "erro"); if (abrirWhats(montarMensagem())) etapa("confirma"); });
  $("#enviei").addEventListener("click", () => { saveCart([]); $("#etapa-confirma").innerHTML = `<h2 tabindex="-1">Pedido enviado</h2><div class="aviso ok">Seu carrinho foi esvaziado. Lembre-se: o pedido só está confirmado depois que a confeiteira responder no WhatsApp.</div><a class="btn" href="index.html">Voltar ao início</a>`; });
  $("#nao-enviei").addEventListener("click", () => etapa("revisao"));
}

/* Inicialização: monta o layout e executa a função da página atual */
document.addEventListener("DOMContentLoaded", () => {
  layout();
  ({ home, catalogo, pedido })[document.body.dataset.page]?.();
});


/* ---------- Seção "Sobre" (página inicial): textos vêm de CONFIG.sobre ---------- */
function sobre() {
  const s = CONFIG.sobre; if (!s || !$("#sobre")) return;
  $(".sobre-art").innerHTML = `<svg viewBox="0 0 100 100" role="img" aria-label="Ilustração de bolo">${ARTE.bolo}</svg>`;
  $("#sobre-titulo").textContent = s.titulo;
  $("#sobre-texto").innerHTML = s.texto.map(t => `<p>${esc(t)}</p>`).join("");
  $("#sobre-itens").innerHTML = s.destaques.map(d => `<li><svg viewBox="0 0 100 100" aria-hidden="true">${ARTE[d.arte] || ""}</svg><h3>${esc(d.titulo)}</h3><p>${esc(d.texto)}</p></li>`).join("");
}

/* ---------- Rodapé completo (gerado a partir de CONFIG; ano atualizado por JS) ---------- */
// Ícones das redes sociais (SVG inline; cores de marca aplicadas no hover via CSS)
const ICONE_REDE = {
  instagram: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1.2" fill="currentColor" stroke="none"/></svg>',
  facebook: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M14 8V6.5c0-.8.2-1.2 1.3-1.2H17V2.1C16.700 2 15.700 2 14.600 2 12.100 2 10.500 3.500 10.500 6.200V8H8v3.500h2.500V22H14V11.500h2.600L17 8z"/></svg>'
};
function rodape() {
  const c = CONFIG.contatos || {}, wa = String(CONFIG.whatsapp).replace(/\D/g, "");
  const pend = '<span class="pend">a configurar</span>';
  // Horários
  const horarios = CONFIG.horarios.map(h => `<li><span>${esc(h.dia)}</span><strong>${h.horas ? esc(h.horas) : pend}</strong></li>`).join("");
  // Pagamentos: PIX separado dos cartões; bandeiras só aparecem se configuradas (sem logotipos de terceiros)
  const pix = CONFIG.pagamentos.filter(m => /pix/i.test(m)), cartoes = CONFIG.pagamentos.filter(m => !/pix/i.test(m));
  const chips = (l, cls = "") => l.map(m => `<li class="pg ${cls}">${esc(m)}</li>`).join("");
  const pagamentos = (pix.length ? `<p class="sub">PIX</p><ul class="chips-pg">${chips(pix, "pix")}</ul>` : "") +
    (cartoes.length ? `<p class="sub">Cartões</p><ul class="chips-pg">${chips(cartoes)}</ul>` : "") +
    `<p class="sub">Bandeiras</p>${CONFIG.bandeiras?.length ? `<ul class="chips-pg">${chips(CONFIG.bandeiras)}</ul>` : `<p>${pend}</p>`}`;
  // Contatos clicáveis (mailto, tel e wa.me)
  const tel = String(c.telefone || "").replace(/\D/g, "");
  const contatos = `<ul class="contatos"><li>E-mail: ${c.email ? `<a href="mailto:${esc(c.email)}">${esc(c.email)}</a>` : pend}</li>
    <li>Telefone: ${tel ? `<a href="tel:+${tel.length <= 11 ? "55" : ""}${tel}">${esc(c.telefone)}</a>` : pend}</li>
    <li>WhatsApp: ${wa.length >= 12 ? `<a href="https://wa.me/${wa}" target="_blank" rel="noopener noreferrer">Chamar no WhatsApp</a>` : pend}</li></ul>`;
  // Redes sociais: link só se a URL estiver configurada
  const redes = [["instagram", "Instagram", "ig"], ["facebook", "Facebook", "fb"]].map(([k, nome, cls]) => {
    const url = (CONFIG.redes || {})[k] || "";
    return /^https?:\/\//.test(url)
      ? `<a class="rede ${cls}" href="${esc(url)}" target="_blank" rel="noopener noreferrer" aria-label="${nome} da ${esc(CONFIG.nome)} (abre em nova aba)">${ICONE_REDE[k]}</a>`
      : `<span class="rede ${cls} off" role="img" aria-label="${nome} (link a configurar)" title="Link a configurar">${ICONE_REDE[k]}</span>`;
  }).join("");
  return `<div class="wrap rodape-grade">
    <div><h4>${esc(CONFIG.nome)}</h4><p>Confeitaria autônoma com bolos, brigadeiros, doces para festas e produtos personalizados.</p><p>Escolha seus doces, monte o pedido e envie pelo WhatsApp. O pedido só é confirmado após a resposta da confeiteira.</p></div>
    <div><h4>Horário de funcionamento</h4><ul class="horarios">${horarios}</ul></div>
    <div><h4>Entrega e retirada</h4><p><strong>Entrega:</strong> ${esc(CONFIG.recebimento.entrega)}</p><p><strong>Retirada:</strong> ${esc(CONFIG.recebimento.retirada)}</p><p>Confirme prazo e endereço com a confeiteira.</p></div>
    <div><h4>Formas de pagamento</h4>${pagamentos}</div>
    <div id="contato"><h4>Fale conosco</h4>${contatos}</div>
    <div><h4>Acompanhe nossas redes sociais</h4><div class="redes">${redes}</div></div></div>
    <div class="rodape-fim"><div class="wrap">© ${new Date().getFullYear()} ${esc(CONFIG.nome)}. Todos os direitos reservados.</div></div>`;
}


/* =====================================================================
   CAIXAS PERSONALIZADAS (ex.: brigadeiros por sabor)
   Cada encomenda é UM item do carrinho: { id, uid, qtd: total, sabores: { sabor: quantidade } }.
   O uid mantém encomendas diferentes separadas (cada uma com sua distribuição).
   ===================================================================== */
const MAX_CAIXA = 9999;
const novoUid = () => "c" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

/** Confere total mínimo, números inteiros não negativos e soma dos sabores === total. */
function validarCaixa(p, total, sabores) {
  const v = Object.values(sabores), soma = v.reduce((s, n) => s + n, 0), min = p.minimo || 1;
  if (!Number.isInteger(total) || total < min) return { ok: false, soma, msg: `Informe a quantidade total (mínimo ${min}).` };
  if (total > MAX_CAIXA) return { ok: false, soma, msg: `A quantidade máxima por encomenda é ${MAX_CAIXA}.` };
  if (v.some(n => !Number.isInteger(n) || n < 0)) return { ok: false, soma, msg: "Use apenas números inteiros, sem valores negativos." };
  if (soma !== total) return { ok: false, soma, msg: soma < total ? `Faltam ${total - soma} unidade(s) para distribuir.` : `Há ${soma - total} unidade(s) a mais que o total.` };
  return { ok: true, soma, msg: "Distribuição conferida." };
}
/** Cria uma nova encomenda ou, se uid for informado, atualiza a existente. Persiste no localStorage. */
function salvarCaixa(id, total, sabores, uid) {
  const p = prod(id); if (!p || !p.montavel || !p.disponivel) return false;
  const limpo = {}; Object.entries(sabores).forEach(([s, n]) => { if (n > 0 && p.sabores.includes(s)) limpo[s] = n; });
  if (!validarCaixa(p, total, limpo).ok) return false;
  const c = getCart(), it = uid ? c.find(i => i.uid === uid) : null;
  if (it) { it.qtd = total; it.sabores = limpo; } else c.push({ id, uid: novoUid(), qtd: total, sabores: limpo });
  saveCart(c); return true;
}
/** Linha do carrinho: produto comum (+/−) ou caixa personalizada (lista de sabores, editar/remover). */
function itemCarrinho({ p, qtd, uid, sabores }) {
  const mini = `<div class="mini">${p.imagem ? `<img src="${esc(p.imagem)}" alt="">` : arte(p.arte, p.emoji)}</div>`;
  if (sabores) return `<div class="item">${mini}<div><strong>${esc(p.nome)}</strong><br><small>${qtd} unidades · ${brl(p.preco)} cada</small>
    <ul class="sabores">${Object.entries(sabores).map(([s, n]) => `<li>${n}× ${esc(s)}</li>`).join("")}</ul><small>Subtotal <strong>${brl(p.preco * qtd)}</strong></small></div>
    <div class="ctrl"><button class="btn sec peq" data-edit-uid="${esc(uid)}">Editar encomenda</button><button class="link" data-rem-uid="${esc(uid)}">Remover</button></div></div>`;
  return `<div class="item">${mini}<div><strong>${esc(p.nome)}</strong><br><small>${brl(p.preco)} cada · subtotal <strong>${brl(p.preco * qtd)}</strong></small></div>
    <div class="ctrl"><div class="qtd"><button data-menos="${esc(p.id)}" aria-label="Diminuir quantidade de ${esc(p.nome)}">−</button><span aria-live="polite">${qtd}</span><button data-mais="${esc(p.id)}" aria-label="Aumentar quantidade de ${esc(p.nome)}">+</button></div>
    <button class="link" data-rem="${esc(p.id)}">Remover</button></div></div>`;
}
/** Texto do item na tela de revisão. */
function textoItem({ p, qtd, sabores }) {
  if (!sabores) return `${qtd}× ${p.nome} — ${brl(p.preco)} cada = ${brl(p.preco * qtd)}`;
  return `${p.nome} — ${qtd} un. × ${brl(p.preco)} = ${brl(p.preco * qtd)}\n` + Object.entries(sabores).map(([s, n]) => `   • ${n}× ${s}`).join("\n");
}
/** Linhas do item na mensagem do WhatsApp (caixas listam todos os sabores e quantidades). */
function msgItem(l, i, todas) {
  const { p, qtd, sabores } = l;
  if (!sabores) return [`${i + 1}. ${p.nome} — ${qtd}x — ${brl(p.preco * qtd)}`];
  const mesmas = todas.filter(x => x.sabores && x.p.id === p.id), n = mesmas.indexOf(l) + 1;
  return [`${i + 1}. ${p.nome}${mesmas.length > 1 ? ` (encomenda ${n})` : ""} — ${qtd} un. — ${brl(p.preco * qtd)}`, "   Sabores:", ...Object.entries(sabores).map(([s, q]) => `   • ${q}x ${s}`)];
}

/** Janela (dialog) para montar/editar a caixa: total + quantidade por sabor, com conferência em tempo real. */
function abrirMontagem(id, uid) {
  const p = prod(id); if (!p || !p.montavel) return;
  if (typeof HTMLDialogElement === "undefined") return toast("Seu navegador não suporta esta janela. Atualize o navegador.", "erro");
  const atual = uid ? getCart().find(i => i.uid === uid) : null, gatilho = document.activeElement;
  $("#dlg-caixa")?.remove();
  const dlg = document.createElement("dialog"); dlg.id = "dlg-caixa"; dlg.setAttribute("aria-labelledby", "dlg-titulo");
  dlg.innerHTML = `<form id="f-caixa" novalidate><h2 id="dlg-titulo">${uid ? "Editar" : "Montar"} ${esc(p.nome)}</h2>
    <p class="dlg-desc">${brl(p.preco)} por unidade. A soma dos sabores deve ser igual à quantidade total.</p>
    <div class="campo"><label for="cx-total">Quantidade total de unidades</label><input id="cx-total" type="number" min="${p.minimo || 1}" max="${MAX_CAIXA}" step="1" inputmode="numeric" value="${atual ? atual.qtd : ""}"></div>
    <fieldset><legend>Quantidade por sabor</legend>${p.sabores.map((s, k) => `<div class="sabor"><label for="cx-s${k}">${esc(s)}</label><input id="cx-s${k}" type="number" min="0" step="1" inputmode="numeric" data-s="${esc(s)}" value="${atual?.sabores?.[s] ?? 0}"></div>`).join("")}</fieldset>
    <div class="status" id="cx-status" role="status" aria-live="polite"></div>
    <div class="acoes"><button type="button" class="btn sec" id="cx-cancelar">Cancelar</button><button type="submit" class="btn" id="cx-ok">${uid ? "Salvar alterações" : "Adicionar ao carrinho"}</button></div></form>`;
  document.body.append(dlg);
  const lerTotal = () => { const v = $("#cx-total").value; return v === "" ? NaN : Number(v); };
  const lerSabores = () => Object.fromEntries($$("[data-s]", dlg).map(el => [el.dataset.s, el.value === "" ? 0 : Number(el.value)]));
  const atualizar = () => {
    const t = lerTotal(), r = validarCaixa(p, t, lerSabores()), st = $("#cx-status");
    st.className = "status " + (r.ok ? "certo" : "erro");
    st.textContent = `Distribuído: ${r.soma} de ${Number.isNaN(t) ? 0 : t}. ${r.msg}` + (r.ok ? ` Total: ${brl(p.preco * t)}.` : "");
    $("#cx-ok").disabled = !r.ok;
  };
  dlg.addEventListener("input", atualizar);
  $("#cx-cancelar").addEventListener("click", () => dlg.close());
  $("#f-caixa").addEventListener("submit", e => {
    e.preventDefault();
    if (!salvarCaixa(id, lerTotal(), lerSabores(), uid)) return atualizar();
    dlg.close(); toast(uid ? "Encomenda atualizada." : "Caixa personalizada adicionada ao carrinho.", "ok");
    if (document.body.dataset.page === "pedido") desenharCarrinho();
  });
  dlg.addEventListener("close", () => { dlg.remove(); gatilho?.isConnected && gatilho.focus?.(); });
  atualizar(); dlg.showModal(); $("#cx-total").focus();
}
