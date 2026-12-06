(function() {
  var BASE = {
    campeoes: [],
    itens: [],
    receitas: {},
    runas: {},
    feiticos: {},
    artes: { campeoes: {}, skills: {}, itens: {}, runas: {}, feiticos: {} }
  };

  var ESTADO = {
    rotaAtiva: "ALL",
    campeaoAtual: null,
    abaItem: "Todos",
    abaDetalhe: "desc",
    buscaItem: "",
    itemInspecionado: null,
    build: [null, null, null, null, null, null],
    inimigos: [],
    aliados: [],
    runas: {
      essencial: "Empowerment",
      arvoreP: "Domination", slot1: "Cheap Shot", slot2: "Chain Assault", slot3: "Eyeball Collection",
      arvoreS: "Resolve", secundaria: "Bone Plating",
      spell1: "Flash", spell2: "Barrier"
    },
    slotRunaAtivo: "essencial",
    slotSpellAtivo: 1
  };

  function norm(s) {
    return String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]/g, "");
  }

  function svgFallback(texto) {
    var ini = String(texto || "?").slice(0, 2).toUpperCase();
    var svg = "<svg xmlns='http://w3.org' width='64' height='64'><rect width='64' height='64' rx='10' fill='#132238'/><text x='50%' y='54%' dominant-baseline='middle' text-anchor='middle' fill='#f59e0b' font-family='sans-serif' font-size='20' font-weight='bold'>" + ini + "</text></svg>";
    return "data:image/svg+xml;utf8," + encodeURIComponent(svg);
  }

  function buscarArte(grupo, chave) {
    var obj = BASE.artes[grupo] || {};
    if (obj[chave]) return obj[chave];
    var alvo = norm(chave);
    var k = Object.keys(obj).find(function(x) { return norm(x) === alvo; });
    return k ? obj[k] : svgFallback(chave);
  }

  function criarEl(tag, css, texto) {
    var el = document.createElement(tag);
    if (css) el.style.cssText = css;
    if (texto !== undefined) el.textContent = texto;
    return el;
  }

  async function carregarTudo() {
    try {
      var arquivos = await Promise.all([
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
        fetch("base/pt/runas.json").then(function(r) { return r.json(); }),
        fetch("base/pt/feiticos.json").then(function(r) { return r.json(); })
      ]);

      BASE.artes.campeoes = arquivos[0] || {};
      BASE.artes.skills = arquivos[1] || {};
      BASE.artes.itens = arquivos[2] || {};
      BASE.artes.runas = arquivos[3] || {};
      BASE.artes.feiticos = arquivos[4] || {};

      var infoEn = arquivos[5] || [];
      var skillsEn = arquivos[6] || {};
      var infoPt = arquivos[7] || [];
      var skillsPt = arquivos[8] || {};

      var mapaInfoPt = {};
      infoPt.forEach(function(c) { mapaInfoPt[c.id] = c; });

      BASE.campeoes = infoEn.map(function(c) {
        var pt = mapaInfoPt[c.id] || {};
        var skEn = skillsEn[c.id] || [];
        var skPt = skillsPt[c.id] || [];
        var obj = {
          id: c.id,
          nomeEn: c.nomeEn,
          nomePt: pt.nomePt || c.nomeEn,
          tituloPt: pt.tituloPt || c.tituloEn || "",
          classesRiot: c.classesRiot || [],
          classePt: window.TAGS_RIOT ? window.TAGS_RIOT.classesPt(c.classesRiot) : "",
          rota: window.TAGS_RIOT ? window.TAGS_RIOT.rota(c.nomeEn, c.classesRiot) : "MID",
          img: buscarArte("campeoes", c.nomeEn),
          skillsPt: skPt,
          skillsEn: skEn
        };
        obj.tagsReais = window.TAGS_LEITOR_SKILLS ? window.TAGS_LEITOR_SKILLS.extrair(obj, skEn) : [];
        return obj;
      }).sort(function(a, b) { return a.nomePt.localeCompare(b.nomePt); });

      var itensEn = arquivos[9] || [];
      var itensPt = arquivos[10] || [];
      BASE.receitas = arquivos[11] || {};
      var mapaItensPt = {};
      itensPt.forEach(function(it) { mapaItensPt[it.id] = it; });

      BASE.itens = itensEn.map(function(it) {
        var pt = mapaItensPt[it.id] || {};
        var classif = window.TAGS_ITENS ? window.TAGS_ITENS.classificar(it) : { abas: ["Físico"], tags: [] };
        return {
          id: it.id,
          nomeEn: it.nomeEn,
          nomePt: pt.nomePt || it.nomeEn,
          preco: it.precoTotal || 0,
          statusPt: pt.statusPt || it.status || [],
          passivaPt: pt.passivaPt || it.passivaEn || "",
          abas: classif.abas,
          tags: classif.tags,
          img: buscarArte("itens", it.nomeEn)
        };
      }).filter(function(it) { return it.preco >= 900; });

      BASE.runas = arquivos[12] || {};
      BASE.feiticos = arquivos[13] || {};

      iniciarTelaHome();
    } catch (err) {
      document.getElementById("contadorBase").textContent = "Erro ao carregar base: " + err.message;
    }
  }

  function iniciarTelaHome() {
    document.getElementById("contadorBase").textContent = BASE.campeoes.length + " Campeões Carregados";
    renderizarGradeHome();

    document.getElementById("buscaHome").oninput = renderizarGradeHome;

    document.querySelectorAll("#rotasBar button").forEach(function(btn) {
      btn.onclick = function() {
        document.querySelectorAll("#rotasBar button").forEach(function(b) { b.className = ""; });
        btn.className = "ativo";
        ESTADO.rotaAtiva = btn.getAttribute("data-r");
        renderizarGradeHome();
      };
    });

    document.getElementById("btnVoltar").onclick = function() {
      ESTADO.campeaoAtual = null;
      if (window.location.protocol.indexOf("http") === 0) history.pushState({}, "", window.location.pathname);
      document.getElementById("telaDetalhe").style.display = "none";
      document.getElementById("telaHome").style.display = "block";
    };

    var skillsAbertas = true;
    document.getElementById("btnToggleSkills").onclick = function() {
      skillsAbertas = !skillsAbertas;
      document.getElementById("listaSkills").style.display = skillsAbertas ? "block" : "none";
      this.textContent = skillsAbertas ? "Esconder Habilidades" : "Mostrar Habilidades";
    };

    var params = new URLSearchParams(window.location.search);
    var champParam = params.get("champ");
    if (champParam) {
      var enc = BASE.campeoes.find(function(x) { return norm(x.nomeEn) === norm(champParam) || norm(x.nomePt) === norm(champParam); });
      if (enc) abrirFicha(enc);
    }
  }

  function renderizarGradeHome() {
    var grade = document.getElementById("gradeHome");
    grade.innerHTML = "";
    var busca = norm(document.getElementById("buscaHome").value);

    BASE.campeoes.forEach(function(c) {
      if (ESTADO.rotaAtiva !== "ALL" && c.rota !== ESTADO.rotaAtiva) return;
      if (busca && norm(c.nomePt).indexOf(busca) === -1 && norm(c.nomeEn).indexOf(busca) === -1) return;

      var card = criarEl("div", "");
      card.className = "card";

      var img = document.createElement("img");
      img.src = c.img;
      img.loading = "lazy";
      img.onerror = function() { this.src = svgFallback(c.nomePt); };

      var nomeDiv = criarEl("div", "", c.nomePt);
      nomeDiv.className = "nome";

      var classeDiv = criarEl("div", "", c.classePt);
      classeDiv.className = "rota";

      card.appendChild(img);
      card.appendChild(nomeDiv);
      card.appendChild(classeDiv);
      card.onclick = function() {
        if (window.location.protocol.indexOf("http") === 0) {
          history.pushState({ champ: c.id }, "", "?champ=" + encodeURIComponent(c.id));
        }
        abrirFicha(c);
      };
      grade.appendChild(card);
    });
  }

  function abrirFicha(c) {
    ESTADO.campeaoAtual = c;
    document.getElementById("telaHome").style.display = "none";
    document.getElementById("telaDetalhe").style.display = "block";
    window.scrollTo(0, 0);

    var pills = c.tagsReais.map(function(t) { return "<span class='tag-pill'>#" + t + "</span>"; }).join("");
    document.getElementById("topoHeroi").innerHTML =
      "<img src='" + c.img + "' onerror=\"this.src='" + svgFallback(c.nomePt) + "'\">" +
      "<div><h2 style='margin:0;text-transform:uppercase;'>" + c.nomePt + "</h2>" +
      "<p style='margin:4px 0 6px;color:#cbd5e1;'>" + c.tituloPt + " • Classe: <strong>" + c.classePt + "</strong></p>" +
      "<div>" + pills + "</div></div>";

    var listaSk = document.getElementById("listaSkills");
    listaSk.innerHTML = "";
    var mapaSk = BASE.artes.skills[c.id] || BASE.artes.skills[c.nomeEn] || {};

    (c.skillsPt || []).forEach(function(s) {
      var box = criarEl("div", "background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:12px 14px;margin-bottom:10px;display:flex;gap:12px;align-items:flex-start;");
      var imgSk = document.createElement("img");
      imgSk.src = mapaSk[s.tecla] || svgFallback(s.tecla);
      imgSk.style.cssText = "width:46px;height:46px;border-radius:8px;border:2px solid #0f1b33;flex-shrink:0;";
      imgSk.onerror = function() { this.src = svgFallback(s.tecla); };

      var info = criarEl("div", "");
      info.innerHTML = "<div><span class='skill-key'>" + s.tecla + "</span><strong>" + s.nomePt + "</strong></div>" +
        "<div class='skill-desc'>" + s.descPt + "</div>";

      box.appendChild(imgSk);
      box.appendChild(info);
      listaSk.appendChild(box);
    });

    renderizarPainelTatico();
  }
  function renderizarBlocoLoja(container) {
    var sec = criarEl("div", "background:#fff;border:1px solid #cbd5e1;border-radius:10px;padding:18px;margin-bottom:18px;");
    sec.appendChild(criarEl("h2", "margin:0 0 12px;font-size:1.05rem;color:#0f1b33;border-left:4px solid #f59e0b;padding-left:10px;text-transform:uppercase;", "1. Loja de Itens (Wild Rift)"));

    var lojaShell = criarEl("div", "background:#09111e;border:2px solid #1e293b;border-radius:10px;overflow:hidden;color:#f8fafc;");
    var corpoLoja = criarEl("div", "display:grid;grid-template-columns:135px 1fr 290px;min-height:370px;");
    if (window.innerWidth < 860) corpoLoja.style.gridTemplateColumns = "1fr";

    var colAbas = criarEl("div", "background:#0b1526;border-right:1px solid #1e293b;display:flex;flex-direction:column;padding:8px 0;");
    ["Todos", "Físico", "Mágico", "Defesa", "Suporte", "Botas"].forEach(function(aba) {
      var ativo = ESTADO.abaItem === aba;
      var btn = criarEl("button", "text-align:left;padding:12px 16px;border:none;border-left:4px solid " + (ativo ? "#f59e0b" : "transparent") + ";background:" + (ativo ? "#132238" : "transparent") + ";color:" + (ativo ? "#f59e0b" : "#94a3b8") + ";font-weight:800;font-size:0.78rem;text-transform:uppercase;cursor:pointer;", aba);
      btn.onclick = function() {
        ESTADO.abaItem = aba;
        renderizarPainelTatico();
      };
      colAbas.appendChild(btn);
    });

    var colCentro = criarEl("div", "padding:14px;display:flex;flex-direction:column;background:#09111e;");
    var inp = document.createElement("input");
    inp.placeholder = "Buscar item...";
    inp.value = ESTADO.buscaItem;
    inp.style.cssText = "width:100%;padding:9px 12px;background:#0f1b33;border:1px solid #334155;border-radius:6px;color:#fff;font-size:0.85rem;margin-bottom:12px;outline:none;";
    inp.oninput = function() {
      ESTADO.buscaItem = this.value;
      renderizarPainelTatico();
    };
    colCentro.appendChild(inp);

    colCentro.appendChild(criarEl("div", "font-size:0.72rem;font-weight:800;color:#94a3b8;text-transform:uppercase;letter-spacing:1px;margin-bottom:10px;", "APRIMORADO(A) — " + ESTADO.abaItem.toUpperCase()));

    var gradeItens = criarEl("div", "display:grid;grid-template-columns:repeat(auto-fill,minmax(56px,1fr));grid-auto-rows:74px;align-content:start;gap:10px;max-height:290px;overflow-y:auto;padding-right:6px;");
    var qItem = norm(ESTADO.buscaItem);

    BASE.itens.forEach(function(it) {
      if (ESTADO.abaItem !== "Todos" && it.abas.indexOf(ESTADO.abaItem) === -1) return;
      if (qItem && norm(it.nomePt).indexOf(qItem) === -1 && norm(it.nomeEn).indexOf(qItem) === -1) return;

      var sel = ESTADO.itemInspecionado && ESTADO.itemInspecionado.id === it.id;
      var cardIt = criarEl("div", "display:flex;flex-direction:column;align-items:center;cursor:pointer;");
      var moldura = criarEl("div", "width:52px;height:52px;border-radius:6px;overflow:hidden;border:2px solid " + (sel ? "#f59e0b" : "#334155") + ";background:#132238;box-shadow:" + (sel ? "0 0 10px rgba(245,158,11,0.5)" : "none") + ";");
      var im = document.createElement("img");
      im.src = it.img;
      im.style.cssText = "width:100%;height:100%;object-fit:cover;display:block;";
      moldura.appendChild(im);

      cardIt.appendChild(moldura);
      cardIt.appendChild(criarEl("span", "font-size:0.72rem;font-weight:700;color:" + (sel ? "#f59e0b" : "#cbd5e1") + ";margin-top:3px;", it.preco));

      cardIt.onclick = function() {
        ESTADO.itemInspecionado = it;
        renderizarPainelTatico();
      };
      cardIt.ondblclick = function() {
        var livre = ESTADO.build.indexOf(null);
        if (livre !== -1) ESTADO.build[livre] = it;
        renderizarPainelTatico();
      };
      gradeItens.appendChild(cardIt);
    });
    colCentro.appendChild(gradeItens);

    var colDir = criarEl("div", "background:#0b1526;border-left:1px solid #1e293b;padding:14px;display:flex;flex-direction:column;");
    var tabsDir = criarEl("div", "display:grid;grid-template-columns:1fr 1fr;border-bottom:1px solid #1e293b;margin-bottom:12px;");

    var tabDesc = criarEl("button", "padding:8px;border:none;background:transparent;font-weight:800;font-size:0.78rem;cursor:pointer;color:" + (ESTADO.abaDetalhe === "desc" ? "#f59e0b" : "#64748b") + ";border-bottom:2px solid " + (ESTADO.abaDetalhe === "desc" ? "#f59e0b" : "transparent") + ";", "= Descrição");
    tabDesc.onclick = function() { ESTADO.abaDetalhe = "desc"; renderizarPainelTatico(); };

    var tabConst = criarEl("button", "padding:8px;border:none;background:transparent;font-weight:800;font-size:0.78rem;cursor:pointer;color:" + (ESTADO.abaDetalhe === "const" ? "#f59e0b" : "#64748b") + ";border-bottom:2px solid " + (ESTADO.abaDetalhe === "const" ? "#f59e0b" : "transparent") + ";", "^ Construção");
    tabConst.onclick = function() { ESTADO.abaDetalhe = "const"; renderizarPainelTatico(); };

    tabsDir.appendChild(tabDesc);
    tabsDir.appendChild(tabConst);
    colDir.appendChild(tabsDir);

    var conteudoDir = criarEl("div", "flex:1;overflow-y:auto;font-size:0.8rem;");
    var alvo = ESTADO.itemInspecionado || BASE.itens[0];
    if (alvo) {
      var topoIt = "<div style='display:flex;gap:10px;align-items:center;margin-bottom:10px;'>" +
        "<img src='" + alvo.img + "' style='width:46px;height:46px;border-radius:6px;border:2px solid #f59e0b;'>" +
        "<div><div style='font-weight:800;color:#fff;font-size:0.92rem;'>" + alvo.nomePt + "</div>" +
        "<div style='color:#f59e0b;font-weight:700;font-size:0.78rem;'>" + alvo.preco + " ouro</div></div></div>";

      if (ESTADO.abaDetalhe === "desc") {
        conteudoDir.innerHTML = topoIt +
          "<div style='color:#38bdf8;font-weight:700;margin-bottom:8px;line-height:1.4;'>" + (alvo.statusPt || []).join(" | ") + "</div>" +
          "<div style='color:#cbd5e1;line-height:1.48;'>" + alvo.passivaPt + "</div>";
      } else {
        var rec = BASE.receitas[alvo.id];
        var listaComps = (rec && rec.componentes && rec.componentes.length) ? rec.componentes : [];
        var arvoreHtml = listaComps.length
          ? listaComps.map(function(c) {
              var cId = c.id || c;
              var cNome = c.nomePt || c;
              var cImg = buscarArte("itens", cId);
              return "<div style='display:flex;align-items:center;gap:8px;background:#132238;padding:6px 10px;border-radius:6px;border:1px solid #334155;margin-bottom:6px;'>" +
                "<img src='" + cImg + "' style='width:30px;height:30px;border-radius:4px;'>" +
                "<span style='color:#f8fafc;font-weight:700;'>" + cNome + "</span></div>";
            }).join("")
          : "<div style='color:#94a3b8;'>Item básico ou sem componentes registrados.</div>";

        conteudoDir.innerHTML = topoIt + "<div style='color:#f59e0b;font-weight:800;margin-bottom:8px;font-size:0.76rem;text-transform:uppercase;'>Receita de Construção:</div>" + arvoreHtml;
      }
    }
    colDir.appendChild(conteudoDir);

    if (alvo) {
      var btnAdd = criarEl("button", "margin-top:12px;width:100%;padding:10px;background:#f59e0b;color:#09111e;border:none;border-radius:6px;font-weight:900;font-size:0.84rem;cursor:pointer;", "+ Colocar na Prévia");
      btnAdd.onclick = function() {
        var livre = ESTADO.build.indexOf(null);
        if (livre !== -1) {
          ESTADO.build[livre] = alvo;
          renderizarPainelTatico();
        }
      };
      colDir.appendChild(btnAdd);
    }

    corpoLoja.appendChild(colAbas);
    corpoLoja.appendChild(colCentro);
    corpoLoja.appendChild(colDir);
    lojaShell.appendChild(corpoLoja);

    var rodape = criarEl("div", "background:#0b1526;border-top:1px solid #1e293b;padding:10px 16px;display:flex;align-items:center;gap:14px;flex-wrap:wrap;");
    rodape.appendChild(criarEl("div", "font-size:0.72rem;font-weight:900;color:#94a3b8;text-transform:uppercase;line-height:1.2;", "PRÉVIA DA ITEMIZAÇÃO"));

    var slotsWrap = criarEl("div", "display:flex;gap:8px;flex-wrap:wrap;");
    ESTADO.build.forEach(function(item, idx) {
      var slot = criarEl("div", "width:46px;height:46px;border-radius:6px;border:2px solid " + (item ? "#f59e0b" : "#1e293b") + ";background:#132238;display:flex;align-items:center;justify-content:center;cursor:pointer;");
      slot.title = item ? (item.nomePt + " (Clique para remover)") : ("Slot " + (idx + 1));
      if (item) {
        var im = document.createElement("img");
        im.src = item.img;
        im.style.cssText = "width:100%;height:100%;border-radius:4px;object-fit:cover;";
        slot.appendChild(im);
      } else {
        slot.appendChild(criarEl("span", "color:#475569;font-weight:800;font-size:0.78rem;", String(idx + 1)));
      }
      slot.onclick = function() {
        if (ESTADO.build[idx]) {
          ESTADO.build[idx] = null;
          renderizarPainelTatico();
        }
      };
      slotsWrap.appendChild(slot);
    });
    rodape.appendChild(slotsWrap);

    var btnLimpar = criarEl("button", "margin-left:auto;background:#dc2626;color:#fff;border:none;padding:7px 12px;border-radius:5px;font-weight:700;cursor:pointer;font-size:0.75rem;", "Limpar Prévia");
    btnLimpar.onclick = function() {
      ESTADO.build = [null, null, null, null, null, null];
      renderizarPainelTatico();
    };
    rodape.appendChild(btnLimpar);

    lojaShell.appendChild(rodape);
    sec.appendChild(lojaShell);
    container.appendChild(sec);
  }

  function renderizarBlocoTimes(container) {
    var sec = criarEl("div", "background:#fff;border:1px solid #cbd5e1;border-radius:10px;padding:18px;margin-bottom:18px;");
    sec.appendChild(criarEl("h2", "margin:0 0 12px;font-size:1.05rem;color:#0f1b33;border-left:4px solid #f59e0b;padding-left:10px;text-transform:uppercase;", "2. Composição da Partida (5 Inimigos + 4 Aliados)"));

    var gridTimes = criarEl("div", "display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-bottom:14px;");
if (window.innerWidth < 768) gridTimes.style.gridTemplateColumns = "1fr";
var boxInim = criarEl("div", "background:#fef2f2;border:1px solid #fca5a5;border-radius:8px;padding:12px;");
boxInim.appendChild(criarEl("div", "font-weight:800;color:#991b1b;margin-bottom:8px;font-size:0.85rem;", "TIME INIMIGO (" + ESTADO.inimigos.length + "/5)"));
ESTADO.inimigos.forEach(function(item, idx) {
var row = criarEl("div", "display:flex;align-items:center;gap:8px;background:#fff;padding:6px 8px;border-radius:6px;margin-bottom:6px;border:1px solid #fecaca;");
var im = document.createElement("img");
im.src = item.champ.img;
im.style.cssText = "width:32px;height:32px;border-radius:5px;";
row.appendChild(im);
row.appendChild(criarEl("strong", "font-size:0.82rem;flex:1;", item.champ.nomePt));
var sel = document.createElement("select");
sel.style.cssText = "font-size:0.75rem;padding:3px 6px;border-radius:4px;border:1px solid #cbd5e1;";
["Normal", "Feedado", "Muito Feedado"].forEach(function(st) {
var op = document.createElement("option");
op.value = st;
op.textContent = st;
if (item.state === st) op.selected = true;
sel.appendChild(op);
});
sel.onchange = function() {
ESTADO.inimigos[idx].state = this.value;
renderizarPainelTatico();
};
row.appendChild(sel);
var del = criarEl("button", "background:#dc2626;color:#fff;border:none;border-radius:4px;padding:3px 7px;cursor:pointer;font-weight:700;", "X");
del.onclick = function() {
ESTADO.inimigos.splice(idx, 1);
renderizarPainelTatico();
};
row.appendChild(del);
boxInim.appendChild(row);
});
var boxAli = criarEl("div", "background:#eff6ff;border:1px solid #93c5fd;border-radius:8px;padding:12px;");
boxAli.appendChild(criarEl("div", "font-weight:800;color:#1e40af;margin-bottom:8px;font-size:0.85rem;", "SEUS ALIADOS (" + ESTADO.aliados.length + "/4)"));
ESTADO.aliados.forEach(function(cAl, idx) {
var row = criarEl("div", "display:flex;align-items:center;gap:8px;background:#fff;padding:6px 8px;border-radius:6px;margin-bottom:6px;border:1px solid #bfdbfe;");
var im = document.createElement("img");
im.src = cAl.img;
im.style.cssText = "width:32px;height:32px;border-radius:5px;";
row.appendChild(im);
row.appendChild(criarEl("strong", "font-size:0.82rem;flex:1;", cAl.nomePt));
var del = criarEl("button", "background:#2563eb;color:#fff;border:none;border-radius:4px;padding:3px 7px;cursor:pointer;font-weight:700;", "X");
del.onclick = function() {
ESTADO.aliados.splice(idx, 1);
renderizarPainelTatico();
};
row.appendChild(del);
boxAli.appendChild(row);
});
gridTimes.appendChild(boxInim);
gridTimes.appendChild(boxAli);
sec.appendChild(gridTimes);
var barAdd = criarEl("div", "display:flex;gap:8px;flex-wrap:wrap;align-items:center;");
var inpBusca = document.createElement("input");
inpBusca.placeholder = "Digite o nome do campeão para adicionar...";
inpBusca.style.cssText = "padding:8px 12px;border:1px solid #94a3b8;border-radius:6px;font-size:0.85rem;flex:1;min-width:200px;";
var sugestoes = criarEl("div", "display:flex;gap:6px;flex-wrap:wrap;margin-top:8px;");
inpBusca.oninput = function() {
sugestoes.innerHTML = "";
var q = norm(this.value);
if (!q) return;
BASE.campeoes.filter(function(x) {
return x.id !== ESTADO.campeaoAtual.id && (norm(x.nomePt).indexOf(q) !== -1 || norm(x.nomeEn).indexOf(q) !== -1);
}).slice(0, 8).forEach(function(cand) {
var chip = criarEl("div", "display:flex;align-items:center;gap:6px;background:#0f1b33;color:#fff;padding:4px 8px;border-radius:6px;font-size:0.78rem;");
chip.appendChild(criarEl("span", "font-weight:700;", cand.nomePt));
var bIn = criarEl("button", "background:#dc2626;color:#fff;border:none;border-radius:4px;padding:2px 6px;cursor:pointer;font-weight:700;font-size:0.72rem;", "+ Inimigo");
bIn.onclick = function() {
if (ESTADO.inimigos.length < 5 && !ESTADO.inimigos.some(function(e) { return e.champ.id === cand.id; })) {
ESTADO.inimigos.push({ champ: cand, state: "Normal" });
inpBusca.value = "";
sugestoes.innerHTML = "";
renderizarPainelTatico();
}
};
var bAl = criarEl("button", "background:#2563eb;color:#fff;border:none;border-radius:4px;padding:2px 6px;cursor:pointer;font-weight:700;font-size:0.72rem;", "+ Aliado");
bAl.onclick = function() {
if (ESTADO.aliados.length < 4 && !ESTADO.aliados.some(function(a) { return a.id === cand.id; })) {
ESTADO.aliados.push(cand);
inpBusca.value = "";
sugestoes.innerHTML = "";
renderizarPainelTatico();
}
};
chip.appendChild(bIn);
chip.appendChild(bAl);
sugestoes.appendChild(chip);
});
};
barAdd.appendChild(inpBusca);
sec.appendChild(barAdd);
sec.appendChild(sugestoes);
container.appendChild(sec);
}
function renderizarBlocoRunas(container) {
var sec = criarEl("div", "background:#0f1b33;color:#f8fafc;border-radius:10px;padding:18px;margin-bottom:18px;border:1px solid #334155;");
sec.appendChild(criarEl("h2", "margin:0 0 12px;font-size:1.05rem;color:#f59e0b;border-left:4px solid #f59e0b;padding-left:10px;text-transform:uppercase;", "3. Runas & Feitiços de Invocador"));
var R = ESTADO.runas;
var slotsBox = criarEl("div", "display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-bottom:12px;");
[
{ k: "essencial", val: R.essencial },
{ k: "slot1", val: R.slot1 },
{ k: "slot2", val: R.slot2 },
{ k: "slot3", val: R.slot3 },
{ k: "secundaria", val: R.secundaria }
].forEach(function(s) {
var ativo = ESTADO.slotRunaAtivo === s.k;
var card = criarEl("div", "display:flex;align-items:center;gap:8px;padding:6px 10px;border-radius:8px;cursor:pointer;background:#1e293b;border:2px solid " + (ativo ? "#f59e0b" : "#334155") + ";");
var im = document.createElement("img");
im.src = buscarArte("runas", s.val);
im.style.cssText = "width:32px;height:32px;border-radius:50%;";
card.appendChild(im);
var dadosR = BASE.runas[s.val];
card.appendChild(criarEl("div", "font-size:0.78rem;font-weight:700;", (dadosR && dadosR.nomePt) || s.val));
card.onclick = function() {
ESTADO.slotRunaAtivo = s.k;
renderizarPainelTatico();
};
slotsBox.appendChild(card);
});
[1, 2].forEach(function(num) {
var spVal = num === 1 ? R.spell1 : R.spell2;
var ativo = ESTADO.slotSpellAtivo === num;
var card = criarEl("div", "display:flex;align-items:center;gap:8px;padding:6px 10px;border-radius:8px;cursor:pointer;background:#1e293b;border:2px solid " + (ativo ? "#38bdf8" : "#334155") + ";");
var im = document.createElement("img");
im.src = buscarArte("feiticos", spVal);
im.style.cssText = "width:32px;height:32px;border-radius:6px;";
card.appendChild(im);
var dadosS = BASE.feiticos[spVal];
card.appendChild(criarEl("div", "font-size:0.78rem;font-weight:700;color:#38bdf8;", (dadosS && dadosS.nomePt) || spVal));
card.onclick = function() {
ESTADO.slotSpellAtivo = num;
renderizarPainelTatico();
};
slotsBox.appendChild(card);
});
sec.appendChild(slotsBox);
var gradeRunas = criarEl("div", "display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px;");
Object.keys(BASE.runas).forEach(function(k) {
var rObj = BASE.runas[k];
var b = document.createElement("img");
b.src = buscarArte("runas", k);
b.title = rObj.nomePt || k;
b.style.cssText = "width:34px;height:34px;border-radius:50%;cursor:pointer;border:2px solid " + (R[ESTADO.slotRunaAtivo] === k ? "#f59e0b" : "transparent") + ";";
b.onclick = function() {
ESTADO.runas[ESTADO.slotRunaAtivo] = k;
renderizarPainelTatico();
};
gradeRunas.appendChild(b);
});
sec.appendChild(gradeRunas);
var gradeSpells = criarEl("div", "display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px;");
Object.keys(BASE.feiticos).forEach(function(sp) {
var sObj = BASE.feiticos[sp];
var b = document.createElement("img");
b.src = buscarArte("feiticos", sp);
b.title = sObj.nomePt || sp;
b.style.cssText = "width:34px;height:34px;border-radius:6px;cursor:pointer;border:2px solid #334155;";
b.onclick = function() {
if (ESTADO.slotSpellAtivo === 1) ESTADO.runas.spell1 = sp;
else ESTADO.runas.spell2 = sp;
renderizarPainelTatico();
};
gradeSpells.appendChild(b);
});
sec.appendChild(gradeSpells);
var runaAtualObj = BASE.runas[R[ESTADO.slotRunaAtivo]];
if (runaAtualObj) {
sec.appendChild(criarEl("div", "background:#1e293b;padding:10px 12px;border-radius:6px;font-size:0.82rem;color:#cbd5e1;line-height:1.45;", (runaAtualObj.nomePt || runaAtualObj.nomeEn) + ": " + runaAtualObj.descPt));
}
container.appendChild(sec);
}
function renderizarBlocoVeredito(container) {
var sec = criarEl("div", "background:#fff;border:2px solid #0f1b33;border-radius:10px;padding:18px;margin-bottom:24px;");
sec.appendChild(criarEl("h2", "margin:0 0 12px;font-size:1.1rem;color:#0f1b33;border-left:4px solid #f59e0b;padding-left:10px;text-transform:uppercase;", "4. Veredito Tático & Condição de Vitória"));
var buildAtiva = ESTADO.build.filter(Boolean);
var alertas = (window.MOTOR_VEREDITO && window.MOTOR_VEREDITO.gerar)
? window.MOTOR_VEREDITO.gerar(ESTADO.campeaoAtual, buildAtiva, ESTADO.inimigos, ESTADO.aliados, ESTADO.runas)
: [];
if (alertas.length === 0) {
sec.appendChild(criarEl("p", "color:#64748b;font-size:0.88rem;margin:0;", "Adicione inimigos, aliados ou itens da loja acima para calcular os graus de ameaça e o plano de domínio."));
} else {
alertas.forEach(function(al) {
var box = criarEl("div", "background:" + al.bg + ";border-left:5px solid " + al.c + ";color:" + al.t + ";padding:12px 14px;border-radius:8px;margin-bottom:10px;");
box.appendChild(criarEl("div", "font-weight:800;font-size:0.9rem;margin-bottom:4px;", al.h));
box.appendChild(criarEl("div", "font-size:0.84rem;line-height:1.45;", al.b));
sec.appendChild(box);
});
}
container.appendChild(sec);
}
function renderizarPainelTatico() {
var area = document.getElementById("areaTatica");
if (!area || !ESTADO.campeaoAtual) return;
area.innerHTML = "";
renderizarBlocoLoja(area);
renderizarBlocoTimes(area);
renderizarBlocoRunas(area);
renderizarBlocoVeredito(area);
}
carregarTudo();
})();
