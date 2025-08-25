// JavaScript para a página de pesquisas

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
        
        // Verificar se estamos na página de detalhes ou lista
        const urlParams = new URLSearchParams(window.location.search);
        const pesquisaId = urlParams.get('id');
        
        if (pesquisaId) {
            // Mostrar detalhes da pesquisa
            document.getElementById('lista-pesquisas').style.display = 'none';
            document.getElementById('detalhes-pesquisa').style.display = 'block';
            carregarDetalhesPesquisa(pesquisaId);
        } else {
            // Mostrar lista de pesquisas
            document.getElementById('lista-pesquisas').style.display = 'block';
            document.getElementById('detalhes-pesquisa').style.display = 'none';
            carregarPesquisas();
        }
        
        // Carregar turmas para o select
        carregarTurmas();
        
        // Configurar botões
        configurarBotoes();
    } else {
        // Escola pendente
        if (statusContainer) {
            statusContainer.innerHTML = `
                <div class="alert alert-warning">
                    <i class="fas fa-exclamation-triangle"></i>
                    <p>Sua escola está pendente de aprovação. O gerenciamento de pesquisas estará disponível após a aprovação.</p>
                </div>
            `;
        }
        
        if (aprovadoContainer) {
            aprovadoContainer.style.display = 'none';
        }
    }
});

// Carregar pesquisas da escola
function carregarPesquisas() {
    const escolaLogada = JSON.parse(localStorage.getItem('escolaLogada'));
    if (!escolaLogada) return;
    
    const pesquisasContainer = document.getElementById('pesquisas-container');
    if (!pesquisasContainer) return;
    
    // Obter pesquisas do localStorage
    const pesquisas = JSON.parse(localStorage.getItem('pesquisas')) || [];
    
    // Filtrar pesquisas da escola e pesquisas globais
    const pesquisasDaEscola = pesquisas.filter(p => p.escolaId === escolaLogada.id);
    const pesquisasGlobais = pesquisas.filter(p => p.global === true);
    
    // Combinar pesquisas da escola e globais
    const todasPesquisas = [...pesquisasDaEscola, ...pesquisasGlobais];
    
    // Ordenar por data (mais recentes primeiro)
    todasPesquisas.sort((a, b) => new Date(b.dataCriacao) - new Date(a.dataCriacao));
    
    // Exibir pesquisas
    if (todasPesquisas.length > 0) {
        // Limpar conteúdo atual
        pesquisasContainer.innerHTML = '';
        
        // Adicionar cada pesquisa
        todasPesquisas.forEach(pesquisa => {
            const pesquisaCard = document.createElement('div');
            pesquisaCard.className = 'pesquisa-card';
            
            // Determinar o público alvo
            let publicoAlvo = 'Todos os alunos';
            if (pesquisa.turmaId) {
                const turmas = JSON.parse(localStorage.getItem('turmas')) || [];
                const turma = turmas.find(t => t.id === pesquisa.turmaId);
                if (turma) {
                    publicoAlvo = `Turma: ${turma.nome}`;
                }
            }
            
            pesquisaCard.innerHTML = `
                <h3>
                    ${pesquisa.titulo}
                    ${pesquisa.global ? '<span class="badge badge-global">Global</span>' : ''}
                    <span class="badge badge-${pesquisa.tipo}">${pesquisa.tipo === 'objetiva' ? 'Objetiva' : 'Discursiva'}</span>
                </h3>
                <div class="pesquisa-info">
                    <p><i class="fas fa-calendar"></i> ${formatarData(pesquisa.dataCriacao)}</p>
                    <p><i class="fas fa-users"></i> ${publicoAlvo}</p>
                    <p><i class="fas fa-align-left"></i> ${pesquisa.descricao.substring(0, 100)}${pesquisa.descricao.length > 100 ? '...' : ''}</p>
                </div>
                <div class="pesquisa-acoes">
                    <button class="btn-ver" data-id="${pesquisa.id}"><i class="fas fa-eye"></i> Ver Resultados</button>
                    ${!pesquisa.global ? `
                        <button class="btn-editar" data-id="${pesquisa.id}"><i class="fas fa-edit"></i> Editar</button>
                        <button class="btn-remover" data-id="${pesquisa.id}"><i class="fas fa-trash"></i> Remover</button>
                    ` : ''}
                </div>
            `;
            pesquisasContainer.appendChild(pesquisaCard);
            
            // Configurar botões de ação
            const btnVer = pesquisaCard.querySelector('.btn-ver');
            btnVer.addEventListener('click', function() {
                window.location.href = `pesquisas.html?id=${pesquisa.id}`;
            });
            
            if (!pesquisa.global) {
                const btnEditar = pesquisaCard.querySelector('.btn-editar');
                btnEditar.addEventListener('click', function() {
                    abrirModalEditar(pesquisa.id);
                });
                
                const btnRemover = pesquisaCard.querySelector('.btn-remover');
                btnRemover.addEventListener('click', function() {
                    confirmarRemoverPesquisa(pesquisa.id);
                });
            }
        });
    } else {
        pesquisasContainer.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-chart-bar"></i>
                <h3>Nenhuma pesquisa encontrada</h3>
                <p>Crie uma nova pesquisa para coletar feedback dos alunos.</p>
            </div>
        `;
    }
}

// Carregar detalhes de uma pesquisa específica
function carregarDetalhesPesquisa(pesquisaId) {
    // Obter pesquisas do localStorage
    const pesquisas = JSON.parse(localStorage.getItem('pesquisas')) || [];
    const pesquisa = pesquisas.find(p => p.id === pesquisaId);
    
    if (!pesquisa) {
        alert('Pesquisa não encontrada.');
        window.location.href = 'pesquisas.html';
        return;
    }
    
    // Preencher detalhes da pesquisa
    document.getElementById('pesquisa-titulo').textContent = pesquisa.titulo;
    document.getElementById('pesquisa-data').textContent = formatarData(pesquisa.dataCriacao);
    document.getElementById('pesquisa-tipo').textContent = pesquisa.tipo === 'objetiva' ? 'Objetiva' : 'Discursiva';
    
    // Determinar o público alvo
    let publicoAlvo = 'Todos os alunos';
    if (pesquisa.turmaId) {
        const turmas = JSON.parse(localStorage.getItem('turmas')) || [];
        const turma = turmas.find(t => t.id === pesquisa.turmaId);
        if (turma) {
            publicoAlvo = `Turma: ${turma.nome}`;
        }
    }
    document.getElementById('pesquisa-publico').textContent = publicoAlvo;
    
    document.getElementById('pesquisa-descricao').textContent = pesquisa.descricao;
    
    // Carregar resultados
    carregarResultadosPesquisa(pesquisa);
}

// Carregar resultados da pesquisa
function carregarResultadosPesquisa(pesquisa) {
    const resultadosContent = document.getElementById('resultados-content');
    if (!resultadosContent) return;
    
    // Obter respostas do localStorage
    const respostas = JSON.parse(localStorage.getItem('respostas')) || [];
    
    // Filtrar respostas para esta pesquisa
    const respostasDaPesquisa = respostas.filter(r => r.pesquisaId === pesquisa.id);
    
    if (respostasDaPesquisa.length === 0) {
        resultadosContent.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-chart-bar"></i>
                <h3>Nenhuma resposta recebida</h3>
                <p>Ainda não há respostas para esta pesquisa.</p>
            </div>
        `;
        return;
    }
    
    // Exibir resultados com base no tipo de pesquisa
    if (pesquisa.tipo === 'objetiva') {
        // Pesquisa objetiva - mostrar gráficos
        resultadosContent.innerHTML = '';
        
        // Calcular totais para cada opção
        const totalRespostas = respostasDaPesquisa.length;
        
        // Para cada opção, contar respostas
        pesquisa.opcoes.forEach(opcao => {
            const respostasParaOpcao = respostasDaPesquisa.filter(r => r.opcaoId === opcao.id).length;
            const porcentagem = totalRespostas > 0 ? (respostasParaOpcao / totalRespostas) * 100 : 0;
            
            const opcaoResultado = document.createElement('div');
            opcaoResultado.className = 'opcao-resultado';
            opcaoResultado.innerHTML = `
                <div class="opcao-resultado-header">
                    <span class="opcao-resultado-texto">${opcao.texto}</span>
                    <span class="opcao-resultado-valor">${respostasParaOpcao} (${porcentagem.toFixed(1)}%)</span>
                </div>
                <div class="opcao-resultado-barra">
                    <div class="opcao-resultado-progresso" style="width: ${porcentagem}%"></div>
                </div>
            `;
            resultadosContent.appendChild(opcaoResultado);
        });
        
        // Adicionar total de respostas
        const totalElement = document.createElement('div');
        totalElement.className = 'total-respostas';
        totalElement.innerHTML = `<p><strong>Total de respostas:</strong> ${totalRespostas}</p>`;
        resultadosContent.appendChild(totalElement);
    } else {
        // Pesquisa discursiva - mostrar lista de respostas
        resultadosContent.innerHTML = `<p><strong>Total de respostas:</strong> ${respostasDaPesquisa.length}</p>`;
        
        const respostasDiscursivas = document.createElement('div');
        respostasDiscursivas.className = 'respostas-discursivas';
        
        // Ordenar por data (mais recentes primeiro)
        respostasDaPesquisa.sort((a, b) => new Date(b.dataCriacao) - new Date(a.dataCriacao));
        
        respostasDaPesquisa.forEach(resposta => {
            const respostaElement = document.createElement('div');
            respostaElement.className = 'resposta-discursiva';
            
            // Obter nome do aluno
            const alunos = JSON.parse(localStorage.getItem('alunos')) || [];
            const aluno = alunos.find(a => a.id === resposta.alunoId);
            const nomeAluno = aluno ? aluno.nome : 'Aluno não identificado';
            
            respostaElement.innerHTML = `
                <p>${resposta.texto}</p>
                <div class="resposta-discursiva-meta">
                    <span>Data: ${formatarData(resposta.dataCriacao)}</span>
                </div>
            `;
            respostasDiscursivas.appendChild(respostaElement);
        });
        
        resultadosContent.appendChild(respostasDiscursivas);
    }
}

// Carregar turmas para o select
function carregarTurmas() {
    const escolaLogada = JSON.parse(localStorage.getItem('escolaLogada'));
    if (!escolaLogada) return;
    
    const turmaSelect = document.getElementById('pesquisa-turma');
    if (!turmaSelect) return;
    
    // Manter a opção padrão
    turmaSelect.innerHTML = '<option value="">Todos os alunos</option>';
    
    // Obter turmas do localStorage
    const turmas = JSON.parse(localStorage.getItem('turmas')) || [];
    
    // Filtrar turmas da escola
    const turmasDaEscola = turmas.filter(turma => turma.escolaId === escolaLogada.id);
    
    // Adicionar opções de turma
    turmasDaEscola.forEach(turma => {
        const option = document.createElement('option');
        option.value = turma.id;
        option.textContent = turma.nome;
        turmaSelect.appendChild(option);
    });
}

// Configurar botões da página
function configurarBotoes() {
    // Botão para voltar à lista de pesquisas
    const btnVoltar = document.getElementById('btn-voltar');
    if (btnVoltar) {
        btnVoltar.addEventListener('click', function() {
            window.location.href = 'pesquisas.html';
        });
    }
    
    // Botão para abrir modal de nova pesquisa
    const btnNovaPesquisa = document.getElementById('btn-nova-pesquisa');
    if (btnNovaPesquisa) {
        btnNovaPesquisa.addEventListener('click', function() {
            abrirModalNovo();
        });
    }
    
    // Configurar modal
    const modal = document.getElementById('modal-pesquisa');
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
            salvarPesquisa();
        });
    }
    
    // Configurar tipo de pesquisa e opções
    const tipoSelect = document.getElementById('pesquisa-tipo-input');
    const opcoesContainer = document.getElementById('pesquisa-opcoes');
    
    if (tipoSelect && opcoesContainer) {
        tipoSelect.addEventListener('change', function() {
            opcoesContainer.style.display = this.value === 'objetiva' ? 'block' : 'none';
        });
    }
    
    // Botão para adicionar opção
    const btnAdicionarOpcao = document.getElementById('btn-adicionar-opcao');
    if (btnAdicionarOpcao && opcoesContainer) {
        btnAdicionarOpcao.addEventListener('click', function() {
            const opcoes = opcoesContainer.querySelectorAll('.opcao-item');
            const novaOpcao = document.createElement('div');
            novaOpcao.className = 'opcao-item';
            novaOpcao.innerHTML = `
                <input type="text" placeholder="Opção ${opcoes.length + 1}">
                <button type="button" class="btn-remover-opcao"><i class="fas fa-times"></i></button>
            `;
            
            // Inserir antes do botão de adicionar
            opcoesContainer.insertBefore(novaOpcao, btnAdicionarOpcao);
            
            // Configurar botão de remover
            const btnRemover = novaOpcao.querySelector('.btn-remover-opcao');
            btnRemover.addEventListener('click', function() {
                opcoesContainer.removeChild(novaOpcao);
            });
        });
    }
}

// Abrir modal para nova pesquisa
function abrirModalNovo() {
    const modal = document.getElementById('modal-pesquisa');
    const modalTitulo = document.getElementById('modal-titulo');
    const formPesquisa = document.getElementById('form-pesquisa');
    const pesquisaId = document.getElementById('pesquisa-id');
    const tipoSelect = document.getElementById('pesquisa-tipo-input');
    const opcoesContainer = document.getElementById('pesquisa-opcoes');
    
    if (modal && modalTitulo && formPesquisa && pesquisaId && tipoSelect && opcoesContainer) {
        modalTitulo.textContent = 'Nova Pesquisa';
        formPesquisa.reset();
        pesquisaId.value = '';
        
        // Resetar opções
        opcoesContainer.innerHTML = `
            <label>Opções (para pesquisa objetiva)</label>
            <div class="opcao-item">
                <input type="text" placeholder="Opção 1">
            </div>
            <div class="opcao-item">
                <input type="text" placeholder="Opção 2">
            </div>
            <button type="button" id="btn-adicionar-opcao" class="btn-secundario">+ Adicionar Opção</button>
        `;
        
        // Configurar botão de adicionar opção
        const btnAdicionarOpcao = opcoesContainer.querySelector('#btn-adicionar-opcao');
        if (btnAdicionarOpcao) {
            btnAdicionarOpcao.addEventListener('click', function() {
                const opcoes = opcoesContainer.querySelectorAll('.opcao-item');
                const novaOpcao = document.createElement('div');
                novaOpcao.className = 'opcao-item';
                novaOpcao.innerHTML = `
                    <input type="text" placeholder="Opção ${opcoes.length + 1}">
                    <button type="button" class="btn-remover-opcao"><i class="fas fa-times"></i></button>
                `;
                
                // Inserir antes do botão de adicionar
                opcoesContainer.insertBefore(novaOpcao, btnAdicionarOpcao);
                
                // Configurar botão de remover
                const btnRemover = novaOpcao.querySelector('.btn-remover-opcao');
                btnRemover.addEventListener('click', function() {
                    opcoesContainer.removeChild(novaOpcao);
                });
            });
        }
        
        // Mostrar opções para pesquisa objetiva
        opcoesContainer.style.display = tipoSelect.value === 'objetiva' ? 'block' : 'none';
        
        modal.style.display = 'flex';
    }
}

// Abrir modal para editar pesquisa
function abrirModalEditar(id) {
    const pesquisas = JSON.parse(localStorage.getItem('pesquisas')) || [];
    const pesquisa = pesquisas.find(p => p.id === id);
    
    if (!pesquisa) return;
    
    const modal = document.getElementById('modal-pesquisa');
    const modalTitulo = document.getElementById('modal-titulo');
    const pesquisaId = document.getElementById('pesquisa-id');
    const pesquisaTitulo = document.getElementById('pesquisa-titulo-input');
    const pesquisaDescricao = document.getElementById('pesquisa-descricao-input');
    const pesquisaTipo = document.getElementById('pesquisa-tipo-input');
    const pesquisaTurma = document.getElementById('pesquisa-turma');
    const opcoesContainer = document.getElementById('pesquisa-opcoes');
    
    if (modal && modalTitulo && pesquisaId && pesquisaTitulo && pesquisaDescricao && pesquisaTipo && pesquisaTurma && opcoesContainer) {
        modalTitulo.textContent = 'Editar Pesquisa';
        pesquisaId.value = pesquisa.id;
        pesquisaTitulo.value = pesquisa.titulo;
        pesquisaDescricao.value = pesquisa.descricao;
        pesquisaTipo.value = pesquisa.tipo;
        pesquisaTurma.value = pesquisa.turmaId || '';
        
        // Resetar opções
        opcoesContainer.innerHTML = `
            <label>Opções (para pesquisa objetiva)</label>
            <button type="button" id="btn-adicionar-opcao" class="btn-secundario">+ Adicionar Opção</button>
        `;
        
        // Se for objetiva, adicionar opções existentes
        if (pesquisa.tipo === 'objetiva' && pesquisa.opcoes && pesquisa.opcoes.length > 0) {
            const btnAdicionarOpcao = opcoesContainer.querySelector('#btn-adicionar-opcao');
            
            pesquisa.opcoes.forEach(opcao => {
                const opcaoItem = document.createElement('div');
                opcaoItem.className = 'opcao-item';
                opcaoItem.innerHTML = `
                    <input type="text" placeholder="Opção" value="${opcao.texto}">
                    <button type="button" class="btn-remover-opcao"><i class="fas fa-times"></i></button>
                `;
                
                // Inserir antes do botão de adicionar
                opcoesContainer.insertBefore(opcaoItem, btnAdicionarOpcao);
                
                // Configurar botão de remover
                const btnRemover = opcaoItem.querySelector('.btn-remover-opcao');
                btnRemover.addEventListener('click', function() {
                    opcoesContainer.removeChild(opcaoItem);
                });
            });
        } else if (pesquisa.tipo === 'objetiva') {
            // Adicionar opções padrão se não houver
            const btnAdicionarOpcao = opcoesContainer.querySelector('#btn-adicionar-opcao');
            
            for (let i = 1; i <= 2; i++) {
                const opcaoItem = document.createElement('div');
                opcaoItem.className = 'opcao-item';
                opcaoItem.innerHTML = `
                    <input type="text" placeholder="Opção ${i}">
                    <button type="button" class="btn-remover-opcao"><i class="fas fa-times"></i></button>
                `;
                
                // Inserir antes do botão de adicionar
                opcoesContainer.insertBefore(opcaoItem, btnAdicionarOpcao);
                
                // Configurar botão de remover
                const btnRemover = opcaoItem.querySelector('.btn-remover-opcao');
                btnRemover.addEventListener('click', function() {
                    opcoesContainer.removeChild(opcaoItem);
                });
            }
        }
        
        // Configurar botão de adicionar opção
        const btnAdicionarOpcao = opcoesContainer.querySelector('#btn-adicionar-opcao');
        if (btnAdicionarOpcao) {
            btnAdicionarOpcao.addEventListener('click', function() {
                const opcoes = opcoesContainer.querySelectorAll('.opcao-item');
                const novaOpcao = document.createElement('div');
                novaOpcao.className = 'opcao-item';
                novaOpcao.innerHTML = `
                    <input type="text" placeholder="Opção ${opcoes.length + 1}">
                    <button type="button" class="btn-remover-opcao"><i class="fas fa-times"></i></button>
                `;
                
                // Inserir antes do botão de adicionar
                opcoesContainer.insertBefore(novaOpcao, btnAdicionarOpcao);
                
                // Configurar botão de remover
                const btnRemover = novaOpcao.querySelector('.btn-remover-opcao');
                btnRemover.addEventListener('click', function() {
                    opcoesContainer.removeChild(novaOpcao);
                });
            });
        }
        
        // Mostrar/ocultar opções com base no tipo
        opcoesContainer.style.display = pesquisa.tipo === 'objetiva' ? 'block' : 'none';
        
        modal.style.display = 'flex';
    }
}

// Fechar modal
function fecharModal() {
    const modal = document.getElementById('modal-pesquisa');
    if (modal) {
        modal.style.display = 'none';
    }
}

// Salvar pesquisa (nova ou edição)
function salvarPesquisa() {
    const escolaLogada = JSON.parse(localStorage.getItem('escolaLogada'));
    if (!escolaLogada) return;
    
    const pesquisaId = document.getElementById('pesquisa-id').value;
    const pesquisaTitulo = document.getElementById('pesquisa-titulo-input').value.trim();
    const pesquisaDescricao = document.getElementById('pesquisa-descricao-input').value.trim();
    const pesquisaTipo = document.getElementById('pesquisa-tipo-input').value;
    const pesquisaTurma = document.getElementById('pesquisa-turma').value;
    
    // Validar campos
    if (!pesquisaTitulo || !pesquisaDescricao) {
        alert('Por favor, preencha todos os campos obrigatórios.');
        return;
    }
    
    // Se for objetiva, validar opções
    let opcoes = [];
    if (pesquisaTipo === 'objetiva') {
        const opcoesContainer = document.getElementById('pesquisa-opcoes');
        const opcoesInputs = opcoesContainer.querySelectorAll('.opcao-item input');
        
        if (opcoesInputs.length < 2) {
            alert('Adicione pelo menos duas opções para a pesquisa objetiva.');
            return;
        }
        
        // Adicionar cada opção
        opcoesInputs.forEach((input, index) => {
            const opcaoTexto = input.value.trim();
            if (opcaoTexto) {
                opcoes.push({
                    id: index + 1,
                    texto: opcaoTexto,
                    respostas: 0
                });
            }
        });
        
        if (opcoes.length < 2) {
            alert('Adicione pelo menos duas opções válidas para a pesquisa objetiva.');
            return;
        }
    }
    
    // Obter pesquisas do localStorage
    const pesquisas = JSON.parse(localStorage.getItem('pesquisas')) || [];
    
    if (pesquisaId) {
        // Edição de pesquisa existente
        const pesquisaIndex = pesquisas.findIndex(p => p.id === pesquisaId);
        
        if (pesquisaIndex !== -1) {
            pesquisas[pesquisaIndex] = {
                ...pesquisas[pesquisaIndex],
                titulo: pesquisaTitulo,
                descricao: pesquisaDescricao,
                tipo: pesquisaTipo,
                turmaId: pesquisaTurma || null,
                opcoes: pesquisaTipo === 'objetiva' ? opcoes : [],
                dataAtualizacao: new Date().toISOString()
            };
            
            // Salvar no localStorage
            localStorage.setItem('pesquisas', JSON.stringify(pesquisas));
            
            // Fechar modal e recarregar pesquisas
            fecharModal();
            carregarPesquisas();
            
            // Exibir mensagem de sucesso
            alert('Pesquisa atualizada com sucesso!');
        }
    } else {
        // Nova pesquisa
        const novaPesquisa = {
            id: gerarId(),
            escolaId: escolaLogada.id,
            titulo: pesquisaTitulo,
            descricao: pesquisaDescricao,
            tipo: pesquisaTipo,
            turmaId: pesquisaTurma || null,
            opcoes: pesquisaTipo === 'objetiva' ? opcoes : [],
            global: false,
            dataCriacao: new Date().toISOString()
        };
        
        // Adicionar ao array
        pesquisas.push(novaPesquisa);
        
        // Salvar no localStorage
        localStorage.setItem('pesquisas', JSON.stringify(pesquisas));
        
        // Fechar modal e recarregar pesquisas
        fecharModal();
        carregarPesquisas();
        
        // Exibir mensagem de sucesso
        alert('Pesquisa criada com sucesso!');
    }
}

// Confirmar remoção de pesquisa
function confirmarRemoverPesquisa(id) {
    if (confirm('Tem certeza que deseja remover esta pesquisa? Todas as respostas associadas também serão removidas.')) {
        removerPesquisa(id);
    }
}

// Remover pesquisa
function removerPesquisa(id) {
    // Obter pesquisas do localStorage
    const pesquisas = JSON.parse(localStorage.getItem('pesquisas')) || [];
    
    // Filtrar pesquisas, removendo a pesquisa com o ID especificado
    const pesquisasAtualizadas = pesquisas.filter(pesquisa => pesquisa.id !== id);
    
    // Salvar no localStorage
    localStorage.setItem('pesquisas', JSON.stringify(pesquisasAtualizadas));
    
    // Remover respostas associadas
    const respostas = JSON.parse(localStorage.getItem('respostas')) || [];
    const respostasAtualizadas = respostas.filter(resposta => resposta.pesquisaId !== id);
    localStorage.setItem('respostas', JSON.stringify(respostasAtualizadas));
    
    // Recarregar pesquisas
    carregarPesquisas();
    
    // Exibir mensagem de sucesso
    alert('Pesquisa removida com sucesso!');
}