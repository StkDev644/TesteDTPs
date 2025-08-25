// Funções comuns para todos os dashboards

// Verificar se o usuário está logado e redirecionar se necessário
function verificarLogin() {
    // Verificar qual tipo de usuário está acessando
    const escolaLogada = localStorage.getItem('escolaLogada');
    const adminLogado = localStorage.getItem('adminLogado');
    const alunoLogado = localStorage.getItem('alunoLogado');
    const professorLogado = localStorage.getItem('professorLogado');
    
    // Obter o caminho atual
    const path = window.location.pathname;
    
    // Verificar se está na área correta
    if (path.includes('/escola/') && !escolaLogada) {
        // Não está logado como escola, redireciona para login
        window.location.href = '../login.html';
        return false;
    } else if (path.includes('/admin/') && !adminLogado) {
        // Não está logado como admin, redireciona para login
        window.location.href = '../login.html';
        return false;
    } else if (path.includes('/aluno/') && !alunoLogado) {
        // Não está logado como aluno, redireciona para login
        window.location.href = '../login.html';
        return false;
    } else if (path.includes('/professor/') && !professorLogado) {
        // Não está logado como professor, redireciona para login
        window.location.href = '../login.html';
        return false;
    }
    
    return true;
}

// Configurar o botão de logout
function configurarLogout() {
    const btnLogout = document.getElementById('btn-logout');
    if (btnLogout) {
        btnLogout.addEventListener('click', function() {
            // Verificar qual tipo de usuário está logado e limpar o storage correspondente
            if (localStorage.getItem('escolaLogada')) {
                localStorage.removeItem('escolaLogada');
            } else if (localStorage.getItem('adminLogado')) {
                localStorage.removeItem('adminLogado');
            } else if (localStorage.getItem('alunoLogado')) {
                localStorage.removeItem('alunoLogado');
            } else if (localStorage.getItem('professorLogado')) {
                localStorage.removeItem('professorLogado');
            }
            
            // Redirecionar para a página de login
            window.location.href = '../login.html';
        });
    }
}

// Formatar data para exibição
function formatarData(dataString) {
    const data = new Date(dataString);
    return data.toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// Gerar ID único
function gerarId() {
    return Date.now().toString() + Math.random().toString(36).substr(2, 9);
}

// Inicializar o dashboard
document.addEventListener('DOMContentLoaded', function() {
    // Verificar login
    if (!verificarLogin()) return;
    
    // Configurar logout
    configurarLogout();
    
    // Adicionar estilos para notificações se não existirem
    if (!document.querySelector('#notification-styles')) {
        const style = document.createElement('style');
        style.id = 'notification-styles';
        style.textContent = `
            .notification-container {
                position: fixed;
                top: 20px;
                right: 20px;
                z-index: 10000;
                max-width: 400px;
            }
            
            .notification {
                display: flex;
                align-items: center;
                background: #fff;
                border-radius: 8px;
                box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
                margin-bottom: 10px;
                padding: 15px;
                animation: slideIn 0.3s ease-out;
                border-left: 4px solid #3498db;
            }
            
            .notification.success {
                border-left-color: #2ecc71;
            }
            
            .notification.error {
                border-left-color: #e74c3c;
            }
            
            .notification.warning {
                border-left-color: #f39c12;
            }
            
            .notification-icon {
                margin-right: 12px;
                font-size: 1.2rem;
            }
            
            .notification.success .notification-icon {
                color: #2ecc71;
            }
            
            .notification.error .notification-icon {
                color: #e74c3c;
            }
            
            .notification.warning .notification-icon {
                color: #f39c12;
            }
            
            .notification-content {
                flex: 1;
            }
            
            .notification-message {
                font-size: 0.9rem;
                color: #333;
                line-height: 1.4;
            }
            
            .notification-close {
                background: none;
                border: none;
                color: #999;
                cursor: pointer;
                padding: 5px;
                margin-left: 10px;
                font-size: 1rem;
            }
            
            .notification-close:hover {
                color: #666;
            }
            
            @keyframes slideIn {
                from {
                    transform: translateX(100%);
                    opacity: 0;
                }
                to {
                    transform: translateX(0);
                    opacity: 1;
                }
            }
            
            @keyframes fadeOut {
                from {
                    transform: translateX(0);
                    opacity: 1;
                }
                to {
                    transform: translateX(100%);
                    opacity: 0;
                }
            }
        `;
        document.head.appendChild(style);
    }
});

// Sistema de Notificações
function mostrarNotificacao(mensagem, tipo = 'info', duracao = 5000) {
    // Criar container de notificações se não existir
    let container = document.querySelector('.notification-container');
    if (!container) {
        container = document.createElement('div');
        container.className = 'notification-container';
        document.body.appendChild(container);
    }
    
    // Criar notificação
    const notification = document.createElement('div');
    notification.className = `notification ${tipo}`;
    
    // Definir ícone baseado no tipo
    let icone = 'info-circle';
    if (tipo === 'success') icone = 'check-circle';
    if (tipo === 'error') icone = 'times-circle';
    if (tipo === 'warning') icone = 'exclamation-triangle';
    
    // Estrutura da notificação
    notification.innerHTML = `
        <div class="notification-icon">
            <i class="fas fa-${icone}"></i>
        </div>
        <div class="notification-content">
            <div class="notification-message">${mensagem}</div>
        </div>
        <button class="notification-close">
            <i class="fas fa-times"></i>
        </button>
    `;
    
    // Adicionar ao container
    container.appendChild(notification);
    
    // Configurar botão de fechar
    const closeBtn = notification.querySelector('.notification-close');
    closeBtn.addEventListener('click', () => {
        notification.style.animation = 'fadeOut 0.3s forwards';
        setTimeout(() => {
            if (notification.parentNode === container) {
                container.removeChild(notification);
            }
        }, 300);
    });
    
    // Auto-fechar após a duração especificada
    setTimeout(() => {
        if (notification.parentNode === container) {
            notification.style.animation = 'fadeOut 0.3s forwards';
            setTimeout(() => {
                if (notification.parentNode === container) {
                    container.removeChild(notification);
                }
            }, 300);
        }
    }, duracao);
    
    return notification;
}

// Substituir a função alert padrão
window.alertOriginal = window.alert;
window.alert = function(mensagem) {
    mostrarNotificacao(mensagem, 'info');
};