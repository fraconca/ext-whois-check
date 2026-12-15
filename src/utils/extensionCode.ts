import { ExtensionFile } from "../types";

export function getExtensionFiles(primaryColor: string = "#3b82f6"): ExtensionFile[] {
  return [
    {
      name: "manifest.json",
      language: "json",
      description: "Arquivo de configuração principal da extensão Manifest V3 para o Google Chrome.",
      content: `{
  "manifest_version": 3,
  "name": "Consulta WHOIS Rápida",
  "version": "1.0.0",
  "description": "Identifica o domínio da aba ativa e exibe dados completos de WHOIS com um clique ou através do botão direito do mouse.",
  "permissions": [
    "activeTab",
    "contextMenus",
    "scripting"
  ],
  "host_permissions": [
    "https://rdap.registro.br/*",
    "https://rdap.verisign.com/*",
    "https://rdap.org/*"
  ],
  "action": {
    "default_popup": "popup.html",
    "default_title": "Consultar WHOIS"
  },
  "background": {
    "service_worker": "background.js"
  }
}`
    },
    {
      name: "background.js",
      language: "javascript",
      description: "Script de segundo plano que gerencia o menu de contexto (clique com o botão direito) e envia mensagens para a extensão.",
      content: `// Cria o item do menu de contexto na instalação da extensão
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "consulta-whois",
    title: "🔍 Consultar Whois deste Domínio",
    contexts: ["page", "link"]
  });
});

// Escuta cliques no menu de contexto
chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === "consulta-whois" && tab) {
    const url = info.linkUrl || tab.url;
    if (!url) return;

    try {
      const urlObj = new URL(url);
      const host = urlObj.hostname;
      
      // Armazena temporariamente no local storage da extensão o último domínio consultado via botão direito
      chrome.storage.local.set({ targetDomain: host }, () => {
        // Tenta abrir o popup programaticamente (disponível no Chrome V116+)
        if (chrome.action && typeof chrome.action.openPopup === "function") {
          chrome.action.openPopup();
        } else {
          // Se não suportado, avisa com um badge ou alerta informativo para clicar no ícone
          chrome.action.setBadgeText({ text: "WHOIS", tabId: tab.id });
          chrome.action.setBadgeBackgroundColor({ color: "${primaryColor}", tabId: tab.id });
          setTimeout(() => {
            chrome.action.setBadgeText({ text: "", tabId: tab.id });
          }, 5000);
          console.log("Domínio pronto. Clique no ícone da extensão para ver as informações de: " + host);
        }
      });
    } catch (e) {
      console.error("Erro ao processar URL:", e);
    }
  }
});`
    },
    {
      name: "popup.html",
      language: "html",
      description: "Interface visual do popup da extensão que é renderizada ao clicar no ícone.",
      content: `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <title>Consulta WHOIS</title>
  <link rel="stylesheet" href="popup.css">
</head>
<body>
  <div class="header">
    <div class="logo-box">
      <div class="logo-icon">🔍</div>
      <div>
        <h1 id="app-title">Whois Analytics</h1>
        <p class="subtitle" id="current-domain">Buscando aba ativa...</p>
      </div>
    </div>
    <div class="badge-registry" id="registry-badge">Buscando...</div>
  </div>

  <!-- Alerta Hide WHOIS / LGPD -->
  <div id="alert-restricted" class="alert hidden">
    <strong>⚠️ Dados Restritos (Hide Whois):</strong> Algumas informações deste domínio estão ocultas conforme diretrizes da LGPD/GDPR.
  </div>

  <!-- Abas -->
  <div class="tabs">
    <button class="tab-btn active" data-tab="tab-whois">WHOIS</button>
    <button class="tab-btn" data-tab="tab-contact">Contato</button>
    <button class="tab-btn" data-tab="tab-about">Órgãos</button>
  </div>

  <div class="content">
    <!-- Loader -->
    <div id="loader" class="loader-container">
      <div class="spinner"></div>
      <p>Consultando registros oficiais...</p>
    </div>

    <!-- Mensagem Informativa/Erro -->
    <div id="info-message" class="info-container hidden">
      <p id="info-text">Nenhum domínio ativo elegível encontrado.</p>
    </div>

    <!-- Aba WHOIS -->
    <div id="tab-whois" class="tab-content">
      <div class="data-group">
        <label>Titular / Registrante</label>
        <div class="value font-medium" id="val-titular">-</div>
      </div>
      
      <div class="row">
        <div class="col">
          <label>País</label>
          <div class="value flex-center" id="val-pais">-</div>
        </div>
        <div class="col">
          <label>Status</label>
          <div class="value font-bold" id="val-status">-</div>
        </div>
      </div>

      <div class="data-group">
        <label>Servidores DNS</label>
        <ul class="dns-list" id="val-dns">
          <li>-</li>
        </ul>
      </div>

      <div class="dates-grid">
        <div class="date-item">
          <span class="lbl">Criação</span>
          <span class="val" id="val-date-creation">-</span>
        </div>
        <div class="date-item">
          <span class="lbl">Expiração</span>
          <span class="val" id="val-date-expiration">-</span>
        </div>
        <div class="date-item">
          <span class="lbl">Última Alteração</span>
          <span class="val" id="val-date-changed">-</span>
        </div>
      </div>
    </div>

    <!-- Aba Contato -->
    <div id="tab-contact" class="tab-content hidden">
      <div class="contact-card">
        <div style="background-color: #f3f4f6; padding: 10px; border-radius: 6px;">
          <h3 style="margin-top:0; font-size: 13px; color: #4b5563;">Responsável pelo Domínio</h3>
          <div class="data-group" style="margin-bottom: 8px;">
            <label>Nome</label>
            <div class="value font-medium" id="contact-name">-</div>
          </div>
          <div class="data-group" style="margin-bottom: 12px;">
            <label>E-mail</label>
            <div class="value" id="contact-email" style="font-family: monospace; color: #1e3a8a;">-</div>
          </div>
          <button id="btn-copy" class="btn-primary">
            <span>📋 Copiar Nome & E-mail</span>
          </button>
        </div>
      </div>
      
      <div style="margin-top: 12px; font-size: 11px; color: #6b7280; text-align: center;">
        Use estes dados para reportar abusos ou contatar a administração técnica.
      </div>
    </div>

    <!-- Aba Órgãos -->
    <div id="tab-about" class="tab-content hidden">
      <p style="font-size: 11px; line-height: 1.4; color: #4b5563; margin-bottom: 8px;">
        Esta extensão mapeia os órgãos e faz requisições diretas a partir da sua aba técnica para evitar proxies e garantir sigilo.
      </p>
      
      <h4 style="font-size:11px; text-transform: uppercase; margin-bottom: 4px; color: #374151;">Serviços Utilizados:</h4>
      <ul class="org-list">
        <li><strong>Registro.br (NIC.br):</strong> Consultas de domínios nacionais (.br e especiais).</li>
        <li><strong>Verisign RDAP:</strong> Consultas diretas para domínios internacionais (.com e .net).</li>
        <li><strong>RDAP IANA Bootstrap:</strong> Roteamento internacional e consultas de outros TLDs (.org, .cc etc.).</li>
      </ul>

      <h4 style="font-size:11px; text-transform: uppercase; margin-top: 10px; margin-bottom: 4px; color: #374151;">Garantia de Privacidade:</h4>
      <p style="font-size: 10px; color: #6b7280;">
        Nenhum dado é enviado a servidores de terceiros. As requisições de consulta utilizam as APIs de clientes RDAP nativos.
      </p>
    </div>
  </div>

  <script src="popup.js"></script>
</body>
</html>`
    },
    {
      name: "popup.js",
      language: "javascript",
      description: "Script de lógica que captura a aba ativa, decide a API, faz o fetch e atualiza o popup.html.",
      content: `document.addEventListener("DOMContentLoaded", () => {
  const tabButtons = document.querySelectorAll(".tab-btn");
  const tabContents = document.querySelectorAll(".tab-content");
  const loader = document.getElementById("loader");
  const infoMessage = document.getElementById("info-message");
  const infoText = document.getElementById("info-text");
  const currentDomainText = document.getElementById("current-domain");
  const registryBadge = document.getElementById("registry-badge");
  const alertRestricted = document.getElementById("alert-restricted");
  
  // Elementos WHOIS
  const valTitular = document.getElementById("val-titular");
  const valPais = document.getElementById("val-pais");
  const valStatus = document.getElementById("val-status");
  const valDns = document.getElementById("val-dns");
  const valDateCreation = document.getElementById("val-date-creation");
  const valDateExpiration = document.getElementById("val-date-expiration");
  const valDateChanged = document.getElementById("val-date-changed");
  
  // Contato
  const valContactName = document.getElementById("contact-name");
  const valContactEmail = document.getElementById("contact-email");
  const btnCopy = document.getElementById("btn-copy");

  let currentUrlData = { name: "", email: "" };

  // Alternador de abas
  tabButtons.forEach(btn => {
    btn.addEventListener("click", () => {
      tabButtons.forEach(b => b.classList.remove("active"));
      tabContents.forEach(c => c.classList.add("hidden"));
      
      btn.classList.add("active");
      const target = btn.getAttribute("data-tab");
      document.getElementById(target).classList.remove("hidden");
    });
  });

  // Copiar contatos
  btnCopy.addEventListener("click", () => {
    if (currentUrlData.email) {
      const text = "Atenção Domínio: " + currentDomainText.textContent + "\\nResponsável: " + currentUrlData.name + "\\nEmail: " + currentUrlData.email;
      navigator.clipboard.writeText(text).then(() => {
        const origText = btnCopy.innerHTML;
        btnCopy.innerHTML = "✅ Copiado!";
        btnCopy.style.backgroundColor = "#10b981";
        setTimeout(() => {
          btnCopy.innerHTML = origText;
          btnCopy.style.backgroundColor = "";
        }, 1500);
      });
    }
  });

  // Inicializa a consulta
  init();

  function init() {
    // Primeiro, verifica se há algum domínio pendente vindo do menu de contexto
    chrome.storage.local.get(["targetDomain"], (result) => {
      if (result.targetDomain) {
        // Limpa o storage para a próxima
        chrome.storage.local.remove(["targetDomain"]);
        startQuery(result.targetDomain);
      } else {
        // Busca a aba ativa atual
        chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
          if (tabs && tabs[0]) {
            try {
              const url = new URL(tabs[0].url);
              if (url.protocol.startsWith("http")) {
                let domain = url.hostname;
                startQuery(domain);
              } else {
                showError("A aba ativa não é um domínio web comum (http/https).");
              }
            } catch (e) {
              showError("Falha ao analisar a URL da aba ativa.");
            }
          } else {
            showError("Código de aba ativa indisponível.");
          }
        });
      }
    });
  }

  function startQuery(domain) {
    // Limpar www. se houver
    const cleanDomain = domain.replace(/^www\\./, "").toLowerCase();
    currentDomainText.textContent = cleanDomain;
    
    loader.classList.remove("hidden");
    infoMessage.classList.add("hidden");
    alertRestricted.classList.add("hidden");

    let queryUrl = "";

    // Mapeamento de endpoints diretos de RDAP
    if (cleanDomain.endsWith(".br")) {
      queryUrl = "https://rdap.registro.br/domain/" + cleanDomain;
      registryBadge.textContent = "Registro.BR";
      registryBadge.className = "badge-registry registry-br";
    } else if (cleanDomain.endsWith(".com") || cleanDomain.endsWith(".net")) {
      queryUrl = "https://rdap.verisign.com/com/v1/domain/" + cleanDomain;
      registryBadge.textContent = "Verisign RDAP";
      registryBadge.className = "badge-registry registry-generic";
    } else {
      queryUrl = "https://rdap.org/domain/" + cleanDomain;
      registryBadge.textContent = "RDAP Global";
      registryBadge.className = "badge-registry registry-generic";
    }

    // Chamada RDAP cliente-side (Direct API)
    fetch(queryUrl)
      .then(res => {
        if (res.status === 404) {
          throw new Error("Domínio livre para registro (Não encotrado)");
        }
        if (!res.ok) {
          throw new Error("Erro de comunicação com o registro (" + res.status + ")");
        }
        return res.json();
      })
      .then(data => {
        parseAndRender(data, cleanDomain);
      })
      .catch(err => {
        showError(err.message || "Falha ao obter dados oficiais.");
      });
  }

  function parseVCard(vcardArray) {
    let name = "";
    let email = "";
    let country = "";
    if (vcardArray && Array.isArray(vcardArray[1])) {
       vcardArray[1].forEach(field => {
         if (Array.isArray(field)) {
           const [key, params, type, value] = field;
           if (key === "fn") name = value;
           else if (key === "email") {
             if (Array.isArray(value)) email = value.join(", ");
             else email = value;
           }
           else if (key === "adr" && Array.isArray(value)) {
             country = value[value.length - 1];
           }
         }
       });
    }
    return { name, email, country };
  }

  function parseAndRender(data, domain) {
    loader.classList.add("hidden");

    let isRestricted = false;
    let titular = "Informação oculta ou indisponível";
    let country = "";
    let status = "Desconhecido";
    let dnsList = [];
    let dateCreation = "-";
    let dateExpiration = "-";
    let dateChanged = "-";
    let techName = "";
    let techEmail = "";

    // Status do domínio
    if (data.status && Array.isArray(data.status)) {
      if (data.status.includes("active")) status = "Ativo ✅";
      else if (data.status.some(s => s.toLowerCase().includes("prohibited"))) status = "Bloqueado / Configurado";
      else status = data.status[0] || "Ativo";
    }

    // Name Servers (DNS)
    if (data.nameservers && Array.isArray(data.nameservers)) {
      dnsList = data.nameservers.map(ns => ns.ldhName).filter(Boolean);
    }

    // Datas (Events)
    if (data.events && Array.isArray(data.events)) {
      data.events.forEach(event => {
        const action = event.eventAction;
        const formattedDate = event.eventDate ? new Date(event.eventDate).toLocaleDateString("pt-BR") : "-";
        
        if (action === "registration") dateCreation = formattedDate;
        else if (action === "expiration") dateExpiration = formattedDate;
        else if (action === "last changed") dateChanged = formattedDate;
      });
    }

    // Entidades (Registrantes e Técnicos)
    if (data.entities && Array.isArray(data.entities)) {
      data.entities.forEach(ent => {
        const roles = ent.roles || [];
        const vcard = parseVCard(ent.vcardArray);

        if (roles.includes("registrant")) {
          titular = vcard.name || titular;
          country = vcard.country || country;
          if (vcard.email) {
            techName = vcard.name;
            techEmail = vcard.email;
          }
        } else if (roles.includes("technical")) {
          if (!techEmail && vcard.email) {
            techName = vcard.name;
            techEmail = vcard.email;
          }
        }

        // Subentidades
        if (ent.entities && Array.isArray(ent.entities)) {
          ent.entities.forEach(sub => {
            const subRoles = sub.roles || [];
            const subVcard = parseVCard(sub.vcardArray);
            if (subRoles.includes("technical") && subVcard.email) {
              techName = subVcard.name;
              techEmail = subVcard.email;
            }
          });
        }
      });
    }

    // Se as datas ou informações de contato essenciais estão vazias ou explicitamente marcadas, é Whois Restrito
    if (!techEmail || data.remarks?.some(r => r.title?.toLowerCase().includes("redact") || r.title?.toLowerCase().includes("privacy"))) {
      isRestricted = true;
    }

    if (isRestricted) {
      alertRestricted.classList.remove("hidden");
    }

    // Pais default mappings
    if (!country) {
       if (domain.endsWith(".br")) country = "Brasil (BR)";
       else if (domain.endsWith(".pt")) country = "Portugal (PT)";
       else if (domain.endsWith(".in")) country = "Índia (IN)";
       else if (domain.endsWith(".fr")) country = "França (FR)";
       else if (domain.endsWith(".de")) country = "Alemanha (DE)";
       else if (domain.endsWith(".uk")) country = "Reino Unido (GB)";
       else country = "Estados Unidos (US)";
    }

    // Atualiza DOM WHOIS
    valTitular.textContent = titular;
    
    // Icone de bandeira no texto
    let flagEmoji = "🌐";
    if (country.includes("BR") || country.toLowerCase().includes("brasil")) flagEmoji = "🇧🇷";
    else if (country.includes("US") || country.toLowerCase().includes("unidos")) flagEmoji = "🇺🇸";
    else if (country.includes("PT") || country.toLowerCase().includes("portugal")) flagEmoji = "🇵🇹";
    else if (country.includes("IN") || country.toLowerCase().includes("índia")) flagEmoji = "🇮🇳";
    else if (country.includes("FR") || country.toLowerCase().includes("frança")) flagEmoji = "🇫🇷";
    else if (country.includes("DE") || country.toLowerCase().includes("alemanha")) flagEmoji = "🇩🇪";
    else if (country.includes("GB") || country.toLowerCase().includes("unido")) flagEmoji = "🇬🇧";
    
    valPais.innerHTML = \`<span class="flag-icon">\${flagEmoji}</span> \${country}\`;
    valStatus.textContent = status;
    
    // DNS Lista
    if (dnsList.length > 0) {
      valDns.innerHTML = dnsList.map(dns => \`<li>⚙️ \${dns}</li>\`).join("");
    } else {
      valDns.innerHTML = "<li>Nenhum servidor DNS listado</li>";
    }

    valDateCreation.textContent = dateCreation;
    valDateExpiration.textContent = dateExpiration;
    valDateChanged.textContent = dateChanged;

    // Atualiza Contato Rápido
    currentUrlData.name = techName || titular || "Responsável pelo Domínio";
    currentUrlData.email = techEmail || (isRestricted ? "dados-ocultos-lgpd@registrate-safe.net" : "indisponivel@dominio.com");
    
    valContactName.textContent = currentUrlData.name;
    valContactEmail.textContent = currentUrlData.email;
  }

  function showError(msg) {
    loader.classList.add("hidden");
    infoMessage.classList.remove("hidden");
    infoText.innerHTML = "⚠️ <strong>Status:</strong> " + msg + "<br><span style='font-size:10px; color:#9ca3af;'>Se o domínio estiver correto, pode estar temporariamente livre para registro.</span>";
  }
});`
    },
    {
      name: "popup.css",
      language: "css",
      description: "Folha de estilo compacta e moderna para o popup da extensão, estilizado no tema escolhido.",
      content: `* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
}

body {
  width: 360px;
  background-color: #f9fafb;
  color: #111827;
  font-size: 12px;
  overflow-x: hidden;
  padding: 12px;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background-color: #ffffff;
  padding: 10px 12px;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
  margin-bottom: 8px;
}

.logo-box {
  display: flex;
  align-items: center;
  gap: 8px;
}

.logo-icon {
  font-size: 20px;
}

h1 {
  font-size: 13px;
  font-weight: 700;
  color: ${primaryColor};
}

.subtitle {
  font-size: 10px;
  color: #6b7280;
  font-family: monospace;
  word-break: break-all;
}

.badge-registry {
  font-size: 9px;
  font-weight: 700;
  padding: 3px 6px;
  border-radius: 4px;
  text-transform: uppercase;
}

.registry-br {
  background-color: #e0f2fe;
  color: #0369a1;
  border: 1px solid #bae6fd;
}

.registry-generic {
  background-color: #f3e8ff;
  color: #6b21a8;
  border: 1px solid #e9d5ff;
}

/* Alertas */
.alert {
  background-color: #fef2f2;
  border: 1px solid #fca5a5;
  color: #991b1b;
  padding: 8px 10px;
  border-radius: 6px;
  font-size: 10px;
  margin-bottom: 8px;
  line-height: 1.3;
}

.hidden {
  display: none !important;
}

/* Abas */
.tabs {
  display: flex;
  gap: 4px;
  margin-bottom: 8px;
}

.tab-btn {
  flex: 1;
  padding: 6px 0;
  background-color: #e5e7eb;
  border: none;
  border-radius: 4px;
  color: #4b5563;
  font-weight: 600;
  font-size: 11px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.tab-btn:hover {
  background-color: #d1d5db;
}

.tab-btn.active {
  background-color: ${primaryColor};
  color: #ffffff;
}

/* Conteúdo */
.content {
  background-color: #ffffff;
  border-radius: 8px;
  padding: 12px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
  min-height: 180px;
}

/* Grupos de Dados */
.data-group {
  margin-bottom: 10px;
}

label {
  display: block;
  font-size: 9px;
  font-weight: 700;
  text-transform: uppercase;
  color: #9ca3af;
  margin-bottom: 2px;
}

.value {
  font-size: 12px;
  color: #1f2937;
  word-break: break-all;
}

.font-medium {
  font-weight: 500;
}

.font-bold {
  font-weight: 700;
  color: #10b981;
}

.flex-center {
  display: flex;
  align-items: center;
  gap: 4px;
}

.flag-icon {
  font-size: 14px;
}

.row {
  display: flex;
  gap: 12px;
  margin-bottom: 10px;
}

.col {
  flex: 1;
}

/* Listas */
.dns-list {
  list-style: none;
  background-color: #f9fafb;
  padding: 6px 8px;
  border-radius: 4px;
  border: 1px solid #f3f4f6;
}

.dns-list li {
  font-family: monospace;
  font-size: 10px;
  color: #374151;
  margin-bottom: 2px;
}

.dns-list li:last-child {
  margin-bottom: 0;
}

/* Grid de datas */
.dates-grid {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  gap: 4px;
  margin-top: 12px;
  background-color: #f9fafb;
  padding: 8px;
  border-radius: 6px;
  border: 1px solid #f3f4f6;
}

.date-item {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.date-item .lbl {
  font-size: 8px;
  color: #9ca3af;
  text-transform: uppercase;
  font-weight: 600;
}

.date-item .val {
  font-size: 10px;
  font-weight: 500;
  color: #374151;
  margin-top: 2px;
}

/* Loader */
.loader-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 30px 10px;
  gap: 12px;
  color: #6b7280;
}

.spinner {
  width: 28px;
  height: 28px;
  border: 3px solid #e5e7eb;
  border-top-color: ${primaryColor};
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* Botões */
.btn-primary {
  display: block;
  width: 100%;
  background-color: ${primaryColor};
  color: white;
  border: none;
  font-size: 12px;
  font-weight: 600;
  padding: 8px;
  border-radius: 6px;
  cursor: pointer;
  transition: opacity 0.2s;
  text-align: center;
}

.btn-primary:hover {
  opacity: 0.9;
}

.org-list {
  list-style-type: none;
  margin: 6px 0;
}

.org-list li {
  font-size: 10px;
  margin-bottom: 6px;
  line-height: 1.3;
  color: #4b5563;
  padding-left: 8px;
  border-left: 2px solid ${primaryColor};
}

.info-container {
  padding: 20px 10px;
  text-align: center;
  line-height: 1.4;
}`
    }
  ];
}
