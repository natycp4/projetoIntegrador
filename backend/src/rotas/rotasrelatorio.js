const express = require('express');
const router = express.Router();
const db = require('../database.js');
const PDFDocument = require('pdfkit');
const { exigirLogin, exigirPerfil } = require('../middlewares/auth.js');


router.get('/relatorio/pdf', exigirLogin, exigirPerfil('admin', 'nutricionista'), (req, res) => {
    
    // vai puxar as reservas junto com o nome do usuário e o prato
    db.all(`SELECT r.data_reserva, r.turno, r.status, u.nome AS usuario, c.prato_do_dia 
            FROM reservas r
            JOIN usuarios u ON r.usuario_id = u.id
            JOIN cardapio c ON r.cardapio_id = c.id`, [], (err, reservas) => {
        
        if (err) {
            return res.status(500).json({ erro: err.message });
        }

        const doc = new PDFDocument();


        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', 'attachment; filename=relatorio_refeicoes.pdf');
        doc.pipe(res);

    
        doc.fontSize(16).text('Relatório de Consumo - Refeitório', { align: 'center' });
        doc.moveDown();

    
        doc.fontSize(12).text('Data       | Aluno                        | Prato                     | Status');
        doc.moveDown(0.5);


        reservas.forEach(r => {
            const dataFormatada = r.data_reserva.split('-').reverse().join('/');
            
            doc.fontSize(10).text(`${dataFormatada} | ${r.usuario.substring(0, 25).padEnd(25)} | ${r.prato_do_dia.substring(0, 25).padEnd(25)} | ${r.status}`);
        });


        doc.end();
    });
});

module.exports = router;