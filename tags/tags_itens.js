window.TAGS_ITENS = (function() {
  function classificar(itemEn) {
    var tags = [];
    var add = function(t) { if (tags.indexOf(t) === -1) tags.push(t); };

    var nome = String(itemEn.nomeEn || itemEn.id || "").toLowerCase();
    var statusTxt = (itemEn.status || []).join(" ").toLowerCase();
    var passiva = String(itemEn.passivaEn || "").toLowerCase();
    var tudo = nome + " " + statusTxt + " " + passiva;
    var preco = Number(itemEn.precoTotal || 0);

    var temAD = /attack damage/.test(statusTxt);
    var temAP = /ability power/.test(statusTxt);
    var temArmor = /armor/.test(statusTxt) && !/armor penetration/.test(statusTxt);
    var temMR = /magic resistance/.test(statusTxt);
    var temVida = /max health/.test(statusTxt);
    var temCrit = /critical rate/.test(statusTxt);
    var temAS = /attack speed/.test(statusTxt);
    var temPenArmor = /armor penetration/.test(statusTxt);
    var temPenMag = /magic penetration/.test(statusTxt);

    // 1. Categoria Principal (5 Abas Classicas)
    var abas = [];
    if (/(boots|greaves|treads|steelcaps|advance|crushers|lucidity|shoes|enchant)/.test(nome) || (preco > 0 && preco <= 1500 && /movement speed/.test(statusTxt))) {
      abas.push("Botas");
    } else if (/(relic shield|spectral sickle|ancient coin|bulwark|black mist|talisman|harmonic echo|ardent censer|staff of flowing|redemption|imperial mandate|echoes of helia|diadem|whispering circlet|dawncore|shurelya)/.test(nome) || /heal and shield power/.test(statusTxt)) {
      abas.push("Suporte");
    } else {
      if (temArmor || temMR || (temVida && !temAD && !temAP)) abas.push("Defesa");
      if (temAP) abas.push("Mágico");
      if (temAD || temCrit || temAS || temPenArmor) abas.push("Físico");
      if (abas.length === 0) abas.push("Defesa");
    }

    // 2. Tags Taticas para o Motor
    if (temAD) add("ad");
    if (temAP) add("ap");
    if (temCrit) add("critico");
    if (temAS) add("velocidade_ataque");
    if (temPenArmor || /armor reduction/.test(passiva)) add("penetracao_armadura");
    if (temPenMag || /magic penetration/.test(passiva)) add("penetracao_magica");
    if (/grievous wounds/.test(passiva)) add("corta_cura");
    if (/shield reaver|shields/.test(passiva) && /(serpent|oceanid)/.test(nome)) add("quebra_escudo");
    if (/spellblade/.test(passiva)) add("lamina_arcana");
    if (/lifeline|stasis|resurrect|annul|spell shield/.test(passiva) || /(death's dance|sterak)/.test(nome)) add("anti_burst");
    if (/tenacity|quicksilver/.test(tudo)) add("anti_cc");
    if (/(manamune|archangel|winter's approach|rod of ages|heartsteel|yun tal)/.test(nome)) add("item_acumulo_1o");
    if (/(blade of the ruined king|liandry|divine sunderer|eclipse)/.test(nome)) add("dano_vida_max");
    if (/(guinsoo|terminus|blade of the ruined king|wit's end|nashor|kraken)/.test(nome)) add("on_hit");

    return { abas: abas, tags: tags };
  }

  return { classificar: classificar };
})();
