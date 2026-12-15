/* Nure Studio: faz as opções do site levarem ao WhatsApp.
   Como usar: salve este arquivo na mesma pasta do index.html e adicione,
   logo antes de </body>, a linha:  <script src="whatsapp.js"></script>  */
(function () {
  var WA = '5563991304625';
  var TAIL = ' Nome:  / Data:  / Cor de que gosto: ';

  function wa(texto) {
    return 'https://wa.me/' + WA + '?text=' + encodeURIComponent(texto);
  }
  function abrir(a, texto) {
    a.href = wa(texto);
    a.target = '_blank';
    a.rel = 'noopener';
  }

  /* 1) Catálogo: cada modelo abre o WhatsApp com a mensagem pronta */
  var grid = document.getElementById('grid');
  function ajustaCatalogo() {
    grid.querySelectorAll('a.pc').forEach(function (a) {
      var nome = a.querySelector('h3');
      var preco = a.querySelector('b');
      if (!nome) return;
      abrir(a, 'Olá, Nure! Quero o modelo “' + nome.textContent + '”' +
        (preco ? ' (' + preco.textContent + ')' : '') + '.' + TAIL);
    });
  }
  if (grid) {
    new MutationObserver(ajustaCatalogo).observe(grid, { childList: true });
    ajustaCatalogo();
  }

  /* 2) Menu "Sites Profissionais" abre o WhatsApp */
  var site = document.querySelector('nav a[data-r="produto"]');
  if (site) {
    abrir(site, 'Olá, Nure! Quero um site profissional. Nome do negócio:  / O que vendo ou ofereço:  / Já tenho logo? ');
  }

  /* 3) Personalizar: o botão final envia o pedido pelo WhatsApp (sem pagamento) */
  var botao = document.getElementById('c-add');
  if (botao) {
    botao.textContent = 'Enviar pelo WhatsApp →';
    var sub = document.querySelector('#v-personalizar .sub');
    if (sub) sub.textContent = 'Escolha um modelo, edite e veja o resultado na hora. Depois, envie o pedido pelo WhatsApp.';

    document.addEventListener('click', function (e) {
      if (!e.target.closest('#c-add')) return;
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();

      function valor(id) { var el = document.getElementById(id); return el ? el.value : ''; }
      var mc = document.querySelector('#mrow .mc.on span');
      var modelo = mc && mc.firstChild ? mc.firstChild.textContent.trim() : '';
      var fonteSel = document.getElementById('c-fonte');
      var fonte = fonteSel && fonteSel.selectedOptions[0] ? fonteSel.selectedOptions[0].textContent : '';
      var cor = document.querySelector('#sw button.on');

      var msg = 'Olá, Nure! Quero este pedido personalizado:\n' +
        'Modelo: ' + modelo + '\n' +
        'Nome: ' + valor('c-nome') + '\n' +
        'Título: ' + valor('c-tit') + '\n' +
        'Mensagem: ' + valor('c-msg') + '\n' +
        'Data e hora: ' + valor('c-data') + '\n' +
        'Fonte do nome: ' + fonte + '\n' +
        'Cor: ' + (cor ? cor.title : '');

      window.open(wa(msg), '_blank', 'noopener');
      var t = document.getElementById('toast');
      if (t) {
        t.textContent = 'Abrindo o WhatsApp...';
        t.classList.add('on');
        setTimeout(function () { t.classList.remove('on'); }, 2200);
      }
    }, true);
  }
})();