# Sistema de Gestão do Refeitório Acadêmico

Projeto desenvolvido para a disciplina de Construção de Páginas na Web III (CPW3).

## Sobre o Projeto
O sistema tem como objetivo gerenciar o refeitório acadêmico, permitindo que alunos visualizem o cardápio, façam reservas, avaliem as refeições e gerenciem seu saldo. Administradores e nutricionistas podem gerenciar o cardápio, usuários e emitir relatórios em PDF.

## Tecnologias Utilizadas
*   **Backend:** Node.js, Express, SQLite3
*   **Frontend:** HTML5, CSS3, JavaScript (Vanilla), Chart.js
*   **Autenticação:** Google OAuth 2.0, Express-Session
*   **Geração de PDF:** PDFKit

##  Como executar o projeto localmente

### Pré-requisitos
*   Node.js instalado
*   Uma conta no Google Cloud Console (para o OAuth)

### Passo a passo
1. Clone este repositório:
   ```bash
   git clone https://github.com/seu-usuario/seu-repositorio.git

2. Acesse a pasta do backend: 
   cd backend

3. Instale as dependencias:
   npm install

4. Crie um arquivo .env na pasta backend e adicione suas credenciais do Google
   GOOGLE_CLIENT_ID=seu_client_id_aqui
   GOOGLE_CLIENT_SECRET=seu_client_secret_aqui
   GOOGLE_CALLBACK_URL=http://localhost:3000/auth/google/callback

5. Popule o banco de dados com os dados iniciais: 
    node seed.js

6. Inicie o servidor:
    node server.js    

7. Abra o navegador e acesse: 
     http://localhost:3000    



 # Como testar como Administrador

Como o sistema usa o login do google, o email que você (professora) usar para testar vai ser cadastrado automaticamente como "aluno". Para testar as funcionalidades de Admin (Gerenciar Usuários e Gerar PDF), siga os passos abaixo:

1. Faça o login normal no sistema com a sua conta do Google.

2. Saia do sistema (logout) para que o usuário seja salvo no banco.

3. Abra o terminal na pasta backend.

4. Digite node e aperte Enter.

5. Cole o comando abaixo, substituindo seuemail@gmail.com pelo email que você usou no login:



const db = require('./src/database.js');
db.run("UPDATE usuarios SET perfil = 'admin' WHERE email = 'seuemail@gmail.com'", function(err) {
    if (err) console.log("Erro:", err.message);
    else console.log("Sucesso! Seu usuario agora e Admin.");
    db.close();
});


6. Digite .exit e aperte Enter para sair do console.

7. Volte ao navegador, faça o login novamente e clique no menu lateral. As opções de Gerenciar Usuários e Baixar Relatório PDF aparecerão!

(Para testar como Nutricionista, é só trocar 'admin' por 'nutricionista' no comando acima.)    
