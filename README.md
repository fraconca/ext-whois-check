<div align="center">
  <img width="1200" alt="WHOIS CHECK Cover" src="./cover.png" />
</div>

# WHOIS CHECK

Extensão de Chrome (**Manifest V3**) para consulta rápida de dados **WHOIS / RDAP** de domínios nacionais (`.br`) e internacionais, acompanhada de um **Simulador Interativo e Gerador de Extensão** em tempo real.

---

## 🔍 O que esta extensão faz?

A **WHOIS CHECK** permite consultar informações públicas de registro de qualquer domínio diretamente no navegador, sem sair da página atual:

- **Ativação dupla**:
  - **Ícone da extensão**: clique no ícone na barra do Chrome para consultar o domínio da aba ativa.
  - **Menu de contexto**: clique com o botão direito em qualquer página e selecione **"🔍 Consulta Whois deste Domínio"**.
- **Suporte a múltiplos registros (RDAP)**:
  - **Registro.br** para domínios nacionais (`.br`)
  - **Verisign** para domínios `.com` e `.net`
  - **IANA** para demais TLDs internacionais
- **Abas organizadas no Pop-up**:
  - **WHOIS**: Titular do domínio, datas de criação, expiração e última alteração, servidores DNS, status e país (com bandeiras em SVG).
  - **Contato**: Nome e e-mail do responsável técnico, com botão para copiar os dados em um clique.
  - **Órgãos**: Lista das entidades e TLDs mapeados pela extensão.
- **Detecção de Hide WHOIS (LGPD / GDPR)**: exibe um alerta informativo quando os dados do domínio estão protegidos por privacidade.
- **Detecção de domínio livre**: informa claramente quando o domínio consultado não possui registro ativo.

---

## 🖥️ Simulador & Exportador (Ambiente Web)

O projeto também inclui uma aplicação web completa que simula o funcionamento da extensão no Google Chrome e permite exportar o pacote pronto para uso:

- **Simulador de navegador**: teste qualquer domínio (`uol.com.br`, `google.com`, `wikipedia.org`, etc.) usando o ícone da extensão ou o menu de botão direito.
- **Proxy Backend (Node.js + Express)**: contorna restrições de CORS das APIs RDAP durante o uso no simulador web.
- **Customizador de tema**: alterne a cor primária e veja `popup.css`, `popup.html` e `background.js` serem atualizados em tempo real.
- **Exportação em 1 clique**: baixe o kit completo da extensão (`manifest.json`, `background.js`, `popup.html`, `popup.js`, `popup.css`) compactado via `JSZip`.

---

## 🛠️ Stack Tecnológica

- **Extensão**: Chrome Extension Manifest V3 (`activeTab`, `contextMenus`, RDAP `host_permissions`)
- **Frontend (Simulador)**: React 19, TypeScript, Vite, Tailwind CSS v4, Lucide Icons, Motion
- **Backend (Proxy)**: Node.js, Express
- **Empacotamento**: JSZip

---

## 🚀 Como rodar o simulador localmente

**Pré-requisitos:** Node.js

1. Instale as dependências:
   ```bash
   npm install
   ```
2. Configure a variável `GEMINI_API_KEY` no arquivo `.env.local` (opcional, caso utilize recursos de IA).
3. Inicie o servidor de desenvolvimento:
   ```bash
   npm run dev
   ```

---

## 📦 Como instalar a extensão no Google Chrome

1. No painel do simulador, clique em **"Baixar Kit Completo da Extensão"** para salvar os arquivos gerados.
2. Extraia os arquivos para uma pasta dedicada (ex: `MinhaExtensaoWhois/`).
3. Abra o Google Chrome e acesse `chrome://extensions/`.
4. Ative o **Modo do desenvolvedor** no canto superior direito.
5. Clique em **"Carregar sem compactação"** (*Load unpacked*) e selecione a pasta criada.
