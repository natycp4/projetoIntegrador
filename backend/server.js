const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const express = require('express');
const session = require('express-session');
const sqlstore = require('connect-sqlite3')(session);
const cors = require('cors');


const rotasCardapio = require('./src/rotas/rotascardapio.js');
const rotasReserva = require('./src/rotas/rotasreserva.js');
const rotasUsuario = require('./src/rotas/rotasusuario.js');
const rotasAvaliacao = require('./src/rotas/rotasavaliacoes.js');
const rotasAuth = require('./src/rotas/rotasauth.js');
const rotasRelatorio = require('./src/rotas/rotasrelatorio.js');



const app = express();
const PORT = 3000


app.use(express.json());
app.use(cors({origin:'http://localhost:3000', credentials: true}));

//sessão
app.use(session({
    store: new sqlstore({db:'sessoes.sqlite', dir: path.join(__dirname, 'src')}),
    secret:'amo_gatos',
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true, secure: false, maxAge:1000 * 60 * 60 * 24
    }
}));



   //Parte do frontend
// servir arquivos estaticos do frontend
app.use(express.static(path.join(__dirname, '../frontend')));


// consultar usuario logado na sessão atual
app.get('/api/sessao', (req, res) => {
    if (!req.session || !req.session.usuario) {
        return res.status(401).json({ logado: false });
    }
    res.json({ logado: true, usuario: req.session.usuario });
});


//rota de status
app.get('/status', (req, res) =>{
    res.send('Servidor do refeitório rodando!')
});





//autenticação / logout
app.use('/', rotasAuth);


//rotas de aplicação
app.use('/api', rotasCardapio);
app.use('/api', rotasReserva);
app.use('/api', rotasUsuario);
app.use('/api', rotasAvaliacao);
app.use('/api', rotasRelatorio);



app.listen(PORT, () =>{
   console.log(`servidor rodando em http://localhost:${PORT}`)
})