window.MOTOR_COMPOSICAO = (function() {
  function analisar(campeaoAtual, inimigos, aliados) {
    var contagemInimigos = {};
    var nomesPorTag = {};
    var qtdInimigos = 0;

    (inimigos || []).forEach(function(item) {
      if (!item || !item.champ) return;
      qtdInimigos++;
      var cObj = item.champ;
      var s = String(item.state || "normal").toLowerCase();
      var mult = s.indexOf("muito") !== -1 ? 2.5 : (s.indexOf("feed") !== -1 ? 1.6 : 1.0);

      var tags = cObj.tagsReais || [];
      tags.forEach(function(t) {
        contagemInimigos[t] = (contagemInimigos[t] || 0) + mult;
        if (!nomesPorTag[t]) nomesPorTag[t] = [];
        if (nomesPorTag[t].indexOf(cObj.nomePt || cObj.nomeEn) === -1) {
          nomesPorTag[t].push(cObj.nomePt || cObj.nomeEn);
        }
      });
    });

    var contagemAliados = {};
    var aliadoTemPeel = false;
    var aliadoTemTanque = false;
    var aliadoAD = 0;
    var aliadoAP = 0;

    var meuSub = (window.TAGS_RIOT && window.TAGS_RIOT.subgenero) ? window.TAGS_RIOT.subgenero(campeaoAtual) : "";
    var minhasTags = (campeaoAtual && campeaoAtual.tagsReais) || [];
    if (minhasTags.indexOf("dano_fisico") !== -1) aliadoAD++;
    if (minhasTags.indexOf("dano_magico") !== -1) aliadoAP++;

    (aliados || []).forEach(function(al) {
      var cAl = al && al.champ ? al.champ : al;
      if (!cAl) return;
      var subAl = (window.TAGS_RIOT && window.TAGS_RIOT.subgenero) ? window.TAGS_RIOT.subgenero(cAl) : "";
      if (subAl === "sub_peel") aliadoTemPeel = true;
      if (subAl === "sub_tanque") aliadoTemTanque = true;

      var tAl = cAl.tagsReais || [];
      if (tAl.indexOf("dano_fisico") !== -1) aliadoAD++;
      if (tAl.indexOf("dano_magico") !== -1) aliadoAP++;
      tAl.forEach(function(t) {
        contagemAliados[t] = (contagemAliados[t] || 0) + 1;
      });
    });

    var pesoTanques = contagemInimigos["tanque_pesado"] || 0;
    var pesoBurst = (contagemInimigos["burst_assassino"] || 0) + (contagemInimigos["mobilidade"] || 0) * 0.5;
    var ehComposicaoPapel = qtdInimigos >= 3 && pesoTanques < 1.5;
    var ehComposicaoTanque = pesoTanques >= 2.0;
    var ehComposicaoMergulho = pesoBurst >= 2.5;
    var souUnicoAP = aliadoAP === 1 && minhasTags.indexOf("dano_magico") !== -1 && aliadoAD >= 3;
    var timeMuitoAD = aliadoAD >= 4;

    return {
      qtdInimigos: qtdInimigos,
      contagemInimigos: contagemInimigos,
      nomesPorTag: nomesPorTag,
      contagemAliados: contagemAliados,
      meuSub: meuSub,
      aliadoTemPeel: aliadoTemPeel,
      aliadoTemTanque: aliadoTemTanque,
      ehComposicaoPapel: ehComposicaoPapel,
      ehComposicaoTanque: ehComposicaoTanque,
      ehComposicaoMergulho: ehComposicaoMergulho,
      souUnicoAP: souUnicoAP,
      timeMuitoAD: timeMuitoAD
    };
  }

  return { analisar: analisar };
})();
