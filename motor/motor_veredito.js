window.MOTOR_VEREDITO = (function() {
  function card(cor, titulo, texto) {
    var estilos = {
      preto: { bg: "#090d16", c: "#000000", t: "#f8fafc", icon: "💀 " },
      vermelho: { bg: "#fef2f2", c: "#dc2626", t: "#7f1d1d", icon: "🚨 " },
      amarelo: { bg: "#fffbeb", c: "#d97706", t: "#78350f", icon: "⚠️ " },
      verde: { bg: "#ecfdf5", c: "#16a34a", t: "#14532d", icon: "✅ " },
      azul: { bg: "#eff6ff", c: "#2563eb", t: "#1e3a8a", icon: "🎯 " }
    };
    var e = estilos[cor] || estilos.amarelo;
    return { bg: e.bg, c: e.c, t: e.t, h: e.icon + titulo, b: texto };
  }

  function gerar(campeaoAtual, build, inimigos, aliados, estadoR) {
    var saida = [];
    if (!campeaoAtual) return saida;

    var comp = window.MOTOR_COMPOSICAO.analisar(campeaoAtual, inimigos, aliados);
    var ameacas = window.MOTOR_AMEACAS.calcular(comp, campeaoAtual);
    var tagsRunas = (window.TAGS_RUNAS && window.TAGS_RUNAS.avaliar) ? window.TAGS_RUNAS.avaliar(estadoR) : [];

    var tagsItens = [];
    var itensSemBota = [];
    var botaTipo = "";
    var botaNome = "";

    (build || []).forEach(function(it) {
      if (!it) return;
      var tIt = it.tags || [];
      tIt.forEach(function(t) { if (tagsItens.indexOf(t) === -1) tagsItens.push(t); });

      var nLow = String(it.nomeEn || it.id || "").toLowerCase();
      if ((it.abas || []).indexOf("Botas") !== -1) {
        botaNome = it.nomePt || it.nomeEn;
        if (/(steelcaps|armored advance)/.test(nLow)) botaTipo = "armor";
        else if (/(mercury|chainlaced)/.test(nLow)) botaTipo = "mr";
        else botaTipo = "ofensiva";
      } else {
        itensSemBota.push(it);
      }
    });

    var possui = function(tag) {
      return tagsItens.indexOf(tag) !== -1 || tagsRunas.indexOf(tag) !== -1;
    };

    // 1. Plano de Dominio (Como virar o maior problema da partida)
    if (comp.qtdInimigos >= 2) {
      if (comp.souUnicoAP) {
        saida.push(card("azul", "Condição de Vitória: Único Dano Mágico do Time", "Como seu time tem muito dano físico, os inimigos vão acumular Armadura. Feche Orbe do Infinito + Rabadon + Cajado do Vazio para derreter o time inteiro sem resposta."));
      } else if (comp.ehComposicaoPapel) {
        saida.push(card("azul", "Condição de Vitória: Punir Composição Papel", "O time inimigo quase não tem linha de frente. Evite penetração percentual cedo e priorize Explosão/Crítico/Letalidade (A Coletora, Draktharr, Orbe do Infinito) para deletar alvos em segundos."));
      } else if (comp.ehComposicaoTanque) {
        saida.push(card("azul", "Condição de Vitória: Derreter Linha de Frente", "O inimigo tem muitos tanques/lutadores. Priorize dano sustentado por vida máxima e penetração percentual (Espada do Rei Destruído, Liandry, Lembrete Mortal, Cutelo Negro) + runa Dilacerar."));
      }
    }

    // 2. Validacao de Ordem de Compra (Timings)
    var criticosAntesGume = 0;
    var temManamune = (build || []).some(function(it) { return /manamune|muramana/i.test((it && (it.nomeEn || it.id)) || ""); });
    var temColhedor = (build || []).some(function(it) { return /essence reaver/i.test((it && (it.nomeEn || it.id)) || ""); });

    itensSemBota.forEach(function(it, idx) {
      var n = String(it.nomeEn || it.id || "").toLowerCase();
      var nomeExib = it.nomePt || it.nomeEn;

      if (/infinity edge/.test(n)) {
        if (criticosAntesGume < 1) {
          saida.push(card("vermelho", "Ordem Errada: Gume do Infinito (" + (idx + 1) + "º item)", "Faça pelo menos 1 item de crítico antes do Gume do Infinito (Yun Tal, Colhedor de Essência ou A Coletora)."));
        }
      } else if ((it.tags || []).indexOf("critico") !== -1) {
        criticosAntesGume++;
      }

      if ((it.tags || []).indexOf("item_acumulo_1o") !== -1 && idx > 0) {
        saida.push(card("vermelho", "Ordem Errada: " + nomeExib + " (" + (idx + 1) + "º item)", nomeExib + " precisa acumular desde o começo: faça obrigatoriamente de 1º item fechado ou substitua."));
      }
      if (/rabadon/.test(n) && idx === 0) {
        saida.push(card("vermelho", "Ordem Errada: Rabadon de 1º Item", "Capuz da Morte de Rabadon multiplica seu AP total. Faça de 3º item (ou no mínimo 2º)."));
      }
    });

    if (temManamune && temColhedor) {
      saida.push(card("vermelho", "Redundância de Mana: Manamune + Colhedor", "Quem faz Manamune já resolveu a mana. Troque o Colhedor de Essência por Força da Trindade ou Manopla dos Glacinatas."));
    }

    // 3. Validacao da Bota
    var danoFisInim = comp.contagemInimigos["dano_fisico"] || 0;
    var danoMagInim = comp.contagemInimigos["dano_magico"] || 0;
    if (botaNome && comp.qtdInimigos >= 3) {
      if (botaTipo === "mr" && danoFisInim >= danoMagInim * 1.8) {
        saida.push(card("vermelho", "Bota Inadequada (" + botaNome + ")", "O time inimigo é quase todo Físico. Troque para Botas Galvanizadas de Aço."));
      } else if (botaTipo === "armor" && danoMagInim >= danoFisInim * 1.8) {
        saida.push(card("vermelho", "Bota Inadequada (" + botaNome + ")", "O time inimigo é quase todo Mágico. Troque para Passos de Mercúrio."));
      }
    }

    // 4. Reatividade as Ameacas (Grau 1 a 5)
    ameacas.forEach(function(am) {
      var listaNomes = am.nomes.length ? " (" + am.nomes.slice(0, 3).join(", ") + ")" : "";

      if (am.tipo === "burst_letal") {
        var protegido = possui("anti_burst") && (estadoR && (estadoR.spell1 === "Flash" || estadoR.spell2 === "Flash"));
        if (!protegido && am.grau >= 4) {
          saida.push(card("preto", am.titulo + listaNomes, am.solucao));
        } else if (protegido) {
          saida.push(card("verde", "Protegido contra " + am.titulo, "Você equipou Flash + camadas defensivas inteligentes para sobreviver ao mergulho."));
        }
      } else if (am.tipo === "tanques") {
        if (possui("penetracao_armadura") || possui("penetracao_magica") || possui("dano_vida_max") || possui("anti_tanque")) {
          saida.push(card("verde", "Penetração / Anti-Tanque Ativa", "Sua build já atravessa a linha de frente inimiga."));
        } else {
          saida.push(card("vermelho", am.titulo + listaNomes, am.solucao));
        }
      } else if (am.tipo === "cura") {
        if (possui("corta_cura")) {
          saida.push(card("verde", "Corta-Cura Garantido" + listaNomes, "Feridas Dolorosas ou Incendiar ativos contra a regeneração inimiga."));
        } else {
          saida.push(card("vermelho", am.titulo + listaNomes, am.solucao));
        }
      } else if (am.tipo === "escudo") {
        if (possui("quebra_escudo")) {
          saida.push(card("verde", "Quebra-Escudo Equipado" + listaNomes, "Você já neutraliza os escudos inimigos."));
        } else {
          saida.push(card("amarelo", am.titulo + listaNomes, am.solucao));
        }
      } else if (am.tipo === "arremesso_ao_ar" || am.tipo === "supressao") {
        saida.push(card("vermelho", am.titulo + listaNomes, am.solucao));
      } else if (am.tipo === "controle_total") {
        if (possui("anti_cc") || possui("tenacidade")) {
          saida.push(card("verde", "Anti-CC Ativo" + listaNomes, "Tenacidade, Mercúrio ou Purificar reduzem/limpam o controle."));
        } else {
          saida.push(card("amarelo", am.titulo + listaNomes, am.solucao));
        }
      } else if (am.tipo === "silencio" || am.tipo === "cegueira") {
        saida.push(card("amarelo", am.titulo + listaNomes, am.solucao));
      }
    });

    if (itensSemBota.length >= 3 && saida.length === 0) {
      saida.push(card("verde", "Build Otimizada e Sem Falhas Críticas", "Ordem de compra, sinergia e contra-medidas alinhadas para dominar a partida."));
    }

    return saida;
  }

  return { gerar: gerar };
})();
