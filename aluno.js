// JavaScript para o dashboard do aluno

document.addEventListener('DOMContentLoaded', function() {
    // Verificar login
    if (!verificarLoginAluno()) return;
    
    // Carregar dados do aluno
    const alunoLogado = JSON.parse(localStorage.getItem('alunoLogado'));
    if (!alunoLogado) return;
    
    // Exibir nome do aluno
    const alunoNomeElement = document.getElementById('aluno-nome');
    if (alunoNomeElement) {
        alunoNomeElement.textContent = alunoLogado.nome;
    }
    
    // Exibir nome da escola
    carregarNomeEscola(alunoLogado.escolaId);
    
    // Configurar abas
    configurarAbas();
    
    // Carregar pesquisas pendentes
    carregarPesquisasPendentes();
    
    // Carregar materiais recentes
    carregarMateriaisRecentes();
    
    // Configurar modal de resposta
    configurarModalResposta();
    
    // Configurar logout
    configurarLogoutAluno();
    
    // Configurar link do chat de suporte
    configurarLinkChatSuporte();
});

// Verificar login do aluno
function verificarLoginAluno() {
    const alunoLogado = localStorage.getItem('alunoLogado');
    
    if (!alunoLogado) {
        alert('Você precisa estar logado para acessar esta página.');
        window.location.href = '../login.html';
        return false;
    }
    
    return true;
}

// Configurar logout do aluno
function configurarLogoutAluno() {
    const btnLogout = document.getElementById('btn-logout');
    
    if (btnLogout) {
        btnLogout.addEventListener('click', function(e) {
            e.preventDefault();
            
            // Remover dados do aluno logado
            localStorage.removeItem('alunoLogado');
            
            // Redirecionar para a página de login
            window.location.href = '../login.html';
        });
    }
}

// Carregar nome da escola
function carregarNomeEscola(escolaId) {
    const escolaNomeElement = document.getElementById('escola-nome');
    if (!escolaNomeElement) return;
    
    // Obter escolas do localStorage
    const escolas = JSON.parse(localStorage.getItem('escolas')) || [];
    
    // Encontrar a escola pelo ID
    const escola = escolas.find(escola => escola.id === escolaId);
    
    if (escola) {
        escolaNomeElement.textContent = escola.nome;
    } else {
        escolaNomeElement.textContent = 'Escola não encontrada';
    }
}

// Configurar abas
function configurarAbas() {
    const tabButtons = document.querySelectorAll('.tab-button');
    const tabContents = document.querySelectorAll('.tab-content');
    
    tabButtons.forEach(button => {
        button.addEventListener('click', function() {
            // Remover classe active de todos os botões e conteúdos
            tabButtons.forEach(btn => btn.classList.remove('active'));
            tabContents.forEach(content => content.classList.remove('active'));
            
            // Adicionar classe active ao botão clicado
            this.classList.add('active');
            
            // Mostrar conteúdo correspondente
            const tabId = this.getAttribute('data-tab');
            document.getElementById(`${tabId}-tab`).classList.add('active');
        });
    });
}

// Carregar pesquisas pendentes
function carregarPesquisasPendentes() {
    const alunoLogado = JSON.parse(localStorage.getItem('alunoLogado'));
    if (!alunoLogado) return;
    
    const pesquisasContainer = document.getElementById('pesquisas-container');
    if (!pesquisasContainer) return;
    
    // Obter pesquisas do localStorage
    const pesquisas = JSON.parse(localStorage.getItem('pesquisas')) || [];
    
    // Obter respostas do localStorage
    const respostas = JSON.parse(localStorage.getItem('respostas')) || [];
    
    // Filtrar pesquisas relevantes para o aluno (globais, da escola ou da turma)
    const pesquisasRelevantes = pesquisas.filter(pesquisa => {
        // Verificar se é uma pesquisa global
        if (pesquisa.tipo === 'global') return true;
        
        // Verificar se é uma pesquisa da escola do aluno
        if (pesquisa.tipo === 'escola' && pesquisa.escolaId === alunoLogado.escolaId) return true;
        
        // Verificar se é uma pesquisa da turma do aluno
        if (pesquisa.tipo === 'turma' && pesquisa.turmaId === alunoLogado.turmaId) return true;
        
        return false;
    });
    
    // Filtrar pesquisas que o aluno ainda não respondeu
    const pesquisasPendentes = pesquisasRelevantes.filter(pesquisa => {
        return !respostas.some(resposta => 
            resposta.pesquisaId === pesquisa.id && resposta.alunoId === alunoLogado.id
        );
    });
    
    // Exibir pesquisas pendentes
    if (pesquisasPendentes.length > 0) {
        // Limpar conteúdo atual
        pesquisasContainer.innerHTML = '';
        
        // Adicionar cada pesquisa
        pesquisasPendentes.forEach(pesquisa => {
            const pesquisaCard = document.createElement('div');
            pesquisaCard.className = 'pesquisa-card';
            
            // Determinar tipo de badge
            let tipoBadge = '';
            if (pesquisa.tipo === 'global') {
                tipoBadge = '<span class="badge badge-global">Global</span>';
            } else if (pesquisa.tipo === 'escola') {
                tipoBadge = '<span class="badge badge-escola">Escola</span>';
            } else if (pesquisa.tipo === 'turma') {
                tipoBadge = '<span class="badge badge-turma">Turma</span>';
            }
            
            // Obter nome da escola ou turma
            let infoAdicional = '';
            if (pesquisa.tipo === 'escola') {
                const escolas = JSON.parse(localStorage.getItem('escolas')) || [];
                const escola = escolas.find(e => e.id === pesquisa.escolaId);
                if (escola) {
                    infoAdicional = `<p><i class="fas fa-school"></i> ${escola.nome}</p>`;
                }
            } else if (pesquisa.tipo === 'turma') {
                const turmas = JSON.parse(localStorage.getItem('turmas')) || [];
                const turma = turmas.find(t => t.id === pesquisa.turmaId);
                if (turma) {
                    infoAdicional = `<p><i class="fas fa-users"></i> ${turma.nome}</p>`;
                }
            }
            
            pesquisaCard.innerHTML = `
                <div class="pesquisa-header">
                    <h3>
                        ${pesquisa.titulo}
                        ${tipoBadge}
                    </h3>
                </div>
                <div class="pesquisa-info">
                    ${infoAdicional}
                    <p><i class="fas fa-calendar-alt"></i> ${formatarData(pesquisa.dataCriacao)}</p>
                    <p><i class="fas fa-question-circle"></i> ${pesquisa.tipo_resposta === 'objetiva' ? 'Objetiva' : 'Discursiva'}</p>
                </div>
                <div class="pesquisa-descricao">
                    ${pesquisa.descricao}
                </div>
                <button class="btn-responder" data-id="${pesquisa.id}">
                    <i class="fas fa-reply"></i> Responder
                </button>
            `;
            
            pesquisasContainer.appendChild(pesquisaCard);
            
            // Configurar botão de responder
            const btnResponder = pesquisaCard.querySelector('.btn-responder');
            btnResponder.addEventListener('click', function() {
                const pesquisaId = this.getAttribute('data-id');
                abrirModalResposta(pesquisaId);
            });
        });
    } else {
        pesquisasContainer.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-check-circle"></i>
                <h3>Nenhuma pesquisa pendente</h3>
                <p>Você não tem pesquisas pendentes para responder no momento.</p>
            </div>
        `;
    }
}

// Carregar materiais recentes
function carregarMateriaisRecentes() {
    const alunoLogado = JSON.parse(localStorage.getItem('alunoLogado'));
    if (!alunoLogado) return;
    
    const materiaisContainer = document.getElementById('materiais-container');
    if (!materiaisContainer) return;
    
    // Obter materiais do localStorage
    const materiais = JSON.parse(localStorage.getItem('materiais')) || [];
    
    // Filtrar materiais relevantes para o aluno (da escola ou da turma)
    const materiaisRelevantes = materiais.filter(material => {
        // Verificar se é um material da escola do aluno
        if (material.escolaId === alunoLogado.escolaId) {
            // Se o material tem turma específica, verificar se é a turma do aluno
            if (material.turmaId) {
                return material.turmaId === alunoLogado.turmaId;
            }
            // Se não tem turma específica, é para todos os alunos da escola
            return true;
        }
        return false;
    });
    
    // Ordenar por data (mais recentes primeiro)
    materiaisRelevantes.sort((a, b) => new Date(b.dataCriacao) - new Date(a.dataCriacao));
    
    // Limitar a 10 materiais mais recentes
    const materiaisRecentes = materiaisRelevantes.slice(0, 10);
    
    // Exibir materiais recentes
    if (materiaisRecentes.length > 0) {
        // Limpar conteúdo atual
        materiaisContainer.innerHTML = '';
        
        // Adicionar cada material
        materiaisRecentes.forEach(material => {
            const materialCard = document.createElement('div');
            materialCard.className = 'material-card';
            
            // Obter nome do professor
            const professores = JSON.parse(localStorage.getItem('professores')) || [];
            const professor = professores.find(p => p.id === material.professorId);
            const nomeProfessor = professor ? professor.nome : 'Professor não encontrado';
            
            // Obter nome da turma (se aplicável)
            let turmaBadge = '';
            if (material.turmaId) {
                const turmas = JSON.parse(localStorage.getItem('turmas')) || [];
                const turma = turmas.find(t => t.id === material.turmaId);
                if (turma) {
                    turmaBadge = `<span class="badge badge-turma">Turma: ${turma.nome}</span>`;
                }
            }
            
            // Determinar ícone com base no tipo
            const icone = material.tipo === 'video' ? 'fas fa-video' : 'fas fa-file-alt';
            const tipoBadge = `<span class="badge badge-${material.tipo}">${material.tipo === 'video' ? 'Vídeo' : 'Arquivo'}</span>`;
            
            materialCard.innerHTML = `
                <div class="material-header">
                    <h3>
                        ${material.titulo}
                        ${tipoBadge}
                        ${turmaBadge}
                    </h3>
                </div>
                <div class="material-info">
                    <p><i class="fas fa-chalkboard-teacher"></i> ${nomeProfessor}</p>
                    <p><i class="fas fa-calendar-alt"></i> ${formatarData(material.dataCriacao)}</p>
                </div>
                <div class="material-descricao">
                    ${material.descricao}
                </div>
                <div class="material-link">
                    <i class="${icone}"></i>
                    <a href="${material.link}" target="_blank">${material.link}</a>
                </div>
            `;
            
            materiaisContainer.appendChild(materialCard);
        });
    } else {
        materiaisContainer.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-book"></i>
                <h3>Nenhum material disponível</h3>
                <p>Não há materiais disponíveis para você no momento.</p>
            </div>
        `;
    }
}

// Configurar modal de resposta
function configurarModalResposta() {
    const modal = document.getElementById('modal-resposta');
    const btnCancelar = document.getElementById('btn-cancelar');
    const btnFechar = document.querySelector('.modal-close');
    const btnEnviar = document.getElementById('btn-enviar');
    
    if (modal && btnCancelar && btnFechar && btnEnviar) {
        btnCancelar.addEventListener('click', function() {
            fecharModalResposta();
        });
        
        btnFechar.addEventListener('click', function() {
            fecharModalResposta();
        });
        
        btnEnviar.addEventListener('click', function() {
            enviarResposta();
        });
    }
}

// Abrir modal de resposta
function abrirModalResposta(pesquisaId) {
    const pesquisas = JSON.parse(localStorage.getItem('pesquisas')) || [];
    const pesquisa = pesquisas.find(p => p.id === pesquisaId);
    
    if (!pesquisa) return;
    
    const modal = document.getElementById('modal-resposta');
    const modalTitulo = document.getElementById('modal-titulo');
    const modalDescricao = document.getElementById('modal-descricao');
    const pesquisaIdInput = document.getElementById('pesquisa-id');
    const opcoesContainer = document.getElementById('opcoes-container');
    const discursivaContainer = document.getElementById('discursiva-container');
    
    if (modal && modalTitulo && modalDescricao && pesquisaIdInput && opcoesContainer && discursivaContainer) {
        // Preencher dados da pesquisa
        modalTitulo.textContent = pesquisa.titulo;
        modalDescricao.textContent = pesquisa.descricao;
        pesquisaIdInput.value = pesquisa.id;
        
        // Configurar tipo de resposta
        if (pesquisa.tipo_resposta === 'objetiva') {
            opcoesContainer.style.display = 'block';
            discursivaContainer.style.display = 'none';
            
            // Limpar opções anteriores
            opcoesContainer.innerHTML = '';
            
            // Adicionar opções
            pesquisa.opcoes.forEach((opcao, index) => {
                const opcaoItem = document.createElement('div');
                opcaoItem.className = 'opcao-item';
                opcaoItem.innerHTML = `
                    <label>
                        <input type="radio" name="opcao" value="${index}">
                        ${opcao}
                    </label>
                `;
                
                opcoesContainer.appendChild(opcaoItem);
            });
        } else {
            opcoesContainer.style.display = 'none';
            discursivaContainer.style.display = 'block';
            
            // Limpar resposta discursiva
            document.getElementById('resposta-discursiva').value = '';
        }
        
        // Exibir modal
        modal.style.display = 'flex';
    }
}

// Fechar modal de resposta
function fecharModalResposta() {
    const modal = document.getElementById('modal-resposta');
    if (modal) {
        modal.style.display = 'none';
    }
}

// Enviar resposta
function enviarResposta() {
    const alunoLogado = JSON.parse(localStorage.getItem('alunoLogado'));
    if (!alunoLogado) return;
    
    const pesquisaId = document.getElementById('pesquisa-id').value;
    
    // Obter pesquisas do localStorage
    const pesquisas = JSON.parse(localStorage.getItem('pesquisas')) || [];
    const pesquisa = pesquisas.find(p => p.id === pesquisaId);
    
    if (!pesquisa) return;
    
    let resposta;
    
    // Obter resposta com base no tipo
    if (pesquisa.tipo_resposta === 'objetiva') {
        const opcaoSelecionada = document.querySelector('input[name="opcao"]:checked');
        
        if (!opcaoSelecionada) {
            alert('Por favor, selecione uma opção.');
            return;
        }
        
        resposta = {
            id: gerarId(),
            pesquisaId: pesquisa.id,
            alunoId: alunoLogado.id,
            escolaId: alunoLogado.escolaId,
            turmaId: alunoLogado.turmaId,
            tipo: 'objetiva',
            opcaoIndex: parseInt(opcaoSelecionada.value),
            opcaoTexto: pesquisa.opcoes[parseInt(opcaoSelecionada.value)],
            dataResposta: new Date().toISOString()
        };
    } else {
        const textoResposta = document.getElementById('resposta-discursiva').value.trim();
        
        if (!textoResposta) {
            alert('Por favor, digite sua resposta.');
            return;
        }
        
        resposta = {
            id: gerarId(),
            pesquisaId: pesquisa.id,
            alunoId: alunoLogado.id,
            escolaId: alunoLogado.escolaId,
            turmaId: alunoLogado.turmaId,
            tipo: 'discursiva',
            texto: textoResposta,
            dataResposta: new Date().toISOString()
        };
    }
    
    // Obter respostas do localStorage
    const respostas = JSON.parse(localStorage.getItem('respostas')) || [];
    
    // Adicionar nova resposta
    respostas.push(resposta);
    
    // Salvar no localStorage
    localStorage.setItem('respostas', JSON.stringify(respostas));
    
    // Fechar modal
    fecharModalResposta();
    
    // Recarregar pesquisas pendentes
    carregarPesquisasPendentes();
    
    // Exibir mensagem de sucesso
    alert('Resposta enviada com sucesso!');
}

// Configurar link do chat de suporte
function configurarLinkChatSuporte() {
    const linkChatSuporte = document.getElementById('link-chat-suporte');
    if (linkChatSuporte) {
        linkChatSuporte.addEventListener('click', function(e) {
            e.preventDefault();
            const alunoLogado = JSON.parse(localStorage.getItem('alunoLogado'));
            if (alunoLogado && alunoLogado.escolaId) {
                window.location.href = `chat.html?escola=${alunoLogado.escolaId}`;
            } else {
                alert('Não foi possível identificar a escola. Por favor, faça login novamente.');
                window.location.href = '../login.html';
            }
        });
    }
}