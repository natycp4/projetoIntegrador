const express =  require('express');
const router = express.Router();
const db = require('../database.js');
const{exigirLogin, exigirPerfil} = require('../middlewares/auth.js')


// ver o cardapio
router.get('/cardapio', (req,res) =>{

  db.all("SELECT * FROM cardapio ", [], (err, rows) =>{
    if(err){return res.status(500).json({erro: err.message})}
      else{
        res.json(rows)
      }
  })
});



// cadastro de novo prato
router.post('/cardapio', exigirLogin, exigirPerfil('admin', 'nutricionista'), (req,res) =>{
    const {data, prato_do_dia, acompanhamento, sobremesa, bebida, tags_alergenicas} = req.body;
   const sql = `INSERT INTO cardapio 
               (data, prato_do_dia, acompanhamento,
                sobremesa, bebida, tags_alergenicas) 
                VALUES (?,?,?,?,?,?)`;

   const params = [data, prato_do_dia, acompanhamento, sobremesa, bebida, tags_alergenicas];

   db.run(sql, params, function(err){
    if(err){return res.status(500).json({erro: err.message})}
      else{
        res.status(201).json({mensagem: "Cadastrado com sucesso!"})
      }
   })
});



// atualizar
router.put('/cardapio/:id',  exigirLogin, exigirPerfil('admin', 'nutricionista'),(req,res) =>{
  const id = req.params.id
    const {data, prato_do_dia, acompanhamento, sobremesa, bebida, tags_alergenicas} = req.body;
   const sql = `UPDATE cardapio SET data = ?, prato_do_dia = ?,
                acompanhamento = ?, sobremesa = ?, 
                bebida = ?, tags_alergenicas = ? 
                WHERE id = ?` ;

    const params = [ data, prato_do_dia, acompanhamento, sobremesa,bebida, tags_alergenicas, id]

     db.run(sql, params, function(err){
    if(err){ return res.status(500).json({erro: err.message})}
      else{
        res.status(200).json({mensagem: "Atualizado com sucesso!"})
      }
    })
});



// deletar prato
router.delete('/cardapio/:id', exigirLogin, exigirPerfil('admin', 'nutricionista'), (req,res) =>{
  const id = req.params.id
  
  db.run("DELETE FROM cardapio WHERE id = ?", [id], function(err){
    if(err){ return res.status(500).json({erro: err.message})}
     else{
       res.json({mensagem: "Removido!"})
     }
  })
});

module.exports = router