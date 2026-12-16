<div align="center">
  <img width="1200" alt="WHOIS CHECK Cover" src="./cover.jpg" />
</div>

# WHOIS CHECK

![Manifest V3](https://img.shields.io/badge/Manifest-V3-7C3AED?style=for-the-badge&logo=googlechrome&logoColor=white)
![Versão](https://img.shields.io/badge/Versão-1.0.0-09090B?style=for-the-badge&logo=semver&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-Vanilla-5B21B6?style=for-the-badge&logo=javascript&logoColor=white)
![Protocolo RDAP](https://img.shields.io/badge/Protocolo-RDAP-4F46E5?style=for-the-badge&logo=icloud&logoColor=white)
![Privacidade](https://img.shields.io/badge/Execução-100%25%20Local-10B981?style=for-the-badge&logo=shield&logoColor=white)

Extensão para Google Chrome (**Manifest V3**) para consulta rápida de dados **WHOIS / RDAP** de domínios nacionais (`.br`) e internacionais diretamente no navegador.

---

## 🔍 O que esta extensão faz?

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

<div align="center">
  <img width="1280" alt="WHOIS CHECK Preview" src="./chrome-store-cover.png" />
</div>

---

## 📂 Estrutura do Projeto

- `src/` — Código-fonte da extensão (`manifest.json`, `background.js`, `popup.html`, `popup.js`, `popup.css`)
- `dist/` — Arquivos prontos para carregar no Google Chrome
- `whois-check-extension.zip` — Pacote compactado da extensão

---

## 📦 Como instalar no Google Chrome

Você pode instalar a extensão usando o arquivo `.zip` ou diretamente pela pasta `dist/`:

### Opção 1: Pelo arquivo `.zip`
1. Baixe ou localize o arquivo `whois-check-extension.zip`.
2. Extraia o conteúdo do `.zip` para uma pasta dedicada no seu computador (ex: `whois-check/`).
3. Abra o Google Chrome e acesse `chrome://extensions/`.
4. Ative o **Modo do desenvolvedor** no canto superior direito.
5. Clique em **"Carregar sem compactação"** (*Load unpacked*) e selecione a pasta extraída.

### Opção 2: Pela pasta `dist/`
1. Abra o Google Chrome e acesse `chrome://extensions/`.
2. Ative o **Modo do desenvolvedor** no canto superior direito.
3. Clique em **"Carregar sem compactação"** (*Load unpacked*).
4. Selecione diretamente a pasta `dist/` deste repositório.

---

## 📬 Contato


[![X](https://img.shields.io/badge/X-@FraConca-000000?style=for-the-badge&logo=x&logoColor=white)](https://x.com/FraConca)

[![LinkedIn](https://img.shields.io/badge/LinkedIn-Flavio%20Conca-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/flavio-conca/)