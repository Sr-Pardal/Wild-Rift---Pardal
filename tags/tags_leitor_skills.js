window.TAGS_LEITOR_SKILLS = (function() {
  function extrair(champObj, skillsEnLista) {
    var tags = [];
    var add = function(t) { if (tags.indexOf(t) === -1) tags.push(t); };

    var sub = (window.TAGS_RIOT && window.TAGS_RIOT.subgenero) ? window.TAGS_RIOT.subgenero(champObj) : "";
    var cl = (champObj && champObj.classesRiot) || [];

    if (sub === "sub_jhin_burst") add("atirador_burst");
    else if (sub === "sub_samira_allin") add("atirador_allin");
    else if (sub === "sub_onhit") add("atirador_onhit");
    else if (sub === "sub_adc_caster") add("atirador_caster");
    else if (sub === "sub_critico") add("atirador_dps");

    if (cl.indexOf("Assassin") !== -1) add("burst_assassino");
    if (cl.indexOf("Tank") !== -1) add("tanque_pesado");
    if (cl.indexOf("Fighter") !== -1) add("lutador_dps");
    if (cl.indexOf("Support") !== -1 && cl.indexOf("Tank") === -1) add("suporte_encantador");

    var lista = Array.isArray(skillsEnLista) ? skillsEnLista : [];
    var contFisico = 0;
    var contMagico = 0;
    var textoTotal = "";

    lista.forEach(function(sk) {
      var d = String(sk.descEn || "").toLowerCase();
      textoTotal += " " + d;
      if (/physical damage/.test(d)) contFisico++;
      if (/magic damage/.test(d)) contMagico++;
    });

    if (contFisico >= 2 && contMagico >= 2) {
      add("dano_hibrido");
      add("dano_fisico");
      add("dano_magico");
    } else if (contMagico > contFisico && contMagico >= 1) {
      add("dano_magico");
    } else if (contFisico > contMagico && contFisico >= 1) {
      add("dano_fisico");
    } else {
      add(cl.indexOf("Mage") !== -1 || cl.indexOf("Support") !== -1 ? "dano_magico" : "dano_fisico");
    }

    if (/true damage/.test(textoTotal)) add("dano_verdadeiro");
    if (/maximum health|current health/.test(textoTotal)) add("dano_por_vida");
    if (/missing health|executes/.test(textoTotal)) add("dano_execucao");
    if (/critical strike/.test(textoTotal) || sub === "sub_critico" || sub === "sub_jhin_burst" || sub === "sub_samira_allin") {
      add("critico");
    }
    if (/heals|restores health|omnivamp|physical vamp/.test(textoTotal)) add("cura_sustentada");
    if (/shield/.test(textoTotal)) add("escudo_massivo");
    if (/dashes|blinks|leaps/.test(textoTotal)) add("mobilidade");
    if (/invisible|invisibility|camouflage/.test(textoTotal)) add("invisibilidade");

    // Efeitos de Controle de Grupo exatos da Riot
    if (/airborne|knock/.test(textoTotal)) add("arremesso_ao_ar");
    if (/suppression|suppresses/.test(textoTotal)) add("supressao");
    if (/stuns|stunned/.test(textoTotal)) add("atordoar");
    if (/asleep|drowsy/.test(textoTotal)) add("sono");
    if (/fears|flee/.test(textoTotal)) add("temor");
    if (/taunts|taunted/.test(textoTotal)) add("provocar");
    if (/charms|charmed/.test(textoTotal)) add("encantar");
    if (/polymorphs|polymorphed/.test(textoTotal)) add("polimorfia");
    if (/roots|rooted/.test(textoTotal)) add("enraizar");
    if (/silences|silenced/.test(textoTotal)) add("silencio");
    if (/blinds|blinded/.test(textoTotal)) add("cegueira");

    return tags;
  }

  return { extrair: extrair };
})();
