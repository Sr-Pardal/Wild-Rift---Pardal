window.TAGS_RUNAS = (function() {
  var KEYSTONES = [
    "Electrocute", "Dark Harvest", "Empowerment", "Lethal Tempo", "Fleet Footwork",
    "Conqueror", "Grasp of the Undying", "Guardian", "Aery", "Arcane Comet",
    "Phase Rush", "First Strike", "Ice Overlord"
  ];

  var ARVORES = {
    "Domination": {
      nomePt: "Dominação",
      slot1: ["Cheap Shot", "Sudden Impact", "Empowered Attack"],
      slot2: ["Chain Assault", "Tyrant", "Hubris"],
      slot3: ["Eyeball Collection", "Relentless Hunter", "Zombie Ward"]
    },
    "Precision": {
      nomePt: "Precisão",
      slot1: ["Brutal", "Triumph", "Battle Zeal"],
      slot2: ["Last Stand", "Cut Down", "Coup de Grace"],
      slot3: ["Legend: Alacrity", "Legend: Haste", "Legend: Bloodline"]
    },
    "Resolve": {
      nomePt: "Determinação",
      slot1: ["Demolish", "Font of Life", "Courage of the Colossus", "Unshakeable"],
      slot2: ["Second Wind", "Nullifying Orb", "Bone Plating"],
      slot3: ["Overgrowth", "Revitalize", "Perseverance"]
    },
    "Sorcery": {
      nomePt: "Feitiçaria",
      slot1: ["Axiom Arcanist", "Manaflow Band", "Botanist", "Hexflash"],
      slot2: ["Transcendence", "Celerity", "Absolute Focus"],
      slot3: ["Scorch", "Nimbus Cloak", "Gathering Storm", "Ixtali Seedjar"]
    }
  };

  var MAPA_TAGS_RUNAS = {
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
    "Last Stand": ["duelo"],
    "Coup de Grace": ["execucao"],
    "Legend: Alacrity": ["velocidade_ataque"],
    "Legend: Haste": ["aceleracao"],
    "Legend: Bloodline": ["sustentacao"]
  };

  var MAPA_TAGS_FEITICOS = {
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

  function normalizarEstado(R, ultimaAlterada) {
    if (!R.arvoreP || !ARVORES[R.arvoreP]) R.arvoreP = "Domination";
    if (!R.arvoreS || !ARVORES[R.arvoreS]) R.arvoreS = "Resolve";

    if (R.arvoreP === R.arvoreS) {
      var outras = Object.keys(ARVORES).filter(function(k) { return k !== R.arvoreP; });
      var sorteada = outras[Math.floor(Math.random() * outras.length)];
      if (ultimaAlterada === "secundaria") R.arvoreP = sorteada;
      else R.arvoreS = sorteada;
    }

    var aP = ARVORES[R.arvoreP];
    if (aP.slot1.indexOf(R.slot1) === -1) R.slot1 = aP.slot1[0];
    if (aP.slot2.indexOf(R.slot2) === -1) R.slot2 = aP.slot2[0];
    if (aP.slot3.indexOf(R.slot3) === -1) R.slot3 = aP.slot3[0];

    var aS = ARVORES[R.arvoreS];
    var todasSec = [].concat(aS.slot1, aS.slot2, aS.slot3);
    if (todasSec.indexOf(R.secundaria) === -1) R.secundaria = aS.slot1[0];
  }

  function avaliar(estadoR) {
    var tags = [];
    var add = function(t) { if (tags.indexOf(t) === -1) tags.push(t); };
    if (!estadoR) return tags;

    [estadoR.essencial, estadoR.slot1, estadoR.slot2, estadoR.slot3, estadoR.secundaria].forEach(function(r) {
      (MAPA_TAGS_RUNAS[r] || []).forEach(add);
    });
    [estadoR.spell1, estadoR.spell2].forEach(function(sp) {
      (MAPA_TAGS_FEITICOS[sp] || []).forEach(add);
    });
    return tags;
  }

  return {
    KEYSTONES: KEYSTONES,
    ARVORES: ARVORES,
    normalizarEstado: normalizarEstado,
    avaliar: avaliar
  };
})();
