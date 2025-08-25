// JavaScript para a página de materiais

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
        
        // Carregar filtros
        carregarFiltros();
        
        // Carregar materiais
        carregarMateriais();
        
        // Configurar botões
        configurarBotoes();
    } else {
        // Escola pendente
        if (statusContainer) {
            statusContainer.innerHTML = `
                <div class="alert alert-warning">
                    <i class="fas fa-exclamation-triangle"></i>
                    <p>Sua escola está pendente de aprovação. O gerenciamento de materiais estará disponível após a aprovação.</p>
                </div>
            `;
        }
        
        if (aprovadoContainer) {
            aprovadoContainer.style.display = 'none';
        }
    }
});

// Carregar filtros (turmas e professores)
function carregarFiltros() {
    const escolaLogada = JSON.parse(localStorage.getItem('escolaLogada'));
    if (!escolaLogada) return;
    
    // Carregar turmas para o filtro
    const filtroTurma = document.getElementById('filtro-turma');
    const materialTurma = document.getElementById('material-turma');
    
    if (filtroTurma && materialTurma) {
        // Obter turmas do localStorage
        const turmas = JSON.parse(localStorage.getItem('turmas')) || [];
        
        // Filtrar turmas da escola
        const turmasDaEscola = turmas.filter(turma => turma.escolaId === escolaLogada.id);
        
        // Adicionar opções de turma aos selects
        turmasDaEscola.forEach(turma => {
            // Para o filtro
            const optionFiltro = document.createElement('option');
            optionFiltro.value = turma.id;
            optionFiltro.textContent = turma.nome;
            filtroTurma.appendChild(optionFiltro);
            
            // Para o modal
            const optionModal = document.createElement('option');
            optionModal.value = turma.id;
            optionModal.textContent = turma.nome;
            materialTurma.appendChild(optionModal);
        });
    }
    
    // Carregar professores para o filtro
    const filtroProfessor = document.getElementById('filtro-professor');
    const materialProfessor = document.getElementById('material-professor');
    
    if (filtroProfessor && materialProfessor) {
        // Obter professores do localStorage
        const professores = JSON.parse(localStorage.getItem('professores')) || [];
        
        // Filtrar professores da escola
        const professoresDaEscola = professores.filter(professor => professor.escolaId === escolaLogada.id);
        
        // Adicionar opções de professor aos selects
        professoresDaEscola.forEach(professor => {
            // Para o filtro
            const optionFiltro = document.createElement('option');
            optionFiltro.value = professor.id;
            optionFiltro.textContent = professor.nome;
            filtroProfessor.appendChild(optionFiltro);
            
            // Para o modal
            const optionModal = document.createElement('option');
            optionModal.value = professor.id;
            optionModal.textContent = professor.nome;
            materialProfessor.appendChild(optionModal);
        });
    }
    
    // Configurar eventos de filtro
    const filtroTipo = document.getElementById('filtro-tipo');
    
    if (filtroTipo && filtroTurma && filtroProfessor) {
        filtroTipo.addEventListener('change', carregarMateriais);
        filtroTurma.addEventListener('change', carregarMateriais);
        filtroProfessor.addEventListener('change', carregarMateriais);
    }
}

// Carregar materiais da escola
function carregarMateriais() {
    const escolaLogada = JSON.parse(localStorage.getItem('escolaLogada'));
    if (!escolaLogada) return;
    
    const materiaisContainer = document.getElementById('materiais-container');
    if (!materiaisContainer) return;
    
    // Obter valores dos filtros
    const filtroTipo = document.getElementById('filtro-tipo').value;
    const filtroTurma = document.getElementById('filtro-turma').value;
    const filtroProfessor = document.getElementById('filtro-professor').value;
    
    // Obter materiais do localStorage
    const materiais = JSON.parse(localStorage.getItem('materiais')) || [];
    
    // Filtrar materiais da escola
    let materiaisFiltrados = materiais.filter(material => material.escolaId === escolaLogada.id);
    
    // Aplicar filtros adicionais
    if (filtroTipo) {
        materiaisFiltrados = materiaisFiltrados.filter(material => material.tipo === filtroTipo);
    }
    
    if (filtroTurma) {
        materiaisFiltrados = materiaisFiltrados.filter(material => 
            material.turmaId === filtroTurma || !material.turmaId
        );
    }
    
    if (filtroProfessor) {
        materiaisFiltrados = materiaisFiltrados.filter(material => material.professorId === filtroProfessor);
    }
    
    // Ordenar por data (mais recentes primeiro)
    materiaisFiltrados.sort((a, b) => new Date(b.dataCriacao) - new Date(a.dataCriacao));
    
    // Exibir materiais
    if (materiaisFiltrados.length > 0) {
        // Limpar conteúdo atual
        materiaisContainer.innerHTML = '';
        
        // Adicionar cada material
        materiaisFiltrados.forEach(material => {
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
                    <div class="material-acoes">
                        <button class="btn-editar" data-id="${material.id}">
                            <i class="fas fa-edit"></i> Editar
                        </button>
                        <button class="btn-remover" data-id="${material.id}">
                            <i class="fas fa-trash"></i> Remover
                        </button>
                    </div>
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
            
            // Configurar botões de ação
            const btnEditar = materialCard.querySelector('.btn-editar');
            btnEditar.addEventListener('click', function() {
                const materialId = this.getAttribute('data-id');
                abrirModalEditar(materialId);
            });
            
            const btnRemover = materialCard.querySelector('.btn-remover');
            btnRemover.addEventListener('click', function() {
                const materialId = this.getAttribute('data-id');
                confirmarRemoverMaterial(materialId);
            });
        });
    } else {
        materiaisContainer.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-book"></i>
                <h3>Nenhum material encontrado</h3>
                <p>Adicione materiais de estudo para compartilhar com os alunos.</p>
            </div>
        `;
    }
}

// Configurar botões da página
function configurarBotoes() {
    // Botão para abrir modal de novo material
    const btnNovoMaterial = document.getElementById('btn-novo-material');
    if (btnNovoMaterial) {
        btnNovoMaterial.addEventListener('click', function() {
            abrirModalNovo();
        });
    }
    
    // Configurar modal
    const modal = document.getElementById('modal-material');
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
            salvarMaterial();
        });
    }
}

// Abrir modal para novo material
function abrirModalNovo() {
    const modal = document.getElementById('modal-material');
    const modalTitulo = document.getElementById('modal-titulo');
    const formMaterial = document.getElementById('form-material');
    const materialId = document.getElementById('material-id');
    
    if (modal && modalTitulo && formMaterial && materialId) {
        modalTitulo.textContent = 'Novo Material';
        formMaterial.reset();
        materialId.value = '';
        
        modal.style.display = 'flex';
    }
}

// Abrir modal para editar material
function abrirModalEditar(id) {
    const materiais = JSON.parse(localStorage.getItem('materiais')) || [];
    const material = materiais.find(m => m.id === id);
    
    if (!material) return;
    
    const modal = document.getElementById('modal-material');
    const modalTitulo = document.getElementById('modal-titulo');
    const materialId = document.getElementById('material-id');
    const materialTitulo = document.getElementById('material-titulo');
    const materialDescricao = document.getElementById('material-descricao');
    const materialTipo = document.getElementById('material-tipo');
    const materialTurma = document.getElementById('material-turma');
    const materialProfessor = document.getElementById('material-professor');
    const materialLink = document.getElementById('material-link');
    
    if (modal && modalTitulo && materialId && materialTitulo && materialDescricao && 
        materialTipo && materialTurma && materialProfessor && materialLink) {
        
        modalTitulo.textContent = 'Editar Material';
        materialId.value = material.id;
        materialTitulo.value = material.titulo;
        materialDescricao.value = material.descricao;
        materialTipo.value = material.tipo;
        materialTurma.value = material.turmaId || '';
        materialProfessor.value = material.professorId;
        materialLink.value = material.link;
        
        modal.style.display = 'flex';
    }
}

// Fechar modal
function fecharModal() {
    const modal = document.getElementById('modal-material');
    if (modal) {
        modal.style.display = 'none';
    }
}

// Salvar material (novo ou edição)
function salvarMaterial() {
    const escolaLogada = JSON.parse(localStorage.getItem('escolaLogada'));
    if (!escolaLogada) return;
    
    const materialId = document.getElementById('material-id').value;
    const materialTitulo = document.getElementById('material-titulo').value.trim();
    const materialDescricao = document.getElementById('material-descricao').value.trim();
    const materialTipo = document.getElementById('material-tipo').value;
    const materialTurma = document.getElementById('material-turma').value;
    const materialProfessor = document.getElementById('material-professor').value;
    const materialLink = document.getElementById('material-link').value.trim();
    
    // Validar campos
    if (!materialTitulo || !materialDescricao || !materialTipo || !materialProfessor || !materialLink) {
        alert('Por favor, preencha todos os campos obrigatórios.');
        return;
    }
    
    // Validar URL
    if (!validarURL(materialLink)) {
        alert('Por favor, informe uma URL válida.');
        return;
    }
    
    // Obter materiais do localStorage
    const materiais = JSON.parse(localStorage.getItem('materiais')) || [];
    
    if (materialId) {
        // Edição de material existente
        const materialIndex = materiais.findIndex(m => m.id === materialId);
        
        if (materialIndex !== -1) {
            materiais[materialIndex] = {
                ...materiais[materialIndex],
                titulo: materialTitulo,
                descricao: materialDescricao,
                tipo: materialTipo,
                turmaId: materialTurma || null,
                professorId: materialProfessor,
                link: materialLink,
                dataAtualizacao: new Date().toISOString()
            };
            
            // Salvar no localStorage
            localStorage.setItem('materiais', JSON.stringify(materiais));
            
            // Fechar modal e recarregar materiais
            fecharModal();
            carregarMateriais();
            
            // Exibir mensagem de sucesso
            alert('Material atualizado com sucesso!');
        }
    } else {
        // Novo material
        const novoMaterial = {
            id: gerarId(),
            escolaId: escolaLogada.id,
            titulo: materialTitulo,
            descricao: materialDescricao,
            tipo: materialTipo,
            turmaId: materialTurma || null,
            professorId: materialProfessor,
            link: materialLink,
            dataCriacao: new Date().toISOString()
        };
        
        // Adicionar ao array
        materiais.push(novoMaterial);
        
        // Salvar no localStorage
        localStorage.setItem('materiais', JSON.stringify(materiais));
        
        // Fechar modal e recarregar materiais
        fecharModal();
        carregarMateriais();
        
        // Exibir mensagem de sucesso
        alert('Material adicionado com sucesso!');
    }
}

// Confirmar remoção de material
function confirmarRemoverMaterial(id) {
    if (confirm('Tem certeza que deseja remover este material?')) {
        removerMaterial(id);
    }
}

// Remover material
function removerMaterial(id) {
    // Obter materiais do localStorage
    const materiais = JSON.parse(localStorage.getItem('materiais')) || [];
    
    // Filtrar materiais, removendo o material com o ID especificado
    const materiaisAtualizados = materiais.filter(material => material.id !== id);
    
    // Salvar no localStorage
    localStorage.setItem('materiais', JSON.stringify(materiaisAtualizados));
    
    // Recarregar materiais
    carregarMateriais();
    
    // Exibir mensagem de sucesso
    alert('Material removido com sucesso!');
}

// Validar URL
function validarURL(url) {
    try {
        new URL(url);
        return true;
    } catch (e) {
        return false;
    }
}