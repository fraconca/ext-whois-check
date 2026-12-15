<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://ai.google.dev/static/site-assets/images/share-ais-513315318.png" />
</div>

# WHOIS CHECK

Extensão de Chrome para Consulta de WHOIS para domínios nacionais (.br) e internacionais de forma robusta e dinâmica. É um ambiente de desenvolvimento e testes completo.

## 🌟 Conceito e Visual do Dashboard
Tema Slate Minimalista: O painel é estruturado em uma paleta de tons suaves de branco e cinza-grafite, oferecendo amplo espaçamento negativo e tipografia de alta legibilidade utilizando as fontes Inter para interações e JetBrains Mono para dados técnicos.

Garantia de Funcionamento em Tempo Real: Como as APIs oficiais de Whois (como a do Registro.br) barram conexões do navegador por regras de segurança CORS, configurei um servidor backend proxy dinâmico em Node.js/Express no simulador que faz as requisições legítimas do lado do servidor e as devolve limpas de forma nativa ao simulador.

Simulador de Linha de Produção (Modificador de Tema): Você pode alternar as cores primárias do painel técnico e ver os códigos da extensão (popup.css, background.js etc.) mudarem as configurações de estilo em tempo real para combinar com o tema selecionado.


## 🖥️ Recursos Implementados no Simulador
No lado esquerdo do painel, você verá um simulador realista do Navegador Google Chrome com o domínio ativo. Você pode experimentar as seguintes funções:
Digite Qualquer Domínio: Introduza qualquer domínio na barra de navegação (ex: uol.com.br, google.com, wikipedia.org) e dê Enter para carregá-lo na simulação da aba ativa.

Duas Formas de Ativação:

- Ícone da Extensão:

Clique no ícone de escudo roxo (ou com a cor do seu tema) na barra superior de extensões. Ele abrirá o Pop-up exatamente como no Chrome real.
Clique com o Botão Direito (Menu de Contexto): Dê um clique com o botão direito do mouse dentro da área de exibição do site simulado comercial. O menu de opções do navegador abrirá onde o cursor estiver apontando, permitindo que você clique em "🔍 Consulta Whois deste Domínio" para carregar a extensão.

- Abas Integradas no Pop-up da Extensão:

- Aba WHOIS: Exibe o Titular do Domínio, a data de Criação, Expiração e Última Alteração, os servidores de DNS, seu Status, e o País (com renderização de bandeiras em formato vetorial SVG de alta qualidade para o Brasil 🇧🇷, EUA 🇺🇸, Portugal 🇵🇹, Índia 🇮🇳, França 🇫🇷, Alemanha 🇩🇪 e Reino Unido 🇬🇧).

- Aba Contato: Exibe de forma destacada o Nome e E-mail técnico responsável pelas tratativas, acompanhado de um botão em destaque para copiar os dados consolidados em um único clique.

- Aba Órgãos: Lista de forma profissional as entidades e TLDs mapeados eletronicamente pela sua extensão (Registro.br para domínios brasileiros, Verisign para .com/.net, e IANA para demais domínios internacionais).
Detecção de Hide WHOIS (LGPD/GDPR): Se o domínio possuir dados restritos ou omitidos por privacidade comercial ou conformidade regulatória, a extensão exibe um banner de alerta informativo chamando atenção de que os dados estão protegidos por privacidade (Hide Whois).

Mensagem Informativa se Livre: Se o domínio simulado não possuir dono técnico, uma tela informativa amigável destaca que o domínio está totalmente livre para registro.

## 📂 Painel do Desenvolvedor & Exportador de Extensão

No lado direito, você tem acesso imediato a todos os códigos fonte prontos de Manifest V3 para empacotar e utilizar em seu computador no dia a dia. Você pode navegar pelos seguintes arquivos:

manifest.json: Configurações de permissões da extensão (como activeTab, contextMenus e acesso às APIs RDAP).

background.js: Criação do serviço de processamento em segundo plano para o menu de clique com o botão direito.

popup.html: A interface da extensão otimizada no seu tema selecionado.
popup.js: Os gatilhos dinâmicos do lado do cliente para buscar os Whois via requisições diretas de RDAP sem limite de CORS (visto que as extensões do Chrome têm imunidade a CORS em domínios estipulados no host permissions).
popup.css: Estilização visual moderna e responsiva de 360px.

# ⚙️ Como baixar e instalar no seu Chrome Físico:

No canto inferior do painel técnico, clique em "Baixar Kit Completo da Extensão" para salvar os arquivos gerados em lote no seu disco local.
Mova todos esses arquivos para dentro de uma pasta dedicada no seu computador chamada, por exemplo, /MinhaExtensaoWhois.

Abra o Google Chrome e navegue até a página de extensões escrevendo chrome://extensions/ na barra de URLs.

Ative a chave de "Modo do desenvolvedor" no canto superior direito.
Clique no botão "Carregar sem compactação" (Load unpacked) no topo esquerdo e selecione a pasta criada. Está pronto para uso!


# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/953f3981-19db-4747-9c80-dca36434ffab

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`
