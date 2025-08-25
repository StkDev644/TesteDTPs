document.addEventListener('DOMContentLoaded', function() {
    // Elementos do DOM
    const cadastroForm = document.getElementById('cadastro-form');
    const senhaInput = document.getElementById('senha');
    const termosCheckbox = document.getElementById('termos');
    const cadastroButton = document.querySelector('.btn-cadastro');
    const abrirTermosBtn = document.getElementById('abrir-termos');
    const modalTermos = document.getElementById('modal-termos');
    const fecharModalBtn = document.querySelector('.fechar-modal');
    const nomeEscolaInput = document.getElementById('nome-escola');
    const localizacaoInput = document.getElementById('localizacao');


    const escolasBrasileiras = [
    
        { nome: "Instituto Federal de Educação, Ciência e Tecnologia de Minas Gerais (IFMG) - Campus Betim", localizacao: "R. Itaguaçu, 595 - São Caetano, Betim - MG, 32677-562" },
        
    ];

    // Criar container para sugestões
    let sugestoesContainer = null;

    // Função para criar container de sugestões
    function criarContainerSugestoes() {
        if (!sugestoesContainer) {
            sugestoesContainer = document.createElement('div');
            sugestoesContainer.id = 'sugestoes-escolas';
            sugestoesContainer.style.cssText = `
                position: absolute;
                top: 100%;
                left: 0;
                right: 0;
                background: white;
                border: 1px solid #ddd;
                border-top: none;
                border-radius: 0 0 5px 5px;
                max-height: 200px;
                overflow-y: auto;
                z-index: 1000;
                display: none;
                box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
            `;
            
            // Inserir após o campo de nome da escola
            const nomeEscolaGroup = nomeEscolaInput.closest('.form-group');
            nomeEscolaGroup.style.position = 'relative';
            nomeEscolaGroup.appendChild(sugestoesContainer);
        }
    }

    // Função para buscar escolas reais via API (simulada)
    async function buscarEscolasReais(termo) {
        // Simular busca em API do Google Places
        const escolasEncontradas = [];
        
        // Buscar em escolas brasileiras locais
        const escolasLocais = escolasBrasileiras.filter(escola => {
            const nomeLower = escola.nome.toLowerCase();
            const localizacaoLower = escola.localizacao.toLowerCase();
            const termoLower = termo.toLowerCase();
            
            return nomeLower.includes(termoLower) || localizacaoLower.includes(termoLower);
        });
        
        escolasEncontradas.push(...escolasLocais);
        
        // Simular busca em API externa (Google Places)
        if (termo.length >= 3) {
            try {
                // Simular resposta da API do Google
                const escolasAPI = await simularBuscaGoogle(termo);
                escolasEncontradas.push(...escolasAPI);
            } catch (error) {
                console.log('Erro na busca da API:', error);
            }
        }
        
        return escolasEncontradas;
    }
    
    // Simular busca no Google Places
    async function simularBuscaGoogle(termo) {
        // Simular delay da API
        await new Promise(resolve => setTimeout(resolve, 300));
        
        const escolasSimuladas = [
            {
                nome: `${termo} Escola Municipal`,
                localizacao: `Rua ${termo}, 100, Centro, ${termo}, MG`
            },
            {
                nome: `Colégio ${termo}`,
                localizacao: `Av. ${termo}, 200, ${termo}, MG`
            },
            {
                nome: `Instituto ${termo}`,
                localizacao: `Rua ${termo}, 300, ${termo}, MG`
            }
        ];
        
        return escolasSimuladas;
    }

    // Função para mostrar sugestões melhorada
    async function mostrarSugestoes(texto) {
        if (!texto || texto.length < 1) {
            if (sugestoesContainer) {
                sugestoesContainer.style.display = 'none';
            }
            return;
        }

        // Buscar escolas reais
        const escolasEncontradas = await buscarEscolasReais(texto);
        
        // Ordenar por relevância
        const sugestoes = escolasEncontradas
            .sort((a, b) => {
                const aStartsWith = a.nome.toLowerCase().startsWith(texto.toLowerCase());
                const bStartsWith = b.nome.toLowerCase().startsWith(texto.toLowerCase());
                
                if (aStartsWith && !bStartsWith) return -1;
                if (!aStartsWith && bStartsWith) return 1;
                return 0;
            })
            .slice(0, 8); // Limitar a 8 sugestões

        if (sugestoes.length > 0) {
            criarContainerSugestoes();
            sugestoesContainer.innerHTML = '';
            
            sugestoes.forEach(escola => {
                const item = document.createElement('div');
                item.style.cssText = `
                    padding: 12px;
                    cursor: pointer;
                    border-bottom: 1px solid #f0f0f0;
                    font-size: 14px;
                    transition: background-color 0.2s;
                `;
                
                // Destacar o texto digitado
                const nomeHighlighted = destacarTexto(escola.nome, texto);
                const localizacaoHighlighted = destacarTexto(escola.localizacao, texto);
                
                item.innerHTML = `
                    <div style="font-weight: 600; color: #2c3e50; margin-bottom: 2px;">${nomeHighlighted}</div>
                    <div style="color: #7f8c8d; font-size: 12px;">${localizacaoHighlighted}</div>
                `;
                
                item.addEventListener('click', function() {
                    nomeEscolaInput.value = escola.nome;
                    localizacaoInput.value = escola.localizacao;
                    sugestoesContainer.style.display = 'none';
                    
                    // Adicionar efeito visual de seleção
                    nomeEscolaInput.style.borderColor = '#2ecc71';
                    nomeEscolaInput.style.boxShadow = '0 0 0 2px rgba(46, 204, 113, 0.2)';
                    setTimeout(() => {
                        nomeEscolaInput.style.borderColor = '#ddd';
                        nomeEscolaInput.style.boxShadow = 'none';
                    }, 1000);
                });
                
                item.addEventListener('mouseenter', function() {
                    this.style.backgroundColor = '#f8f9fa';
                });
                
                item.addEventListener('mouseleave', function() {
                    this.style.backgroundColor = 'white';
                });
                
                sugestoesContainer.appendChild(item);
            });
            
            sugestoesContainer.style.display = 'block';
        } else {
            if (sugestoesContainer) {
                sugestoesContainer.style.display = 'none';
            }
        }
    }

    // Função para destacar texto digitado
    function destacarTexto(texto, termo) {
        if (!termo) return texto;
        
        const regex = new RegExp(`(${termo})`, 'gi');
        return texto.replace(regex, '<mark style="background-color: #fff3cd; padding: 1px 2px; border-radius: 2px;">$1</mark>');
    }

    // Event listener para autocompletar
    nomeEscolaInput.addEventListener('input', function() {
        mostrarSugestoes(this.value);
    });

    // Esconder sugestões quando clicar fora
    document.addEventListener('click', function(e) {
        if (!nomeEscolaInput.contains(e.target) && !sugestoesContainer?.contains(e.target)) {
            if (sugestoesContainer) {
                sugestoesContainer.style.display = 'none';
            }
        }
    });

    // Navegação com teclado
    nomeEscolaInput.addEventListener('keydown', function(e) {
        if (!sugestoesContainer || sugestoesContainer.style.display === 'none') return;
        
        const items = sugestoesContainer.querySelectorAll('div');
        const currentIndex = Array.from(items).findIndex(item => item.style.backgroundColor === 'rgb(248, 249, 250)');
        
        switch(e.key) {
            case 'ArrowDown':
                e.preventDefault();
                if (currentIndex < items.length - 1) {
                    if (currentIndex >= 0) items[currentIndex].style.backgroundColor = 'white';
                    items[currentIndex + 1].style.backgroundColor = '#f8f9fa';
                }
                break;
            case 'ArrowUp':
                e.preventDefault();
                if (currentIndex > 0) {
                    items[currentIndex].style.backgroundColor = 'white';
                    items[currentIndex - 1].style.backgroundColor = '#f8f9fa';
                }
                break;
            case 'Enter':
                e.preventDefault();
                if (currentIndex >= 0) {
                    items[currentIndex].click();
                }
                break;
            case 'Escape':
                sugestoesContainer.style.display = 'none';
                break;
        }
    });

    // Validação de senha
    senhaInput.addEventListener('input', validarFormulario);
    termosCheckbox.addEventListener('change', validarFormulario);

    function validarFormulario() {
        const senha = senhaInput.value;
        const termosAceitos = termosCheckbox.checked;
        
        // Validação de senha: mínimo 6 dígitos, com letra maiúscula e minúscula
        const senhaValida = senha.length >= 6 && 
                           /[A-Z]/.test(senha) && 
                           /[a-z]/.test(senha);
        
        // Atualiza o estado do botão de cadastro
        cadastroButton.disabled = !(senhaValida && termosAceitos);
        
        // Feedback visual para a senha
        if (senha.length > 0) {
            if (senhaValida) {
                senhaInput.style.borderColor = '#2ecc71';
                senhaInput.style.boxShadow = '0 0 0 2px rgba(46, 204, 113, 0.2)';
            } else {
                senhaInput.style.borderColor = '#e74c3c';
                senhaInput.style.boxShadow = '0 0 0 2px rgba(231, 76, 60, 0.2)';
            }
        } else {
            senhaInput.style.borderColor = '#ddd';
            senhaInput.style.boxShadow = 'none';
        }
    }

    // Modal de termos
    abrirTermosBtn.addEventListener('click', function(e) {
        e.preventDefault();
        modalTermos.style.display = 'block';
        document.body.style.overflow = 'hidden'; // Impede rolagem da página
    });

    fecharModalBtn.addEventListener('click', function() {
        modalTermos.style.display = 'none';
        document.body.style.overflow = 'auto'; // Restaura rolagem da página
    });

    // Fechar modal ao clicar fora do conteúdo
    window.addEventListener('click', function(e) {
        if (e.target === modalTermos) {
            modalTermos.style.display = 'none';
            document.body.style.overflow = 'auto';
        }
    });

    // Submissão do formulário
    cadastroForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        // Coleta os dados do formulário
        const nomeEscola = document.getElementById('nome-escola').value.trim();
        const localizacao = document.getElementById('localizacao').value.trim();
        const email = document.getElementById('email').value.trim();
        const senha = senhaInput.value;
        
        // Validação adicional
        if (!nomeEscola || !localizacao || !email || !senha) {
            alert('Por favor, preencha todos os campos.');
            return;
        }
        
        // Validar formato de email
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            alert('Por favor, insira um email válido.');
            return;
        }
        
        // Verificar se a escola já existe
        const escolas = JSON.parse(localStorage.getItem('escolas')) || [];
        const escolaExistente = escolas.find(escola => escola.email === email);
        
        if (escolaExistente) {
            alert('Já existe uma escola cadastrada com este email.');
            return;
        }
        
        const formData = {
            id: Date.now().toString() + Math.random().toString(36).substr(2, 9), // ID único mais robusto
            nomeEscola: nomeEscola,
            localizacao: localizacao,
            email: email,
            senha: senha,
            status: 'pendente', // Status inicial: pendente de aprovação
            dataCadastro: new Date().toISOString()
        };
        
        // Salva os dados no localStorage
        escolas.push(formData);
        localStorage.setItem('escolas', JSON.stringify(escolas));
        
        // Salva os dados do cadastro recente na sessionStorage para preencher o login
        sessionStorage.setItem('cadastroRecente', JSON.stringify({
            email: formData.email
        }));
        
        // Mostra mensagem de sucesso
        alert('Cadastro realizado com sucesso! Você será redirecionado para a página de login.');
        
        // Redireciona para a página de login
        window.location.href = 'login.html';
        
        // Limpa o formulário (caso o redirecionamento falhe)
        cadastroForm.reset();
        senhaInput.style.borderColor = '#ddd';
        senhaInput.style.boxShadow = 'none';
        cadastroButton.disabled = true;
    });

    // Animação de rolagem suave para links internos
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            if (this.getAttribute('href') !== '#' && this.getAttribute('id') !== 'abrir-termos') {
                e.preventDefault();
                
                const targetId = this.getAttribute('href');
                const targetElement = document.querySelector(targetId);
                
                if (targetElement) {
                    window.scrollTo({
                        top: targetElement.offsetTop - 100,
                        behavior: 'smooth'
                    });
                }
            }
        });
    });
});