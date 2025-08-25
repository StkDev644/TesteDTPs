// JavaScript específico para a página de configurações

document.addEventListener('DOMContentLoaded', function() {
    // Verificar login
    if (!verificarLogin()) return;
    
    // Carregar dados da escola
    const escolaLogada = JSON.parse(localStorage.getItem('escolaLogada'));
    if (!escolaLogada) return;
    
    // Exibir nome da escola
    const escolaNomeElement = document.getElementById('escola-nome');
    if (escolaNomeElement) {
        escolaNomeElement.textContent = escolaLogada.nome;
    }
    
    // Configurar abas
    configurarAbas();
    
    // Carregar dados iniciais
    carregarDadosEscola();
    carregarConexoes();
    carregarConfiguracoes();
    
    // Configurar formulários
    configurarFormularios();
});

// Configurar sistema de abas
function configurarAbas() {
    const tabs = document.querySelectorAll('.config-tab');
    const contents = document.querySelectorAll('.config-content');
    
    tabs.forEach(tab => {
        tab.addEventListener('click', function() {
            const targetTab = this.dataset.tab;
            
            // Remover classe active de todas as abas e conteúdos
            tabs.forEach(t => t.classList.remove('active'));
            contents.forEach(c => c.classList.remove('active'));
            
            // Adicionar classe active à aba clicada e conteúdo correspondente
            this.classList.add('active');
            document.getElementById(targetTab).classList.add('active');
        });
    });
}

// Carregar dados da escola
function carregarDadosEscola() {
    const escolaLogada = JSON.parse(localStorage.getItem('escolaLogada'));
    if (!escolaLogada) return;
    
    // Obter dados completos da escola do localStorage
    const escolas = JSON.parse(localStorage.getItem('escolas')) || [];
    const escola = escolas.find(e => e.id === escolaLogada.id);
    
    if (escola) {
        // Preencher formulário de perfil
        document.getElementById('escola-nome-config').value = escola.nomeEscola || '';
        document.getElementById('escola-localizacao-config').value = escola.localizacao || '';
        document.getElementById('escola-email-config').value = escola.email || '';
        document.getElementById('escola-telefone').value = escola.telefone || '';
        document.getElementById('escola-descricao').value = escola.descricao || '';
    }
}

// Carregar histórico de conexões
function carregarConexoes() {
    const escolaLogada = JSON.parse(localStorage.getItem('escolaLogada'));
    if (!escolaLogada) return;
    
    // Obter conexões do localStorage
    const conexoes = JSON.parse(localStorage.getItem('conexoes')) || [];
    const conexoesEscola = conexoes.filter(c => c.escolaId === escolaLogada.id);
    
    const listaConexoes = document.getElementById('lista-conexoes');
    
    if (conexoesEscola.length > 0) {
        // Ordenar por data (mais recentes primeiro)
        conexoesEscola.sort((a, b) => new Date(b.data) - new Date(a.data));
        
        listaConexoes.innerHTML = '';
        
        conexoesEscola.slice(0, 10).forEach(conexao => {
            const conexaoItem = document.createElement('div');
            conexaoItem.className = 'conexao-item';
            
            let statusClass = 'status-offline';
            let statusText = 'Offline';
            
            // Determinar status baseado na data
            const agora = new Date();
            const dataConexao = new Date(conexao.data);
            const diffMinutos = Math.floor((agora - dataConexao) / (1000 * 60));
            
            if (diffMinutos < 5) {
                statusClass = 'status-online';
                statusText = 'Online';
            } else if (diffMinutos < 60) {
                statusClass = 'status-recente';
                statusText = 'Recente';
            }
            
            conexaoItem.innerHTML = `
                <div class="conexao-info">
                    <h4>
                        <span class="status-indicator ${statusClass}"></span>
                        ${conexao.usuario || 'Usuário'}
                    </h4>
                    <p>${conexao.localizacao || 'Localização não disponível'}</p>
                </div>
                <div class="conexao-data">
                    <div>${formatarData(conexao.data)}</div>
                    <small>${statusText}</small>
                </div>
            `;
            
            listaConexoes.appendChild(conexaoItem);
        });
    } else {
        listaConexoes.innerHTML = '<p class="empty-state">Nenhuma conexão registrada ainda.</p>';
    }
}

// Carregar configurações salvas
function carregarConfiguracoes() {
    const escolaLogada = JSON.parse(localStorage.getItem('escolaLogada'));
    if (!escolaLogada) return;
    
    // Obter configurações do localStorage
    const configuracoes = JSON.parse(localStorage.getItem('configuracoes')) || {};
    const configEscola = configuracoes[escolaLogada.id] || {};
    
    // Aplicar configurações aos checkboxes
    document.getElementById('login-duplo-fator').checked = configEscola.loginDuploFator || false;
    document.getElementById('notificacoes-login').checked = configEscola.notificacoesLogin || false;
    document.getElementById('sessao-automatica').checked = configEscola.sessaoAutomatica || false;
}

// Configurar formulários
function configurarFormularios() {
    // Formulário de perfil da escola
    const formPerfil = document.getElementById('form-perfil-escola');
    if (formPerfil) {
        formPerfil.addEventListener('submit', function(e) {
            e.preventDefault();
            salvarPerfilEscola();
        });
    }
    
    // Formulário de alterar senha
    const formSenha = document.getElementById('form-alterar-senha');
    if (formSenha) {
        formSenha.addEventListener('submit', function(e) {
            e.preventDefault();
            alterarSenha();
        });
    }
    
    // Formulário de segurança
    const formSeguranca = document.getElementById('form-seguranca');
    if (formSeguranca) {
        formSeguranca.addEventListener('submit', function(e) {
            e.preventDefault();
            salvarConfiguracoesSeguranca();
        });
    }
    
    // Botão de limpar dados
    const btnLimparDados = document.getElementById('btn-limpar-dados');
    if (btnLimparDados) {
        btnLimparDados.addEventListener('click', function() {
            if (confirm('Tem certeza que deseja limpar todos os dados? Esta ação não pode ser desfeita.')) {
                limparDadosEscola();
            }
        });
    }
    
    // Botão de excluir conta
    const btnExcluirConta = document.getElementById('btn-excluir-conta');
    if (btnExcluirConta) {
        btnExcluirConta.addEventListener('click', function() {
            if (confirm('Tem certeza que deseja excluir sua conta da escola? Esta ação irá remover permanentemente sua conta e todos os dados associados. Esta operação não pode ser desfeita.')) {
                if (confirm('Esta é sua confirmação final. Sua conta será excluída permanentemente. Continuar?')) {
                    excluirContaEscola();
                }
            }
        });
    }
    
    // Botões de salvar campos extras
    const botoesSalvarCampos = document.querySelectorAll('.dados-extras .btn-primario');
    botoesSalvarCampos.forEach(botao => {
        botao.addEventListener('click', function() {
            salvarCamposExtras(this.closest('.config-section'));
        });
    });
}

// Salvar perfil da escola
function salvarPerfilEscola() {
    const escolaLogada = JSON.parse(localStorage.getItem('escolaLogada'));
    if (!escolaLogada) return;
    
    const nome = document.getElementById('escola-nome-config').value.trim();
    const localizacao = document.getElementById('escola-localizacao-config').value.trim();
    const email = document.getElementById('escola-email-config').value.trim();
    const telefone = document.getElementById('escola-telefone').value.trim();
    const descricao = document.getElementById('escola-descricao').value.trim();
    
    if (!nome || !localizacao || !email) {
        alert('Por favor, preencha todos os campos obrigatórios.');
        return;
    }
    
    // Validar email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        alert('Por favor, insira um email válido.');
        return;
    }
    
    // Atualizar dados no localStorage
    const escolas = JSON.parse(localStorage.getItem('escolas')) || [];
    const escolaIndex = escolas.findIndex(e => e.id === escolaLogada.id);
    
    if (escolaIndex !== -1) {
        escolas[escolaIndex].nomeEscola = nome;
        escolas[escolaIndex].localizacao = localizacao;
        escolas[escolaIndex].email = email;
        escolas[escolaIndex].telefone = telefone;
        escolas[escolaIndex].descricao = descricao;
        
        localStorage.setItem('escolas', JSON.stringify(escolas));
        
        // Atualizar dados da escola logada
        localStorage.setItem('escolaLogada', JSON.stringify({
            ...escolaLogada,
            nome: nome,
            localizacao: localizacao,
            email: email
        }));
        
        // Atualizar nome na sidebar
        const escolaNomeElement = document.getElementById('escola-nome');
        if (escolaNomeElement) {
            escolaNomeElement.textContent = nome;
        }
        
        mostrarNotificacao('Perfil atualizado com sucesso!', 'success');
    }
}

// Alterar senha
function alterarSenha() {
    const escolaLogada = JSON.parse(localStorage.getItem('escolaLogada'));
    if (!escolaLogada) return;
    
    const senhaAtual = document.getElementById('senha-atual').value;
    const novaSenha = document.getElementById('nova-senha').value;
    const confirmarSenha = document.getElementById('confirmar-senha').value;
    
    if (!senhaAtual || !novaSenha || !confirmarSenha) {
        alert('Por favor, preencha todos os campos.');
        return;
    }
    
    if (novaSenha !== confirmarSenha) {
        alert('As senhas não coincidem.');
        return;
    }
    
    // Validar nova senha
    if (novaSenha.length < 6 || !/[A-Z]/.test(novaSenha) || !/[a-z]/.test(novaSenha)) {
        alert('A nova senha deve ter pelo menos 6 caracteres, com letra maiúscula e minúscula.');
        return;
    }
    
    // Verificar senha atual
    const escolas = JSON.parse(localStorage.getItem('escolas')) || [];
    const escola = escolas.find(e => e.id === escolaLogada.id);
    
    if (!escola || escola.senha !== senhaAtual) {
        alert('Senha atual incorreta.');
        return;
    }
    
    // Atualizar senha
    const escolaIndex = escolas.findIndex(e => e.id === escolaLogada.id);
    if (escolaIndex !== -1) {
        escolas[escolaIndex].senha = novaSenha;
        localStorage.setItem('escolas', JSON.stringify(escolas));
        
        // Limpar formulário
        document.getElementById('form-alterar-senha').reset();
        
        mostrarNotificacao('Senha alterada com sucesso!', 'success');
    }
}

// Salvar configurações de segurança
function salvarConfiguracoesSeguranca() {
    const escolaLogada = JSON.parse(localStorage.getItem('escolaLogada'));
    if (!escolaLogada) return;
    
    const loginDuploFator = document.getElementById('login-duplo-fator').checked;
    const notificacoesLogin = document.getElementById('notificacoes-login').checked;
    const sessaoAutomatica = document.getElementById('sessao-automatica').checked;
    
    // Salvar configurações no localStorage
    const configuracoes = JSON.parse(localStorage.getItem('configuracoes')) || {};
    configuracoes[escolaLogada.id] = {
        loginDuploFator: loginDuploFator,
        notificacoesLogin: notificacoesLogin,
        sessaoAutomatica: sessaoAutomatica
    };
    
    localStorage.setItem('configuracoes', JSON.stringify(configuracoes));
    
    mostrarNotificacao('Configurações salvas com sucesso!', 'success');
}

// Salvar campos extras
function salvarCamposExtras(section) {
    const escolaLogada = JSON.parse(localStorage.getItem('escolaLogada'));
    if (!escolaLogada) return;
    
    const tipoUsuario = section.querySelector('h3').textContent.includes('Alunos') ? 'alunos' : 'professores';
    const campos = {};
    
    // Coletar todos os campos da seção
    const inputs = section.querySelectorAll('input');
    inputs.forEach(input => {
        if (input.value.trim()) {
            campos[input.id] = input.value.trim();
        }
    });
    
    // Salvar campos extras no localStorage
    const camposExtras = JSON.parse(localStorage.getItem('camposExtras')) || {};
    if (!camposExtras[escolaLogada.id]) {
        camposExtras[escolaLogada.id] = {};
    }
    camposExtras[escolaLogada.id][tipoUsuario] = campos;
    
    localStorage.setItem('camposExtras', JSON.stringify(camposExtras));
    
    mostrarNotificacao(`Campos extras para ${tipoUsuario} salvos com sucesso!`, 'success');
}

// Limpar dados da escola
function limparDadosEscola() {
    const escolaLogada = JSON.parse(localStorage.getItem('escolaLogada'));
    if (!escolaLogada) return;
    
    // Remover dados relacionados à escola
    const dadosParaLimpar = ['alunos', 'professores', 'turmas', 'pesquisas', 'materiais', 'chats'];
    
    dadosParaLimpar.forEach(tipo => {
        const dados = JSON.parse(localStorage.getItem(tipo)) || [];
        const dadosFiltrados = dados.filter(item => item.escolaId !== escolaLogada.id);
        localStorage.setItem(tipo, JSON.stringify(dadosFiltrados));
    });
    
    // Remover configurações e campos extras
    const configuracoes = JSON.parse(localStorage.getItem('configuracoes')) || {};
    delete configuracoes[escolaLogada.id];
    localStorage.setItem('configuracoes', JSON.stringify(configuracoes));
    
    const camposExtras = JSON.parse(localStorage.getItem('camposExtras')) || {};
    delete camposExtras[escolaLogada.id];
    localStorage.setItem('camposExtras', JSON.stringify(camposExtras));
    
    // Remover conexões
    const conexoes = JSON.parse(localStorage.getItem('conexoes')) || [];
    const conexoesFiltradas = conexoes.filter(c => c.escolaId !== escolaLogada.id);
    localStorage.setItem('conexoes', JSON.stringify(conexoesFiltradas));
    
    mostrarNotificacao('Todos os dados foram limpos com sucesso!', 'success');
    
    // Recarregar página após um breve delay
    setTimeout(() => {
        window.location.reload();
    }, 1500);
}

// Registrar nova conexão
function registrarConexao(usuario, localizacao = null) {
    const escolaLogada = JSON.parse(localStorage.getItem('escolaLogada'));
    if (!escolaLogada) return;
    
    const conexao = {
        id: gerarId(),
        escolaId: escolaLogada.id,
        usuario: usuario,
        localizacao: localizacao || 'Localização não disponível',
        data: new Date().toISOString()
    };
    
    const conexoes = JSON.parse(localStorage.getItem('conexoes')) || [];
    conexoes.push(conexao);
    
    // Manter apenas as últimas 100 conexões
    if (conexoes.length > 100) {
        conexoes.splice(0, conexoes.length - 100);
    }
    
    localStorage.setItem('conexoes', JSON.stringify(conexoes));
}

// Função para obter localização (simulada)
function obterLocalizacao() {
    return new Promise((resolve) => {
        // Simular obtenção de localização
        setTimeout(() => {
            const localizacoes = [
                'São Paulo, SP',
                'Rio de Janeiro, RJ',
                'Belo Horizonte, MG',
                'Salvador, BA',
                'Brasília, DF',
                'Fortaleza, CE',
                'Recife, PE',
                'Porto Alegre, RS',
                'Curitiba, PR',
                'Goiânia, GO'
            ];
            
            const localizacaoAleatoria = localizacoes[Math.floor(Math.random() * localizacoes.length)];
            resolve(localizacaoAleatoria);
        }, 1000);
    });
}

// Excluir conta da escola
function excluirContaEscola() {
    const escolaLogada = JSON.parse(localStorage.getItem('escolaLogada'));
    if (!escolaLogada) return;
    
    // Remover escola do localStorage
    const escolas = JSON.parse(localStorage.getItem('escolas')) || [];
    const escolasAtualizadas = escolas.filter(escola => escola.id !== escolaLogada.id);
    localStorage.setItem('escolas', JSON.stringify(escolasAtualizadas));
    
    // Remover dados relacionados à escola
    const dadosParaRemover = ['alunos', 'professores', 'turmas', 'pesquisas', 'materiais', 'chats'];
    
    dadosParaRemover.forEach(tipo => {
        const dados = JSON.parse(localStorage.getItem(tipo)) || [];
        const dadosFiltrados = dados.filter(item => item.escolaId !== escolaLogada.id);
        localStorage.setItem(tipo, JSON.stringify(dadosFiltrados));
    });
    
    // Remover configurações e campos extras
    const configuracoes = JSON.parse(localStorage.getItem('configuracoes')) || {};
    delete configuracoes[escolaLogada.id];
    localStorage.setItem('configuracoes', JSON.stringify(configuracoes));
    
    const camposExtras = JSON.parse(localStorage.getItem('camposExtras')) || {};
    delete camposExtras[escolaLogada.id];
    localStorage.setItem('camposExtras', JSON.stringify(camposExtras));
    
    // Remover conexões
    const conexoes = JSON.parse(localStorage.getItem('conexoes')) || [];
    const conexoesFiltradas = conexoes.filter(c => c.escolaId !== escolaLogada.id);
    localStorage.setItem('conexoes', JSON.stringify(conexoesFiltradas));
    
    // Remover dados de login da escola
    localStorage.removeItem('escolaLogada');
    
    mostrarNotificacao('Conta excluída com sucesso!', 'success');
    
    // Redirecionar para a página de login após um breve delay
    setTimeout(() => {
        window.location.href = '../login.html';
    }, 1500);
}

// Exportar função para uso em outras páginas
window.registrarConexao = registrarConexao;
window.obterLocalizacao = obterLocalizacao;
