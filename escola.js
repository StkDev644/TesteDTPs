// JavaScript específico para o painel da escola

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
    const statusBadge = document.getElementById('status-badge');
    const pendenteContainer = document.getElementById('pendente-container');
    const aprovadoContainer = document.getElementById('aprovado-container');
    
    if (escolaLogada.status === 'aprovado') {
        // Escola aprovada
        if (statusBadge) {
            statusBadge.textContent = 'Aprovado';
            statusBadge.classList.remove('pending');
            statusBadge.classList.add('approved');
        }
        
        if (pendenteContainer) pendenteContainer.style.display = 'none';
        if (aprovadoContainer) aprovadoContainer.style.display = 'block';
        
        // Carregar dados do dashboard
        carregarDadosDashboard();
    } else {
        // Escola pendente
        if (statusBadge) {
            statusBadge.textContent = 'Pendente de Aprovação';
            statusBadge.classList.remove('approved');
            statusBadge.classList.add('pending');
        }
        
        if (pendenteContainer) pendenteContainer.style.display = 'block';
        if (aprovadoContainer) aprovadoContainer.style.display = 'none';
    }
});

// Carregar dados do dashboard
function carregarDadosDashboard() {
    const escolaLogada = JSON.parse(localStorage.getItem('escolaLogada'));
    if (!escolaLogada) return;
    
    // Carregar contadores
    const totalAlunosElement = document.getElementById('total-alunos');
    const totalProfessoresElement = document.getElementById('total-professores');
    const totalTurmasElement = document.getElementById('total-turmas');
    const totalPesquisasElement = document.getElementById('total-pesquisas');
    
    // Obter dados do localStorage
    const alunos = JSON.parse(localStorage.getItem('alunos')) || [];
    const professores = JSON.parse(localStorage.getItem('professores')) || [];
    const turmas = JSON.parse(localStorage.getItem('turmas')) || [];
    const pesquisas = JSON.parse(localStorage.getItem('pesquisas')) || [];
    
    // Filtrar por escola
    const alunosDaEscola = alunos.filter(a => a.escolaId === escolaLogada.id);
    const professoresDaEscola = professores.filter(p => p.escolaId === escolaLogada.id);
    const turmasDaEscola = turmas.filter(t => t.escolaId === escolaLogada.id);
    const pesquisasDaEscola = pesquisas.filter(p => p.escolaId === escolaLogada.id);
    
    // Atualizar contadores
    if (totalAlunosElement) totalAlunosElement.textContent = alunosDaEscola.length;
    if (totalProfessoresElement) totalProfessoresElement.textContent = professoresDaEscola.length;
    if (totalTurmasElement) totalTurmasElement.textContent = turmasDaEscola.length;
    if (totalPesquisasElement) totalPesquisasElement.textContent = pesquisasDaEscola.length;
    
    // Carregar pesquisas recentes
    const pesquisasRecentesElement = document.getElementById('pesquisas-recentes');
    if (pesquisasRecentesElement) {
        if (pesquisasDaEscola.length > 0) {
            // Ordenar por data (mais recentes primeiro)
            pesquisasDaEscola.sort((a, b) => new Date(b.dataCriacao) - new Date(a.dataCriacao));
            
            // Limpar conteúdo atual
            pesquisasRecentesElement.innerHTML = '';
            
            // Exibir as 5 pesquisas mais recentes
            const pesquisasRecentes = pesquisasDaEscola.slice(0, 5);
            pesquisasRecentes.forEach(pesquisa => {
                const pesquisaItem = document.createElement('div');
                pesquisaItem.className = 'pesquisa-item';
                pesquisaItem.style.cssText = `
                    background: #fff;
                    border: 1px solid #e0e0e0;
                    border-radius: 8px;
                    padding: 15px;
                    margin-bottom: 15px;
                `;
                pesquisaItem.innerHTML = `
                    <h3 style="margin: 0 0 10px; color: #2c3e50;">${pesquisa.titulo}</h3>
                    <p style="margin: 0 0 10px; color: #7f8c8d;">${pesquisa.descricao.substring(0, 100)}${pesquisa.descricao.length > 100 ? '...' : ''}</p>
                    <div style="display: flex; gap: 15px; margin-bottom: 10px; font-size: 0.9rem; color: #95a5a6;">
                        <span><i class="fas fa-calendar"></i> ${formatarData(pesquisa.dataCriacao)}</span>
                        <span><i class="fas fa-users"></i> ${pesquisa.turmaId ? 'Turma específica' : 'Todos os alunos'}</span>
                    </div>
                    <a href="pesquisas.html?id=${pesquisa.id}" class="btn-secundario" style="text-decoration: none;">Ver detalhes</a>
                `;
                pesquisasRecentesElement.appendChild(pesquisaItem);
            });
        } else {
            pesquisasRecentesElement.innerHTML = '<p class="empty-state">Nenhuma pesquisa criada ainda.</p>';
        }
    }
    
    // Carregar atividades recentes
    const atividadeRecenteElement = document.getElementById('atividade-recente');
    if (atividadeRecenteElement) {
        // Criar lista de atividades recentes
        const atividades = [];
        
        // Adicionar atividades baseadas nos dados existentes
        if (alunosDaEscola.length > 0) {
            const ultimoAluno = alunosDaEscola[alunosDaEscola.length - 1];
            atividades.push({
                tipo: 'aluno',
                descricao: `Novo aluno cadastrado: ${ultimoAluno.nome}`,
                data: ultimoAluno.dataCadastro || new Date().toISOString()
            });
        }
        
        if (professoresDaEscola.length > 0) {
            const ultimoProfessor = professoresDaEscola[professoresDaEscola.length - 1];
            atividades.push({
                tipo: 'professor',
                descricao: `Novo professor cadastrado: ${ultimoProfessor.nome}`,
                data: ultimoProfessor.dataCadastro || new Date().toISOString()
            });
        }
        
        if (pesquisasDaEscola.length > 0) {
            const ultimaPesquisa = pesquisasDaEscola[0]; // Já está ordenada
            atividades.push({
                tipo: 'pesquisa',
                descricao: `Nova pesquisa criada: ${ultimaPesquisa.titulo}`,
                data: ultimaPesquisa.dataCriacao
            });
        }
        
        // Ordenar atividades por data
        atividades.sort((a, b) => new Date(b.data) - new Date(a.data));
        
        if (atividades.length > 0) {
            atividadeRecenteElement.innerHTML = '';
            const atividadesRecentes = atividades.slice(0, 5);
            
            atividadesRecentes.forEach(atividade => {
                const atividadeItem = document.createElement('div');
                atividadeItem.style.cssText = `
                    background: #fff;
                    border: 1px solid #e0e0e0;
                    border-radius: 8px;
                    padding: 15px;
                    margin-bottom: 10px;
                `;
                
                let icone = 'info-circle';
                let cor = '#3498db';
                if (atividade.tipo === 'aluno') {
                    icone = 'user-graduate';
                    cor = '#2ecc71';
                } else if (atividade.tipo === 'professor') {
                    icone = 'chalkboard-teacher';
                    cor = '#f39c12';
                } else if (atividade.tipo === 'pesquisa') {
                    icone = 'poll';
                    cor = '#9b59b6';
                }
                
                atividadeItem.innerHTML = `
                    <div style="display: flex; align-items: center; gap: 10px;">
                        <i class="fas fa-${icone}" style="color: ${cor}; font-size: 1.2rem;"></i>
                        <div style="flex: 1;">
                            <p style="margin: 0; color: #2c3e50; font-weight: 500;">${atividade.descricao}</p>
                            <small style="color: #95a5a6;">${formatarData(atividade.data)}</small>
                        </div>
                    </div>
                `;
                atividadeRecenteElement.appendChild(atividadeItem);
            });
        } else {
            atividadeRecenteElement.innerHTML = '<p class="empty-state">Nenhuma atividade recente.</p>';
        }
    }
}