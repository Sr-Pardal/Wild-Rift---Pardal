window.TAGS_RUNAS = (function() {
  var MAPA_RUNAS = {
    "Lethal Tempo": ["velocidade_ataque", "dps"],
    "Empowerment": ["amplificacao_dano", "burst"],
    "Conqueror": ["sustentacao", "lutador", "dps"],
    "Fleet Footwork": ["sustentacao", "mobilidade", "seguranca"],
    "Electrocute": ["burst"],
    "Dark Harvest": ["burst", "execucao"],
    "Grasp of the Undying": ["tanque", "sustentacao"],
    "Guardian": ["anti_burst", "peel"],
    "Aery": ["poke", "peel"],
    "Arcane Comet": ["poke"],
    "Phase Rush": ["mobilidade", "seguranca"],
    "First Strike": ["ouro", "burst"],
    "Ice Overlord": ["controle_grupo", "peel"],
    "Bone Plating": ["anti_burst"],
    "Perseverance": ["tenacidade", "anti_cc"],
    "Nullifying Orb": ["anti_burst"],
    "Second Wind": ["sustentacao"],
    "Cut Down": ["anti_tanque"],
    "Giant Slayer": ["anti_tanque"],
    "Last Stand": ["duelo"],
    "Coup de Grace": ["execucao"],
    "Legend: Alacrity": ["velocidade_ataque"],
    "Legend: Haste": ["aceleracao"],
    "Legend: Bloodline": ["sustentacao"]
  };

  var MAPA_FEITICOS = {
    "Flash": ["mobilidade", "seguranca"],
    "Barrier": ["anti_burst"],
    "Exhaust": ["anti_burst", "anti_dive"],
    "Ignite": ["corta_cura", "execucao"],
    "Cleanse": ["anti_cc"],
    "Heal": ["sustentacao", "peel"],
    "Ghost": ["mobilidade"],
    "Smite": ["selva"],
    "Teleport": ["mapa"]
  };

  function avaliar(estadoR) {
    var tags = [];
    var add = function(t) { if (tags.indexOf(t) === -1) tags.push(t); };
    if (!estadoR) return tags;

    [estadoR.essencial, estadoR.slot1, estadoR.slot2, estadoR.slot3, estadoR.secundaria].forEach(function(r) {
      (MAPA_RUNAS[r] || []).forEach(add);
    });
    [estadoR.spell1, estadoR.spell2].forEach(function(sp) {
      (MAPA_FEITICOS[sp] || []).forEach(add);
    });

    return tags;
  }

  return { avaliar: avaliar };
})();
