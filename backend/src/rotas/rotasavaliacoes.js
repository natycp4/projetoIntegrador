const express = require('express');
const router = express.Router();
const db = require('../database.js');
const{exigirLogin, exigirPerfil} = require('../middlewares/auth.js')



//registrar avaliação
router.post('/avaliacoes',exigirLogin, (req,res) =>{
     const usuarioId = req.session.usuario.id; 
     const { cardapio_id, nota, comentario} = req.body;
    const sql = `INSERT INTO avaliacoes (usuario_id, cardapio_id, nota, comentario) VALUES (?,?,?,?)`

    const params = [usuarioId, cardapio_id, nota, comentario];

    db.run(sql, params, function(err){
        if(err) return res.status(500).json({erro: err.message});

            res.status(201).json({mensagem: "Avaliação registrada!"});
    })
     
});


//ver avaliações
router.get('/avaliacoes',exigirLogin, (req,res) =>{
    const sql = `SELECT a.*, 
                  u.nome AS nome_usuario,
                  c.prato_do_dia,
                  c.data AS data_cardapio
                FROM avaliacoes a
                JOIN  usuarios u ON a.usuario_id = u.id
                JOIN cardapio c  ON a.cardapio_id = c.id
    `
   
    db.all(sql, [], (err, rows) =>{
        if(err) return res.status(500).json({erro: err.message});
         
        res.json(rows);
    })
});


//atualizar avaliaçao
router.put('/avaliacoes/:id', exigirLogin, (req,res)=>{
    const id = req.params.id;
    const usuarioId = req.session.usuario.id
    const{nota, comentario} = req.body;

    const sql = `UPDATE avaliacoes SET nota = ?, comentario = ? WHERE id = ? AND usuario_id = ?`
     const params = [nota, comentario, id, usuarioId]

    db.run(sql, params, function(err){
       if(err) return res.status(500).json({erro: err.message});
         
       if(this.changes === 0){
        return res.status(403).json({mensagem: "avaliação não encontrada ou voce não tem permissão para o acesso!"})}

        res.json({mensagem: "Avaliação atualizada!"})
    })
});


//deletar avaliação
router.delete('/avaliacoes/:id', exigirLogin , (req,res) =>{
    const {id}= req.params;
    const usuarioId = req.session.usuario.id

    const sql = `DELETE FROM avaliacoes WHERE id = ? AND usuario_id = ?`

    db.run(sql, [id, usuarioId], function(err){
        if(err) return res.status(500).json({erro: err.message});

         if(this.changes === 0){
        return res.status(403).json({mensagem: "avaliação não encontrada ou voce tem não permissão para deletar!"})}
          
        res.json({mensagem: "Avaliação removida!"})

    })
});

module.exports = router;