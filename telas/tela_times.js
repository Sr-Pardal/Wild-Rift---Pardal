window.TELA_TIMES = (function() {
  var P = window.PARDAL;

  function montarSeletor(container, titulo, limite, listaAtual, chaveBusca, corDestaque, ehInimigo) {
    var sec = P.criarEl("div", "background:#fff;border:1px solid #cbd5e1;border-radius:10px;padding:18px;margin-bottom:18px;");
    sec.appendChild(P.criarEl("h2", "margin:0 0 14px;font-size:1.05rem;color:#0f1b33;border-left:4px solid " + corDestaque + ";padding-left:10px;text-transform:uppercase;", titulo));

    var slotsRow = P.criarEl("div", "display:flex;justify-content:center;gap:12px;flex-wrap:wrap;margin-bottom:14px;");
    for (var i = 0; i < limite; i++) {
      (function(idx) {
        var item = listaAtual[idx];
        var cObj = item ? (ehInimigo ? item.champ : item) : null;
        var box = P.criarEl("div", "width:104px;min-height:124px;border-radius:10px;border:2px " + (cObj ? "solid " + corDestaque : "dashed #cbd5e1") + ";background:" + (cObj ? "#0f1b33" : "#f8fafc") + ";display:flex;flex-direction:column;align-items:center;justify-content:center;padding:6px;position:relative;color:" + (cObj ? "#fff" : "#64748b") + ";");

        if (cObj) {
          var btnX = P.criarEl("button", "position:absolute;top:4px;right:4px;background:#dc2626;color:#fff;border:none;border-radius:4px;width:20px;height:20px;font-size:0.7rem;font-weight:800;cursor:pointer;", "X");
          btnX.onclick = function() { listaAtual.splice(idx, 1); P.atualizarPainel(); };
          box.appendChild(btnX);

          var im = document.createElement("img");
          im.src = cObj.img;
          im.style.cssText = "width:56px;height:56px;border-radius:8px;object-fit:cover;margin-bottom:4px;border:1px solid #f59e0b;";
          box.appendChild(im);
          box.appendChild(P.criarEl("div", "font-size:0.74rem;font-weight:800;text-align:center;line-height:1.1;margin-bottom:4px;", cObj.nomePt));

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
            sel.onchange = function() { item.state = this.value; P.atualizarPainel(); };
            box.appendChild(sel);
          }
        } else {
          box.appendChild(P.criarEl("span", "font-size:0.78rem;font-weight:700;", (ehInimigo ? "Inimigo " : "Aliado ") + (idx + 1)));
        }
        slotsRow.appendChild(box);
      })(i);
    }
    sec.appendChild(slotsRow);

    var inp = document.createElement("input");
    inp.placeholder = ehInimigo ? "🔍 Pesquisar campeão inimigo pelo nome..." : "🔍 Pesquisar campeão aliado pelo nome...";
    inp.value = P.ESTADO[chaveBusca] || "";
    inp.style.cssText = "width:100%;padding:10px 14px;border:2px solid #cbd5e1;border-radius:8px;font-size:0.88rem;margin-bottom:12px;outline:none;";
    inp.oninput = function() { P.ESTADO[chaveBusca] = this.value; P.atualizarPainel(); };
    sec.appendChild(inp);

    var grade = P.criarEl("div", "display:grid;grid-template-columns:repeat(auto-fill,minmax(72px,1fr));grid-auto-rows:88px;align-content:start;gap:8px;max-height:220px;overflow-y:auto;padding:8px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;");
    var q = P.norm(P.ESTADO[chaveBusca]);

    P.BASE.campeoes.forEach(function(cand) {
      if (cand.id === P.ESTADO.campeaoAtual.id) return;
      if (q && P.norm(cand.nomePt).indexOf(q) === -1 && P.norm(cand.nomeEn).indexOf(q) === -1) return;

      var jaEscolhido = P.ESTADO.inimigos.some(function(e) { return e.champ.id === cand.id; }) ||
                        P.ESTADO.aliados.some(function(a) { return a.id === cand.id; });

      var card = P.criarEl("div", "background:#0f1b33;border-radius:7px;padding:4px;display:flex;flex-direction:column;align-items:center;cursor:" + (jaEscolhido ? "not-allowed" : "pointer") + ";opacity:" + (jaEscolhido ? "0.35" : "1") + ";border:1px solid #1e293b;");
      var im = document.createElement("img");
      im.src = cand.img;
      im.loading = "lazy";
      im.style.cssText = "width:54px;height:54px;border-radius:5px;object-fit:cover;";
      card.appendChild(im);
      card.appendChild(P.criarEl("div", "color:#fff;font-size:0.68rem;font-weight:700;margin-top:3px;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;width:100%;", cand.nomePt));

      card.onclick = function() {
        if (jaEscolhido || listaAtual.length >= limite) return;
        if (ehInimigo) listaAtual.push({ champ: cand, state: "Normal" });
        else listaAtual.push(cand);
        P.ESTADO[chaveBusca] = "";
        P.atualizarPainel();
      };
      grade.appendChild(card);
    });

    sec.appendChild(grade);
    container.appendChild(sec);
  }

  function renderizar(container) {
    montarSeletor(container, "2. Time Inimigo (Selecione até 5 Oponentes)", 5, P.ESTADO.inimigos, "buscaInimigo", "#f59e0b", true);
    montarSeletor(container, "3. Time Aliado (Selecione até 4 Aliados)", 4, P.ESTADO.aliados, "buscaAliado", "#2563eb", false);
  }

  return { renderizar: renderizar };
})();
