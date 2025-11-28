# Frontend - Sistema de Biblioteca

Frontend web para o Sistema de Gerenciamento de Biblioteca, desenvolvido com
HTML, CSS e TypeScript puro (sem frameworks).

![Screenshot da Tela de Login](docs/images/screenshot-login.png) _Figura 1: Tela
de Login do Sistema_

## 📋 Índice

- [Sobre o Projeto](#sobre-o-projeto)
- [Funcionalidades](#funcionalidades)
- [Tecnologias Utilizadas](#tecnologias-utilizadas)
- [Estrutura do Projeto](#estrutura-do-projeto)
- [Instalação](#instalação)
- [Configuração](#configuração)
- [Executando o Projeto](#executando-o-projeto)
- [Build para Produção](#build-para-produção)
- [Deploy](#deploy)
- [Screenshots](#screenshots)
- [Contribuição](#contribuição)
- [Licença](#licença)

## 📖 Sobre o Projeto

Este é o frontend do Sistema de Gerenciamento de Biblioteca, uma aplicação web
que permite a gestão de livros, empréstimos e usuários. O sistema diferencia
dois tipos de usuários:

- **Leitores**: Podem visualizar o catálogo de livros, solicitar empréstimos e
  acompanhar o status de seus empréstimos.
- **Bibliotecários**: Podem gerenciar todo o catálogo de livros (CRUD),
  aprovar/rejeitar empréstimos e gerenciar usuários.

O frontend foi desenvolvido com TypeScript modular, sem dependência de
frameworks como React ou Vue, priorizando simplicidade e fácil manutenção.

## ✨ Funcionalidades

### Autenticação

- Login com JWT (JSON Web Tokens)
- Registro de novos usuários
- Recuperação de senha por email
- Alteração de senha

### Painel do Leitor

- Visualização do catálogo de livros
- Busca de livros por título, autor ou ISBN
- Solicitação de empréstimos
- Visualização do histórico de empréstimos
- Devolução de livros

### Painel do Bibliotecário

- Dashboard com estatísticas do sistema
- CRUD completo de livros
- Gerenciamento de empréstimos (aprovar, rejeitar, registrar devolução)
- Gerenciamento de usuários (ativar/desativar)

![Screenshot do Dashboard do Bibliotecário](docs/images/screenshot-dashboard.png)
_Figura 2: Dashboard do Bibliotecário com estatísticas_

## 🛠 Tecnologias Utilizadas

- **HTML5** - Estrutura das páginas
- **CSS3** - Estilização com CSS Variables e Flexbox/Grid
- **TypeScript** - Lógica da aplicação com tipagem estática
- **Fetch API** - Comunicação com o backend REST
- **ES Modules** - Modularização do código JavaScript
- **LocalStorage** - Armazenamento de tokens JWT

## 📁 Estrutura do Projeto

```
frontend/
├── docs/
│   └── images/              # Screenshots e imagens da documentação
│       ├── screenshot-login.png
│       ├── screenshot-dashboard.png
│       └── screenshot-catalog.png
├── dist/                    # Arquivos JavaScript compilados (gerado)
├── src/                     # Código-fonte TypeScript
│   ├── api.ts              # Wrapper para requisições HTTP
│   ├── auth.ts             # Autenticação e gerenciamento de sessão
│   ├── books.ts            # CRUD de livros
│   ├── config.ts           # Configurações e tipos
│   ├── loans.ts            # CRUD de empréstimos
│   ├── main.ts             # Ponto de entrada da aplicação
│   ├── stats.ts            # Estatísticas do dashboard
│   ├── users.ts            # Gerenciamento de usuários
│   └── utils.ts            # Funções utilitárias
├── styles/
│   └── main.css            # Estilos globais
├── index.html              # Página inicial (redirecionamento)
├── login.html              # Página de login
├── register.html           # Página de registro
├── forgot-password.html    # Recuperação de senha
├── reset-password.html     # Redefinição de senha
├── change-password.html    # Alteração de senha
├── reader-dashboard.html   # Painel do leitor
├── librarian-dashboard.html # Painel do bibliotecário
├── package.json            # Configuração do npm
├── tsconfig.json           # Configuração do TypeScript
└── README.md               # Este arquivo
```

## 🚀 Instalação

### Pré-requisitos

- Node.js 18+ (para compilação do TypeScript)
- npm ou yarn
- Backend da aplicação rodando (ver README do backend)

### Passos

1. **Clone o repositório** (se ainda não tiver):
   ```bash
   git clone <url-do-repositorio-frontend>
   cd frontend
   ```

2. **Instale as dependências**:
   ```bash
   npm install
   ```

3. **Compile o TypeScript**:
   ```bash
   npm run build
   ```

## ⚙ Configuração

### URL da API

A URL do backend é configurada no arquivo `src/config.ts`:

```typescript
// Desenvolvimento
export const API_BASE_URL = "http://localhost:8000/api";

// Produção (alterar conforme necessário)
// export const API_BASE_URL = 'https://api.seudominio.com/api';
```

Após alterar, recompile o TypeScript:

```bash
npm run build
```

## 💻 Executando o Projeto

### Modo Desenvolvimento

1. **Compile em modo watch** (recompila automaticamente):
   ```bash
   npm run watch
   ```

2. **Inicie um servidor HTTP local** (em outro terminal):
   ```bash
   npm run serve
   ```
   Ou use qualquer servidor HTTP de sua preferência:
   ```bash
   # Com Python
   python -m http.server 3000

   # Com PHP
   php -S localhost:3000

   # Com VS Code Live Server Extension
   ```

3. **Acesse no navegador**:
   ```
   http://localhost:3000
   ```

> **Importante**: O backend deve estar rodando em `http://localhost:8000` para
> que o frontend funcione corretamente.

## 📦 Build para Produção

Para gerar os arquivos otimizados para produção:

```bash
npm run build
```

Os arquivos JavaScript serão gerados na pasta `dist/`.

Para produção, você pode servir os arquivos estáticos com qualquer servidor web
(Nginx, Apache, etc).

## 🌐 Deploy

### Opção 1: Servidor Web Tradicional (Nginx/Apache)

1. Copie todos os arquivos para o diretório do servidor web
2. Configure o CORS no backend para aceitar requisições do domínio do frontend
3. Atualize a `API_BASE_URL` em `src/config.ts` e recompile

Exemplo de configuração Nginx:

```nginx
server {
    listen 80;
    server_name seudominio.com;
    root /var/www/frontend;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

### Opção 2: GitHub Pages

```bash
# Placeholder para instruções de deploy no GitHub Pages
# 1. Habilite GitHub Pages no repositório
# 2. Configure para servir da branch main ou pasta /docs
# 3. Atualize a API_BASE_URL para o backend em produção
```

### Opção 3: Vercel/Netlify

```bash
# Placeholder para instruções de deploy em plataformas serverless
# 1. Conecte o repositório à plataforma
# 2. Configure as variáveis de ambiente se necessário
# 3. Deploy automático a cada push
```

## 📸 Screenshots

### Catálogo de Livros

![Screenshot do Catálogo](docs/images/screenshot-catalog.png) _Figura 3:
Visualização do catálogo de livros disponíveis_

## 🤝 Contribuição

1. Faça um fork do projeto
2. Crie uma branch para sua feature (`git checkout -b feature/nova-feature`)
3. Commit suas mudanças (`git commit -m 'Adiciona nova feature'`)
4. Push para a branch (`git push origin feature/nova-feature`)
5. Abra um Pull Request

## 📝 Licença

Este projeto foi desenvolvido como trabalho acadêmico para a disciplina
INF1407 - Programação para Web da PUC-Rio.

---

## 🔗 Links Úteis

- [Backend do Sistema](../backend/README.md)
- [Documentação da API (Swagger)](http://localhost:8000/swagger/)
- [TypeScript Documentation](https://www.typescriptlang.org/docs/)

---

Desenvolvido com ❤️ para INF1407 - Programação para Web @ PUC-Rio
