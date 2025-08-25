// JavaScript para a página de professores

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
    
    // Verificar status da escola
    const pendenteContainer = document.getElementById('pendente-container');
    const aprovadoContainer = document.getElementById('aprovado-container');
    const statusBadge = document.getElementById('status-badge');
    
    if (escolaLogada.status === 'aprovado') {
        // Escola aprovada
        if (pendenteContainer) {
            pendenteContainer.style.display = 'none';
        }
        
        if (aprovadoContainer) {
            aprovadoContainer.style.display = 'block';
        }
        
        if (statusBadge) {
            statusBadge.textContent = 'Aprovado';
            statusBadge.className = 'status-badge approved';
        }
        
        // Carregar dados
        carregarDadosDashboard();
        carregarProfessores();
        
        // Configurar botões
        configurarBotoes();
    } else {
        // Escola pendente
        if (pendenteContainer) {
            pendenteContainer.style.display = 'block';
        }
        
        if (aprovadoContainer) {
            aprovadoContainer.style.display = 'none';
        }
        
        if (statusBadge) {
            statusBadge.textContent = 'Pendente de Aprovação';
            statusBadge.className = 'status-badge pending';
        }
    }
});

// Carregar dados do dashboard
function carregarDadosDashboard() {
    const escolaLogada = JSON.parse(localStorage.getItem('escolaLogada'));
    if (!escolaLogada) return;
    
    // Obter professores do localStorage
    const professores = JSON.parse(localStorage.getItem('professores')) || [];
    const professoresDaEscola = professores.filter(professor => professor.escolaId === escolaLogada.id);
    
    // Atualizar estatísticas
    const totalProfessores = document.getElementById('total-professores');
    const professoresAtivos = document.getElementById('professores-ativos');
    const disciplinas = document.getElementById('disciplinas');
    
    if (totalProfessores) {
        totalProfessores.textContent = professoresDaEscola.length;
    }
    
    if (professoresAtivos) {
        // Considerar todos os professores como ativos por enquanto
        professoresAtivos.textContent = professoresDaEscola.length;
    }
    
    if (disciplinas) {
        // Contar disciplinas únicas
        const disciplinasUnicas = [...new Set(professoresDaEscola.map(p => p.disciplina))];
        disciplinas.textContent = disciplinasUnicas.length;
    }
}

// Carregar professores da escola
function carregarProfessores() {
    const escolaLogada = JSON.parse(localStorage.getItem('escolaLogada'));
    if (!escolaLogada) return;
    
    const professoresContainer = document.getElementById('professores-container');
    if (!professoresContainer) return;
    
    // Obter professores do localStorage
    const professores = JSON.parse(localStorage.getItem('professores')) || [];
    
    // Filtrar professores da escola
    const professoresDaEscola = professores.filter(professor => professor.escolaId === escolaLogada.id);
    
    // Exibir professores
    if (professoresDaEscola.length > 0) {
        // Limpar conteúdo atual
        professoresContainer.innerHTML = '';
        
        // Adicionar cada professor
        professoresDaEscola.forEach(professor => {
            const professorCard = document.createElement('div');
            professorCard.className = 'professor-card';
            
            professorCard.innerHTML = `
                <div class="professor-info">
                    <h3>${professor.nome}</h3>
                    <p><i class="fas fa-book"></i> ${professor.disciplina}</p>
                    <p><i class="fas fa-envelope"></i> ${professor.email}</p>
                    ${professor.telefone ? `<p><i class="fas fa-phone"></i> ${professor.telefone}</p>` : ''}
                    ${professor.observacoes ? `<p><i class="fas fa-sticky-note"></i> ${professor.observacoes}</p>` : ''}
                </div>
                <div class="professor-acoes">
                    <button class="btn-editar" data-id="${professor.id}">
                        <i class="fas fa-edit"></i> Editar
                    </button>
                    <button class="btn-remover" data-id="${professor.id}">
                        <i class="fas fa-trash"></i> Remover
                    </button>
                </div>
            `;
            
            professoresContainer.appendChild(professorCard);
            
            // Configurar botões de ação
            const btnEditar = professorCard.querySelector('.btn-editar');
            btnEditar.addEventListener('click', function() {
                const professorId = this.getAttribute('data-id');
                abrirModalEditar(professorId);
            });
            
            const btnRemover = professorCard.querySelector('.btn-remover');
            btnRemover.addEventListener('click', function() {
                const professorId = this.getAttribute('data-id');
                confirmarRemoverProfessor(professorId);
            });
        });
    } else {
        professoresContainer.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-chalkboard-teacher"></i>
                <h3>Nenhum professor encontrado</h3>
                <p>Adicione professores para gerenciar sua equipe docente.</p>
            </div>
        `;
    }
}

// Configurar botões da página
function configurarBotoes() {
    // Botão para abrir modal de novo professor
    const btnNovoProfessor = document.getElementById('btn-novo-professor');
    if (btnNovoProfessor) {
        btnNovoProfessor.addEventListener('click', function() {
            abrirModalNovo();
        });
    }
    
    // Configurar modal
    const modal = document.getElementById('modal-professor');
    const btnCancelar = document.getElementById('btn-cancelar');
    const btnFechar = document.querySelector('.modal-close');
    const btnSalvar = document.getElementById('btn-salvar');
    
    if (modal && btnCancelar && btnFechar && btnSalvar) {
        btnCancelar.addEventListener('click', function() {
            fecharModal();
        });
        
        btnFechar.addEventListener('click', function() {
            fecharModal();
        });
        
        btnSalvar.addEventListener('click', function() {
            salvarProfessor();
        });
    }
}

// Abrir modal para novo professor
function abrirModalNovo() {
    const modal = document.getElementById('modal-professor');
    const modalTitulo = document.getElementById('modal-titulo');
    const formProfessor = document.getElementById('form-professor');
    const professorId = document.getElementById('professor-id');
    
    if (modal && modalTitulo && formProfessor && professorId) {
        modalTitulo.textContent = 'Novo Professor';
        formProfessor.reset();
        professorId.value = '';
        
        modal.style.display = 'flex';
    }
}

// Abrir modal para editar professor
function abrirModalEditar(id) {
    const professores = JSON.parse(localStorage.getItem('professores')) || [];
    const professor = professores.find(p => p.id === id);
    
    if (!professor) return;
    
    const modal = document.getElementById('modal-professor');
    const modalTitulo = document.getElementById('modal-titulo');
    const professorId = document.getElementById('professor-id');
    const professorNome = document.getElementById('professor-nome');
    const professorEmail = document.getElementById('professor-email');
    const professorDisciplina = document.getElementById('professor-disciplina');
    const professorTelefone = document.getElementById('professor-telefone');
    const professorSenha = document.getElementById('professor-senha');
    const professorObservacoes = document.getElementById('professor-observacoes');
    
    if (modal && modalTitulo && professorId && professorNome && professorEmail && 
        professorDisciplina && professorTelefone && professorSenha && professorObservacoes) {
        
        modalTitulo.textContent = 'Editar Professor';
        professorId.value = professor.id;
        professorNome.value = professor.nome;
        professorEmail.value = professor.email;
        professorDisciplina.value = professor.disciplina;
        professorTelefone.value = professor.telefone || '';
        professorSenha.value = professor.senha;
        professorObservacoes.value = professor.observacoes || '';
        
        modal.style.display = 'flex';
    }
}

// Fechar modal
function fecharModal() {
    const modal = document.getElementById('modal-professor');
    if (modal) {
        modal.style.display = 'none';
    }
}

// Salvar professor (novo ou edição)
function salvarProfessor() {
    const escolaLogada = JSON.parse(localStorage.getItem('escolaLogada'));
    if (!escolaLogada) return;
    
    const professorId = document.getElementById('professor-id').value;
    const professorNome = document.getElementById('professor-nome').value.trim();
    const professorEmail = document.getElementById('professor-email').value.trim();
    const professorDisciplina = document.getElementById('professor-disciplina').value.trim();
    const professorTelefone = document.getElementById('professor-telefone').value.trim();
    const professorSenha = document.getElementById('professor-senha').value.trim();
    const professorObservacoes = document.getElementById('professor-observacoes').value.trim();
    
    // Validar campos
    if (!professorNome || !professorEmail || !professorDisciplina || !professorSenha) {
        mostrarNotificacao('Por favor, preencha todos os campos obrigatórios.', 'error');
        return;
    }
    
    // Validar formato de e-mail
    if (!validarEmail(professorEmail)) {
        mostrarNotificacao('Por favor, informe um e-mail válido.', 'error');
        return;
    }
    
    // Obter professores do localStorage
    const professores = JSON.parse(localStorage.getItem('professores')) || [];
    
    // Verificar se o e-mail já está em uso (exceto para o próprio professor em edição)
    const emailEmUso = professores.some(p => 
        p.email === professorEmail && p.id !== professorId
    );
    
    if (emailEmUso) {
        mostrarNotificacao('Este e-mail já está em uso por outro professor.', 'error');
        return;
    }
    
    if (professorId) {
        // Edição de professor existente
        const professorIndex = professores.findIndex(p => p.id === professorId);
        
        if (professorIndex !== -1) {
            professores[professorIndex] = {
                ...professores[professorIndex],
                nome: professorNome,
                email: professorEmail,
                disciplina: professorDisciplina,
                telefone: professorTelefone,
                senha: professorSenha,
                observacoes: professorObservacoes,
                dataAtualizacao: new Date().toISOString()
            };
            
            // Salvar no localStorage
            localStorage.setItem('professores', JSON.stringify(professores));
            
            // Fechar modal e recarregar dados
            fecharModal();
            carregarDadosDashboard();
            carregarProfessores();
            
            // Exibir mensagem de sucesso
            mostrarNotificacao('Professor atualizado com sucesso!', 'success');
        }
    } else {
        // Novo professor
        const novoProfessor = {
            id: gerarId(),
            escolaId: escolaLogada.id,
            nome: professorNome,
            email: professorEmail,
            disciplina: professorDisciplina,
            telefone: professorTelefone,
            senha: professorSenha,
            observacoes: professorObservacoes,
            tipo: 'professor',
            dataCriacao: new Date().toISOString()
        };
        
        // Adicionar ao array
        professores.push(novoProfessor);
        
        // Salvar no localStorage
        localStorage.setItem('professores', JSON.stringify(professores));
        
        // Fechar modal e recarregar dados
        fecharModal();
        carregarDadosDashboard();
        carregarProfessores();
        
        // Exibir mensagem de sucesso
        mostrarNotificacao('Professor adicionado com sucesso!', 'success');
    }
}

// Confirmar remoção de professor
function confirmarRemoverProfessor(id) {
    if (confirm('Tem certeza que deseja remover este professor? Esta ação não pode ser desfeita.')) {
        removerProfessor(id);
    }
}

// Remover professor
function removerProfessor(id) {
    const escolaLogada = JSON.parse(localStorage.getItem('escolaLogada'));
    if (!escolaLogada) return;
    
    // Obter professores do localStorage
    const professores = JSON.parse(localStorage.getItem('professores')) || [];
    
    // Verificar se o professor pertence à escola
    const professor = professores.find(p => p.id === id);
    if (!professor || professor.escolaId !== escolaLogada.id) {
        mostrarNotificacao('Você não tem permissão para excluir este professor.', 'error');
        return;
    }
    
    // Filtrar professores, removendo o professor com o ID especificado
    const professoresAtualizados = professores.filter(professor => professor.id !== id);
    
    // Salvar no localStorage
    localStorage.setItem('professores', JSON.stringify(professoresAtualizados));
    
    // Recarregar dados
    carregarDadosDashboard();
    carregarProfessores();
    
    // Exibir mensagem de sucesso
    mostrarNotificacao('Professor removido com sucesso!', 'success');
}

// Validar formato de e-mail
function validarEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}