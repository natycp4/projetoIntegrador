//vai verificar se existe um usuario salvo na sessao
function exigirLogin(req,res, next){
    if(!req.session || !req.session.usuario){
         return res.status(401).json({mensagem:"Acesso negado! faça login para continuar"})}
      
   next()

};

//verifca se o perfil é permitido para o acesso
function exigirPerfil(...perfisPermitidos){
    return (req,res,next) =>{
        if(!req.session || !req.session.usuario){
          return res.status(401).json({erro:"Acesso negado! faça login para continuar"})}
   

          const perfilUsuario = req.session.usuario.perfil;

          if(!perfisPermitidos.includes(perfilUsuario)){
            return res.status(403).json({erro: "Acesso negado! Você não tem permissão para esta ação"})
          }

          next()
        }  
};

module.exports = {exigirLogin, exigirPerfil}
