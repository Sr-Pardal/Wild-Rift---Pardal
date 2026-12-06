window.TELA_VEREDITO = (function() {
  var P = window.PARDAL;

  function renderizar(container) {
    var sec = P.criarEl("div", "background:#fff;border:2px solid #0f1b33;border-radius:10px;padding:18px;margin-bottom:24px;");
    sec.appendChild(P.criarEl("h2", "margin:0 0 12px;font-size:1.1rem;color:#0f1b33;border-left:4px solid #f59e0b;padding-left:10px;text-transform:uppercase;", "5. Veredito Tático & Condição de Vitória"));

    var buildAtiva = P.ESTADO.build.filter(Boolean);
    var alertas = (window.MOTOR_VEREDITO && window.MOTOR_VEREDITO.gerar)
      ? window.MOTOR_VEREDITO.gerar(P.ESTADO.campeaoAtual, buildAtiva, P.ESTADO.inimigos, P.ESTADO.aliados, P.ESTADO.runas)
      : [];

    if (alertas.length === 0) {
      sec.appendChild(P.criarEl("p", "color:#64748b;font-size:0.88rem;margin:0;", "Adicione inimigos, aliados ou itens da loja acima para calcular os graus de ameaça e o plano de domínio."));
    } else {
      alertas.forEach(function(al) {
        var box = P.criarEl("div", "background:" + al.bg + ";border-left:5px solid " + al.c + ";color:" + al.t + ";padding:12px 14px;border-radius:8px;margin-bottom:10px;");
        box.appendChild(P.criarEl("div", "font-weight:800;font-size:0.9rem;margin-bottom:4px;", al.h));
        box.appendChild(P.criarEl("div", "font-size:0.84rem;line-height:1.45;", al.b));
        sec.appendChild(box);
      });
    }
    container.appendChild(sec);
  }

  return { renderizar: renderizar };
})();
