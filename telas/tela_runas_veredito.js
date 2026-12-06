window.TELA_RUNAS_VEREDITO = (function() {
  var P = window.PARDAL;

  function renderizarRunas(container) {
    var sec = P.criarEl("div", "background:#fff;border:1px solid #cbd5e1;border-radius:10px;padding:18px;margin-bottom:18px;");
    sec.appendChild(P.criarEl("h2", "margin:0 0 12px;font-size:1.05rem;color:#0f1b33;border-left:4px solid #f59e0b;padding-left:10px;text-transform:uppercase;", "4. Runas & Feitiços de Invocador"));

    var R = P.ESTADO.runas;
    var shell = P.criarEl("div", "background:#09111e;border:2px solid #1e293b;border-radius:10px;overflow:hidden;color:#f8fafc;");
    var corpo = P.criarEl("div", "display:grid;grid-template-columns:230px 1fr;");
    if (window.innerWidth < 768) corpo.style.gridTemplateColumns = "1fr";

    var colEsq = P.criarEl("div", "background:#0b1526;border-right:1px solid #1e293b;padding:10px;display:flex;flex-direction:column;gap:8px;");
    [
      { k: "essencial", sub: "ESSENCIAL (KEYSTONE)", val: R.essencial },
      { k: "slot1", sub: "SLOT 1", val: R.slot1 },
      { k: "slot2", sub: "SLOT 2", val: R.slot2 },
      { k: "slot3", sub: "SLOT 3", val: R.slot3 },
      { k: "secundaria", sub: "SECUNDÁRIA", val: R.secundaria }
    ].forEach(function(s) {
      var ativo = P.ESTADO.slotRunaAtivo === s.k;
      var card = P.criarEl("div", "display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:8px;cursor:pointer;background:" + (ativo ? "#132238" : "#0f1b33") + ";border:2px solid " + (ativo ? "#f59e0b" : "#1e293b") + ";");
      var im = document.createElement("img");
      im.src = P.buscarArte("runas", s.val);
      im.style.cssText = "width:36px;height:36px;border-radius:50%;";
      card.appendChild(im);
      var dadosR = P.BASE.runas[s.val];
      var txtBox = P.criarEl("div", "");
      txtBox.appendChild(P.criarEl("div", "font-size:0.64rem;color:#94a3b8;font-weight:800;", s.sub));
      txtBox.appendChild(P.criarEl("div", "font-size:0.8rem;color:#f59e0b;font-weight:800;", (dadosR && dadosR.nomePt) || s.val));
      card.appendChild(txtBox);
      card.onclick = function() { P.ESTADO.slotRunaAtivo = s.k; P.atualizarPainel(); };
      colEsq.appendChild(card);
    });

    var colDir = P.criarEl("div", "padding:14px;display:flex;flex-direction:column;");
    var gradeR = P.criarEl("div", "display:grid;grid-template-columns:repeat(auto-fill,minmax(76px,1fr));gap:8px;max-height:210px;overflow-y:auto;margin-bottom:12px;");
    Object.keys(P.BASE.runas).forEach(function(k) {
      var rObj = P.BASE.runas[k];
      var sel = R[P.ESTADO.slotRunaAtivo] === k;
      var itemR = P.criarEl("div", "display:flex;flex-direction:column;align-items:center;padding:6px 4px;border-radius:8px;cursor:pointer;background:" + (sel ? "#132238" : "transparent") + ";border:2px solid " + (sel ? "#f59e0b" : "transparent") + ";");
      var im = document.createElement("img");
      im.src = P.buscarArte("runas", k);
      im.style.cssText = "width:38px;height:38px;border-radius:50%;margin-bottom:4px;";
      itemR.appendChild(im);
      itemR.appendChild(P.criarEl("div", "font-size:0.68rem;text-align:center;font-weight:700;color:" + (sel ? "#f59e0b" : "#cbd5e1") + ";line-height:1.15;", rObj.nomePt || k));
      itemR.onclick = function() { P.ESTADO.runas[P.ESTADO.slotRunaAtivo] = k; P.atualizarPainel(); };
      gradeR.appendChild(itemR);
    });
    colDir.appendChild(gradeR);

    var rAtiva = P.BASE.runas[R[P.ESTADO.slotRunaAtivo]];
    if (rAtiva) {
      colDir.appendChild(P.criarEl("div", "background:#0f1b33;border:1px solid #1e293b;padding:10px 12px;border-radius:6px;font-size:0.8rem;color:#cbd5e1;line-height:1.45;margin-top:auto;", (rAtiva.nomePt || rAtiva.nomeEn) + ": " + rAtiva.descPt));
    }

    corpo.appendChild(colEsq);
    corpo.appendChild(colDir);
    shell.appendChild(corpo);

    var rodapeSp = P.criarEl("div", "background:#0b1526;border-top:1px solid #1e293b;padding:10px 14px;display:flex;align-items:center;gap:10px;flex-wrap:wrap;");
    rodapeSp.appendChild(P.criarEl("span", "font-size:0.75rem;font-weight:900;color:#f59e0b;text-transform:uppercase;", "FEITIÇOS (2):"));

    [1, 2].forEach(function(num) {
      var spVal = num === 1 ? R.spell1 : R.spell2;
      var ativo = P.ESTADO.slotSpellAtivo === num;
      var boxSp = P.criarEl("div", "display:flex;align-items:center;gap:6px;padding:4px 8px;border-radius:6px;cursor:pointer;background:#132238;border:2px solid " + (ativo ? "#38bdf8" : "#334155") + ";");
      var im = document.createElement("img");
      im.src = P.buscarArte("feiticos", spVal);
      im.style.cssText = "width:28px;height:28px;border-radius:4px;";
      boxSp.appendChild(im);
      var sObj = P.BASE.feiticos[spVal];
      boxSp.appendChild(P.criarEl("span", "font-size:0.76rem;font-weight:800;color:#38bdf8;", (sObj && sObj.nomePt) || spVal));
      boxSp.onclick = function() { P.ESTADO.slotSpellAtivo = num; P.atualizarPainel(); };
      rodapeSp.appendChild(boxSp);
    });

    var gradeSp = P.criarEl("div", "display:flex;gap:6px;flex-wrap:wrap;margin-left:auto;");
    Object.keys(P.BASE.feiticos).forEach(function(sp) {
      var sObj = P.BASE.feiticos[sp];
      var chip = P.criarEl("div", "display:flex;align-items:center;gap:5px;padding:4px 8px;border-radius:5px;cursor:pointer;background:#0f1b33;border:1px solid #334155;font-size:0.74rem;font-weight:700;color:#cbd5e1;");
      var im = document.createElement("img");
      im.src = P.buscarArte("feiticos", sp);
      im.style.cssText = "width:22px;height:22px;border-radius:4px;";
      chip.appendChild(im);
      chip.appendChild(P.criarEl("span", "", sObj.nomePt || sp));
      chip.onclick = function() {
        if (P.ESTADO.slotSpellAtivo === 1) P.ESTADO.runas.spell1 = sp;
        else P.ESTADO.runas.spell2 = sp;
        P.atualizarPainel();
      };
      gradeSp.appendChild(chip);
    });
    rodapeSp.appendChild(gradeSp);
    shell.appendChild(rodapeSp);

    sec.appendChild(shell);
    container.appendChild(sec);
  }

  function renderizarVeredito(container) {
    var sec = P.criarEl("div", "background:#fff;border:2px solid #0f1b33;border-radius:10px;padding:18px;margin-bottom:24px;");
    sec.appendChild(P.criarEl("h2", "margin:0 0 12px;font-size:1.1rem;color:#0f1b33;border-left:4px solid #f59e0b;padding-left:10px;text-transform:uppercase;", "5. Veredito Tático & Condição de Vitória"));

    var buildAtiva = P.ESTADO.build.filter(Boolean);
    var alertas = (window.MOTOR_VEREDITO && window.MOTOR_VEREDITO.gerar)
      ? window.MOTOR_VEREDITO.gerar(P.ESTADO.campeaoAtual, buildAtiva, P.ESTADO.inimigos, P.ESTADO.aliados, P.ESTADO.runas)
      : [];

    if (alertas.length === 0) {
      sec.appendChild(P.criarEl("p", "color:#64748b;font-size:0.88rem;margin:0;", "Adicione inimigos, aliados ou itens da loja acima para calcular os graus de ameaça e o plano de domínio."));
    } else {
      alertas.forEach(function(al) {
        var box = P.criarEl("div", "background:" + al.bg + ";border-left:5px solid " + al.c + ";color:" + al.t + ";padding:12px 14px;border-radius:8px;margin-bottom:10px;");
        box.appendChild(P.criarEl("div", "font-weight:800;font-size:0.9rem;margin-bottom:4px;", al.h));
        box.appendChild(P.criarEl("div", "font-size:0.84rem;line-height:1.45;", al.b));
        sec.appendChild(box);
      });
    }
    container.appendChild(sec);
  }

  function renderizar(container) {
    renderizarRunas(container);
    renderizarVeredito(container);
  }

  return { renderizar: renderizar };
})();
