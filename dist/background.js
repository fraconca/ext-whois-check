// Cria o item do menu de contexto na instalação da extensão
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
          chrome.action.setBadgeBackgroundColor({ color: "#3b82f6", tabId: tab.id });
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
});