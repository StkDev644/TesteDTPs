// JavaScript para a página de turmas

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
    const statusContainer = document.getElementById('status-container');
    const aprovadoContainer = document.getElementById('aprovado-container');
    
    if (escolaLogada.status === 'aprovado') {
        // Escola aprovada
        if (statusContainer) {
            statusContainer.innerHTML = '';
        }
        
        if (aprovadoContainer) {
            aprovadoContainer.style.display = 'block';
        }
        
        // Carregar turmas
        carregarTurmas();
        
        // Configurar botões
        configurarBotoes();
    } else {
        // Escola pendente
        if (statusContainer) {
            statusContainer.innerHTML = `
                <div class="alert alert-warning">
                    <i class="fas fa-exclamation-triangle"></i>
                    <p>Sua escola está pendente de aprovação. O gerenciamento de turmas estará disponível após a aprovação.</p>
                </div>
            `;
        }
        
        if (aprovadoContainer) {
            aprovadoContainer.style.display = 'none';
        }
    }
});

// Carregar turmas da escola
function carregarTurmas() {
    const escolaLogada = JSON.parse(localStorage.getItem('escolaLogada'));
    if (!escolaLogada) return;
    
    const turmasContainer = document.getElementById('turmas-container');
    if (!turmasContainer) return;
    
    // Obter turmas do localStorage
    const turmas = JSON.parse(localStorage.getItem('turmas')) || [];
    
    // Filtrar turmas da escola
    const turmasDaEscola = turmas.filter(turma => turma.escolaId === escolaLogada.id);
    
    // Exibir turmas
    if (turmasDaEscola.length > 0) {
        // Limpar conteúdo atual
        turmasContainer.innerHTML = '';
        
        // Adicionar cada turma
        turmasDaEscola.forEach(turma => {
            const turmaCard = document.createElement('div');
            turmaCard.className = 'turma-card';
            
            // Obter alunos da turma
            const alunos = JSON.parse(localStorage.getItem('alunos')) || [];
            const alunosDaTurma = alunos.filter(aluno => 
                turma.alunosIds && turma.alunosIds.includes(aluno.id)
            );
            
            turmaCard.innerHTML = `
                <div class="turma-header">
                    <h3>${turma.nome}</h3>
                    <div class="turma-acoes">
                        <button class="btn-editar" data-id="${turma.id}">
                            <i class="fas fa-edit"></i> Editar
                        </button>
                        <button class="btn-remover" data-id="${turma.id}">
                            <i class="fas fa-trash"></i> Remover
                        </button>
                    </div>
                </div>
                <div class="turma-info">
                    <p><i class="fas fa-user-graduate"></i> ${alunosDaTurma.length} alunos</p>
                    <p><i class="fas fa-calendar-alt"></i> Criada em ${formatarData(turma.dataCriacao)}</p>
                </div>
                ${turma.descricao ? `<p class="turma-descricao">${turma.descricao}</p>` : ''}
                <div class="turma-alunos">
                    <h4>Alunos</h4>
                    <div class="alunos-lista">
                        ${alunosDaTurma.length > 0 ? 
                            alunosDaTurma.map(aluno => `
                                <div class="aluno-item">
                                    <span>${aluno.nome}</span>
                                    <button class="btn-remover-aluno" data-turma-id="${turma.id}" data-aluno-id="${aluno.id}">
                                        <i class="fas fa-times"></i>
                                    </button>
                                </div>
                            `).join('') : 
                            '<p>Nenhum aluno adicionado a esta turma.</p>'
                        }
                    </div>
                </div>
            `;
            
            turmasContainer.appendChild(turmaCard);
            
            // Configurar botões de ação
            const btnEditar = turmaCard.querySelector('.btn-editar');
            btnEditar.addEventListener('click', function() {
                const turmaId = this.getAttribute('data-id');
                abrirModalEditar(turmaId);
            });
            
            const btnRemover = turmaCard.querySelector('.btn-remover');
            btnRemover.addEventListener('click', function() {
                const turmaId = this.getAttribute('data-id');
                confirmarRemoverTurma(turmaId);
            });
            
            // Configurar botões de remover aluno
            const btnsRemoverAluno = turmaCard.querySelectorAll('.btn-remover-aluno');
            btnsRemoverAluno.forEach(btn => {
                btn.addEventListener('click', function() {
                    const turmaId = this.getAttribute('data-turma-id');
                    const alunoId = this.getAttribute('data-aluno-id');
                    removerAlunoDaTurma(turmaId, alunoId);
                });
            });
        });
    } else {
        turmasContainer.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-users"></i>
                <h3>Nenhuma turma encontrada</h3>
                <p>Crie uma nova turma para organizar seus alunos.</p>
            </div>
        `;
    }
}

// Configurar botões da página
function configurarBotoes() {
    // Botão para abrir modal de nova turma
    const btnNovaTurma = document.getElementById('btn-nova-turma');
    if (btnNovaTurma) {
        btnNovaTurma.addEventListener('click', function() {
            abrirModalNovo();
        });
    }
    
    // Configurar modal
    const modal = document.getElementById('modal-turma');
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
            salvarTurma();
        });
    }
    
    // Configurar filtro de alunos
    const filtroAlunos = document.getElementById('filtro-alunos');
    if (filtroAlunos) {
        filtroAlunos.addEventListener('input', function() {
            filtrarAlunos(this.value);
        });
    }
}

// Filtrar alunos no modal
function filtrarAlunos(termo) {
    const alunosCheckboxes = document.querySelectorAll('.aluno-checkbox');
    
    if (alunosCheckboxes.length > 0) {
        termo = termo.toLowerCase();
        
        alunosCheckboxes.forEach(checkbox => {
            const label = checkbox.querySelector('label');
            const nomeAluno = label.textContent.toLowerCase();
            
            if (nomeAluno.includes(termo)) {
                checkbox.style.display = 'flex';
            } else {
                checkbox.style.display = 'none';
            }
        });
    }
}

// Abrir modal para nova turma
function abrirModalNovo() {
    const modal = document.getElementById('modal-turma');
    const modalTitulo = document.getElementById('modal-titulo');
    const formTurma = document.getElementById('form-turma');
    const turmaId = document.getElementById('turma-id');
    
    if (modal && modalTitulo && formTurma && turmaId) {
        modalTitulo.textContent = 'Nova Turma';
        formTurma.reset();
        turmaId.value = '';
        
        // Carregar alunos disponíveis
        carregarAlunosDisponiveis([]);
        
        modal.style.display = 'flex';
    }
}

// Abrir modal para editar turma
function abrirModalEditar(id) {
    const turmas = JSON.parse(localStorage.getItem('turmas')) || [];
    const turma = turmas.find(t => t.id === id);
    
    if (!turma) return;
    
    const modal = document.getElementById('modal-turma');
    const modalTitulo = document.getElementById('modal-titulo');
    const turmaId = document.getElementById('turma-id');
    const turmaNome = document.getElementById('turma-nome');
    const turmaDescricao = document.getElementById('turma-descricao');
    
    if (modal && modalTitulo && turmaId && turmaNome && turmaDescricao) {
        modalTitulo.textContent = 'Editar Turma';
        turmaId.value = turma.id;
        turmaNome.value = turma.nome;
        turmaDescricao.value = turma.descricao || '';
        
        // Carregar alunos disponíveis com os alunos da turma já selecionados
        carregarAlunosDisponiveis(turma.alunosIds || []);
        
        modal.style.display = 'flex';
    }
}

// Carregar alunos disponíveis para seleção no modal
function carregarAlunosDisponiveis(alunosSelecionadosIds) {
    const escolaLogada = JSON.parse(localStorage.getItem('escolaLogada'));
    if (!escolaLogada) return;
    
    const alunosDisponiveisContainer = document.getElementById('alunos-disponiveis');
    if (!alunosDisponiveisContainer) return;
    
    // Obter alunos do localStorage
    const alunos = JSON.parse(localStorage.getItem('alunos')) || [];
    
    // Filtrar alunos da escola
    const alunosDaEscola = alunos.filter(aluno => aluno.escolaId === escolaLogada.id);
    
    // Exibir alunos
    if (alunosDaEscola.length > 0) {
        // Limpar conteúdo atual
        alunosDisponiveisContainer.innerHTML = '';
        
        // Adicionar cada aluno
        alunosDaEscola.forEach(aluno => {
            const alunoCheckbox = document.createElement('div');
            alunoCheckbox.className = 'aluno-checkbox';
            
            // Verificar se o aluno já está selecionado
            const checked = alunosSelecionadosIds.includes(aluno.id) ? 'checked' : '';
            
            alunoCheckbox.innerHTML = `
                <input type="checkbox" id="aluno-${aluno.id}" value="${aluno.id}" ${checked}>
                <label for="aluno-${aluno.id}">${aluno.nome}</label>
            `;
            
            alunosDisponiveisContainer.appendChild(alunoCheckbox);
        });
    } else {
        alunosDisponiveisContainer.innerHTML = `
            <p>Nenhum aluno cadastrado. <a href="alunos.html">Cadastre alunos</a> antes de criar turmas.</p>
        `;
    }
}

// Fechar modal
function fecharModal() {
    const modal = document.getElementById('modal-turma');
    if (modal) {
        modal.style.display = 'none';
    }
}

// Salvar turma (nova ou edição)
function salvarTurma() {
    const escolaLogada = JSON.parse(localStorage.getItem('escolaLogada'));
    if (!escolaLogada) return;
    
    const turmaId = document.getElementById('turma-id').value;
    const turmaNome = document.getElementById('turma-nome').value.trim();
    const turmaDescricao = document.getElementById('turma-descricao').value.trim();
    
    // Validar campos
    if (!turmaNome) {
        alert('Por favor, informe o nome da turma.');
        return;
    }
    
    // Obter alunos selecionados
    const alunosCheckboxes = document.querySelectorAll('#alunos-disponiveis input[type="checkbox"]:checked');
    const alunosIds = Array.from(alunosCheckboxes).map(checkbox => checkbox.value);
    
    // Obter turmas do localStorage
    const turmas = JSON.parse(localStorage.getItem('turmas')) || [];
    
    if (turmaId) {
        // Edição de turma existente
        const turmaIndex = turmas.findIndex(t => t.id === turmaId);
        
        if (turmaIndex !== -1) {
            turmas[turmaIndex] = {
                ...turmas[turmaIndex],
                nome: turmaNome,
                descricao: turmaDescricao,
                alunosIds: alunosIds,
                dataAtualizacao: new Date().toISOString()
            };
            
            // Salvar no localStorage
            localStorage.setItem('turmas', JSON.stringify(turmas));
            
            // Fechar modal e recarregar turmas
            fecharModal();
            carregarTurmas();
            
            // Exibir mensagem de sucesso
            alert('Turma atualizada com sucesso!');
        }
    } else {
        // Nova turma
        const novaTurma = {
            id: gerarId(),
            escolaId: escolaLogada.id,
            nome: turmaNome,
            descricao: turmaDescricao,
            alunosIds: alunosIds,
            dataCriacao: new Date().toISOString()
        };
        
        // Adicionar ao array
        turmas.push(novaTurma);
        
        // Salvar no localStorage
        localStorage.setItem('turmas', JSON.stringify(turmas));
        
        // Fechar modal e recarregar turmas
        fecharModal();
        carregarTurmas();
        
        // Exibir mensagem de sucesso
        alert('Turma criada com sucesso!');
    }
}

// Confirmar remoção de turma
function confirmarRemoverTurma(id) {
    if (confirm('Tem certeza que deseja remover esta turma? Esta ação não afetará os alunos, apenas a organização da turma.')) {
        removerTurma(id);
    }
}

// Remover turma
function removerTurma(id) {
    // Obter turmas do localStorage
    const turmas = JSON.parse(localStorage.getItem('turmas')) || [];
    
    // Filtrar turmas, removendo a turma com o ID especificado
    const turmasAtualizadas = turmas.filter(turma => turma.id !== id);
    
    // Salvar no localStorage
    localStorage.setItem('turmas', JSON.stringify(turmasAtualizadas));
    
    // Recarregar turmas
    carregarTurmas();
    
    // Exibir mensagem de sucesso
    alert('Turma removida com sucesso!');
}

// Remover aluno de uma turma
function removerAlunoDaTurma(turmaId, alunoId) {
    // Obter turmas do localStorage
    const turmas = JSON.parse(localStorage.getItem('turmas')) || [];
    
    // Encontrar a turma
    const turmaIndex = turmas.findIndex(t => t.id === turmaId);
    
    if (turmaIndex !== -1) {
        // Remover o aluno da lista de alunos da turma
        const alunosIds = turmas[turmaIndex].alunosIds || [];
        turmas[turmaIndex].alunosIds = alunosIds.filter(id => id !== alunoId);
        
        // Salvar no localStorage
        localStorage.setItem('turmas', JSON.stringify(turmas));
        
        // Recarregar turmas
        carregarTurmas();
        
        // Exibir mensagem de sucesso
        alert('Aluno removido da turma com sucesso!');
    }
}