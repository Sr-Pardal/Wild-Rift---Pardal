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

    // 1. Hierarquia Oficial das 5 Abas da Loja do Wild Rift
    var abas = [];

    var ehBota = /(boots|greaves|treads|steelcaps|advance|crushers|lucidity|shoes|enchant|stasis|quicksilver|protobelt|redemption|locket|gargoyle|glorious|magnetron|repulsor|veil)/.test(nome) && preco <= 1500;
    var ehSuporte = /(relic shield|spectral sickle|ancient coin|bulwark|black mist|talisman|harmonic echo|ardent censer|staff of flowing|imperial mandate|echoes of helia|diadem|whispering circlet|dawncore|shurelya|protector's vow|zeke's convergence|knight's vow|redemption)/.test(nome) || /heal and shield power/.test(statusTxt);
    var ehHibridoDefFis = /(guardian angel|sterak's gage|death's dance|maw of malmortius|wit's end|black cleaver|titanic hydra|hullbreaker|spear of shojin|chempunk chainsword)/.test(nome);
    var ehHibridoDefMag = /(banshee's veil|crystalline reflector|rod of ages|riftmaker|morellonomicon|crown of the shattered queen)/.test(nome);

    if (ehBota) {
      abas.push("Botas");
    } else if (ehSuporte) {
      abas.push("Suporte");
    } else if (ehHibridoDefFis) {
      abas.push("Físico");
      abas.push("Defesa");
    } else if (ehHibridoDefMag) {
      abas.push("Mágico");
      abas.push("Defesa");
    } else if (temAD || temCrit || temPenArmor || (temAS && !temAP)) {
      abas.push("Físico");
    } else if (temAP || temPenMag) {
      abas.push("Mágico");
    } else if (temArmor || temMR || temVida) {
      abas.push("Defesa");
    } else {
      abas.push("Defesa");
    }

    // 2. Tags Taticas para o Motor de Julgamento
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
