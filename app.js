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
    buscaInimigo: "",
    buscaAliado: "",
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
}  function renderizarBlocoLoja(container) {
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
    function montarSeletorTime(titulo, limite, listaAtual, chaveBusca, corDestaque, ehInimigo) {
      var sec = criarEl("div", "background:#fff;border:1px solid #cbd5e1;border-radius:10px;padding:18px;margin-bottom:18px;");
      sec.appendChild(criarEl("h2", "margin:0 0 14px;font-size:1.05rem;color:#0f1b33;border-left:4px solid " + corDestaque + ";padding-left:10px;text-transform:uppercase;", titulo));
var slotsRow = criarEl("div", "display:flex;justify-content:center;gap:12px;flex-wrap:wrap;margin-bottom:14px;");
for (var i = 0; i < limite; i++) {
(function(idx) {
var item = listaAtual[idx];
var cObj = item ? (ehInimigo ? item.champ : item) : null;
var box = criarEl("div", "width:104px;min-height:124px;border-radius:10px;border:2px " + (cObj ? "solid " + corDestaque : "dashed #cbd5e1") + ";background:" + (cObj ? "#0f1b33" : "#f8fafc") + ";display:flex;flex-direction:column;align-items:center;justify-content:center;padding:6px;position:relative;color:" + (cObj ? "#fff" : "#64748b") + ";");
if (cObj) {
var btnX = criarEl("button", "position:absolute;top:4px;right:4px;background:#dc2626;color:#fff;border:none;border-radius:4px;width:20px;height:20px;font-size:0.7rem;font-weight:800;cursor:pointer;", "X");
btnX.onclick = function() {
listaAtual.splice(idx, 1);
renderizarPainelTatico();
};
box.appendChild(btnX);
var im = document.createElement("img");
im.src = cObj.img;
im.style.cssText = "width:56px;height:56px;border-radius:8px;object-fit:cover;margin-bottom:4px;border:1px solid #f59e0b;";
box.appendChild(im);
box.appendChild(criarEl("div", "font-size:0.74rem;font-weight:800;text-align:center;line-height:1.1;margin-bottom:4px;", cObj.nomePt));
if (ehInimigo) {
var sel = document.createElement("select");
sel.style.cssText = "width:100%;font-size:0.68rem;padding:2px;border-radius:4px;background:#1e293b;color:#f59e0b;border:1px solid #475569;font-weight:700;";
["Normal", "Feedado", "Muito Feedado"].forEach(function(st) {
var op = document.createElement("option");
op.value = st;
op.textContent = st;
if (item.state === st) op.selected = true;
sel.appendChild(op);
});
sel.onchange = function() {
item.state = this.value;
renderizarPainelTatico();
};
box.appendChild(sel);
}
} else {
box.appendChild(criarEl("span", "font-size:0.78rem;font-weight:700;", (ehInimigo ? "Inimigo " : "Aliado ") + (idx + 1)));
}
slotsRow.appendChild(box);
})(i);
}
sec.appendChild(slotsRow);
var inp = document.createElement("input");
inp.placeholder = ehInimigo ? "🔍 Pesquisar campeão inimigo pelo nome..." : "🔍 Pesquisar campeão aliado pelo nome...";
inp.value = ESTADO[chaveBusca] || "";
inp.style.cssText = "width:100%;padding:10px 14px;border:2px solid #cbd5e1;border-radius:8px;font-size:0.88rem;margin-bottom:12px;outline:none;";
inp.oninput = function() {
ESTADO[chaveBusca] = this.value;
renderizarPainelTatico();
};
sec.appendChild(inp);
var grade = criarEl("div", "display:grid;grid-template-columns:repeat(auto-fill,minmax(72px,1fr));grid-auto-rows:88px;align-content:start;gap:8px;max-height:220px;overflow-y:auto;padding:8px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;");
var q = norm(ESTADO[chaveBusca]);
BASE.campeoes.forEach(function(cand) {
if (cand.id === ESTADO.campeaoAtual.id) return;
if (q && norm(cand.nomePt).indexOf(q) === -1 && norm(cand.nomeEn).indexOf(q) === -1) return;
var jaEscolhido = ESTADO.inimigos.some(function(e) { return e.champ.id === cand.id; }) ||
ESTADO.aliados.some(function(a) { return a.id === cand.id; });
var card = criarEl("div", "background:#0f1b33;border-radius:7px;padding:4px;display:flex;flex-direction:column;align-items:center;cursor:" + (jaEscolhido ? "not-allowed" : "pointer") + ";opacity:" + (jaEscolhido ? "0.35" : "1") + ";border:1px solid #1e293b;");
var im = document.createElement("img");
im.src = cand.img;
im.loading = "lazy";
im.style.cssText = "width:54px;height:54px;border-radius:5px;object-fit:cover;";
card.appendChild(im);
card.appendChild(criarEl("div", "color:#fff;font-size:0.68rem;font-weight:700;margin-top:3px;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;width:100%;", cand.nomePt));
card.onclick = function() {
if (jaEscolhido || listaAtual.length >= limite) return;
if (ehInimigo) listaAtual.push({ champ: cand, state: "Normal" });
else listaAtual.push(cand);
ESTADO[chaveBusca] = "";
renderizarPainelTatico();
};
grade.appendChild(card);
});
sec.appendChild(grade);
container.appendChild(sec);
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
      btn.onclick = function() { ESTADO.abaItem = aba; renderizarPainelTatico(); };
      colAbas.appendChild(btn);
    });
    var colCentro = criarEl("div", "padding:14px;display:flex;flex-direction:column;background:#09111e;");
    var inp = document.createElement("input");
    inp.placeholder = "Buscar item...";
    inp.value = ESTADO.buscaItem;
    inp.style.cssText = "width:100%;padding:9px 12px;background:#0f1b33;border:1px solid #334155;border-radius:6px;color:#fff;font-size:0.85rem;margin-bottom:12px;outline:none;";
    inp.oninput = function() { ESTADO.buscaItem = this.value; renderizarPainelTatico(); };
    colCentro.appendChild(inp);

    colCentro.appendChild(criarEl("div", "font-size:0.72rem;font-weight:800;color:#94a3b8;text-transform:uppercase;letter-spacing:1px;margin-bottom:10px;", "APRIMORADO(A) — " + ESTADO.abaItem.toUpperCase()));

    var gradeItens = criarEl("div", "display:grid;grid-template-columns:repeat(auto-fill,minmax(56px,1fr));grid-auto-rows:74px;align-content:start;gap:10px;max-height:290px;overflow-y:auto;padding-right:6px;");
    var qItem = norm(ESTADO.buscaItem);

    BASE.itens.forEach(function(it) {
      if (ESTADO.abaItem !== "Todos" && it.abas.indexOf(ESTADO.abaItem) === -1) return;
      if (qItem && norm(it.nomePt).indexOf(qItem) === -1 && norm(it.nomeEn).indexOf(qItem) === -1) return;

      var sel = ESTADO.itemInspecionado && ESTADO.itemInspecionado.id === it.id;
      var cardIt = criarEl("div", "display:flex;flex-direction:column;align-items:center;cursor:pointer;");
      var moldura = criarEl("div", "width:52px;height:52px;border-radius:6px;overflow:hidden;border:2px solid " + (sel ? "#f59e0b" : "#334155") + ";background:#132238;");
      var im = document.createElement("img");
      im.src = it.img;
      im.style.cssText = "width:100%;height:100%;object-fit:cover;display:block;";
      moldura.appendChild(im);

      cardIt.appendChild(moldura);
      cardIt.appendChild(criarEl("span", "font-size:0.72rem;font-weight:700;color:" + (sel ? "#f59e0b" : "#cbd5e1") + ";margin-top:3px;", it.preco));

      cardIt.onclick = function() { ESTADO.itemInspecionado = it; renderizarPainelTatico(); };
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
        if (livre !== -1) { ESTADO.build[livre] = alvo; renderizarPainelTatico(); }
      };
      colDir.appendChild(btnAdd);
    }

    corpoLoja.appendChild(colAbas);
    corpoLoja.appendChild(colCentro);
    corpoLoja.appendChild(colDir);
    lojaShell.appendChild(corpoLoja);

    var rodape = criarEl("div", "background:#0b1526;border-top:1px solid #1e293b;padding:10px 16px;display:flex;align-items:center;gap:14px;flex-wrap:wrap;");
    rodape.appendChild(criarEl("div", "font-size:0.72rem;font-weight:900;color:#94a3b8;text-transform:uppercase;", "PRÉVIA DA ITEMIZAÇÃO"));

    var slotsWrap = criarEl("div", "display:flex;gap:8px;flex-wrap:wrap;");
    ESTADO.build.forEach(function(item, idx) {
      var slot = criarEl("div", "width:46px;height:46px;border-radius:6px;border:2px solid " + (item ? "#f59e0b" : "#1e293b") + ";background:#132238;display:flex;align-items:center;justify-content:center;cursor:pointer;");
      if (item) {
        var im = document.createElement("img");
        im.src = item.img;
        im.style.cssText = "width:100%;height:100%;border-radius:4px;object-fit:cover;";
        slot.appendChild(im);
      } else {
        slot.appendChild(criarEl("span", "color:#475569;font-weight:800;font-size:0.78rem;", String(idx + 1)));
      }
      slot.onclick = function() { if (ESTADO.build[idx]) { ESTADO.build[idx] = null; renderizarPainelTatico(); } };
      slotsWrap.appendChild(slot);
    });
    rodape.appendChild(slotsWrap);

    var btnLimpar = criarEl("button", "margin-left:auto;background:#dc2626;color:#fff;border:none;padding:7px 12px;border-radius:5px;font-weight:700;cursor:pointer;font-size:0.75rem;", "Limpar Prévia");
    btnLimpar.onclick = function() { ESTADO.build = [null, null, null, null, null, null]; renderizarPainelTatico(); };
    rodape.appendChild(btnLimpar);

    lojaShell.appendChild(rodape);
    sec.appendChild(lojaShell);
    container.appendChild(sec);
  }
  function renderizarBlocoTimes(container) {
    function montarSeletorTime(titulo, limite, listaAtual, chaveBusca, corDestaque, ehInimigo) {
      var sec = criarEl("div", "background:#fff;border:1px solid #cbd5e1;border-radius:10px;padding:18px;margin-bottom:18px;");
      sec.appendChild(criarEl("h2", "margin:0 0 14px;font-size:1.05rem;color:#0f1b33;border-left:4px solid " + corDestaque + ";padding-left:10px;text-transform:uppercase;", titulo));

      var slotsRow = criarEl("div", "display:flex;justify-content:center;gap:12px;flex-wrap:wrap;margin-bottom:14px;");
      for (var i = 0; i < limite; i++) {
        (function(idx) {
          var item = listaAtual[idx];
          var cObj = item ? (ehInimigo ? item.champ : item) : null;
          var box = criarEl("div", "width:104px;min-height:124px;border-radius:10px;border:2px " + (cObj ? "solid " + corDestaque : "dashed #cbd5e1") + ";background:" + (cObj ? "#0f1b33" : "#f8fafc") + ";display:flex;flex-direction:column;align-items:center;justify-content:center;padding:6px;position:relative;color:" + (cObj ? "#fff" : "#64748b") + ";");

          if (cObj) {
            var btnX = criarEl("button", "position:absolute;top:4px;right:4px;background:#dc2626;color:#fff;border:none;border-radius:4px;width:20px;height:20px;font-size:0.7rem;font-weight:800;cursor:pointer;", "X");
            btnX.onclick = function() { listaAtual.splice(idx, 1); renderizarPainelTatico(); };
            box.appendChild(btnX);

            var im = document.createElement("img");
            im.src = cObj.img;
            im.style.cssText = "width:56px;height:56px;border-radius:8px;object-fit:cover;margin-bottom:4px;border:1px solid #f59e0b;";
            box.appendChild(im);
            box.appendChild(criarEl("div", "font-size:0.74rem;font-weight:800;text-align:center;line-height:1.1;margin-bottom:4px;", cObj.nomePt));

            if (ehInimigo) {
              var sel = document.createElement("select");
              sel.style.cssText = "width:100%;font-size:0.68rem;padding:2px;border-radius:4px;background:#1e293b;color:#f59e0b;border:1px solid #475569;font-weight:700;";
              ["Normal", "Feedado", "Muito Feedado"].forEach(function(st) {
                var op = document.createElement("option");
                op.value = st;
                op.textContent = st;
                if (item.state === st) op.selected = true;
                sel.appendChild(op);
              });
              sel.onchange = function() { item.state = this.value; renderizarPainelTatico(); };
              box.appendChild(sel);
            }
          } else {
            box.appendChild(criarEl("span", "font-size:0.78rem;font-weight:700;", (ehInimigo ? "Inimigo " : "Aliado ") + (idx + 1)));
          }
          slotsRow.appendChild(box);
        })(i);
      }
      sec.appendChild(slotsRow);

      var inp = document.createElement("input");
      inp.placeholder = ehInimigo ? "🔍 Pesquisar campeão inimigo pelo nome..." : "🔍 Pesquisar campeão aliado pelo nome...";
      inp.value = ESTADO[chaveBusca] || "";
      inp.style.cssText = "width:100%;padding:10px 14px;border:2px solid #cbd5e1;border-radius:8px;font-size:0.88rem;margin-bottom:12px;outline:none;";
      inp.oninput = function() { ESTADO[chaveBusca] = this.value; renderizarPainelTatico(); };
      sec.appendChild(inp);

      var grade = criarEl("div", "display:grid;grid-template-columns:repeat(auto-fill,minmax(72px,1fr));grid-auto-rows:88px;align-content:start;gap:8px;max-height:220px;overflow-y:auto;padding:8px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;");
      var q = norm(ESTADO[chaveBusca]);

      BASE.campeoes.forEach(function(cand) {
        if (cand.id === ESTADO.campeaoAtual.id) return;
        if (q && norm(cand.nomePt).indexOf(q) === -1 && norm(cand.nomeEn).indexOf(q) === -1) return;

        var jaEscolhido = ESTADO.inimigos.some(function(e) { return e.champ.id === cand.id; }) ||
                          ESTADO.aliados.some(function(a) { return a.id === cand.id; });

        var card = criarEl("div", "background:#0f1b33;border-radius:7px;padding:4px;display:flex;flex-direction:column;align-items:center;cursor:" + (jaEscolhido ? "not-allowed" : "pointer") + ";opacity:" + (jaEscolhido ? "0.35" : "1") + ";border:1px solid #1e293b;");
        var im = document.createElement("img");
        im.src = cand.img;
        im.loading = "lazy";
        im.style.cssText = "width:54px;height:54px;border-radius:5px;object-fit:cover;";
        card.appendChild(im);
        card.appendChild(criarEl("div", "color:#fff;font-size:0.68rem;font-weight:700;margin-top:3px;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;width:100%;", cand.nomePt));

        card.onclick = function() {
          if (jaEscolhido || listaAtual.length >= limite) return;
          if (ehInimigo) listaAtual.push({ champ: cand, state: "Normal" });
          else listaAtual.push(cand);
          ESTADO[chaveBusca] = "";
          renderizarPainelTatico();
        };
        grade.appendChild(card);
      });

      sec.appendChild(grade);
      container.appendChild(sec);
    }

    montarSeletorTime("2. Time Inimigo (Selecione até 5 Oponentes)", 5, ESTADO.inimigos, "buscaInimigo", "#f59e0b", true);
    montarSeletorTime("3. Time Aliado (Selecione até 4 Aliados)", 4, ESTADO.aliados, "buscaAliado", "#2563eb", false);
  }


