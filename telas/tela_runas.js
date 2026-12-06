window.TELA_RUNAS = (function() {
  var P = window.PARDAL;

  function nomeRuna(id) {
    var obj = P.BASE.runas[id];
    return (obj && obj.nomePt) ? obj.nomePt : id;
  }

  function renderizar(container) {
    var TR = window.TAGS_RUNAS;
    if (!TR) return;

    var R = P.ESTADO.runas;
    TR.normalizarEstado(R);
    var modo = P.ESTADO.slotRunaAtivo || "essencial";

    var sec = P.criarEl("div", "background:#fff;border:1px solid #cbd5e1;border-radius:10px;padding:18px;margin-bottom:18px;");
    sec.appendChild(P.criarEl("h2", "margin:0 0 12px;font-size:1.05rem;color:#0f1b33;border-left:4px solid #f59e0b;padding-left:10px;text-transform:uppercase;", "4. Runas & Feitiços de Invocador"));

    var shell = P.criarEl("div", "background:#09111e;border:2px solid #1e293b;border-radius:10px;overflow:hidden;color:#f8fafc;");
    var corpo = P.criarEl("div", "display:grid;grid-template-columns:245px 1fr;");
    if (window.innerWidth < 780) corpo.style.gridTemplateColumns = "1fr";

    var colEsq = P.criarEl("div", "background:#0b1526;border-right:1px solid #1e293b;padding:10px;display:flex;flex-direction:column;gap:8px;");
    [
      { k: "essencial", sub: "1. ESSENCIAL (KEYSTONE)", val: R.essencial },
      { k: "slot1", sub: "2. PRINCIPAL — SLOT 1", val: R.slot1 },
      { k: "slot2", sub: "2. PRINCIPAL — SLOT 2", val: R.slot2 },
      { k: "slot3", sub: "2. PRINCIPAL — SLOT 3", val: R.slot3 },
      { k: "secundaria", sub: "3. SECUNDÁRIA (" + TR.ARVORES[R.arvoreS].nomePt.toUpperCase() + ")", val: R.secundaria }
    ].forEach(function(s) {
      var ativo = modo === s.k;
      var card = P.criarEl("div", "display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:8px;cursor:pointer;background:" + (ativo ? "#132238" : "#0f1b33") + ";border:2px solid " + (ativo ? "#f59e0b" : "#1e293b") + ";");
      var im = document.createElement("img");
      im.src = P.buscarArte("runas", s.val);
      im.style.cssText = "width:36px;height:36px;border-radius:50%;flex-shrink:0;";
      card.appendChild(im);

      var txt = P.criarEl("div", "");
      txt.appendChild(P.criarEl("div", "font-size:0.62rem;color:#94a3b8;font-weight:800;", s.sub));
      txt.appendChild(P.criarEl("div", "font-size:0.8rem;color:#f59e0b;font-weight:800;", nomeRuna(s.val)));
      card.appendChild(txt);

      card.onclick = function() {
        P.ESTADO.slotRunaAtivo = s.k;
        P.ESTADO.runaInspecionada = s.val;
        P.atualizarPainel();
      };
      colEsq.appendChild(card);
    });

    var colDir = P.criarEl("div", "padding:14px;display:flex;flex-direction:column;");

    if (modo === "essencial") {
      var gradeK = P.criarEl("div", "display:grid;grid-template-columns:repeat(auto-fill,minmax(84px,1fr));gap:8px;margin-bottom:12px;");
      TR.KEYSTONES.forEach(function(k) {
        var sel = R.essencial === k;
        var item = P.criarEl("div", "display:flex;flex-direction:column;align-items:center;padding:6px 4px;border-radius:8px;cursor:pointer;background:" + (sel ? "#132238" : "transparent") + ";border:2px solid " + (sel ? "#f59e0b" : "transparent") + ";");
        var im = document.createElement("img");
        im.src = P.buscarArte("runas", k);
        im.style.cssText = "width:40px;height:40px;border-radius:50%;margin-bottom:4px;";
        item.appendChild(im);
        item.appendChild(P.criarEl("div", "font-size:0.68rem;text-align:center;font-weight:700;color:" + (sel ? "#f59e0b" : "#cbd5e1") + ";", nomeRuna(k)));
        item.onclick = function() { R.essencial = k; P.ESTADO.runaInspecionada = k; P.atualizarPainel(); };
        gradeK.appendChild(item);
      });
      colDir.appendChild(gradeK);
    } else if (modo === "slot1" || modo === "slot2" || modo === "slot3") {
      var barArv = P.criarEl("div", "display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px;");
      Object.keys(TR.ARVORES).forEach(function(ak) {
        var selA = R.arvoreP === ak;
        var bA = P.criarEl("button", "padding:6px 12px;border-radius:6px;border:1px solid " + (selA ? "#f59e0b" : "#334155") + ";background:" + (selA ? "#f59e0b" : "#132238") + ";color:" + (selA ? "#09111e" : "#cbd5e1") + ";font-weight:800;font-size:0.75rem;cursor:pointer;", TR.ARVORES[ak].nomePt);
        bA.onclick = function() {
          R.arvoreP = ak;
          TR.normalizarEstado(R, "principal");
          P.ESTADO.runaInspecionada = R[modo];
          P.atualizarPainel();
        };
        barArv.appendChild(bA);
      });
      colDir.appendChild(barArv);

      var gridSlots = P.criarEl("div", "display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px;margin-bottom:12px;");
      ["slot1", "slot2", "slot3"].forEach(function(slKey, i) {
        var colSl = P.criarEl("div", "background:#0f1b33;border:1px solid " + (modo === slKey ? "#f59e0b" : "#1e293b") + ";border-radius:8px;padding:8px;");
        colSl.appendChild(P.criarEl("div", "font-size:0.68rem;font-weight:800;color:#94a3b8;text-align:center;margin-bottom:6px;", "SLOT " + (i + 1)));
        TR.ARVORES[R.arvoreP][slKey].forEach(function(rk) {
          var selR = R[slKey] === rk;
          var rowR = P.criarEl("div", "display:flex;align-items:center;gap:6px;padding:4px 6px;border-radius:6px;cursor:pointer;margin-bottom:4px;background:" + (selR ? "#132238" : "transparent") + ";border:1px solid " + (selR ? "#f59e0b" : "transparent") + ";");
          var im = document.createElement("img");
          im.src = P.buscarArte("runas", rk);
          im.style.cssText = "width:28px;height:28px;border-radius:50%;";
          rowR.appendChild(im);
          rowR.appendChild(P.criarEl("span", "font-size:0.7rem;font-weight:700;color:" + (selR ? "#f59e0b" : "#cbd5e1") + ";", nomeRuna(rk)));
          rowR.onclick = function() { P.ESTADO.slotRunaAtivo = slKey; R[slKey] = rk; P.ESTADO.runaInspecionada = rk; P.atualizarPainel(); };
          colSl.appendChild(rowR);
        });
        gridSlots.appendChild(colSl);
      });
      colDir.appendChild(gridSlots);
    } else {
      var barArvS = P.criarEl("div", "display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px;");
      Object.keys(TR.ARVORES).forEach(function(ak) {
        var selS = R.arvoreS === ak;
        var bS = P.criarEl("button", "padding:6px 12px;border-radius:6px;border:1px solid " + (selS ? "#38bdf8" : "#334155") + ";background:" + (selS ? "#38bdf8" : "#132238") + ";color:" + (selS ? "#09111e" : "#cbd5e1") + ";font-weight:800;font-size:0.75rem;cursor:pointer;", TR.ARVORES[ak].nomePt);
        bS.onclick = function() {
          R.arvoreS = ak;
          TR.normalizarEstado(R, "secundaria");
          P.ESTADO.runaInspecionada = R.secundaria;
          P.atualizarPainel();
        };
        barArvS.appendChild(bS);
      });
      colDir.appendChild(barArvS);

      var aSecObj = TR.ARVORES[R.arvoreS];
      var todasSec = [].concat(aSecObj.slot1, aSecObj.slot2, aSecObj.slot3);
      var gradeSec = P.criarEl("div", "display:grid;grid-template-columns:repeat(auto-fill,minmax(88px,1fr));gap:8px;margin-bottom:12px;");
      todasSec.forEach(function(rk) {
        var selR = R.secundaria === rk;
        var item = P.criarEl("div", "display:flex;flex-direction:column;align-items:center;padding:6px 4px;border-radius:8px;cursor:pointer;background:" + (selR ? "#132238" : "transparent") + ";border:2px solid " + (selR ? "#38bdf8" : "transparent") + ";");
        var im = document.createElement("img");
        im.src = P.buscarArte("runas", rk);
        im.style.cssText = "width:36px;height:36px;border-radius:50%;margin-bottom:4px;";
        item.appendChild(im);
        item.appendChild(P.criarEl("div", "font-size:0.68rem;text-align:center;font-weight:700;color:" + (selR ? "#38bdf8" : "#cbd5e1") + ";", nomeRuna(rk)));
        item.onclick = function() { R.secundaria = rk; P.ESTADO.runaInspecionada = rk; P.atualizarPainel(); };
        gradeSec.appendChild(item);
      });
      colDir.appendChild(gradeSec);
    }

    var idDesc = P.ESTADO.runaInspecionada || R[modo] || R.essencial;
    var rAtiva = P.BASE.runas[idDesc];
    if (rAtiva) {
      colDir.appendChild(P.criarEl("div", "background:#0f1b33;border:1px solid #1e293b;padding:10px 12px;border-radius:6px;font-size:0.8rem;color:#cbd5e1;line-height:1.45;margin-top:auto;", nomeRuna(idDesc) + ": " + rAtiva.descPt));
    }

    corpo.appendChild(colEsq);
    corpo.appendChild(colDir);
    shell.appendChild(corpo);

    var rodapeSp = P.criarEl("div", "background:#0b1526;border-top:1px solid #1e293b;padding:10px 14px;display:flex;align-items:center;gap:10px;flex-wrap:wrap;");
    rodapeSp.appendChild(P.criarEl("span", "font-size:0.75rem;font-weight:900;color:#f59e0b;", "FEITIÇOS (2):"));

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
