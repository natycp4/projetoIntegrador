const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'sessoes.sqlite');
const db = new sqlite3.Database(dbPath, (err) => {
    if (err){ console.error('Erro ao conectar:', err.message)}
    else { console.log('Conectado ao banco de dados com sucesso!')}
});

db.serialize(() =>{
    //tabela de usuarios
    db.run(`CREATE TABLE IF NOT EXISTS usuarios (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        google_id TEXT UNIQUE,
        nome TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        perfil TEXT CHECK(perfil IN ('aluno', 'nutricionista', 'admin')) NOT NULL DEFAULT 'aluno',
        saldo REAL 
        )`)

// tabela do cardapio
db.run(`CREATE TABLE IF NOT EXISTS cardapio(
     id INTEGER PRIMARY KEY AUTOINCREMENT,
     data TEXT UNIQUE NOT NULL,
     prato_do_dia TEXT NOT NULL,
     acompanhamento TEXT,
     sobremesa TEXT NOT NULL,
     bebida TEXT,
     tags_alergenicas TEXT
    )`);

   //tabela de reservas 
   db.run(`CREATE TABLE IF NOT EXISTS reservas(
       id INTEGER PRIMARY KEY AUTOINCREMENT,
       usuario_id INTEGER NOT NULL,
       cardapio_id INTEGER NOT NULL,
       status TEXT CHECK(status IN ('reservado', 'consumido', 'cancelado')) DEFAULT 'reservado',
       data_reserva TEXT NOT NULL,
       turno TEXT NOT NULL,
       hora TEXT NOT NULL,
       FOREIGN KEY (usuario_id) REFERENCES usuarios(id),
       FOREIGN KEY (cardapio_id) REFERENCES cardapio(id)
    )`)

  //avaliaçoes
  db.run(`CREATE TABLE IF NOT EXISTS avaliacoes(
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      usuario_id INTEGER NOT NULL,
      cardapio_id INTEGER NOT NULL,
      nota INTEGER NOT NULL,
      comentario TEXT,
      FOREIGN KEY (usuario_id) REFERENCES usuarios(id),
      FOREIGN KEY (cardapio_id) REFERENCES cardapio(id)
    )`)

    //sessao
   db.run(`CREATE TABLE IF NOT EXISTS sessoes(
      sid TEXT PRIMARY KEY,
      sess TEXT NOT NULL,
      expired INTEGER NOT NULL    
    )`) 
   


console.log('Feito com sucesso!')

});

module.exports = db
