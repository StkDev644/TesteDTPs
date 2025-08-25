document.addEventListener('DOMContentLoaded', function() {
    // Elementos do DOM
    const tabBtns = document.querySelectorAll('.tab-btn');
    const loginForms = document.querySelectorAll('.login-form');
    const escolaLoginForm = document.getElementById('escola-login-form');
    const usuarioLoginForm = document.getElementById('usuario-login-form');
    const adminLoginForm = document.getElementById('admin-login-form');

    // Dados de usuários (simulação de banco de dados)
    // Em um ambiente real, isso seria armazenado em um banco de dados seguro
    const adminUsers = [
        { usuario: 'Dornelas', senha: 'Dornelaselse' }
    ];

    // Alternar entre as abas de login
    tabBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            // Remove a classe active de todos os botões e forms
            tabBtns.forEach(b => b.classList.remove('active'));
            loginForms.forEach(f => f.classList.remove('active'));
            
            // Adiciona a classe active ao botão clicado e ao form correspondente
            this.classList.add('active');
            const targetForm = document.getElementById(this.dataset.target);
            targetForm.classList.add('active');
        });
    });

    // Login de Escola
    escolaLoginForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const email = document.getElementById('escola-email').value.trim();
        const senha = document.getElementById('escola-senha').value;
        
        if (!email || !senha) {
            alert('Por favor, preencha todos os campos.');
            return;
        }
        
        // Verificar se existe um cadastro para esta escola no localStorage
        const escolasCadastradas = JSON.parse(localStorage.getItem('escolas')) || [];
        const escola = escolasCadastradas.find(e => e.email === email && e.senha === senha);
        
        if (escola) {
            // Salva os dados da escola logada
            localStorage.setItem('escolaLogada', JSON.stringify({
                id: escola.id,
                nome: escola.nomeEscola,
                email: escola.email,
                localizacao: escola.localizacao,
                status: escola.status || 'pendente' // Se não tiver status, considera pendente
            }));
            
            // Redireciona para a área da escola
            window.location.href = 'escola/dashboard.html';
        } else {
            alert('E-mail ou senha incorretos. Por favor, tente novamente.');
        }
    });

    // Login de Usuários (Alunos e Professores)
    usuarioLoginForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const usuario = document.getElementById('usuario-nome').value.trim();
        const senha = document.getElementById('usuario-senha').value;
        const tipoUsuario = document.getElementById('tipo-usuario').value;
        
        if (!usuario || !senha || !tipoUsuario) {
            alert('Por favor, preencha todos os campos.');
            return;
        }
        
        // Verificar se existe um cadastro para este usuário no localStorage
        const usuariosCadastrados = JSON.parse(localStorage.getItem(tipoUsuario === 'aluno' ? 'alunos' : 'professores')) || [];
        const usuarioValido = usuariosCadastrados.find(u => u.nome === usuario && u.senha === senha);
        
        if (usuarioValido) {
            // Salva os dados do usuário logado
            if (tipoUsuario === 'aluno') {
                localStorage.setItem('alunoLogado', JSON.stringify({
                    id: usuarioValido.id,
                    nome: usuarioValido.nome,
                    escolaId: usuarioValido.escolaId,
                    turma: usuarioValido.turma
                }));
                window.location.href = 'aluno/dashboard.html';
            } else {
                localStorage.setItem('professorLogado', JSON.stringify({
                    id: usuarioValido.id,
                    nome: usuarioValido.nome,
                    escolaId: usuarioValido.escolaId
                }));
                window.location.href = 'professor/dashboard.html';
            }
        } else {
            alert('Nome de usuário ou senha incorretos. Por favor, tente novamente.');
        }
    });

    // Login de Admin
    adminLoginForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const usuario = document.getElementById('admin-usuario').value.trim();
        const senha = document.getElementById('admin-senha').value;
        
        if (!usuario || !senha) {
            alert('Por favor, preencha todos os campos.');
            return;
        }
        
        // Verifica se as credenciais correspondem a um admin
        const adminValido = adminUsers.find(admin => admin.usuario === usuario && admin.senha === senha);
        
        if (adminValido) {
            // Salva os dados do admin logado
            localStorage.setItem('adminLogado', JSON.stringify({
                usuario: adminValido.usuario
            }));
            
            // Redireciona para o painel de administração
            window.location.href = 'admin/dashboard.html';
        } else {
            alert('Usuário ou senha incorretos. Por favor, tente novamente.');
        }
    });

    // Verificar se há dados de cadastro recentes e preencher o formulário de escola
    const cadastroRecente = sessionStorage.getItem('cadastroRecente');
    if (cadastroRecente) {
        const dados = JSON.parse(cadastroRecente);
        document.getElementById('escola-email').value = dados.email;
        // Não preenchemos a senha por segurança
        
        // Limpa os dados após uso
        sessionStorage.removeItem('cadastroRecente');
    }
});