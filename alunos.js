// JavaScript para a página de gerenciamento de alunos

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
        carregarAlunos();
        
        // Carregar turmas para o select
        carregarTurmas();
        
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
    
    // Obter alunos do localStorage
    const alunos = JSON.parse(localStorage.getItem('alunos')) || [];
    const alunosDaEscola = alunos.filter(aluno => aluno.escolaId === escolaLogada.id);
    
    // Atualizar estatísticas
    const totalAlunos = document.getElementById('total-alunos');
    const alunosTurmas = document.getElementById('alunos-turmas');
    const alunosRecentes = document.getElementById('alunos-recentes');
    
    if (totalAlunos) {
        totalAlunos.textContent = alunosDaEscola.length;
    }
    
    if (alunosTurmas) {
        // Contar alunos que estão em turmas
        const alunosEmTurmas = alunosDaEscola.filter(aluno => aluno.turmaId);
        alunosTurmas.textContent = alunosEmTurmas.length;
    }
    
    if (alunosRecentes) {
        // Contar alunos adicionados no mês atual
        const mesAtual = new Date().getMonth();
        const anoAtual = new Date().getFullYear();
        const alunosRecentesCount = alunosDaEscola.filter(aluno => {
            const dataCriacao = new Date(aluno.dataCriacao);
            return dataCriacao.getMonth() === mesAtual && dataCriacao.getFullYear() === anoAtual;
        }).length;
        alunosRecentes.textContent = alunosRecentesCount;
    }
}

// Carregar alunos da escola
function carregarAlunos() {
    const escolaLogada = JSON.parse(localStorage.getItem('escolaLogada'));
    if (!escolaLogada) return;
    
    const alunosContainer = document.getElementById('alunos-container');
    if (!alunosContainer) return;
    
    // Obter alunos do localStorage
    const alunos = JSON.parse(localStorage.getItem('alunos')) || [];
    
    // Filtrar alunos da escola
    const alunosDaEscola = alunos.filter(aluno => aluno.escolaId === escolaLogada.id);
    
    // Exibir alunos
    if (alunosDaEscola.length > 0) {
        // Limpar conteúdo atual
        alunosContainer.innerHTML = '';
        
        // Adicionar cada aluno
        alunosDaEscola.forEach(aluno => {
            const alunoCard = document.createElement('div');
            alunoCard.className = 'aluno-card';
            alunoCard.innerHTML = `
                <h3>${aluno.nome}</h3>
                <div class="aluno-info">
                    <p><i class="fas fa-calendar"></i> ${formatarDataNascimento(aluno.nascimento)}</p>
                    <p><i class="fas fa-users"></i> ${aluno.turmaId ? obterNomeTurma(aluno.turmaId) : 'Sem turma'}</p>
                </div>
                <div class="aluno-acoes">
                    <button class="btn-editar" data-id="${aluno.id}"><i class="fas fa-edit"></i> Editar</button>
                    <button class="btn-remover" data-id="${aluno.id}"><i class="fas fa-trash"></i> Remover</button>
                </div>
            `;
            alunosContainer.appendChild(alunoCard);
            
            // Configurar botões de ação
            const btnEditar = alunoCard.querySelector('.btn-editar');
            btnEditar.addEventListener('click', function() {
                abrirModalEditar(aluno.id);
            });
            
            const btnRemover = alunoCard.querySelector('.btn-remover');
            btnRemover.addEventListener('click', function() {
                confirmarRemoverAluno(aluno.id);
            });
        });
    } else {
        alunosContainer.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-user-graduate"></i>
                <h3>Nenhum aluno cadastrado</h3>
                <p>Adicione alunos manualmente ou importe via Excel.</p>
            </div>
        `;
    }
}

// Carregar turmas para o select
function carregarTurmas() {
    const escolaLogada = JSON.parse(localStorage.getItem('escolaLogada'));
    if (!escolaLogada) return;
    
    const turmaSelect = document.getElementById('aluno-turma');
    if (!turmaSelect) return;
    
    // Manter a opção padrão
    turmaSelect.innerHTML = '<option value="">Selecione uma turma</option>';
    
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

// Obter nome da turma pelo ID
function obterNomeTurma(turmaId) {
    const turmas = JSON.parse(localStorage.getItem('turmas')) || [];
    const turma = turmas.find(t => t.id === turmaId);
    return turma ? turma.nome : 'Turma não encontrada';
}

// Formatar data de nascimento
function formatarDataNascimento(dataString) {
    const data = new Date(dataString);
    return data.toLocaleDateString('pt-BR');
}

// Configurar botões da página
function configurarBotoes() {
    // Botão para abrir modal de novo aluno
    const btnNovoAluno = document.getElementById('btn-novo-aluno');
    if (btnNovoAluno) {
        btnNovoAluno.addEventListener('click', function() {
            abrirModalNovo();
        });
    }
    
    // Botão para mostrar/ocultar área de upload
    const btnImportarExcel = document.getElementById('btn-importar-excel');
    const uploadContainer = document.getElementById('upload-container');
    if (btnImportarExcel && uploadContainer) {
        btnImportarExcel.addEventListener('click', function() {
            if (uploadContainer.style.display === 'none') {
                uploadContainer.style.display = 'block';
            } else {
                uploadContainer.style.display = 'none';
            }
        });
    }
    
    // Configurar área de upload
    const uploadArea = document.getElementById('upload-area');
    const excelFileInput = document.getElementById('excel-file');
    if (uploadArea && excelFileInput) {
        uploadArea.addEventListener('click', function() {
            excelFileInput.click();
        });
        
        uploadArea.addEventListener('dragover', function(e) {
            e.preventDefault();
            uploadArea.classList.add('dragover');
        });
        
        uploadArea.addEventListener('dragleave', function() {
            uploadArea.classList.remove('dragover');
        });
        
        uploadArea.addEventListener('drop', function(e) {
            e.preventDefault();
            uploadArea.classList.remove('dragover');
            
            if (e.dataTransfer.files.length) {
                excelFileInput.files = e.dataTransfer.files;
                const fileName = e.dataTransfer.files[0].name;
                uploadArea.querySelector('h4').textContent = `Arquivo selecionado: ${fileName}`;
            }
        });
        
        excelFileInput.addEventListener('change', function() {
            if (excelFileInput.files.length) {
                const fileName = excelFileInput.files[0].name;
                uploadArea.querySelector('h4').textContent = `Arquivo selecionado: ${fileName}`;
            }
        });
    }
    
    // Botão para processar arquivo Excel
    const btnProcessarExcel = document.getElementById('btn-processar-excel');
    if (btnProcessarExcel && excelFileInput) {
        btnProcessarExcel.addEventListener('click', function() {
            processarArquivoExcel();
        });
    }
    
    // Configurar modal
    const modal = document.getElementById('modal-aluno');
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
            salvarAluno();
        });
    }
}

// Abrir modal para novo aluno
function abrirModalNovo() {
    const modal = document.getElementById('modal-aluno');
    const modalTitulo = document.getElementById('modal-titulo');
    const formAluno = document.getElementById('form-aluno');
    const alunoId = document.getElementById('aluno-id');
    
    if (modal && modalTitulo && formAluno && alunoId) {
        modalTitulo.textContent = 'Novo Aluno';
        formAluno.reset();
        alunoId.value = '';
        modal.style.display = 'flex';
    }
}

// Abrir modal para editar aluno
function abrirModalEditar(id) {
    const alunos = JSON.parse(localStorage.getItem('alunos')) || [];
    const aluno = alunos.find(a => a.id === id);
    
    if (!aluno) return;
    
    const modal = document.getElementById('modal-aluno');
    const modalTitulo = document.getElementById('modal-titulo');
    const alunoId = document.getElementById('aluno-id');
    const alunoNome = document.getElementById('aluno-nome');
    const alunoNascimento = document.getElementById('aluno-nascimento');
    const alunoSenha = document.getElementById('aluno-senha');
    const alunoTurma = document.getElementById('aluno-turma');
    
    if (modal && modalTitulo && alunoId && alunoNome && alunoNascimento && alunoSenha && alunoTurma) {
        modalTitulo.textContent = 'Editar Aluno';
        alunoId.value = aluno.id;
        alunoNome.value = aluno.nome;
        
        // Formatar data para o input date
        const data = new Date(aluno.nascimento);
        const dataFormatada = data.toISOString().split('T')[0];
        alunoNascimento.value = dataFormatada;
        
        alunoSenha.value = aluno.senha;
        alunoTurma.value = aluno.turmaId || '';
        
        modal.style.display = 'flex';
    }
}

// Fechar modal
function fecharModal() {
    const modal = document.getElementById('modal-aluno');
    if (modal) {
        modal.style.display = 'none';
    }
}

// Salvar aluno (novo ou edição)
function salvarAluno() {
    const escolaLogada = JSON.parse(localStorage.getItem('escolaLogada'));
    if (!escolaLogada) return;
    
    const alunoId = document.getElementById('aluno-id').value;
    const alunoNome = document.getElementById('aluno-nome').value.trim();
    const alunoNascimento = document.getElementById('aluno-nascimento').value;
    const alunoSenha = document.getElementById('aluno-senha').value.trim();
    const alunoTurma = document.getElementById('aluno-turma').value;
    
    // Validar campos
    if (!alunoNome || !alunoNascimento || !alunoSenha) {
        mostrarNotificacao('Por favor, preencha todos os campos obrigatórios.', 'error');
        return;
    }
    
    if (alunoSenha.length < 6) {
        mostrarNotificacao('A senha deve ter pelo menos 6 caracteres.', 'error');
        return;
    }
    
    // Obter alunos do localStorage
    const alunos = JSON.parse(localStorage.getItem('alunos')) || [];
    
    if (alunoId) {
        // Edição de aluno existente
        const alunoIndex = alunos.findIndex(a => a.id === alunoId);
        
        if (alunoIndex !== -1) {
            alunos[alunoIndex] = {
                ...alunos[alunoIndex],
                nome: alunoNome,
                nascimento: alunoNascimento,
                senha: alunoSenha,
                turmaId: alunoTurma || null,
                dataAtualizacao: new Date().toISOString()
            };
            
            // Salvar no localStorage
            localStorage.setItem('alunos', JSON.stringify(alunos));
            
            // Fechar modal e recarregar dados
            fecharModal();
            carregarDadosDashboard();
            carregarAlunos();
            
            // Exibir mensagem de sucesso
            mostrarNotificacao('Aluno atualizado com sucesso!', 'success');
        }
    } else {
        // Novo aluno
        const novoAluno = {
            id: gerarId(),
            escolaId: escolaLogada.id,
            nome: alunoNome,
            nascimento: alunoNascimento,
            senha: alunoSenha,
            turmaId: alunoTurma || null,
            dataCriacao: new Date().toISOString()
        };
        
        // Adicionar ao array
        alunos.push(novoAluno);
        
        // Salvar no localStorage
        localStorage.setItem('alunos', JSON.stringify(alunos));
        
        // Fechar modal e recarregar dados
        fecharModal();
        carregarDadosDashboard();
        carregarAlunos();
        
        // Exibir mensagem de sucesso
        mostrarNotificacao('Aluno adicionado com sucesso!', 'success');
    }
}

// Confirmar remoção de aluno
function confirmarRemoverAluno(id) {
    if (confirm('Tem certeza que deseja remover este aluno? Esta ação não pode ser desfeita.')) {
        removerAluno(id);
    }
}

// Remover aluno
function removerAluno(id) {
    const escolaLogada = JSON.parse(localStorage.getItem('escolaLogada'));
    if (!escolaLogada) return;
    
    // Obter alunos do localStorage
    const alunos = JSON.parse(localStorage.getItem('alunos')) || [];
    
    // Verificar se o aluno pertence à escola
    const aluno = alunos.find(a => a.id === id);
    if (!aluno || aluno.escolaId !== escolaLogada.id) {
        mostrarNotificacao('Você não tem permissão para excluir este aluno.', 'error');
        return;
    }
    
    // Filtrar alunos, removendo o aluno com o ID especificado
    const alunosAtualizados = alunos.filter(aluno => aluno.id !== id);
    
    // Salvar no localStorage
    localStorage.setItem('alunos', JSON.stringify(alunosAtualizados));
    
    // Recarregar dados
    carregarDadosDashboard();
    carregarAlunos();
    
    // Exibir mensagem de sucesso
    mostrarNotificacao('Aluno removido com sucesso!', 'success');
}

// Processar arquivo Excel
function processarArquivoExcel() {
    const escolaLogada = JSON.parse(localStorage.getItem('escolaLogada'));
    if (!escolaLogada) return;
    
    const excelFileInput = document.getElementById('excel-file');
    if (!excelFileInput || !excelFileInput.files.length) {
        mostrarNotificacao('Por favor, selecione um arquivo Excel.', 'error');
        return;
    }
    
    const file = excelFileInput.files[0];
    const reader = new FileReader();
    
    reader.onload = function(e) {
        try {
            const data = e.target.result;
            let alunosImportados = [];
            
            // Verificar tipo de arquivo
            if (file.name.endsWith('.csv')) {
                // Processar CSV
                const linhas = data.split('\n');
                
                linhas.forEach((linha, index) => {
                    // Pular linha de cabeçalho ou linhas vazias
                    if (index === 0 || !linha.trim()) return;
                    
                    const colunas = linha.split(';');
                    if (colunas.length >= 3) {
                        const nome = colunas[0].trim();
                        const nascimento = formatarDataParaISO(colunas[1].trim());
                        const senha = colunas[2].trim();
                        
                        if (nome && nascimento && senha) {
                            alunosImportados.push({
                                nome,
                                nascimento,
                                senha
                            });
                        }
                    }
                });
            } else {
                // Processar Excel (XLSX/XLS)
                const workbook = XLSX.read(data, { type: 'binary' });
                const sheetName = workbook.SheetNames[0];
                const worksheet = workbook.Sheets[sheetName];
                const json = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
                
                json.forEach((row, index) => {
                    // Pular linha de cabeçalho
                    if (index === 0) return;
                    
                    if (row.length >= 3) {
                        const nome = row[0];
                        const nascimento = formatarDataParaISO(row[1]);
                        const senha = row[2].toString();
                        
                        if (nome && nascimento && senha) {
                            alunosImportados.push({
                                nome,
                                nascimento,
                                senha
                            });
                        }
                    }
                });
            }
            
            if (alunosImportados.length === 0) {
                mostrarNotificacao('Nenhum aluno encontrado no arquivo ou formato inválido.', 'error');
                return;
            }
            
            // Confirmar importação
            if (confirm(`Foram encontrados ${alunosImportados.length} alunos no arquivo. Deseja importá-los?`)) {
                salvarAlunosImportados(alunosImportados);
            }
        } catch (error) {
            console.error('Erro ao processar arquivo:', error);
            mostrarNotificacao('Erro ao processar o arquivo. Verifique se o formato está correto.', 'error');
        }
    };
    
    if (file.name.endsWith('.csv')) {
        reader.readAsText(file);
    } else {
        reader.readAsBinaryString(file);
    }
}

// Formatar data para ISO
function formatarDataParaISO(dataString) {
    // Tentar diferentes formatos de data
    let data;
    
    // Formato DD/MM/AAAA
    if (dataString.includes('/')) {
        const partes = dataString.split('/');
        if (partes.length === 3) {
            data = new Date(partes[2], partes[1] - 1, partes[0]);
        }
    } 
    // Formato AAAA-MM-DD
    else if (dataString.includes('-')) {
        data = new Date(dataString);
    } 
    // Número de série do Excel
    else if (!isNaN(dataString)) {
        // Converter número de série do Excel para data JavaScript
        data = new Date((dataString - 25569) * 86400 * 1000);
    }
    
    // Verificar se a data é válida
    if (data && !isNaN(data.getTime())) {
        return data.toISOString().split('T')[0];
    }
    
    // Retornar data atual se não conseguir converter
    return new Date().toISOString().split('T')[0];
}

// Salvar alunos importados
function salvarAlunosImportados(alunosImportados) {
    const escolaLogada = JSON.parse(localStorage.getItem('escolaLogada'));
    if (!escolaLogada) return;
    
    // Obter alunos existentes
    const alunos = JSON.parse(localStorage.getItem('alunos')) || [];
    
    // Adicionar novos alunos
    const novosAlunos = alunosImportados.map(aluno => ({
        id: gerarId(),
        escolaId: escolaLogada.id,
        nome: aluno.nome,
        nascimento: aluno.nascimento,
        senha: aluno.senha,
        turmaId: null,
        dataCriacao: new Date().toISOString()
    }));
    
    // Concatenar arrays
    const alunosAtualizados = [...alunos, ...novosAlunos];
    
    // Salvar no localStorage
    localStorage.setItem('alunos', JSON.stringify(alunosAtualizados));
    
    // Limpar formulário de upload
    const excelFileInput = document.getElementById('excel-file');
    const uploadArea = document.getElementById('upload-area');
    if (excelFileInput && uploadArea) {
        excelFileInput.value = '';
        uploadArea.querySelector('h4').textContent = 'Arraste e solte seu arquivo Excel aqui';
    }
    
    // Ocultar área de upload
    const uploadContainer = document.getElementById('upload-container');
    if (uploadContainer) {
        uploadContainer.style.display = 'none';
    }
    
    // Recarregar dados
    carregarDadosDashboard();
    carregarAlunos();
    
    // Exibir mensagem de sucesso
    mostrarNotificacao(`${novosAlunos.length} alunos importados com sucesso!`, 'success');
}