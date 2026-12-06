window.TELA_LOJA = (function() {
  var P = window.PARDAL;

  function renderizar(container) {
    var sec = P.criarEl("div", "background:#fff;border:1px solid #cbd5e1;border-radius:10px;padding:18px;margin-bottom:18px;");
    sec.appendChild(P.criarEl("h2", "margin:0 0 12px;font-size:1.05rem;color:#0f1b33;border-left:4px solid #f59e0b;padding-left:10px;text-transform:uppercase;", "1. Loja de Itens (Wild Rift)"));

    var lojaShell = P.criarEl("div", "background:#09111e;border:2px solid #1e293b;border-radius:10px;overflow:hidden;color:#f8fafc;");
    var corpoLoja = P.criarEl("div", "display:grid;grid-template-columns:135px 1fr 290px;min-height:370px;");
    if (window.innerWidth < 860) corpoLoja.style.gridTemplateColumns = "1fr";

    var colAbas = P.criarEl("div", "background:#0b1526;border-right:1px solid #1e293b;display:flex;flex-direction:column;padding:8px 0;");
    ["Todos", "Físico", "Mágico", "Defesa", "Suporte", "Botas"].forEach(function(aba) {
      var ativo = P.ESTADO.abaItem === aba;
      var btn = P.criarEl("button", "text-align:left;padding:12px 16px;border:none;border-left:4px solid " + (ativo ? "#f59e0b" : "transparent") + ";background:" + (ativo ? "#132238" : "transparent") + ";color:" + (ativo ? "#f59e0b" : "#94a3b8") + ";font-weight:800;font-size:0.78rem;text-transform:uppercase;cursor:pointer;", aba);
      btn.onclick = function() { P.ESTADO.abaItem = aba; P.atualizarPainel(); };
      colAbas.appendChild(btn);
    });

    var colCentro = P.criarEl("div", "padding:14px;display:flex;flex-direction:column;background:#09111e;");
    var inp = document.createElement("input");
    inp.placeholder = "Buscar item...";
    inp.value = P.ESTADO.buscaItem;
    inp.style.cssText = "width:100%;padding:9px 12px;background:#0f1b33;border:1px solid #334155;border-radius:6px;color:#fff;font-size:0.85rem;margin-bottom:12px;outline:none;";
    inp.oninput = function() { P.ESTADO.buscaItem = this.value; P.atualizarPainel(); };
    colCentro.appendChild(inp);

    colCentro.appendChild(P.criarEl("div", "font-size:0.72rem;font-weight:800;color:#94a3b8;text-transform:uppercase;letter-spacing:1px;margin-bottom:10px;", "APRIMORADO(A) — " + P.ESTADO.abaItem.toUpperCase()));

    var gradeItens = P.criarEl("div", "display:grid;grid-template-columns:repeat(auto-fill,minmax(56px,1fr));grid-auto-rows:74px;align-content:start;gap:10px;max-height:290px;overflow-y:auto;padding-right:6px;");
    var qItem = P.norm(P.ESTADO.buscaItem);

    P.BASE.itens.forEach(function(it) {
      if (P.ESTADO.abaItem !== "Todos" && it.abas.indexOf(P.ESTADO.abaItem) === -1) return;
      if (qItem && P.norm(it.nomePt).indexOf(qItem) === -1 && P.norm(it.nomeEn).indexOf(qItem) === -1) return;

      var sel = P.ESTADO.itemInspecionado && P.ESTADO.itemInspecionado.id === it.id;
      var cardIt = P.criarEl("div", "display:flex;flex-direction:column;align-items:center;cursor:pointer;");
      var moldura = P.criarEl("div", "width:52px;height:52px;border-radius:6px;overflow:hidden;border:2px solid " + (sel ? "#f59e0b" : "#334155") + ";background:#132238;");
      var im = document.createElement("img");
      im.src = it.img;
      im.style.cssText = "width:100%;height:100%;object-fit:cover;display:block;";
      moldura.appendChild(im);

      cardIt.appendChild(moldura);
      cardIt.appendChild(P.criarEl("span", "font-size:0.72rem;font-weight:700;color:" + (sel ? "#f59e0b" : "#cbd5e1") + ";margin-top:3px;", it.preco));

      cardIt.onclick = function() { P.ESTADO.itemInspecionado = it; P.atualizarPainel(); };
      cardIt.ondblclick = function() {
        var livre = P.ESTADO.build.indexOf(null);
        if (livre !== -1) P.ESTADO.build[livre] = it;
        P.atualizarPainel();
      };
      gradeItens.appendChild(cardIt);
    });
    colCentro.appendChild(gradeItens);

    var colDir = P.criarEl("div", "background:#0b1526;border-left:1px solid #1e293b;padding:14px;display:flex;flex-direction:column;");
    var tabsDir = P.criarEl("div", "display:grid;grid-template-columns:1fr 1fr;border-bottom:1px solid #1e293b;margin-bottom:12px;");

    var tabDesc = P.criarEl("button", "padding:8px;border:none;background:transparent;font-weight:800;font-size:0.78rem;cursor:pointer;color:" + (P.ESTADO.abaDetalhe === "desc" ? "#f59e0b" : "#64748b") + ";border-bottom:2px solid " + (P.ESTADO.abaDetalhe === "desc" ? "#f59e0b" : "transparent") + ";", "= Descrição");
    tabDesc.onclick = function() { P.ESTADO.abaDetalhe = "desc"; P.atualizarPainel(); };

    var tabConst = P.criarEl("button", "padding:8px;border:none;background:transparent;font-weight:800;font-size:0.78rem;cursor:pointer;color:" + (P.ESTADO.abaDetalhe === "const" ? "#f59e0b" : "#64748b") + ";border-bottom:2px solid " + (P.ESTADO.abaDetalhe === "const" ? "#f59e0b" : "transparent") + ";", "^ Construção");
    tabConst.onclick = function() { P.ESTADO.abaDetalhe = "const"; P.atualizarPainel(); };

    tabsDir.appendChild(tabDesc);
    tabsDir.appendChild(tabConst);
    colDir.appendChild(tabsDir);

    var conteudoDir = P.criarEl("div", "flex:1;overflow-y:auto;font-size:0.8rem;");
    var alvo = P.ESTADO.itemInspecionado || P.BASE.itens[0];
    if (alvo) {
      var topoIt = "<div style='display:flex;gap:10px;align-items:center;margin-bottom:10px;'>" +
        "<img src='" + alvo.img + "' style='width:46px;height:46px;border-radius:6px;border:2px solid #f59e0b;'>" +
        "<div><div style='font-weight:800;color:#fff;font-size:0.92rem;'>" + alvo.nomePt + "</div>" +
        "<div style='color:#f59e0b;font-weight:700;font-size:0.78rem;'>" + alvo.preco + " ouro</div></div></div>";

      if (P.ESTADO.abaDetalhe === "desc") {
        conteudoDir.innerHTML = topoIt +
          "<div style='color:#38bdf8;font-weight:700;margin-bottom:8px;line-height:1.4;'>" + (alvo.statusPt || []).join(" | ") + "</div>" +
          "<div style='color:#cbd5e1;line-height:1.48;'>" + alvo.passivaPt + "</div>";
      } else {
        var rec = P.BASE.receitas[alvo.id];
        var listaComps = (rec && rec.componentes && rec.componentes.length) ? rec.componentes : [];
        var arvoreHtml = listaComps.length
          ? listaComps.map(function(c) {
              var cId = c.id || c;
              var cNome = c.nomePt || c;
              return "<div style='display:flex;align-items:center;gap:8px;background:#132238;padding:6px 10px;border-radius:6px;border:1px solid #334155;margin-bottom:6px;'>" +
                "<img src='" + P.buscarArte("itens", cId) + "' style='width:30px;height:30px;border-radius:4px;'>" +
                "<span style='color:#f8fafc;font-weight:700;'>" + cNome + "</span></div>";
            }).join("")
          : "<div style='color:#94a3b8;'>Item básico ou sem componentes registrados.</div>";
        conteudoDir.innerHTML = topoIt + "<div style='color:#f59e0b;font-weight:800;margin-bottom:8px;font-size:0.76rem;text-transform:uppercase;'>Receita de Construção:</div>" + arvoreHtml;
      }
    }
    colDir.appendChild(conteudoDir);

    if (alvo) {
      var btnAdd = P.criarEl("button", "margin-top:12px;width:100%;padding:10px;background:#f59e0b;color:#09111e;border:none;border-radius:6px;font-weight:900;font-size:0.84rem;cursor:pointer;", "+ Colocar na Prévia");
      btnAdd.onclick = function() {
        var livre = P.ESTADO.build.indexOf(null);
        if (livre !== -1) { P.ESTADO.build[livre] = alvo; P.atualizarPainel(); }
      };
      colDir.appendChild(btnAdd);
    }

    corpoLoja.appendChild(colAbas);
    corpoLoja.appendChild(colCentro);
    corpoLoja.appendChild(colDir);
    lojaShell.appendChild(corpoLoja);

    var rodape = P.criarEl("div", "background:#0b1526;border-top:1px solid #1e293b;padding:10px 16px;display:flex;align-items:center;gap:14px;flex-wrap:wrap;");
    rodape.appendChild(P.criarEl("div", "font-size:0.72rem;font-weight:900;color:#94a3b8;text-transform:uppercase;", "PRÉVIA DA ITEMIZAÇÃO"));

    var slotsWrap = P.criarEl("div", "display:flex;gap:8px;flex-wrap:wrap;");
    P.ESTADO.build.forEach(function(item, idx) {
      var slot = P.criarEl("div", "width:46px;height:46px;border-radius:6px;border:2px solid " + (item ? "#f59e0b" : "#1e293b") + ";background:#132238;display:flex;align-items:center;justify-content:center;cursor:pointer;");
      if (item) {
        var im = document.createElement("img");
        im.src = item.img;
        im.style.cssText = "width:100%;height:100%;border-radius:4px;object-fit:cover;";
        slot.appendChild(im);
      } else {
        slot.appendChild(P.criarEl("span", "color:#475569;font-weight:800;font-size:0.78rem;", String(idx + 1)));
      }
      slot.onclick = function() { if (P.ESTADO.build[idx]) { P.ESTADO.build[idx] = null; P.atualizarPainel(); } };
      slotsWrap.appendChild(slot);
    });
    rodape.appendChild(slotsWrap);

    var btnLimpar = P.criarEl("button", "margin-left:auto;background:#dc2626;color:#fff;border:none;padding:7px 12px;border-radius:5px;font-weight:700;cursor:pointer;font-size:0.75rem;", "Limpar Prévia");
    btnLimpar.onclick = function() { P.ESTADO.build = [null, null, null, null, null, null]; P.atualizarPainel(); };
    rodape.appendChild(btnLimpar);

    lojaShell.appendChild(rodape);
    sec.appendChild(lojaShell);
    container.appendChild(sec);
  }

  return { renderizar: renderizar };
})();
