let usuarioLogado = null;
let timerInatividade;
let meuGrafico = null;

// carregamento inicial
window.onload = function() {
  fetch('/api/sessao', { credentials: 'include' })
    .then(function(resposta) { return resposta.json(); })
    .then(function(dados) {
      if (dados.logado) {
        usuarioLogado = dados.usuario;

        if (document.body.classList.contains('pagina-login')) {
          window.location.href = 'dashboard.html';
        } else {
          document.getElementById('nome-usuario').innerText = usuarioLogado.nome;
          document.getElementById('perfil-usuario').innerText = usuarioLogado.perfil;
          
          carregarCardsInicio();
          buscarCardapio();

          // Regras de permissão
          if (usuarioLogado.perfil === 'admin' || usuarioLogado.perfil === 'nutricionista') {
            document.getElementById('btn-pdf').style.display = 'block';
            document.getElementById('form-novo-prato').style.display = 'flex';
          }
          if (usuarioLogado.perfil === 'admin') {
            document.getElementById('btn-menu-usuarios').style.display = 'block';
          }

          iniciarAutoLogout();
        }
      } else {
        if (!document.body.classList.contains('pagina-login')) {
          window.location.href = 'login.html';
        }
      }
    });
};

// menu da lateral
function abrirMenu() {
  document.getElementById('menu-lateral').classList.add('aberto');
  document.getElementById('fundo-escuro').classList.add('ativo');
}
function fecharMenu() {
  document.getElementById('menu-lateral').classList.remove('aberto');
  document.getElementById('fundo-escuro').classList.remove('ativo');
}

// trocar de aba
function mostrarAba(nomeDaAba) {
  fecharMenu();
  var abas = document.querySelectorAll('.aba');
  for (var i = 0; i < abas.length; i++) {
    abas[i].style.display = 'none';
  }
  document.getElementById('aba-' + nomeDaAba).style.display = 'block';

  if (nomeDaAba === 'reservas') { buscarReservas(); }
  if (nomeDaAba === 'usuarios') { buscarUsuarios(); }
}

// carregar os cards e inicio
function carregarCardsInicio() {
  fetch('/api/usuario/' + usuarioLogado.id, { credentials: 'include' })
    .then(function(res) { return res.json(); })
    .then(function(user) {
      document.getElementById('saldo-usuario').innerText = 'R$ ' + Number(user.saldo || 0).toFixed(2);
    });

  fetch('/api/reservas', { credentials: 'include' })
    .then(function(res) { return res.json(); })
    .then(function(reservas) {
      document.getElementById('stat-refeicoes').innerText = reservas.length;
      desenharGrafico(reservas);
    });

  fetch('/api/avaliacoes', { credentials: 'include' })
    .then(function(res) { return res.json(); })
    .then(function(avaliacoes) {
      if (avaliacoes.length === 0) {
        document.getElementById('stat-satisfacao').innerText = 'Sem dados';
        return;
      }
      let soma = 0;
      for (let i = 0; i < avaliacoes.length; i++) { soma += Number(avaliacoes[i].nota); }
      let media = (soma / avaliacoes.length).toFixed(1);
      document.getElementById('stat-satisfacao').innerText = media + ' / 5.0';
    });

  fetch('/api/cardapio')
    .then(function(res) { return res.json(); })
    .then(function(pratos) {
      if (pratos.length > 0) {
        document.getElementById('stat-prato').innerText = pratos[0].prato_do_dia;
      }
    });
}

// grafico
function desenharGrafico(reservas) {
  const ctx = document.getElementById('meuGrafico').getContext('2d');
  let contagemPorData = {};
  for (let i = 0; i < reservas.length; i++) {
    let data = reservas[i].data_reserva;
    if (contagemPorData[data]) { contagemPorData[data]++; } else { contagemPorData[data] = 1; }
  }
  let labels = Object.keys(contagemPorData);
  let valores = Object.values(contagemPorData);

  if (meuGrafico) { meuGrafico.destroy(); }

  meuGrafico = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: labels,
      datasets: [{ label: 'Reservas por Dia', data: valores, backgroundColor: '#2e7d32' }]
    },
    options: { responsive: true, scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } } }
  });
}

// autologout
function iniciarAutoLogout() {
  function reiniciarTimer() {
    clearTimeout(timerInatividade);
    timerInatividade = setTimeout(function() {
      alert("Sessão encerrada por inatividade (5 minutos).");
      sair();
    }, 300000); 
  }
  document.onmousemove = reiniciarTimer;
  document.onkeypress = reiniciarTimer;
  document.onclick = reiniciarTimer;
  reiniciarTimer();
}

// cardapio
function buscarCardapio() {
  var container = document.getElementById('lista-cardapio');
  fetch('/api/cardapio')
    .then(function(resposta) { return resposta.json(); })
    .then(function(pratos) {
      if (pratos.length === 0) { container.innerHTML = '<p>Nenhum prato.</p>'; return; }
      container.innerHTML = '';
      
      for (var i = 0; i < pratos.length; i++) {
        var prato = pratos[i];
        var dataFormatada = prato.data.split('-').reverse().join('/');

        var botoesAcao = '';
        if (usuarioLogado.perfil === 'aluno') {
          botoesAcao = 
            '<button class="btn-reservar" onclick="fazerReserva(' + prato.id + ', \'' + prato.data + '\')">Reservar</button>' +
            '<button class="btn-avaliar" onclick="avaliarPrato(' + prato.id + ')">Avaliar Refeição</button>';
        } else {
          botoesAcao = '<button class="btn-excluir-prato" onclick="excluirPrato(' + prato.id + ')">Excluir Prato</button>';
        }

        var div = document.createElement('div');
        div.className = 'prato';
        div.innerHTML = 
          '<h3>' + dataFormatada + '</h3>' +
          '<p><strong>Prato:</strong> ' + prato.prato_do_dia + '</p>' +
          '<p><strong>Acompanhamento:</strong> ' + (prato.acompanhamento || '-') + '</p>' +
          '<p><strong>Sobremesa:</strong> ' + prato.sobremesa + '</p>' +
          '<p><strong>Bebida:</strong> ' + (prato.bebida || '-') + '</p>' +
          (prato.tags_alergenicas ? '<p style="color:red;"><strong>Alerta:</strong> ' + prato.tags_alergenicas + '</p>' : '') +
          botoesAcao;
        container.appendChild(div);
      }
    });
}

// fazer uma avaliaçao
function avaliarPrato(cardapio_id) {
  var nota = prompt("Dê uma nota de 1 a 5 para esta refeição:");
  if (nota === null) return;
  nota = Number(nota);
  if (nota < 1 || nota > 5 || isNaN(nota)) { alert("Por favor, digite um número válido entre 1 e 5."); return; }

  var comentario = prompt("Deixe um comentário (opcional) ou aperte OK para pular:");
  if (comentario === null) { comentario = ""; }

  var dadosAvaliacao = { cardapio_id: cardapio_id, nota: nota, comentario: comentario };

  fetch('/api/avaliacoes', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(dadosAvaliacao), credentials: 'include'
  }).then(function(resposta) {
    if (resposta.ok) { alert("Avaliação registrada!"); carregarCardsInicio(); } 
    else { alert("Erro ao avaliar."); }
  });
}

// ver as avaliaçoes
function verAvaliacoes() {
  fetch('/api/avaliacoes', { credentials: 'include' })
    .then(function(res) { return res.json(); })
    .then(function(avaliacoes) {
      if (avaliacoes.length === 0) { alert("Nenhuma avaliação registrada."); return; }

      var texto = "--- AVALIAÇÕES ---\n\n";
      for (var i = 0; i < avaliacoes.length; i++) {
        var a = avaliacoes[i];
        texto += "Aluno: " + a.nome_usuario + "\n";
        texto += "Prato: " + a.prato_do_dia + "\n";
        texto += "Nota: " + a.nota + " / 5\n";
        if (a.comentario && a.comentario.trim() !== "") { texto += "Comentário: " + a.comentario + "\n"; } 
        else { texto += "Comentário: (Sem comentário)\n"; }
        texto += "------------------------\n";
      }
      alert(texto);
    });
}

// cadastrar prato
function cadastrarPrato() {
  var dados = {
    data: document.getElementById('novo-data').value,
    prato_do_dia: document.getElementById('novo-prato').value,
    acompanhamento: document.getElementById('novo-acomp').value,
    sobremesa: document.getElementById('novo-sobre').value,
    bebida: document.getElementById('novo-bebida').value,
    tags_alergenicas: document.getElementById('novo-tags').value
  };

  if (!dados.data || !dados.prato_do_dia || !dados.sobremesa) { alert("Preencha Data, Prato e Sobremesa."); return; }

  fetch('/api/cardapio', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(dados), credentials: 'include'
  }).then(function(res) {
    if (res.ok) {
      alert("Prato cadastrado!");
      buscarCardapio();
      document.getElementById('novo-data').value = '';
      document.getElementById('novo-prato').value = '';
      document.getElementById('novo-acomp').value = '';
      document.getElementById('novo-sobre').value = '';
      document.getElementById('novo-bebida').value = '';
      document.getElementById('novo-tags').value = '';
    } else { alert("Erro ao cadastrar."); }
  });
}

// excluiir prato
function excluirPrato(id) {
  if (!confirm("Excluir este prato?")) return;
  fetch('/api/cardapio/' + id, { method: 'DELETE', credentials: 'include' })
    .then(function(res) { if (res.ok) { buscarCardapio(); } else { alert("Erro ao excluir."); } });
}

// fazer reserva
function fazerReserva(cardapio_id, data_reserva) {
  if (!confirm("Deseja reservar esta refeição?")) return;
  var dadosReserva = { cardapio_id: cardapio_id, data_reserva: data_reserva, turno: "Almoço", hora: "12:00", status: "reservado" };
  fetch('/api/reservas', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(dadosReserva), credentials: 'include'
  }).then(function(resposta) {
    if (resposta.ok) { alert("Reserva realizada!"); carregarCardsInicio(); mostrarAba('reservas'); } 
    else { alert("Erro ao reservar."); }
  });
}

// buscar reserva
function buscarReservas() {
  var container = document.getElementById('lista-reservas');
  container.innerHTML = '<p>Carregando...</p>';
  fetch('/api/reservas', { credentials: 'include' })
    .then(function(resposta) { return resposta.json(); })
    .then(function(reservas) {
      if (reservas.length === 0) { container.innerHTML = '<p>Você ainda não tem reservas.</p>'; return; }
      var tabela = '<table class="tabela-reservas"><tr><th>Data</th><th>Prato</th><th>Status</th><th>Ação</th></tr>';
      for (var i = 0; i < reservas.length; i++) {
        var r = reservas[i];
        var botaoCancelar = r.status === 'reservado' ? '<button class="btn-cancelar" onclick="cancelarReserva(' + r.id + ')">Cancelar</button>' : '-';
        tabela += '<tr><td>' + r.data_reserva + '</td><td>' + r.prato_do_dia + '</td><td>' + r.status + '</td><td>' + botaoCancelar + '</td></tr>';
      }
      tabela += '</table>';
      container.innerHTML = tabela;
    });
}

// cancelar reserva
function cancelarReserva(idReserva) {
  if (!confirm("Deseja realmente cancelar esta reserva?")) return;
  fetch('/api/reservas/' + idReserva, {
    method: 'PUT', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status: 'cancelado' }), credentials: 'include'
  }).then(function(resposta) {
    if (resposta.ok) { alert("Reserva cancelada."); buscarReservas(); carregarCardsInicio(); }
  });
}

// buscar usuarios
function buscarUsuarios() {
  var container = document.getElementById('lista-usuarios');
  container.innerHTML = '<p>Carregando...</p>';
  fetch('/api/usuarios', { credentials: 'include' })
    .then(function(res) { return res.json(); })
    .then(function(usuarios) {
      if (usuarios.length === 0) { container.innerHTML = '<p>Nenhum usuário.</p>'; return; }
      var tabela = '<table class="tabela-reservas"><tr><th>Nome</th><th>Email</th><th>Perfil</th><th>Ações</th></tr>';
      for (var i = 0; i < usuarios.length; i++) {
        var u = usuarios[i];
        var botoes = '';
        if (u.id !== usuarioLogado.id) {
          botoes = 
            '<button class="btn-editar" onclick="editarUsuario(' + u.id + ', \'' + u.perfil + '\')">Editar</button> ' +
            '<button class="btn-cancelar" onclick="excluirUsuario(' + u.id + ')">Excluir</button>';
        }
        tabela += '<tr><td>' + u.nome + '</td><td>' + u.email + '</td><td>' + u.perfil + '</td><td>' + botoes + '</td></tr>';
      }
      tabela += '</table>';
      container.innerHTML = tabela;
    });
}

// editar usuario
function editarUsuario(id, perfilAtual) {
  var novoPerfil = prompt(
    "Digite o novo perfil para este usuário:\n\n" +
    "Opções: aluno, nutricionista, admin\n\n" +
    "Perfil atual: " + perfilAtual
  );

  if (novoPerfil === null) return; 

  novoPerfil = novoPerfil.toLowerCase().trim(); 

  if (novoPerfil !== 'aluno' && novoPerfil !== 'nutricionista' && novoPerfil !== 'admin') {
    alert("Perfil inválido! Digite apenas: aluno, nutricionista ou admin.");
    return;
  }


  fetch('/api/usuario/' + id, { credentials: 'include' })
    .then(function(res) { return res.json(); })
    .then(function(user) {
      
      
      var dadosAtualizados = {
        nome: user.nome,
        email: user.email,
        perfil: novoPerfil,
        saldo: user.saldo
      };

      
      return fetch('/api/usuario/' + id, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dadosAtualizados),
        credentials: 'include'
      });

    })
    .then(function(resposta) {
      if (resposta.ok) {
        alert("Perfil atualizado com sucesso!");
        buscarUsuarios(); // Recarrega a tabela
      } else {
        alert("Erro ao atualizar o perfil.");
      }
    })
    .catch(function() {
      alert("Erro ao buscar os dados do usuário.");
    });
}

// excluir usuario
function excluirUsuario(id) {
  if (!confirm("Tem certeza que deseja excluir este usuário?")) return;
  fetch('/api/usuario/' + id, { method: 'DELETE', credentials: 'include' })
    .then(function(res) {
      if (res.ok) { alert("Usuário excluído."); buscarUsuarios(); } 
      else { alert("Erro ao excluir. O usuário pode ter reservas atreladas."); }
    });
}

// baixar pdf
function baixarPDF() { window.open('/api/relatorio/pdf', '_blank'); }

// sair
function sair() {
  fetch('/logout', { method: 'POST', credentials: 'include' })
    .then(function() { window.location.href = 'login.html'; });
}