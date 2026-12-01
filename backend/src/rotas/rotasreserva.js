const express = require('express');
const router = express.Router();
const db = require('../database.js');
const { exigirPerfil, exigirLogin } = require('../middlewares/auth.js');



// Criar reserva
router.post('/reservas', exigirLogin,(req, res) => {
    const usuarioId = req.session.usuario.id
    const { cardapio_id, status, data_reserva, turno, hora } = req.body;
    const statusFinal = status || 'reservado';

    const sql = `
        INSERT INTO reservas
        (usuario_id, cardapio_id, status, data_reserva, turno, hora)
        VALUES (?, ?, ?, ?, ?, ?)
    `;
    const params = [usuarioId, cardapio_id, statusFinal, data_reserva, turno, hora];

    db.run(sql, params, function(err) {
        if (err) {
            return res.status(500).json({ erro: err.message });
        }
        res.status(201).json({ mensagem: "Reserva realizada!" });
    });
});


// ver reservas o aluno só pode ver a propri, admin e nutri podem ver todas
router.get('/reservas', exigirLogin, (req, res) => {
     const {id: usuarioId, perfil} = req.session.usuario;
     const gestao = perfil === 'admin' || perfil === 'nutricionista';

    let sql = `
        SELECT
            r.*,
            u.nome AS usuario_nome,
            c.prato_do_dia,
            c.data AS data_cardapio
        FROM reservas r
        JOIN usuarios u ON r.usuario_id = u.id
        JOIN cardapio c ON r.cardapio_id = c.id
    `; 

    const params = [];

    if(!gestao) { sql += ` WHERE r.usuario_id = ? `; 
        params.push(usuarioId)};


    db.all(sql, params, (err, rows) => {
        if (err) {
            return res.status(500).json({erro: err.message });
        }
        res.json(rows);
    });
});


// alterar status
router.put('/reservas/:id', exigirLogin,(req, res) => {
    const {id} = req.params;
    const { status } = req.body;
    const {id: usuarioId, perfil} = req.session.usuario;
     const gestao = perfil === 'admin' || perfil === 'nutricionista';
    

    const sql = gestao 
    ? `UPDATE reservas SET status = ? WHERE id = ?`
    : `UPDATE reservas SET status = ? WHERE id = ? AND usuario_id =?`;

    const params = gestao ? [status, id] : [status, id, usuarioId]

    db.run(sql, params, function(err) {
        if (err) {
            return res.status(500).json({ erro: err.message });
        }

        if(this.changes === 0){
            return res.status(404).json({erro: "reserva não encontrada ou voce não tem permissão para alterar"})
        }

        res.json({mensagem: "Status da reserva atualizado!" });
    });
});

// excluir reserva
router.delete('/reservas/:id',exigirLogin, (req, res) => {
    const {id} = req.params;
    const {id: usuarioId, perfil} = req.session.usuario;
    const gestao = perfil === 'admin' || perfil ==='nutricionista';

    const sql =  gestao 
                 ?` DELETE FROM reservas WHERE id = ?`
                 :`DELETE FROM reservas WHERE id = ? AND usuario_id = ? `;

                 const params = gestao ? [id]: [id, usuarioId]

    db.run(sql,params, function(err) {
        if (err) {
            return res.status(500).json({ erro: err.message });
        }

        if(this.changes === 0){
            return res.status(403).json({erro: "reserva não encontrada ou voce não tem permissão para remover"})
        }
        res.json({mensagem: "Reserva removida!" });
    });
});

module.exports = router;