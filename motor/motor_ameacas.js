window.MOTOR_AMEACAS = (function() {
  function calcular(comp, campeaoAtual) {
    var c = comp.contagemInimigos || {};
    var nomes = comp.nomesPorTag || {};
    var sub = comp.meuSub || "";
    var ehFragil = ["sub_critico", "sub_jhin_burst", "sub_samira_allin", "sub_onhit", "sub_adc_caster", "sub_mago_burst", "sub_assassino_ad", "sub_peel"].indexOf(sub) !== -1;

    var ameacas = [];

    function grauPorPeso(valor) {
      if (valor >= 4.0) return 5;
      if (valor >= 2.8) return 4;
      if (valor >= 1.8) return 3;
      if (valor >= 1.0) return 2;
      return 0;
    }

    // 1. Ameaca de Burst / Mergulho Letal
    var pesoDive = (c["burst_assassino"] || 0) + (c["dano_execucao"] || 0) * 0.6;
    var gDive = grauPorPeso(pesoDive);
    if (ehFragil && gDive >= 3) {
      ameacas.push({
        tipo: "burst_letal",
        grau: Math.min(5, gDive + 1),
        nomes: nomes["burst_assassino"] || [],
        titulo: "Pressão de Abate Instantâneo (Grau " + Math.min(5, gDive + 1) + "/5)",
        solucao: "Exige Flash + Barreira/Exaustão, runa Osso Revestido e item defensivo com sinergia (Arco-Escudo Imortal, Anjo Guardião ou Zhonya)."
      });
    }

    // 2. Ameaca de Tanques / Armadura Alta
    var gTanque = grauPorPeso(c["tanque_pesado"] || 0);
    if (gTanque >= 3 || comp.timeMuitoAD) {
      ameacas.push({
        tipo: "tanques",
        grau: comp.timeMuitoAD ? Math.max(4, gTanque) : gTanque,
        nomes: nomes["tanque_pesado"] || [],
        titulo: comp.timeMuitoAD ? "Time Aliado Muito Físico (Grau 4/5)" : "Linha de Frente Pesada (Grau " + gTanque + "/5)",
        solucao: "Inclua penetração percentual a partir do 3º item (Lembrete Mortal, Cutelo Negro, Espada do Rei Destruído, Cajado do Vazio ou Liandry) e runa Dilacerar."
      });
    }

    // 3. Ameaca de Cura Sustentada
    var gCura = grauPorPeso(c["cura_sustentada"] || 0);
    if (gCura >= 2) {
      ameacas.push({
        tipo: "cura",
        grau: gCura,
        nomes: nomes["cura_sustentada"] || [],
        titulo: "Regeneração e Cura Alta (Grau " + gCura + "/5)",
        solucao: "Equipe Feridas Dolorosas (Lembrete Mortal, Morellonomicon, Serrespada ou Armadura de Espinhos) ou Incendiar."
      });
    }

    // 4. Ameaca de Escudos Massivos
    var gEscudo = grauPorPeso(c["escudo_massivo"] || 0);
    if (gEscudo >= 2) {
      ameacas.push({
        tipo: "escudo",
        grau: gEscudo,
        nomes: nomes["escudo_massivo"] || [],
        titulo: "Escudos Massivos (Grau " + gEscudo + "/5)",
        solucao: "Encaixe Presa da Serpente (AD) ou Tridente da Oceânide (AP) para destruir os escudos instantaneamente."
      });
    }

    // 5. Controle de Grupo Separado por Mecanica Real
    var gArremesso = grauPorPeso(c["arremesso_ao_ar"] || 0);
    if (gArremesso >= 3) {
      ameacas.push({
        tipo: "arremesso_ao_ar",
        grau: gArremesso,
        nomes: nomes["arremesso_ao_ar"] || [],
        titulo: "Arremesso ao Ar Irredutível (Grau " + gArremesso + "/5)",
        solucao: "Arremesso ao ar NÃO é reduzido por Tenacidade (Passos de Mercúrio) nem removido por Purificar/Bandana. Use Estase (Zhonya) ou Escudo de Feitiço (Limiar da Noite / Véu da Banshee)."
      });
    }

    if ((c["supressao"] || 0) >= 1) {
      ameacas.push({
        tipo: "supressao",
        grau: 4,
        nomes: nomes["supressao"] || [],
        titulo: "Supressão Inimiga (Grau 4/5)",
        solucao: "Supressão ignora Tenacidade e não sai com Purificar: apenas o encantamento Bandana de Mercúrio (ou Estase preventiva) quebra o efeito."
      });
    }

    var pesoControleTotal = (c["atordoar"] || 0) + (c["sono"] || 0) + (c["temor"] || 0) + (c["provocar"] || 0) + (c["encantar"] || 0) + (c["polimorfia"] || 0);
    var nomesControleTotal = []
      .concat(nomes["atordoar"] || [], nomes["sono"] || [], nomes["temor"] || [], nomes["provocar"] || [], nomes["encantar"] || [], nomes["polimorfia"] || [])
      .filter(function(v, idx, arr) { return arr.indexOf(v) === idx; });

    var gControleTotal = grauPorPeso(pesoControleTotal);
    if (gControleTotal >= 3) {
      ameacas.push({
        tipo: "controle_total",
        grau: gControleTotal,
        nomes: nomesControleTotal,
        titulo: "Controle Total — Atordoar / Sono / Temor / Encantar (Grau " + gControleTotal + "/5)",
        solucao: "Equipe Passos de Mercúrio (Tenacidade), Purificar ou runa Perseverança para reduzir e limpar o controle."
      });
    }

    if ((c["silencio"] || 0) >= 1 && ["sub_mago_burst", "sub_mago_dps", "sub_assassino_ad", "sub_adc_caster", "sub_samira_allin"].indexOf(sub) !== -1) {
      ameacas.push({
        tipo: "silencio",
        grau: 3,
        nomes: nomes["silencio"] || [],
        titulo: "Risco de Silêncio contra suas Habilidades (Grau 3/5)",
        solucao: "Silêncio trava seus combos: mantenha distância ou use Bandana de Mercúrio / Véu da Banshee."
      });
    }

    if ((c["cegueira"] || 0) >= 1 && ["sub_critico", "sub_onhit", "sub_jhin_burst"].indexOf(sub) !== -1) {
      ameacas.push({
        tipo: "cegueira",
        grau: 3,
        nomes: nomes["cegueira"] || [],
        titulo: "Risco de Cegueira contra seus Ataques (Grau 3/5)",
        solucao: "Segure seu 4º tiro ou janela de ataques enquanto estiver cego, ou use Bandana de Mercúrio."
      });
    }

    return ameacas.sort(function(a, b) { return b.grau - a.grau; });
  }

  return { calcular: calcular };
})();
