
// Se algo quebrar antes de o jogo abrir, a tela de carregamento diz o que houve e deixa tentar de novo, em vez de ficar parada para sempre.
(function () {
  var e = document.getElementById('carrega');
  function falha(m) {
    if (window.__arena || e.querySelector('button')) return;
    document.getElementById('cg-diz').textContent = 'O jogo não conseguiu abrir';
    document.getElementById('cg-dica').textContent = /webgl|context/i.test(m) ? 'Este navegador não liberou o 3D. Feche outras abas e jogos, ou use o Chrome atualizado.' : 'Pode ser falta de memória. Feche outros aplicativos e tente de novo.';
    var b = document.createElement('button'); b.textContent = 'Tentar de novo'; b.onclick = function () { location.reload(); }; e.classList.add('falhou'); e.appendChild(b);
  }
  addEventListener('error', function (x) { if (x.message) falha(x.message); });
  addEventListener('unhandledrejection', function (x) { falha(String(x.reason && x.reason.message || x.reason)); });
})();
