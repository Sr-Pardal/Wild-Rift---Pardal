window.TAGS_RIOT = (function() {
  var SUBCLASSES = {
    "juggernaut": { label: "Colosso / Lutador", rota: "BARON" },
    "diver": { label: "Mergulhador / Lutador", rota: "JUNGLE" },
    "skirmisher": { label: "Duelista / Lutador", rota: "BARON" },
    "assassin": { label: "Assassino", rota: "JUNGLE" },
    "burst": { label: "Mago de Explosão", rota: "MID" },
    "battlemage": { label: "Mago de Batalha", rota: "MID" },
    "artillery": { label: "Mago de Artilharia", rota: "MID" },
    "marksman": { label: "Atirador", rota: "DUO" },
    "enchanter": { label: "Encantador / Peel", rota: "SUPPORT" },
    "catcher": { label: "Controlador / Peel", rota: "SUPPORT" },
    "vanguard": { label: "Vanguarda / Tank", rota: "SUPPORT" },
    "warden": { label: "Guardião / Tank", rota: "SUPPORT" },
    "specialist": { label: "Especialista", rota: "MID" }
  };

  function analisarTagsWiki(ficha) {
    var tags = ((ficha && ficha.tagsWiki) || []).join(" | ").toLowerCase();
    var subTxt = String((ficha && ficha.subclasse) || "").toLowerCase();
    var tudo = tags + " " + subTxt;

    var classes = [];
    var rotaSugerida = "";

    Object.keys(SUBCLASSES).forEach(function(k) {
      if (tudo.indexOf(k) !== -1) {
        if (classes.indexOf(SUBCLASSES[k].label) === -1) classes.push(SUBCLASSES[k].label);
        if (!rotaSugerida) rotaSugerida = SUBCLASSES[k].rota;
      }
    });

    var dano = /adaptive physical/.test(tudo) ? "Físico" : (/adaptive magic/.test(tudo) ? "Mágico" : "");
    var alcance = /\bmelee\b/.test(tudo) ? "Corpo a corpo" : (/\branged\b/.test(tudo) ? "À distância" : "");

    return {
      classePt: classes.length ? classes.join(" / ") : "Versátil",
      rota: rotaSugerida || "MID",
      dano: dano,
      alcance: alcance
    };
  }

  function classesPt(ficha) {
    return analisarTagsWiki(ficha).classePt;
  }

  function rota(ficha) {
    return analisarTagsWiki(ficha).rota;
  }

  return { analisarTagsWiki: analisarTagsWiki, classesPt: classesPt, rota: rota };
})();
