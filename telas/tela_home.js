window.TELA_HOME = (function() {
  var P = window.PARDAL;

  function iniciar() {
    document.getElementById("contadorBase").textContent = P.BASE.campeoes.length + " Campeões Carregados";
    renderizarGrade();

    document.getElementById("buscaHome").oninput = renderizarGrade;

    document.querySelectorAll("#rotasBar button").forEach(function(btn) {
      btn.onclick = function() {
        document.querySelectorAll("#rotasBar button").forEach(function(b) { b.className = ""; });
        btn.className = "ativo";
        P.ESTADO.rotaAtiva = btn.getAttribute("data-r");
        renderizarGrade();
      };
    });

    document.getElementById("btnVoltar").onclick = function() {
      P.ESTADO.campeaoAtual = null;
      if (window.location.protocol.indexOf("http") === 0) history.pushState({}, "", window.location.pathname);
      document.getElementById("telaDetalhe").style.display = "none";
      document.getElementById("telaHome").style.display = "block";
    };

    var skillsAbertas = true;
    document.getElementById("btnToggleSkills").onclick = function() {
      skillsAbertas = !skillsAbertas;
      document.getElementById("listaSkills").style.display = skillsAbertas ? "block" : "none";
      this.textContent = skillsAbertas ? "Esconder Habilidades" : "Mostrar Habilidades";
    };

    var params = new URLSearchParams(window.location.search);
    var champParam = params.get("champ");
    if (champParam) {
      var enc = P.BASE.campeoes.find(function(x) {
        return P.norm(x.nomeEn) === P.norm(champParam) || P.norm(x.nomePt) === P.norm(champParam);
      });
      if (enc) abrirFicha(enc);
    }
  }

  function renderizarGrade() {
    var grade = document.getElementById("gradeHome");
    grade.innerHTML = "";
    var busca = P.norm(document.getElementById("buscaHome").value);

    P.BASE.campeoes.forEach(function(c) {
      if (P.ESTADO.rotaAtiva !== "ALL" && c.rota !== P.ESTADO.rotaAtiva) return;
      if (busca && P.norm(c.nomePt).indexOf(busca) === -1 && P.norm(c.nomeEn).indexOf(busca) === -1) return;

      var card = P.criarEl("div", "");
      card.className = "card";

      var img = document.createElement("img");
      img.src = c.img;
      img.loading = "lazy";
      img.onerror = function() { this.src = P.svgFallback(c.nomePt); };

      var nomeDiv = P.criarEl("div", "", c.nomePt);
      nomeDiv.className = "nome";

      var classeDiv = P.criarEl("div", "", c.classePt);
      classeDiv.className = "rota";

      card.appendChild(img);
      card.appendChild(nomeDiv);
      card.appendChild(classeDiv);
      card.onclick = function() {
        if (window.location.protocol.indexOf("http") === 0) {
          history.pushState({ champ: c.id }, "", "?champ=" + encodeURIComponent(c.id));
        }
        abrirFicha(c);
      };
      grade.appendChild(card);
    });
  }

  function abrirFicha(c) {
    P.ESTADO.campeaoAtual = c;
    document.getElementById("telaHome").style.display = "none";
    document.getElementById("telaDetalhe").style.display = "block";
    window.scrollTo(0, 0);

    var pills = c.tagsReais.map(function(t) { return "<span class='tag-pill'>#" + t + "</span>"; }).join("");
    document.getElementById("topoHeroi").innerHTML =
      "<img src='" + c.img + "' onerror=\"this.src='" + P.svgFallback(c.nomePt) + "'\">" +
      "<div><h2 style='margin:0;text-transform:uppercase;'>" + c.nomePt + "</h2>" +
      "<p style='margin:4px 0 6px;color:#cbd5e1;'>" + c.tituloPt + " • Classe: <strong>" + c.classePt + "</strong></p>" +
      "<div>" + pills + "</div></div>";

    var listaSk = document.getElementById("listaSkills");
    listaSk.innerHTML = "";
    var mapaSk = (P.BASE.artes.skills && (P.BASE.artes.skills[c.id] || P.BASE.artes.skills[c.nomeEn])) || {};

    (c.skillsPt || []).forEach(function(s) {
      var box = P.criarEl("div", "background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:12px 14px;margin-bottom:10px;display:flex;gap:12px;align-items:flex-start;");
      var imgSk = document.createElement("img");
      imgSk.src = mapaSk[s.tecla] || P.svgFallback(s.tecla);
      imgSk.style.cssText = "width:46px;height:46px;border-radius:8px;border:2px solid #0f1b33;flex-shrink:0;";
      imgSk.onerror = function() { this.src = P.svgFallback(s.tecla); };

      var info = P.criarEl("div", "");
      info.innerHTML = "<div><span class='skill-key'>" + s.tecla + "</span><strong>" + s.nomePt + "</strong></div>" +
        "<div class='skill-desc'>" + s.descPt + "</div>";

      box.appendChild(imgSk);
      box.appendChild(info);
      listaSk.appendChild(box);
    });

    P.atualizarPainel();
  }

  return { iniciar: iniciar };
})();
