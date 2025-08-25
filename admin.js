
function abrirChatEscola(escolaId) {
    window.location.href = `chat.html?escola=${escolaId}`;
}
document.addEventListener('DOMContentLoaded', function() {
    // Verificar login
    if (!verificarLogin()) return;
    
    // Carregar dados do administrador
    const adminLogado = JSON.parse(localStorage.getItem('adminLogado'));
    if (!adminLogado) return;
    
    // Verificar se é o admin chefe (Dornelas)
    const isAdminChefe = adminLogado.usuario === 'Dornelas';
    
    // Exibir nome do administrador
    const adminNomeElement = document.getElementById('admin-nome');
    if (adminNomeElement) {
        adminNomeElement.textContent = adminLogado.usuario;
        if (isAdminChefe) {
            adminNomeElement.innerHTML += ' <span style="color: #e74c3c; font-size: 0.8em;">(Admin Chefe)</span>';
        }
    }
    
    // Carregar escolas pendentes
    carregarEscolasPendentes();{
        onsole.log('carregarEscolasPendentes() foi chamada!'); // Adicione esta linha
            const escolasPendentesContainer = document.getElementById('escolas-pendentes-container');
            // ... restante da função ...
    }
    
    // Carregar lista de administradores (apenas para admin chefe)
    if (isAdminChefe) {
        carregarListaAdmins();
    }
    
    // Configurar formulário de criação de administrador
    const formNovoAdmin = document.getElementById('form-novo-admin');
    if (formNovoAdmin) {
        formNovoAdmin.addEventListener('submit', function(e) {
            e.preventDefault();
            criarNovoAdmin();
        });
    }
    
    // Configurar formulário de pesquisa global
    const formPesquisaGlobal = document.getElementById('form-pesquisa-global');
    if (formPesquisaGlobal) {
        formPesquisaGlobal.addEventListener('submit', function(e) {
            e.preventDefault();
            criarPesquisaGlobal();
        });
    }
    
    // Atualizar contadores
    atualizarContadores();
});

// Atualizar contadores do dashboard
function atualizarContadores() {
    const escolas = JSON.parse(localStorage.getItem('escolas')) || [];
    const escolasPendentes = escolas.filter(e => e.status === 'pendente');
    const escolasAprovadas = escolas.filter(e => e.status === 'aprovado');
    const alunos = JSON.parse(localStorage.getItem('alunos')) || [];
    const pesquisas = JSON.parse(localStorage.getItem('pesquisas')) || [];
    const admins = JSON.parse(localStorage.getItem('admins')) || [];
    
    const totalEscolasPendentes = document.getElementById('total-escolas-pendentes');
    const totalEscolasAprovadas = document.getElementById('total-escolas-aprovadas');
    const totalAlunos = document.getElementById('total-alunos');
    const totalPesquisas = document.getElementById('total-pesquisas');
    const totalAdmins = document.getElementById('total-admins');
    
    if (totalEscolasPendentes) totalEscolasPendentes.textContent = escolasPendentes.length;
    if (totalEscolasAprovadas) totalEscolasAprovadas.textContent = escolasAprovadas.length;
    if (totalAlunos) totalAlunos.textContent = alunos.length;
    if (totalPesquisas) totalPesquisas.textContent = pesquisas.length;
    if (totalAdmins) totalAdmins.textContent = admins.length;
}

// Carregar escolas pendentes
function carregarEscolasPendentes() {
    const escolasPendentesContainer = document.getElementById('escolas-pendentes-container');
    if (!escolasPendentesContainer) return;
    
    const adminLogado = JSON.parse(localStorage.getItem('adminLogado'));
    const isAdminChefe = adminLogado && adminLogado.usuario === 'Dornelas';
    
    // Obter escolas do localStorage
    const escolas = JSON.parse(localStorage.getItem('escolas')) || [];
    
    // Filtrar escolas pendentes
    const escolasPendentes = escolas.filter(escola => escola.status === 'pendente');
    
    // Exibir escolas pendentes
    if (escolasPendentes.length > 0) {
        escolasPendentesContainer.innerHTML = '';
        
        // Adicionar cada escola pendente
        escolasPendentes.forEach(escola => {
            const escolaItem = document.createElement('div');
            escolaItem.className = 'escola-item';
            escolaItem.innerHTML = `
                <div class="escola-info-item">
                    <h4>${escola.nomeEscola}</h4>
                    <p><strong>Localização:</strong> ${escola.localizacao}</p>
                    <p><strong>Email:</strong> ${escola.email}</p>
                    <p><strong>Data de Registro:</strong> ${formatarData(escola.dataCadastro)}</p>
                </div>
                <div class="escola-acoes">
                    <button class="btn-secundario btn-chat" data-id="${escola.id}">
                        <i class="fas fa-comments"></i> Chat
                    </button>
                    <button class="btn-primario btn-aprovar" data-id="${escola.id}">
                        <i class="fas fa-check"></i> Aceitar Escola
                    </button>
                    ${isAdminChefe ? `
                        <button class="btn-danger btn-excluir-escola" data-id="${escola.id}">
                            <i class="fas fa-trash"></i> Excluir
                        </button>
                    ` : ''}
                </div>
            `;
            escolasPendentesContainer.appendChild(escolaItem);
            
            // Configurar botão de chat
            const btnChat = escolaItem.querySelector('.btn-chat');
            btnChat.addEventListener('click', function() {
                const escolaId = this.getAttribute('data-id');
                abrirChatEscola(escolaId);
            });
            
            // Configurar botão de aprovar
            const btnAprovar = escolaItem.querySelector('.btn-aprovar');
            btnAprovar.addEventListener('click', function() {
                const escolaId = this.getAttribute('data-id');
                aprovarEscola(escolaId);
            });
            
            // Configurar botão de excluir (apenas para admin chefe)
            if (isAdminChefe) {
                const btnExcluir = escolaItem.querySelector('.btn-excluir-escola');
                btnExcluir.addEventListener('click', function() {
                    const escolaId = this.getAttribute('data-id');
                    confirmarExcluirEscola(escolaId);
                });
            }
        });
    } else {
        escolasPendentesContainer.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-check-circle"></i>
                <h3>Nenhuma escola pendente</h3>
                <p>Todas as escolas foram aprovadas ou não há solicitações pendentes.</p>
            </div>
        `;
    }
}

// Carregar todas as escolas (para admin chefe)
function carregarTodasEscolas() {
    const todasEscolas = document.getElementById('todas-escolas');
    if (!todasEscolas) return;
    
    const adminLogado = JSON.parse(localStorage.getItem('adminLogado'));
    const isAdminChefe = adminLogado && adminLogado.usuario === 'Dornelas';
    
    if (!isAdminChefe) {
        return;
    }
    
    // Obter escolas do localStorage
    const escolas = JSON.parse(localStorage.getItem('escolas')) || [];
    
    // Exibir todas as escolas
    if (escolas.length > 0) {
        todasEscolas.innerHTML = '';
        
        escolas.forEach(escola => {
            const escolaItem = document.createElement('div');
            escolaItem.className = 'escola-item';
            escolaItem.innerHTML = `
                <div class="escola-info-item">
                    <h4>${escola.nomeEscola}</h4>
                    <p><strong>Localização:</strong> ${escola.localizacao}</p>
                    <p><strong>Email:</strong> ${escola.email}</p>
                    <p><strong>Status:</strong> <span class="status-badge ${escola.status}">${escola.status === 'aprovado' ? 'Aprovado' : 'Pendente'}</span></p>
                    <p><strong>Data de Registro:</strong> ${formatarData(escola.dataCadastro)}</p>
                </div>
                <div class="escola-acoes">
                    <button class="btn-secundario btn-chat" data-id="${escola.id}">
                        <i class="fas fa-comments"></i> Chat
                    </button>
                    ${escola.status === 'pendente' ? `
                        <button class="btn-primario btn-aprovar" data-id="${escola.id}">
                            <i class="fas fa-check"></i> Aceitar Escola
                        </button>
                    ` : ''}
                    <button class="btn-danger btn-excluir-escola" data-id="${escola.id}">
                        <i class="fas fa-trash"></i> Excluir
                    </button>
                </div>
            `;
            todasEscolas.appendChild(escolaItem);
            
            // Configurar botões
            const btnChat = escolaItem.querySelector('.btn-chat');
            btnChat.addEventListener('click', function() {
                const escolaId = this.getAttribute('data-id');
                abrirChatEscola(escolaId);
            });
            
            if (escola.status === 'pendente') {
                const btnAprovar = escolaItem.querySelector('.btn-aprovar');
                btnAprovar.addEventListener('click', function() {
                    const escolaId = this.getAttribute('data-id');
                    aprovarEscola(escolaId);
                });
            }
            
            const btnExcluir = escolaItem.querySelector('.btn-excluir-escola');
            btnExcluir.addEventListener('click', function() {
                const escolaId = this.getAttribute('data-id');
                confirmarExcluirEscola(escolaId);
            });
        });
    } else {
        todasEscolas.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-school"></i>
                <h3>Nenhuma escola encontrada</h3>
                <p>Não há escolas cadastradas no sistema.</p>
            </div>
        `;
    }
}

// Confirmar exclusão de escola
function confirmarExcluirEscola(escolaId) {
    const escolas = JSON.parse(localStorage.getItem('escolas')) || [];
    const escola = escolas.find(e => e.id === escolaId);
    
    if (!escola) return;
    
    const statusText = escola.status === 'aprovado' ? 'aprovada' : 'pendente';
    
    if (confirm(`Tem certeza que deseja excluir a escola "${escola.nomeEscola}" (${statusText})? Esta ação não pode ser desfeita e removerá todos os dados relacionados.`)) {
        excluirEscola(escolaId);
    }
}

// Excluir escola
function excluirEscola(escolaId) {
    const escolas = JSON.parse(localStorage.getItem('escolas')) || [];
    const escolasAtualizadas = escolas.filter(escola => escola.id !== escolaId);
    
    // Também excluir alunos e professores da escola
    const alunos = JSON.parse(localStorage.getItem('alunos')) || [];
    const alunosAtualizados = alunos.filter(aluno => aluno.escolaId !== escolaId);
    
    const professores = JSON.parse(localStorage.getItem('professores')) || [];
    const professoresAtualizados = professores.filter(professor => professor.escolaId !== escolaId);
    
    // Excluir turmas da escola
    const turmas = JSON.parse(localStorage.getItem('turmas')) || [];
    const turmasAtualizadas = turmas.filter(turma => turma.escolaId !== escolaId);
    
    // Excluir materiais da escola
    const materiais = JSON.parse(localStorage.getItem('materiais')) || [];
    const materiaisAtualizados = materiais.filter(material => material.escolaId !== escolaId);
    
    // Excluir pesquisas da escola
    const pesquisas = JSON.parse(localStorage.getItem('pesquisas')) || [];
    const pesquisasAtualizadas = pesquisas.filter(pesquisa => pesquisa.escolaId !== escolaId);
    
    // Salvar no localStorage
    localStorage.setItem('escolas', JSON.stringify(escolasAtualizadas));
    localStorage.setItem('alunos', JSON.stringify(alunosAtualizados));
    localStorage.setItem('professores', JSON.stringify(professoresAtualizados));
    localStorage.setItem('turmas', JSON.stringify(turmasAtualizadas));
    localStorage.setItem('materiais', JSON.stringify(materiaisAtualizados));
    localStorage.setItem('pesquisas', JSON.stringify(pesquisasAtualizadas));
    
    // Recarregar dados
    carregarEscolasPendentes();
    carregarTodasEscolas();
    atualizarContadores();
    
    mostrarNotificacao('Escola excluída com sucesso!', 'success');
}

// Carregar lista de administradores (apenas para admin chefe)
function carregarListaAdmins() {
    const adminsContainer = document.getElementById('admins-container');
    if (!adminsContainer) return;
    
    const adminLogado = JSON.parse(localStorage.getItem('adminLogado'));
    const isAdminChefe = adminLogado && adminLogado.usuario === 'Dornelas';
    
    if (!isAdminChefe) {
        adminsContainer.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-lock"></i>
                <h3>Acesso Restrito</h3>
                <p>Apenas o Admin Chefe pode gerenciar outros administradores.</p>
            </div>
        `;
        return;
    }
    
    // Obter admins do localStorage
    const admins = JSON.parse(localStorage.getItem('admins')) || [];
    
    // Exibir admins
    if (admins.length > 0) {
        adminsContainer.innerHTML = '';
        
        admins.forEach(admin => {
            const isChefe = admin.usuario === 'Dornelas';
            const adminItem = document.createElement('div');
            adminItem.className = 'admin-item';
            adminItem.innerHTML = `
                <div class="admin-info">
                    <h4>${admin.usuario} ${isChefe ? '<span class="admin-badge chefe">Chefe</span>' : '<span class="admin-badge normal">Admin</span>'}</h4>
                    <p><strong>Email:</strong> ${admin.email}</p>
                    <p><strong>Data de Criação:</strong> ${formatarData(admin.dataCriacao)}</p>
                </div>
                <div class="admin-acoes">
                    ${!isChefe ? `
                        <button class="btn-danger btn-excluir-admin" data-usuario="${admin.usuario}">
                            <i class="fas fa-trash"></i> Excluir
                        </button>
                    ` : ''}
                </div>
            `;
            adminsContainer.appendChild(adminItem);
            
            // Configurar botão de excluir (exceto para o próprio chefe)
            if (!isChefe) {
                const btnExcluir = adminItem.querySelector('.btn-excluir-admin');
                btnExcluir.addEventListener('click', function() {
                    const usuario = this.getAttribute('data-usuario');
                    confirmarExcluirAdmin(usuario);
                });
            }
        });
    } else {
        adminsContainer.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-users"></i>
                <h3>Nenhum administrador encontrado</h3>
                <p>Não há administradores cadastrados no sistema.</p>
            </div>
        `;
    }
}

// Confirmar exclusão de admin
function confirmarExcluirAdmin(usuario) {
    if (confirm(`Tem certeza que deseja excluir o administrador "${usuario}"? Esta ação não pode ser desfeita.`)) {
        excluirAdmin(usuario);
    }
}

// Excluir admin
function excluirAdmin(usuario) {
    const admins = JSON.parse(localStorage.getItem('admins')) || [];
    const adminsAtualizados = admins.filter(admin => admin.usuario !== usuario);
    
    localStorage.setItem('admins', JSON.stringify(adminsAtualizados));
    
    // Recarregar dados
    carregarListaAdmins();
    atualizarContadores();
    
    mostrarNotificacao(`Administrador "${usuario}" excluído com sucesso!`, 'success');
}

// Abrir chat com escola
function abrirChat(escolaId) {
    // Redirecionar para a página de chat com o ID da escola
    window.location.href = `chat.html?escola=${escolaId}`;
}

// Aprovar escola
function aprovarEscola(escolaId) {
    const escolas = JSON.parse(localStorage.getItem('escolas')) || [];
    const escolaIndex = escolas.findIndex(escola => escola.id === escolaId);
    
    if (escolaIndex === -1) return;
    
    // Atualizar status da escola
    escolas[escolaIndex].status = 'aprovado';
    escolas[escolaIndex].dataAprovacao = new Date().toISOString();
    
    localStorage.setItem('escolas', JSON.stringify(escolas));
    
    // Recarregar dados
    carregarEscolasPendentes();
    carregarTodasEscolas();
    atualizarContadores();
    
    mostrarNotificacao('Escola aprovada com sucesso!', 'success');
}

// Adicionar mensagem de sistema no chat
function adicionarMensagemSistema(escolaId, mensagem) {
    // Obter chats do localStorage
    const chats = JSON.parse(localStorage.getItem('chats')) || {};
    
    // Verificar se já existe chat para esta escola
    if (!chats[escolaId]) {
        chats[escolaId] = [];
    }
    
    // Adicionar mensagem de sistema
    chats[escolaId].push({
        id: gerarId(),
        tipo: 'sistema',
        mensagem: mensagem,
        data: new Date().toISOString()
    });
    
    // Salvar no localStorage
    localStorage.setItem('chats', JSON.stringify(chats));
}

// Criar novo administrador (apenas para admin chefe)
function criarNovoAdmin() {
    const email = document.getElementById('novo-admin-email').value.trim();
    
    if (!email) {
        mostrarNotificacao('Por favor, insira o email do novo administrador.', 'error');
        return;
    }
    
    // Verificar se o email já existe
    const admins = JSON.parse(localStorage.getItem('admins')) || [];
    const adminExistente = admins.find(admin => admin.email === email);
    
    if (adminExistente) {
        mostrarNotificacao('Este email já está em uso.', 'error');
        return;
    }
    
    // Gerar nome de usuário baseado no email
    const usuario = email.split('@')[0];
    
    // Criar novo admin
    const novoAdmin = {
        usuario: usuario,
        email: email,
        senha: 'admin123', // Senha padrão
        dataCriacao: new Date().toISOString()
    };
    
    admins.push(novoAdmin);
    localStorage.setItem('admins', JSON.stringify(admins));
    
    // Limpar campo
    document.getElementById('novo-admin-email').value = '';
    
    // Atualizar contadores
    atualizarContadores();
    
    mostrarNotificacao(`Administrador "${usuario}" criado com sucesso! Senha padrão: admin123`, 'success');
}

// Criar pesquisa global
function criarPesquisaGlobal() {
    const titulo = document.getElementById('titulo-pesquisa').value.trim();
    const descricao = document.getElementById('descricao-pesquisa').value.trim();
    const tipo = document.getElementById('tipo-pergunta').value;
    
    if (!titulo || !tipo) {
        mostrarNotificacao('Por favor, preencha todos os campos obrigatórios.', 'error');
        return;
    }
    
    let opcoes = [];
    if (tipo === 'objetiva') {
        const opcoesInputs = document.querySelectorAll('#opcoes-lista input');
        opcoes = Array.from(opcoesInputs).map(input => input.value.trim()).filter(opcao => opcao);
        
        if (opcoes.length < 2) {
            mostrarNotificacao('Adicione pelo menos 2 opções para pesquisas objetivas.', 'error');
            return;
        }
    }
    
    // Obter admin logado
    const adminLogado = JSON.parse(localStorage.getItem('adminLogado'));
    if (!adminLogado) return;
    
    // Criar pesquisa
    const pesquisas = JSON.parse(localStorage.getItem('pesquisas')) || [];
    const novaPesquisa = {
        id: gerarId(),
        titulo: titulo,
        descricao: descricao,
        tipo: tipo,
        opcoes: opcoes,
        adminId: adminLogado.usuario,
        tipoPesquisa: 'global',
        dataCriacao: new Date().toISOString(),
        respostas: []
    };
    
    pesquisas.push(novaPesquisa);
    localStorage.setItem('pesquisas', JSON.stringify(pesquisas));
    
    // Limpar formulário
    document.getElementById('form-pesquisa-global').reset();
    document.getElementById('opcoes-container').style.display = 'none';
    
    mostrarNotificacao('Pesquisa global criada com sucesso!', 'success');
}

// Formatar data
function formatarData(dataString) {
    const data = new Date(dataString);
    return data.toLocaleDateString('pt-BR');
}