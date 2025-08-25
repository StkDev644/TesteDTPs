# DTPS - Sistema de Pesquisas Educacionais

## Descrição

O DTPS (Digital Teaching and Polling System) é uma plataforma educacional completa desenvolvida para facilitar a gestão de pesquisas de satisfação e vida estudantil nas escolas. O sistema oferece funcionalidades para administradores, escolas, professores e alunos.

## Funcionalidades Principais

### 🏫 Para Escolas
- **Cadastro e Aprovação**: Sistema de cadastro com aprovação administrativa
- **Gestão de Usuários**: Criação e gerenciamento de contas de alunos e professores
- **Upload em Lote**: Importação de alunos via planilha Excel
- **Pesquisas**: Criação e gestão de pesquisas objetivas e discursivas
- **Turmas**: Organização de alunos em turmas para pesquisas específicas
- **Materiais**: Compartilhamento de vídeos, documentos e links
- **Chat de Suporte**: Comunicação direta com administradores

### 👨‍💼 Para Administradores
- **Painel Administrativo**: Visão geral de todas as escolas e usuários
- **Aprovação de Escolas**: Sistema de aprovação de cadastros escolares
- **Pesquisas Globais**: Criação de pesquisas para todas as escolas
- **Gestão de Admins**: Criação de novos administradores
- **Relatórios**: Visualização de estatísticas e dados

### 👨‍🏫 Para Professores
- **Dashboard**: Visão geral de pesquisas e materiais
- **Acesso a Pesquisas**: Visualização de pesquisas disponíveis
- **Materiais**: Acesso a materiais compartilhados pela escola
- **Chat de Suporte**: Comunicação com administradores

### 👨‍🎓 Para Alunos
- **Dashboard**: Visão geral de pesquisas e materiais
- **Participação em Pesquisas**: Responder pesquisas objetivas e discursivas
- **Acesso a Materiais**: Visualização de materiais compartilhados
- **Chat de Suporte**: Comunicação com administradores

## Tecnologias Utilizadas

- **Frontend**: HTML5, CSS3, JavaScript (Vanilla)
- **Armazenamento**: LocalStorage (simulação de banco de dados)
- **Ícones**: Font Awesome
- **Design**: Interface responsiva e moderna

## Estrutura do Projeto

```
DTPS/
├── index.html              # Página principal e cadastro
├── login.html              # Página de login
├── styles.css              # Estilos principais
├── dashboard.css           # Estilos dos painéis
├── script.js               # Script do cadastro
├── login.js                # Script de autenticação
├── dashboard.js            # Script comum dos painéis
├── chat.js                 # Sistema de chat
├── admin/                  # Área administrativa
│   ├── dashboard.html
│   ├── admin.js
│   ├── escolas.html
│   ├── pesquisas.html
│   ├── admins.html
│   ├── relatorios.html
│   └── chat.html
├── escola/                 # Área da escola
│   ├── dashboard.html
│   ├── escola.js
│   ├── alunos.html
│   ├── alunos.js
│   ├── professores.html
│   ├── professores.js
│   ├── turmas.html
│   ├── turmas.js
│   ├── pesquisas.html
│   ├── pesquisas.js
│   ├── materiais.html
│   ├── materiais.js
│   └── chat.html
├── professor/              # Área do professor
│   ├── dashboard.html
│   ├── professor.js
│   ├── pesquisas.html
│   ├── materiais.html
│   └── chat.html
└── aluno/                  # Área do aluno
    ├── dashboard.html
    ├── aluno.js
    ├── pesquisas.html
    ├── pesquisas.js
    ├── materiais.html
    ├── materiais.js
    └── chat.html
```

## Como Usar

### 1. Acesso Inicial
- Abra `index.html` no navegador
- Leia sobre a plataforma e faça o cadastro da escola

### 2. Cadastro de Escola
- Preencha todos os campos obrigatórios
- A senha deve ter mínimo 6 caracteres com letra maiúscula e minúscula
- Aceite os termos de uso
- Clique em "Cadastrar Escola"

### 3. Login de Administrador
- Acesse `login.html`
- Use as credenciais padrão:
  - **Usuário**: Dornelas
  - **Senha**: Dornelaselse

### 4. Aprovação de Escola
- No painel administrativo, vá para "Escolas"
- Visualize as escolas pendentes
- Clique em "Aceitar Escola" para aprovar

### 5. Gestão da Escola
- Após aprovada, a escola pode fazer login
- Cadastre alunos e professores
- Crie turmas e pesquisas
- Compartilhe materiais

## Credenciais de Acesso

### Administrador Padrão
- **Usuário**: Dornelas
- **Senha**: Dornelaselse

### Senha para Criar Novos Admins
- **Senha de Acesso**: Dornelaselse

## Funcionalidades Especiais

### Upload de Alunos via Excel
- Formato: NOME;NASCIMENTO;SENHA
- Separador: ponto e vírgula (;)
- Colunas obrigatórias: Nome, Data de Nascimento, Senha

### Sistema de Pesquisas
- **Objetivas**: Múltipla escolha com contagem automática
- **Discursivas**: Respostas abertas com visualização individual
- **Turmas Específicas**: Pesquisas direcionadas para turmas específicas
- **Pesquisas Globais**: Criadas por administradores para todas as escolas

### Chat de Suporte
- Comunicação em tempo real entre escolas e administradores
- Histórico de conversas
- Mensagens de sistema automáticas

## Recursos de Segurança

- Validação de formulários
- Verificação de login em todas as páginas
- Controle de acesso por tipo de usuário
- Validação de senhas
- Verificação de emails únicos

## Responsividade

O sistema é totalmente responsivo e funciona em:
- Desktop
- Tablet
- Smartphone

## Navegadores Suportados

- Chrome (recomendado)
- Firefox
- Safari
- Edge

## Instalação e Execução

1. Clone ou baixe o projeto
2. Abra `index.html` em um navegador web
3. Não é necessário servidor web - funciona localmente

## Suporte

Para suporte técnico ou dúvidas, utilize o chat de suporte integrado na plataforma ou entre em contato com o administrador do sistema.

---

**Desenvolvido para DTPS Educação e Pesquisa**
*Sistema completo de gestão educacional e pesquisas de satisfação*
