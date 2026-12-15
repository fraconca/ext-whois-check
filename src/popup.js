document.addEventListener("DOMContentLoaded", () => {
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
      const text = "Atenção Domínio: " + currentDomainText.textContent + "\nResponsável: " + currentUrlData.name + "\nEmail: " + currentUrlData.email;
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
    const cleanDomain = domain.replace(/^www\./, "").toLowerCase();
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
    
    valPais.innerHTML = `<span class="flag-icon">${flagEmoji}</span> ${country}`;
    valStatus.textContent = status;
    
    // DNS Lista
    if (dnsList.length > 0) {
      valDns.innerHTML = dnsList.map(dns => `<li>⚙️ ${dns}</li>`).join("");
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
});