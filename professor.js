// JavaScript específico para o painel do professor

document.addEventListener('DOMContentLoaded', function() {
    // Verificar login
    if (!verificarLogin()) return;
    
    // Carregar dados do professor
    const professorLogado = JSON.parse(localStorage.getItem('professorLogado'));
    if (!professorLogado) return;
    
    // Exibir nome do professor
    const professorNomeElement = document.getElementById('professor-nome');
    const professorInfoElement = document.getElementById('professor-info');
    
    if (professorNomeElement) {
        professorNomeElement.textContent = professorLogado.nome;
    }
    
    if (professorInfoElement) {
        professorInfoElement.textContent = professorLogado.nome;
    }
    
    // Carregar dados do dashboard
    carregarDadosDashboard();
});

// Carregar dados do dashboard
function carregarDadosDashboard() {
    const professorLogado = JSON.parse(localStorage.getItem('professorLogado'));
    if (!professorLogado) return;
    
    // Carregar contadores
    const totalPesquisasElement = document.getElementById('total-pesquisas');
    const totalMateriaisElement = document.getElementById('total-materiais');
    const totalTurmasElement = document.getElementById('total-turmas');
    const totalAtividadesElement = document.getElementById('total-atividades');
    
    // Obter dados do localStorage
    const pesquisas = JSON.parse(localStorage.getItem('pesquisas')) || [];
    const materiais = JSON.parse(localStorage.getItem('materiais')) || [];
    const turmas = JSON.parse(localStorage.getItem('turmas')) || [];
    
    // Filtrar por escola do professor
    const pesquisasDaEscola = pesquisas.filter(p => p.escolaId === professorLogado.escolaId);
    const materiaisDaEscola = materiais.filter(m => m.escolaId === professorLogado.escolaId);
    const turmasDaEscola = turmas.filter(t => t.escolaId === professorLogado.escolaId);
    
    // Atualizar contadores
    if (totalPesquisasElement) totalPesquisasElement.textContent = pesquisasDaEscola.length;
    if (totalMateriaisElement) totalMateriaisElement.textContent = materiaisDaEscola.length;
    if (totalTurmasElement) totalTurmasElement.textContent = turmasDaEscola.length;
    if (totalAtividadesElement) totalAtividadesElement.textContent = pesquisasDaEscola.length + materiaisDaEscola.length;
    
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
            pesquisasRecentesElement.innerHTML = '<p class="empty-state">Nenhuma pesquisa disponível.</p>';
        }
    }
    
    // Carregar materiais recentes
    const materiaisRecentesElement = document.getElementById('materiais-recentes');
    if (materiaisRecentesElement) {
        if (materiaisDaEscola.length > 0) {
            // Ordenar por data (mais recentes primeiro)
            materiaisDaEscola.sort((a, b) => new Date(b.dataCriacao) - new Date(a.dataCriacao));
            
            // Limpar conteúdo atual
            materiaisRecentesElement.innerHTML = '';
            
            // Exibir os 5 materiais mais recentes
            const materiaisRecentes = materiaisDaEscola.slice(0, 5);
            materiaisRecentes.forEach(material => {
                const materialItem = document.createElement('div');
                materialItem.className = 'material-item';
                materialItem.style.cssText = `
                    background: #fff;
                    border: 1px solid #e0e0e0;
                    border-radius: 8px;
                    padding: 15px;
                    margin-bottom: 15px;
                `;
                
                let icone = 'file-alt';
                if (material.tipo === 'video') icone = 'video';
                else if (material.tipo === 'documento') icone = 'file-pdf';
                else if (material.tipo === 'link') icone = 'link';
                
                materialItem.innerHTML = `
                    <div style="display: flex; align-items: center; gap: 10px;">
                        <i class="fas fa-${icone}" style="color: #3498db; font-size: 1.5rem;"></i>
                        <div style="flex: 1;">
                            <h3 style="margin: 0 0 5px; color: #2c3e50;">${material.titulo}</h3>
                            <p style="margin: 0 0 5px; color: #7f8c8d;">${material.descricao.substring(0, 80)}${material.descricao.length > 80 ? '...' : ''}</p>
                            <small style="color: #95a5a6;">${formatarData(material.dataCriacao)}</small>
                        </div>
                    </div>
                    <a href="materiais.html?id=${material.id}" class="btn-secundario" style="text-decoration: none; margin-top: 10px; display: inline-block;">Ver material</a>
                `;
                materiaisRecentesElement.appendChild(materialItem);
            });
        } else {
            materiaisRecentesElement.innerHTML = '<p class="empty-state">Nenhum material disponível.</p>';
        }
    }
}
