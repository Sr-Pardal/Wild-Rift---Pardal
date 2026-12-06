window.TAGS_RIOT = (function() {
  var MAPA_CLASSES_PT = {
    "Fighter": "Lutador",
    "Mage": "Mago",
    "Marksman": "Atirador",
    "Assassin": "Assassino",
    "Tank": "Tanque",
    "Support": "Suporte"
  };

  var ROTAS_MAPA = {
    "aatrox":"BARON","ambessa":"BARON","camille":"BARON","chogath":"BARON","darius":"BARON","drmundo":"BARON","fiora":"BARON","garen":"BARON","gnar":"BARON","gwen":"BARON","irelia":"BARON","jax":"BARON","jayce":"BARON","ksante":"BARON","kayle":"BARON","kennen":"BARON","malphite":"BARON","maokai":"BARON","mordekaiser":"BARON","nasus":"BARON","olaf":"BARON","ornn":"BARON","pantheon":"BARON","poppy":"BARON","renekton":"BARON","riven":"BARON","rumble":"BARON","sett":"BARON","shen":"BARON","singed":"BARON","sion":"BARON","teemo":"BARON","tryndamere":"BARON","urgot":"BARON","vladimir":"BARON","volibear":"BARON","wukong":"BARON","yone":"BARON",
    "amumu":"JUNGLE","diana":"JUNGLE","ekko":"JUNGLE","evelynn":"JUNGLE","fiddlesticks":"JUNGLE","gragas":"JUNGLE","graves":"JUNGLE","hecarim":"JUNGLE","jarvaniv":"JUNGLE","kayn":"JUNGLE","khazix":"JUNGLE","kindred":"JUNGLE","leesin":"JUNGLE","lillia":"JUNGLE","masteryi":"JUNGLE","nidalee":"JUNGLE","nocturne":"JUNGLE","nunu":"JUNGLE","nunuewillump":"JUNGLE","rammus":"JUNGLE","reksai":"JUNGLE","rengar":"JUNGLE","shyvana":"JUNGLE","skarner":"JUNGLE","vi":"JUNGLE","viego":"JUNGLE","warwick":"JUNGLE","xinzhao":"JUNGLE",
    "ahri":"MID","akali":"MID","akshan":"MID","annie":"MID","aurelionsol":"MID","aurora":"MID","brand":"MID","corki":"MID","fizz":"MID","galio":"MID","heimerdinger":"MID","hwei":"MID","kassadin":"MID","katarina":"MID","lissandra":"MID","lux":"MID","mel":"MID","norra":"MID","orianna":"MID","ryze":"MID","swain":"MID","sylas":"MID","syndra":"MID","talon":"MID","taliyah":"MID","twistedfate":"MID","veigar":"MID","velkoz":"MID","vex":"MID","viktor":"MID","yasuo":"MID","zed":"MID","ziggs":"MID","zoe":"MID","zyra":"MID",
    "ashe":"DUO","caitlyn":"DUO","draven":"DUO","ezreal":"DUO","jhin":"DUO","jinx":"DUO","kaisa":"DUO","kalista":"DUO","kogmaw":"DUO","lucian":"DUO","missfortune":"DUO","nilah":"DUO","samira":"DUO","sivir":"DUO","smolder":"DUO","tristana":"DUO","twitch":"DUO","varus":"DUO","vayne":"DUO","xayah":"DUO","yunara":"DUO","zeri":"DUO",
    "alistar":"SUPPORT","bard":"SUPPORT","bardo":"SUPPORT","blitzcrank":"SUPPORT","braum":"SUPPORT","janna":"SUPPORT","karma":"SUPPORT","leona":"SUPPORT","lulu":"SUPPORT","milio":"SUPPORT","morgana":"SUPPORT","nami":"SUPPORT","nautilus":"SUPPORT","pyke":"SUPPORT","rakan":"SUPPORT","rell":"SUPPORT","senna":"SUPPORT","seraphine":"SUPPORT","sona":"SUPPORT","soraka":"SUPPORT","thresh":"SUPPORT","yuumi":"SUPPORT","zilean":"SUPPORT"
  };

  var SUBGENERO_ESPECIFICO = {
    "jhin": "sub_jhin_burst",
    "samira": "sub_samira_allin",
    "vayne": "sub_onhit", "kaisa": "sub_onhit", "varus": "sub_onhit",
    "kalista": "sub_onhit", "twitch": "sub_onhit", "kogmaw": "sub_onhit",
    "teemo": "sub_onhit", "kayle": "sub_onhit",
    "ezreal": "sub_adc_caster", "lucian": "sub_adc_caster",
    "missfortune": "sub_adc_caster", "corki": "sub_adc_caster", "smolder": "sub_adc_caster",
    "brand": "sub_mago_dps", "lillia": "sub_mago_dps", "aurelionsol": "sub_mago_dps",
    "swain": "sub_mago_dps", "vladimir": "sub_mago_dps", "mordekaiser": "sub_mago_dps",
    "rumble": "sub_mago_dps", "zyra": "sub_mago_dps", "morgana": "sub_mago_dps",
    "gwen": "sub_mago_dps", "diana": "sub_mago_dps", "singed": "sub_mago_dps",
    "heimerdinger": "sub_mago_dps"
  };

  function norm(s) {
    return String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]/g, "");
  }

  function rota(nomeEn) {
    return ROTAS_MAPA[norm(nomeEn)] || "MID";
  }

  function classesPt(classesRiot) {
    if (!Array.isArray(classesRiot) || classesRiot.length === 0) return "Versátil";
    return classesRiot.map(function(c) { return MAPA_CLASSES_PT[c] || c; }).join(" / ");
  }

  function subgenero(champObj) {
    var chave = norm(champObj && (champObj.id || champObj.nomeEn || champObj.nome));
    if (SUBGENERO_ESPECIFICO[chave]) return SUBGENERO_ESPECIFICO[chave];

    var cl = (champObj && champObj.classesRiot) || [];
    if (cl.indexOf("Marksman") !== -1) return "sub_critico";
    if (cl.indexOf("Support") !== -1 && cl.indexOf("Tank") === -1) return "sub_peel";
    if (cl.indexOf("Tank") !== -1 && cl.indexOf("Fighter") === -1) return "sub_tanque";
    if (cl.indexOf("Mage") !== -1 && cl.indexOf("Assassin") === -1) return "sub_mago_burst";
    if (cl.indexOf("Assassin") !== -1) {
      return cl.indexOf("Mage") !== -1 ? "sub_mago_burst" : "sub_assassino_ad";
    }
    return "sub_bruiser";
  }

  return { rota: rota, classesPt: classesPt, subgenero: subgenero };
})();
