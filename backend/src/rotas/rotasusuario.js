const express = require('express');
const router = express.Router();
const db = require('../database.js');
const { exigirLogin, exigirPerfil } = require('../middlewares/auth.js');


//cadastrar usuario
router.post('/usuario', (req,res) =>{
    const {google_id, nome, email, saldo} = req.body;
    const perfilInicial = 'aluno';
    const saldoInicial = saldo ?? 0;

    const sql = `INSERT INTO usuarios (google_id, nome, email, perfil, saldo) VALUES (?,?,?,?,?)`
    const params = [google_id || null , nome, email, perfilInicial, saldoInicial ];

    db.run(sql, params, function(err){
        if(err) return res.status(500).json({erro: err.message});
            
           else res.status(201).json({mensagem: "Usuario cadastrado!", id: this.lastID})
    })
});


//ver usuarios todos os usuarios
router.get('/usuarios',exigirLogin, exigirPerfil('admin'), (req,res) =>{

    const sql = `SELECT id, nome, email, perfil, saldo FROM usuarios`;

    db.all(sql, [], (err, rows) =>{
        if(err) return res.status(500).json({erro: err.message});

          res.json(rows);
    })
});


//buscar usuario pelo id sendo o proprio usuario ou o admin
router.get('/usuario/:id', exigirLogin, (req,res)=>{
    const idDestinado = Number(req.params.id);
    const usuarioLogado = req.session.usuario;
    const usuarioLogadoID = Number(usuarioLogado.id);
    

    const ehoAdmin = usuarioLogado.perfil === 'admin';

    if(!ehoAdmin && usuarioLogadoID !== idDestinado) {
        return res.status(403).json({erro: "Você não tem permissão para ver este usuario"})
    }

    const sql = `SELECT id, nome, email, perfil, saldo FROM usuarios WHERE id = ?`

    db.get(sql, [idDestinado], (err, row)=>{
        if(err) return res.status(500).json({erro: err.message});
         if(!row) return res.status(404).json({mensagem: "Usuario não encontrado!"})
           
          res.json(row)
    })
});



//atualizar usuario
router.put('/usuario/:id', exigirLogin, (req,res)=>{
    const idDestinado = Number(req.params.id);
    const {id: usuarioLogadoId, perfil: perfilLogado} = req.session.usuario;
    const ehoAdmin = perfilLogado === 'admin';

 if(!ehoAdmin && Number(usuarioLogadoId) !== idDestinado) {
        return res.status(403).json({erro: "Você não tem permissão para atualizar este usuario"})
    };



    const { nome, email, perfil, saldo} = req.body;

    const sql = ehoAdmin ? `UPDATE usuarios SET nome = ?, email = ?, perfil = ?, saldo= ? WHERE id = ?`
                          : `UPDATE usuarios SET nome = ?, email = ? WHERE id = ?`;

    const params = ehoAdmin ? [ nome, email, perfil, saldo, idDestinado]
                              : [nome, email, idDestinado] ;

    db.run(sql, params, function(err){
       if(err) return res.status(500).json({erro: err.message});

       if(this.changes === 0){
         return res.status(404).json({erro: "Usuario não encontrado"})
       }

        res.json({mensagem: "Usuario atualizado!"})
    })

});



//deletar usuario
router.delete('/usuario/:id', exigirLogin, exigirPerfil('admin'),(req,res) =>{
    const {id} = req.params;
    const sql = `DELETE FROM  usuarios WHERE id = ?`

    db.run(sql, [id], function(err){
       if(err) return res.status(500).json({erro: err.message});

       if(this.changes === 0){
         return res.status(404).json({erro: "Usuario não encontrado"})
       }
         
       res.json({mensagem: "Usuario excluído!"})
    } )
});


module.exports = router