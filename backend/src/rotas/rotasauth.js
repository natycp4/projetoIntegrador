const crypto = require('crypto');
const express = require('express');
const router = express.Router();

const db = require('../database.js');



const {GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_CALLBACK_URL } = process.env;

//vai redirecionar para o login do google
router.get('/auth/google', (req,res)=>{
    const state = crypto.randomBytes(16).toString('hex');
     req.session.oauthState = state;

     const query = new URLSearchParams({
        client_id: GOOGLE_CLIENT_ID,
        redirect_uri: GOOGLE_CALLBACK_URL,
        response_type: 'code',
        scope: 'openid email profile',
         state,
         prompt: 'select_account'
     });
    
      req.session.save((err) => {
        if (err) {
            return res.status(500).json({ erro: "Erro ao salvar estado da sessão" });
        }
      res.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${query}`)
    })  
});


router.get('/auth/google/callback', async (req,res) =>{
    const {code, state} = req.query;

      
      if(!code || !state || state !== req.session.oauthState){
         return res.status(400).json({erro: "Estado ou codigo Oauth invalido"})

      }
       delete req.session.oauthState;

       try{
          //troca code pelo acess_token
          const tokenRes = await fetch ('https://oauth2.googleapis.com/token', {
            method: 'POST',
            headers: {'Content-Type': 'application/x-www-form-urlencoded'},
            body: new URLSearchParams({
                code,
                client_id: GOOGLE_CLIENT_ID,
                client_secret: GOOGLE_CLIENT_SECRET,
                redirect_uri: GOOGLE_CALLBACK_URL,
                grant_type: 'authorization_code'
            })
          }); 
             
          const {access_token} = await tokenRes.json();
          if(!access_token) return res.status(401).json({erro: "Falha ao obter token"})



            //vai buscar os dados do usuario no google
         const userRes = await fetch ('https://openidconnect.googleapis.com/v1/userinfo', {
            headers: {Authorization: `Bearer ${access_token}`}
         }) ;   

         const googleUser = await userRes.json()
            if(!googleUser.sub || !googleUser.email) { return res.status(401).json({erro: "Dados do google incompletos "}) }

            const googleId = googleUser.sub;
            const email = googleUser.email.toLowerCase();
            const nome = googleUser.name || email.split('@')[0];

            //vai buscar pelo google_id, se nao achar, vai buscar o email, se nao existir, vai inserir como 'aluno'
            db.get(`SELECT * FROM usuarios WHERE google_id = ? OR LOWER(email) = ?`, [googleId, email], (err, usuario)=>{
                if(err) return res.status(500).json({erro: "Erro consultar usuario"});

                const concluirLogin = (user) =>{
                    req.session.usuario = {
                        id: user.id,
                        nome: user.nome,
                        email: user.email,
                        perfil: user.perfil

                    };
                    req.session.save((err)=>{
                        if(err){ return res.status(500).json({erro: "Erro ao salvar sessão"})  };
                         
                        res.redirect('http://localhost:3000/dashboard.html')
                    })
                };

                if(usuario){
                    if(!usuario.google_id){ db.run(`UPDATE usuarios SET google_id = ? WHERE id = ?`, [googleId, usuario.id] ) };

                    return concluirLogin(usuario);
                }

                db.run(`INSERT INTO usuarios (google_id, nome, email, perfil, saldo) VALUES(?,?,?,?,?)`,
                    [googleId, nome, email, 'aluno', 0],
                     function(insertErr){
                        if(insertErr) return res.status(500).json({erro: "Erro ao cadastrar usuario"});

                        concluirLogin({id: this.lastID, nome, email, perfil:'aluno'});
                     }
                );
            });
       } catch(erro){
               res.status(500).json({erro: "Erro na autenticação do google"})
          }
        
});


//encerra sessao
router.post('/logout', (req,res) =>{
    if(!req.session){
        return res.json({mensagem: "Sessão encerrada!"})
    }
    req.session.destroy((err) =>{
        if(err) {
            return res.status(500).json({erro: "erro ao encerrar a sessão."})
        }

      res.clearCookie('connect.sid');
      return  res.json({mensagem: "Logout realizado com sucesso!"})

    });
});

module.exports = router
