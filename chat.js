// JavaScript para o sistema de chat

document.addEventListener('DOMContentLoaded', function() {
    // Verificar login
    if (!verificarLogin()) return;
    
    // Obter ID da escola da URL ou do localStorage
    const urlParams = new URLSearchParams(window.location.search);
    let escolaId = urlParams.get('escola');
    
    // Se não tiver na URL, tenta pegar do localStorage
    if (!escolaId) {
        const escolaLogada = localStorage.getItem('escolaLogada');
        const alunoLogado = localStorage.getItem('alunoLogado');
        const professorLogado = localStorage.getItem('professorLogado');
        
        if (escolaLogada) {
            escolaId = JSON.parse(escolaLogada).id;
        } else if (alunoLogado) {
            escolaId = JSON.parse(alunoLogado).escolaId;
        } else if (professorLogado) {
            escolaId = JSON.parse(professorLogado).escolaId;
        }
    }
    
    if (!escolaId) {
        mostrarNotificacao('ID da escola não especificado.', 'error');
        window.history.back();
        return;
    }
    
    // Carregar dados da escola
    const escolas = JSON.parse(localStorage.getItem('escolas')) || [];
    const escola = escolas.find(e => String(e.id) === String(escolaId));
    
    if (!escola) {
        alert('Escola não encontrada.');
        window.history.back();
        return;
    }
    
    // Tornar o ID da escola disponível globalmente para o sistema de notificação
    window.CHAT_ESCOLA_ID = String(escolaId);
    
    // Exibir nome da escola
    const escolaNomeElement = document.getElementById('escola-nome');
    if (escolaNomeElement) {
        escolaNomeElement.textContent = escola.nomeEscola || escola.nome;
    }
    
    // Exibir status da escola
    const escolaStatusElement = document.getElementById('escola-status');
    if (escolaStatusElement) {
        escolaStatusElement.textContent = escola.status === 'aprovado' ? 'Aprovada' : 'Pendente de Aprovação';
        escolaStatusElement.className = escola.status === 'aprovado' ? 'status approved' : 'status pending';
    }
    const statusBadge = document.getElementById('status-badge');
    if (statusBadge) {
        statusBadge.textContent = escola.status === 'aprovado' ? 'Aprovada' : 'Pendente de Aprovação';
        statusBadge.classList.remove('approved', 'pending');
        statusBadge.classList.add(escola.status === 'aprovado' ? 'approved' : 'pending');
    }
    const statusIndicator = document.getElementById('status-indicator');
    if (statusIndicator) {
        statusIndicator.textContent = escola.status === 'aprovado' ? 'Aprovado' : 'Pendente';
        statusIndicator.classList.remove('approved', 'pending');
        statusIndicator.classList.add(escola.status === 'aprovado' ? 'approved' : 'pending');
    }
    
    // Verificar se é admin ou escola
    const isAdmin = !!localStorage.getItem('adminLogado');
    const isEscola = !!localStorage.getItem('escolaLogada');
    
    // Verificar permissão de acesso
    if (isEscola) {
        const escolaLogada = JSON.parse(localStorage.getItem('escolaLogada'));
        if (String(escolaLogada.id) !== String(escolaId)) {
            alert('Você não tem permissão para acessar este chat.');
            window.history.back();
            return;
        }
    }
    
    // Carregar mensagens do chat
    carregarMensagens(String(escolaId));
    
    // Configurar formulário de envio de mensagem (compatível com versões antigas)
    const formMensagem = document.getElementById('form-mensagem');
    if (formMensagem) {
        formMensagem.addEventListener('submit', function(e) {
            e.preventDefault();
            enviarMensagem(String(escolaId), isAdmin);
        });
    }
    
    // Configurar botão enviar e Enter no campo de mensagem (markup atual)
    const sendButton = document.getElementById('send-button');
    if (sendButton) {
        sendButton.addEventListener('click', function() {
            enviarMensagem(String(escolaId), isAdmin);
        });
    }
    const mensagemInputEl = document.getElementById('message-input');
    if (mensagemInputEl) {
        mensagemInputEl.addEventListener('keydown', function(e) {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                enviarMensagem(String(escolaId), isAdmin);
            }
        });
    }
    
    // Configurar botão de aprovação (apenas para admin, se existir no layout)
    const btnAprovar = document.getElementById('btn-aprovar');
    if (btnAprovar) {
        if (isAdmin) {
            if (escola.status === 'aprovado') {
                btnAprovar.style.display = 'none';
            } else {
                btnAprovar.addEventListener('click', function() {
                    aprovarEscola(String(escolaId));
                });
            }
        } else {
            btnAprovar.style.display = 'none';
        }
    }
    
    // Atualizar chat a cada 5 segundos
    setInterval(function() {
        carregarMensagens(String(escolaId));
    }, 5000);
});

// Carregar mensagens do chat
function carregarMensagens(escolaId) {
    const chatContainer = document.getElementById('chat-messages');
    if (!chatContainer) return;
    
    // Obter chats do localStorage
    const chats = JSON.parse(localStorage.getItem('chats')) || {};
    
    // Verificar se já existe chat para esta escola
    if (!chats[escolaId]) {
        chats[escolaId] = [];
        
        // Adicionar mensagem de boas-vindas
        chats[escolaId].push({
            id: gerarId(),
            tipo: 'sistema',
            mensagem: 'Bem-vindo ao chat de suporte. Estamos verificando a veracidade das informações da sua escola.',
            data: new Date().toISOString()
        });
        
        // Salvar no localStorage
        localStorage.setItem('chats', JSON.stringify(chats));
    }
    
    // Obter mensagens do chat
    const mensagens = chats[escolaId];
    
    // Verificar se há novas mensagens
    const mensagensAtuais = chatContainer.querySelectorAll('.chat-message').length;
    if (mensagensAtuais === mensagens.length) return;
    
    // Limpar conteúdo atual
    chatContainer.innerHTML = '';
    
    // Exibir mensagens
    mensagens.forEach(mensagem => {
        const mensagemElement = document.createElement('div');
        mensagemElement.className = `chat-message ${mensagem.tipo}`;
        mensagemElement.innerHTML = `
            <div class="message-content">
                <p>${mensagem.mensagem}</p>
                <span class="message-time">${formatarData(mensagem.data)}</span>
            </div>
        `;
        chatContainer.appendChild(mensagemElement);
    });
    
    // Rolar para a última mensagem
    chatContainer.scrollTop = chatContainer.scrollHeight;
}

// Enviar mensagem
function enviarMensagem(escolaId, isAdmin) {
    const mensagemInput = document.getElementById('message-input') || document.getElementById('mensagem-texto');
    if (!mensagemInput) return;
    
    const mensagemTexto = mensagemInput.value.trim();
    if (!mensagemTexto) return;
    
    // Obter chats do localStorage
    const chats = JSON.parse(localStorage.getItem('chats')) || {};
    
    // Verificar se já existe chat para esta escola
    if (!chats[escolaId]) {
        chats[escolaId] = [];
    }
    
    // Adicionar mensagem
    chats[escolaId].push({
        id: gerarId(),
        tipo: isAdmin ? 'admin' : 'escola',
        mensagem: mensagemTexto,
        data: new Date().toISOString()
    });
    
    // Salvar no localStorage
    localStorage.setItem('chats', JSON.stringify(chats));
    
    // Limpar campo de mensagem
    mensagemInput.value = '';
    
    // Recarregar mensagens
    carregarMensagens(escolaId);
}

// Aprovar escola
function aprovarEscola(escolaId) {
    // Obter escolas do localStorage
    const escolas = JSON.parse(localStorage.getItem('escolas')) || [];
    
    // Encontrar a escola pelo ID
    const escolaIndex = escolas.findIndex(escola => String(escola.id) === String(escolaId));
    
    if (escolaIndex !== -1) {
        // Atualizar status da escola para aprovado
        escolas[escolaIndex].status = 'aprovado';
        escolas[escolaIndex].dataAprovacao = new Date().toISOString();
        
        // Salvar no localStorage
        localStorage.setItem('escolas', JSON.stringify(escolas));
        
        // Adicionar mensagem no chat
        const chats = JSON.parse(localStorage.getItem('chats')) || {};
        if (!chats[escolaId]) {
            chats[escolaId] = [];
        }
        
        chats[escolaId].push({
            id: gerarId(),
            tipo: 'sistema',
            mensagem: 'Escola aprovada pelo administrador.',
            data: new Date().toISOString()
        });
        
        localStorage.setItem('chats', JSON.stringify(chats));
        
        // Recarregar mensagens
        carregarMensagens(escolaId);
        
        // Atualizar status na página
        const escolaStatusElement = document.getElementById('escola-status');
        if (escolaStatusElement) {
            escolaStatusElement.textContent = 'Aprovada';
            escolaStatusElement.className = 'status approved';
        }
        const statusBadge = document.getElementById('status-badge');
        if (statusBadge) {
            statusBadge.textContent = 'Aprovada';
            statusBadge.classList.remove('pending');
            statusBadge.classList.add('approved');
        }
        const statusIndicator = document.getElementById('status-indicator');
        if (statusIndicator) {
            statusIndicator.textContent = 'Aprovado';
            statusIndicator.classList.remove('pending');
            statusIndicator.classList.add('approved');
        }
        
        // Esconder botão de aprovação
        const btnAprovar = document.getElementById('btn-aprovar');
        if (btnAprovar) {
            btnAprovar.style.display = 'none';
        }
        
        // Exibir mensagem de sucesso
        alert('Escola aprovada com sucesso!');
    }
}