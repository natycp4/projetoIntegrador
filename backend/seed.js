const db = require('./src/database.js');

const primeiroNome = [
    'Ana', 'Lucas', 'Beatriz', 'Gabriel', 'Mariana', 'Pedro', 'Julia', 'Matheus', 
    'Larissa', 'Rafael', 'Camila', 'Felipe', 'Amanda', 'Bruno', 'Letícia', 'Gustavo', 
    'Fernanda', 'Guilherme', 'Isabela', 'Leonardo', 'Carolina', 'Rodrigo', 'Natália', 
    'Thiago', 'Vitória', 'Vitor', 'Bruna', 'Eduardo', 'Luana', 'Daniel'
];

const sobrenome = [
    'Silva', 'Santos', 'Oliveira', 'Souza', 'Rodrigues', 'Ferreira', 'Alves', 
    'Pereira', 'Lima', 'Gomes', 'Costa', 'Ribeiro', 'Martins', 'Carvalho', 'Almeida'
];

function nomeAleatorio(indice) {
    const nome = primeiroNome[indice % primeiroNome.length];
    const sobrenome1 = sobrenome[indice %  sobrenome.length];
    const sobrenome2 = sobrenome[(indice * 3) % sobrenome.length];
    return `${nome} ${sobrenome1} ${sobrenome2}`;
}

db.serialize(() => {
    console.log('Inserindo dados');

    // admin
    db.run(
        `INSERT OR IGNORE INTO usuarios (nome, email, perfil, saldo) VALUES (?, ?, ?, ?)`,
        ['Admin do sistema', 'admin@ifms.edu.br', 'admin', 0.0]
    );

    // nutricionistas
    db.run(
        `INSERT OR IGNORE INTO usuarios (nome, email, perfil, saldo) VALUES (?, ?, ?, ?)`,
        ['Dra. Helena Souza', 'helena.nutri@ifms.edu.br', 'nutricionista', 0.0]
    );
    db.run(
        `INSERT OR IGNORE INTO usuarios (nome, email, perfil, saldo) VALUES (?, ?, ?, ?)`,
        ['Dr. Marcos Oliveira', 'marcos.nutri@ifms.edu.br', 'nutricionista', 0.0]
    );

    // alunos
    const stmtUsuarios = db.prepare(
        `INSERT OR IGNORE INTO usuarios (nome, email, perfil, saldo) VALUES (?, ?, ?, ?)`
    );

    for (let i = 1; i <= 100; i++) {
        const nomeCompleto = nomeAleatorio(i);
        const email = `aluno${i}@estudante.ifms.edu.br`;
        const saldoAleatorio = parseFloat((Math.random() * 50).toFixed(2)); 
        
        stmtUsuarios.run(nomeCompleto, email, 'aluno', saldoAleatorio);
    }
    stmtUsuarios.finalize();


    const stmtCardapio = db.prepare(
        `INSERT OR IGNORE INTO cardapio 
         (data, prato_do_dia, acompanhamento,
         sobremesa,  bebida, tags_alergenicas)
         VALUES (?, ?, ?, ?, ?, ?)`
    );

    stmtCardapio.run('2026-11-09', 'Macarronada de carne moída', 'Salada e farofa', 'Maçã', 'Guaraná', 'Contém gluten' );
    stmtCardapio.run('2026-11-10', 'Galinhada', 'Feijão e purê', 'Iogurte de morango', '', 'Contém lactose');
    stmtCardapio.run('2026-11-11', 'Carne de panela com legumes', 'Arroz integral e feijão', 'Banana', 'Água com gas', '');
    stmtCardapio.run('2026-11-12', 'Nhoque a bolonhesa', 'Arroz e salada', 'Mousse de abacaxi' , 'Suco de uva', 'Contém glúten');
    stmtCardapio.run('2026-11-13', 'Batata com frango', 'Arroz e batata doce', 'Salada de frutas', '', '' );
   

    stmtCardapio.finalize(() => {
        console.log('Sucesso! dados inseridos.');
        db.close();
    });
});