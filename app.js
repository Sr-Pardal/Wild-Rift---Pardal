window.PARDAL = {
  BASE: { campeoes: [], itens: [], receitas: {}, runas: {}, feiticos: {}, artes: {} },
  ESTADO: {
    rotaAtiva: "ALL",
    campeaoAtual: null,
    abaItem: "Todos",
    abaDetalhe: "desc",
    buscaItem: "",
    itemInspecionado: null,
    build: [null, null, null, null, null, null],
    inimigos: [],
    aliados: [],
    buscaInimigo: "",
    buscaAliado: "",
    runas: {
      essencial: "Empowerment",
      slot1: "Cheap Shot", slot2: "Chain Assault", slot3: "Eyeball Collection",
      secundaria: "Bone Plating",
      spell1: "Flash", spell2: "Barrier"
    },
    slotRunaAtivo: "essencial",
    slotSpellAtivo: 1
  },
  norm: function(s) {
    return String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]/g, "");
  },
  svgFallback: function(texto) {
    var ini = String(texto || "?").slice(0, 2).toUpperCase();
    var svg = "<svg xmlns='http://w3.org' width='64' height='64'><rect width='64' height='64' rx='10' fill='#132238'/><text x='50%' y='54%' dominant-baseline='middle' text-anchor='middle' fill='#f59e0b' font-family='sans-serif' font-size='20' font-weight='bold'>" + ini + "</text></svg>";
    return "data:image/svg+xml;utf8," + encodeURIComponent(svg);
  },
  buscarArte: function(grupo, chave) {
    var obj = (this.BASE.artes && this.BASE.artes[grupo]) || {};
    if (obj[chave]) return obj[chave];
    var alvo = this.norm(chave);
    var k = Object.keys(obj).find(function(x) { return window.PARDAL.norm(x) === alvo; });
    return k ? obj[k] : this.svgFallback(chave);
  },
  criarEl: function(tag, css, texto) {
    var el = document.createElement(tag);
    if (css) el.style.cssText = css;
    if (texto !== undefined) el.textContent = texto;
    return el;
  },
  atualizarPainel: function() {
    var area = document.getElementById("areaTatica");
    if (!area || !this.ESTADO.campeaoAtual) return;
    area.innerHTML = "";
    if (window.TELA_LOJA) window.TELA_LOJA.renderizar(area);
    if (window.TELA_TIMES) window.TELA_TIMES.renderizar(area);
    if (window.TELA_RUNAS) window.TELA_RUNAS.renderizar(area);
    if (window.TELA_VEREDITO) window.TELA_VEREDITO.renderizar(area);
  }
};

(async function() {
  var P = window.PARDAL;
  try {
    var arq = await Promise.all([
      fetch("base/artes_campeoes.json").then(function(r) { return r.json(); }),
      fetch("base/artes_skills.json").then(function(r) { return r.json(); }),
      fetch("base/artes_itens.json").then(function(r) { return r.json(); }),
      fetch("base/artes_runas.json").then(function(r) { return r.json(); }),
      fetch("base/artes_feiticos.json").then(function(r) { return r.json(); }),
      fetch("base/en/campeoes_info.json").then(function(r) { return r.json(); }),
      fetch("base/en/campeoes_skills.json").then(function(r) { return r.json(); }),
      fetch("base/pt/campeoes_info.json").then(function(r) { return r.json(); }),
      fetch("base/pt/campeoes_skills.json").then(function(r) { return r.json(); }),
      fetch("base/en/itens_dados.json").then(function(r) { return r.json(); }),
      fetch("base/pt/itens_dados.json").then(function(r) { return r.json(); }),
      fetch("base/pt/itens_receitas.json").then(function(r) { return r.json(); }),
      fetch("base/pt/runas_pt.json").then(function(r) { return r.json(); }),
      fetch("base/pt/feiticos.json").then(function(r) { return r.json(); })
    ]);

    P.BASE.artes = { campeoes: arq[0], skills: arq[1], itens: arq[2], runas: arq[3], feiticos: arq[4] };
    var mapaInfoPt = {};
    (arq[7] || []).forEach(function(c) { mapaInfoPt[c.id] = c; });

    P.BASE.campeoes = (arq[5] || []).map(function(c) {
      var pt = mapaInfoPt[c.id] || {};
      var skEn = (arq[6] || {})[c.id] || [];
      var obj = {
        id: c.id, nomeEn: c.nomeEn, nomePt: pt.nomePt || c.nomeEn, tituloPt: pt.tituloPt || c.tituloEn || "",
        classesRiot: c.classesRiot || [],
        classePt: window.TAGS_RIOT ? window.TAGS_RIOT.classesPt(c.classesRiot) : "",
        rota: window.TAGS_RIOT ? window.TAGS_RIOT.rota(c.nomeEn, c.classesRiot) : "MID",
        img: P.buscarArte("campeoes", c.nomeEn),
        skillsPt: (arq[8] || {})[c.id] || [], skillsEn: skEn
      };
      obj.tagsReais = window.TAGS_LEITOR_SKILLS ? window.TAGS_LEITOR_SKILLS.extrair(obj, skEn) : [];
      return obj;
    }).sort(function(a, b) { return a.nomePt.localeCompare(b.nomePt); });

    var mapaItensPt = {};
    (arq[10] || []).forEach(function(it) { mapaItensPt[it.id] = it; });
    P.BASE.receitas = arq[11] || {};
    P.BASE.itens = (arq[9] || []).map(function(it) {
  var pt = mapaItensPt[it.id] || {};
  var cl = window.TAGS_ITENS ? window.TAGS_ITENS.classificar(it) : { bloqueado: false, abas: ["Físico"], tags: [] };
  return {
    id: it.id, nomeEn: it.nomeEn, nomePt: pt.nomePt || it.nomeEn, preco: it.precoTotal || 0,
    statusPt: pt.statusPt || it.status || [], passivaPt: pt.passivaPt || it.passivaEn || "",
    bloqueado: cl.bloqueado, abas: cl.abas, tags: cl.tags, img: P.buscarArte("itens", it.nomeEn)
  };
}).filter(function(it) { return !it.bloqueado && it.preco >= 900; });

    P.BASE.runas = arq[12] || {};
    P.BASE.feiticos = arq[13] || {};

    if (window.TELA_HOME) window.TELA_HOME.iniciar();
  } catch (err) {
    document.getElementById("contadorBase").textContent = "Erro ao carregar base: " + err.message;
  }
})();
