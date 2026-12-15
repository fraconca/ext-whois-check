import React, { useState, useEffect, useRef } from "react";
import JSZip from "jszip";
import {
  Globe,
  ChevronRight,
  Search,
  Copy,
  Check,
  Loader2,
  Shield,
  Activity,
  Calendar,
  Mail,
  FileText,
  Download,
  Settings,
  Puzzle,
  ArrowRight,
  Lock,
  RefreshCw,
  AlertCircle,
  ExternalLink,
  FileCode,
  CheckSquare,
  Info
} from "lucide-react";
import { WhoisResult, ExtensionFile } from "./types";
import { getExtensionFiles } from "./utils/extensionCode";
import { motion, AnimatePresence } from "motion/react";

export default function App() {
  const [domainInput, setDomainInput] = useState("google.com.br");
  const [activeTabDomain, setActiveTabDomain] = useState("google.com.br");
  const [loading, setLoading] = useState(false);
  const [whoisData, setWhoisData] = useState<WhoisResult | null>(null);
  
  // Custom theme colors for the extension
  const [themeColor, setThemeColor] = useState({
    name: "Céu Azul (Vite)",
    hex: "#3b82f6",
    bg: "bg-blue-600",
    text: "text-blue-600"
  });

  const themes = [
    { name: "Céu Azul", hex: "#3b82f6", bg: "bg-blue-600", text: "text-blue-600" },
    { name: "Verde Esmeralda", hex: "#10b981", bg: "bg-emerald-600", text: "text-emerald-600" },
    { name: "Roxo Real", hex: "#8b5cf6", bg: "bg-violet-600", text: "text-violet-600" },
    { name: "Coral Vibrante", hex: "#ef4444", bg: "bg-rose-600", text: "text-rose-600" },
    { name: "Grafite Escuro", hex: "#374151", bg: "bg-gray-800", text: "text-gray-800" }
  ];

  // Extension files state
  const [selectedFileIndex, setSelectedFileIndex] = useState(0);
  const extensionFiles: ExtensionFile[] = getExtensionFiles(themeColor.hex);

  // States for simulated extension modal/dropdown inside browser
  const [showPopupDropdown, setShowPopupDropdown] = useState(false);
  const [popupActiveTab, setPopupActiveTab] = useState<"whois" | "contact" | "orgs">("whois");
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number; show: boolean }>({ x: 0, y: 0, show: false });
  const [copySuccess, setCopySuccess] = useState(false);
  const [copiedFile, setCopiedFile] = useState(false);

  // Suggested autocomplete domains to trigger curiosity
  const defaultSugestions = [
    "google.com.br",
    "uol.com.br",
    "facebook.com",
    "github.com",
    "registro.br",
    "pudim.com.br",
    "wikipedia.org",
    "gov.br"
  ];

  // Fetch WHOIS API proxy
  const fetchWhois = async (domain: string) => {
    setLoading(true);
    try {
      const response = await fetch(`/api/whois?domain=${encodeURIComponent(domain)}`);
      if (response.ok) {
        const data = await response.json();
        setWhoisData(data);
      } else {
        // Fallback mockup in case backend gets interrupted
        setWhoisData({
          domain,
          registry: domain.endsWith(".br") ? "Registro.BR" : "RDAP",
          isRegistered: false,
          status: "Livre / Disponível",
          titular: "",
          pais: "",
          contatoTitular: { name: "", email: "" },
          contatoTecnico: { name: "", email: "" },
          dns: [],
          dataCriacao: "",
          dataExpiracao: "",
          dataAlteracao: "",
          contatoDestaque: { name: "", email: "" },
          restrictedWhois: false,
          error: "Não registrado ou com erros"
        });
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  // Run initial query on mount
  useEffect(() => {
    fetchWhois(activeTabDomain);
  }, [activeTabDomain]);

  // Click handler to run simulated address bar lookup 
  const handleNavigate = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!domainInput.trim()) return;
    
    // Clean name
    let clean = domainInput.toLowerCase().trim();
    clean = clean.replace(/^(https?:\/\/)?(www\.)?/, "");
    clean = clean.split("/")[0];
    
    setActiveTabDomain(clean);
    setDomainInput(clean);
    setShowPopupDropdown(false);
    setContextMenu({ ...contextMenu, show: false });
  };

  // Click suggestion handle
  const selectSuggestion = (sug: string) => {
    setDomainInput(sug);
    setActiveTabDomain(sug);
    setShowPopupDropdown(false);
    setContextMenu({ ...contextMenu, show: false });
  };

  // Custom simulation for context menu right click
  const handleWebsiteContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    const rect = e.currentTarget.getBoundingClientRect();
    // Offset inside the viewport simulated website container
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    setContextMenu({
      x,
      y,
      show: true
    });
  };

  // Prevent contextMenu from closing on click inside, global dismissal otherwise
  useEffect(() => {
    const dismiss = () => {
      setContextMenu(prev => ({ ...prev, show: false }));
    };
    window.addEventListener("click", dismiss);
    return () => window.removeEventListener("click", dismiss);
  }, []);

  const copyContactData = () => {
    if (!whoisData) return;
    const email = whoisData.contatoDestaque.email || (whoisData.restrictedWhois ? "dados-ocultos-lgpd@registro.br" : "indisponivel@dominio.com.br");
    const label = `Atenção Domínio: ${whoisData.domain}\nResponsável: ${whoisData.contatoDestaque.name}\nEmail: ${email}`;
    
    navigator.clipboard.writeText(label).then(() => {
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000);
    });
  };

  const copyFileToClipboard = (content: string) => {
    navigator.clipboard.writeText(content).then(() => {
      setCopiedFile(true);
      setTimeout(() => setCopiedFile(false), 1500);
    });
  };

  const downloadSingleFile = (file: ExtensionFile) => {
    const blob = new Blob([file.content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = file.name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Gera um arquivo ZIP contendo todos os arquivos da extensão para download único
  const downloadAllFiles = () => {
    const zip = new JSZip();
    
    // Adiciona cada arquivo gerado ao ZIP
    extensionFiles.forEach(file => {
      zip.file(file.name, file.content);
    });
    
    // Gera o arquivo zip de forma assíncrona e inicia o download no navegador
    zip.generateAsync({ type: "blob" }).then(content => {
      const url = URL.createObjectURL(content);
      const link = document.createElement("a");
      link.href = url;
      link.download = "whois-extension-kit.zip";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }).catch(err => {
      console.error("Erro ao gerar ZIP, recorrendo a downloads individuais:", err);
      // Fallback em caso de erro na biblioteca: faz download individual
      extensionFiles.forEach(file => {
        downloadSingleFile(file);
      });
    });
  };

  // Country Flag Match Svg Renders
  const renderFlag = (countryCode: string) => {
    const code = countryCode.toUpperCase();
    if (code === "BR" || code.includes("BRASIL")) {
      return (
        <span className="inline-flex items-center gap-1.5" title="Brasil">
          <svg className="w-5 h-3.5 border border-slate-200 rounded-sm" viewBox="0 0 720 504" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect width="720" height="504" fill="#009C3B"/>
            <path d="M360 72L648 252L360 432L72 252L360 72Z" fill="#FFDF00"/>
            <circle cx="360" cy="252" r="108" fill="#0021AC"/>
            <path d="M252 252C252 278.4 261.6 303 277.2 321.6C279.6 319.2 316.8 288.6 373.2 274.2C427.2 260.4 466.2 268.2 468 268.8C468 263.4 468 257.4 466.8 252C466.8 251.4 465.6 250.8 465.6 250.2C458.4 250.8 418.8 243 363.6 256.8C314.4 269.4 280.8 297.6 277.8 300C261.6 283.8 252 261 252 252Z" fill="white"/>
          </svg>
          <span className="font-mono text-xs">Brasil (.BR)</span>
        </span>
      );
    }
    if (code === "US" || code.includes("ESTADOS UNIDOS") || code.includes("UNITED STATES")) {
      return (
        <span className="inline-flex items-center gap-1.5" title="Estados Unidos">
          <svg className="w-5 h-3.5 border border-slate-200 rounded-sm" viewBox="0 0 7410 3900" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect width="7410" height="3900" fill="#B31942"/>
            <path d="M0 300H2964V600H0V300ZM0 900H2964V1200H0V900ZM0 1500H2964V1800H0V1500ZM0 2100H2964V2400H0V2100ZM0 2700H7410V3000H0V2700ZM0 3300H7410V3600H0V3300" fill="#FFFFFF"/>
            <rect width="2964" height="2100" fill="#0A3161"/>
            <circle cx="210" cy="175" r="50" fill="#FFFFFF"/>
            <circle cx="630" cy="175" r="50" fill="#FFFFFF"/>
            <circle cx="1050" cy="175" r="50" fill="#FFFFFF"/>
            <circle cx="1470" cy="175" r="50" fill="#FFFFFF"/>
            <circle cx="420" cy="350" r="50" fill="#FFFFFF"/>
            <circle cx="840" cy="350" r="50" fill="#FFFFFF"/>
            <circle cx="1260" cy="350" r="50" fill="#FFFFFF"/>
          </svg>
          <span className="font-mono text-xs">EUA (.US)</span>
        </span>
      );
    }
    if (code === "PT" || code.includes("PORTUGAL")) {
      return (
        <span className="inline-flex items-center gap-1.5" title="Portugal">
          <svg className="w-5 h-3.5 border border-slate-200 rounded-sm" viewBox="0 0 600 400" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect width="240" height="400" fill="#006600"/>
            <rect x="240" width="360" height="400" fill="#FF0000"/>
            <circle cx="240" cy="200" r="60" fill="#FFD700"/>
          </svg>
          <span className="font-mono text-xs">Portugal (.PT)</span>
        </span>
      );
    }
    if (code === "IN" || code.includes("INDIA") || code.includes("ÍNDIA")) {
      return (
        <span className="inline-flex items-center gap-1.5" title="Índia">
          <svg className="w-5 h-3.5 border border-slate-200 rounded-sm" viewBox="0 0 900 600" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect width="900" height="200" fill="#FF9933"/>
            <rect y="200" width="900" height="200" fill="#FFFFFF"/>
            <rect y="400" width="900" height="200" fill="#138808"/>
            <circle cx="450" cy="300" r="80" fill="none" stroke="#000080" strokeWidth="10"/>
          </svg>
          <span className="font-mono text-xs">Índia (.IN)</span>
        </span>
      );
    }
    if (code === "FR" || code.includes("FRANCE") || code.includes("FRANÇA")) {
      return (
        <span className="inline-flex items-center gap-1.5" title="França">
          <svg className="w-5 h-3.5 border border-slate-200 rounded-sm" viewBox="0 0 900 600" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect width="300" height="600" fill="#0055A5"/>
            <rect x="300" width="300" height="600" fill="#FFFFFF"/>
            <rect x="600" width="300" height="600" fill="#EF4135"/>
          </svg>
          <span className="font-mono text-xs">França (.FR)</span>
        </span>
      );
    }
    if (code === "DE" || code.toLowerCase().includes("alemanha") || code.toLowerCase().includes("germany")) {
      return (
        <span className="inline-flex items-center gap-1.5" title="Alemanha">
          <svg className="w-5 h-3.5 border border-slate-200 rounded-sm" viewBox="0 0 5 3" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect width="5" height="1" fill="black"/>
            <rect y="1" width="5" height="1" fill="#FF0000"/>
            <rect y="2" width="5" height="1" fill="#FFCC00"/>
          </svg>
          <span className="font-mono text-xs">Alemanha (.DE)</span>
        </span>
      );
    }
    if (code === "GB" || code.toLowerCase().includes("reino unido") || code.toLowerCase().includes("united kingdom")) {
      return (
        <span className="inline-flex items-center gap-1.5" title="Reino Unido">
          <svg className="w-5 h-3.5 border border-slate-200 rounded-sm" viewBox="0 0 60 30" fill="#00247D">
            <path d="M0 0 L60 30 M60 0 L0 30" stroke="#fff" strokeWidth="6"/>
            <path d="M0 0 L60 30 M60 0 L0 30" stroke="#CF142B" strokeWidth="4"/>
            <path d="M30 0 v30 M0 15 h60" stroke="#fff" strokeWidth="10"/>
            <path d="M30 0 v30 M0 15 h60" stroke="#CF142B" strokeWidth="6"/>
          </svg>
          <span className="font-mono text-xs">Reino Unido (.UK)</span>
        </span>
      );
    }
    
    // Generic Default Fallback Globe
    return (
      <span className="inline-flex items-center gap-1 bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200" title={countryCode || "Internacional"}>
        <span className="text-slate-500 font-bold">🌐</span>
        <span className="font-mono text-[10px] text-slate-600 truncate max-w-[80px]">
          {countryCode || "Global RDAP"}
        </span>
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-zinc-50/60 text-zinc-800 flex flex-col font-sans select-none" id="approot">
      
      {/* Dynamic Header */}
      <header className="bg-white/80 backdrop-blur-md border-b border-zinc-200/60 px-6 py-4 flex items-center justify-between sticky top-0 z-40" id="navbar">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-zinc-900 text-white rounded-lg flex items-center justify-center font-bold text-lg shadow-xs select-none">
            W
          </div>
          <div>
            <h1 className="font-semibold text-md text-zinc-900 tracking-tight leading-tight">Analista de WHOIS</h1>
            <p className="text-[11px] text-zinc-400 font-medium">
              Suíte de Desenvolvimento & Laboratório de Testes para Extensões do Chrome
            </p>
          </div>
        </div>

        {/* Info label */}
        <div className="hidden md:flex items-center gap-4 text-xs font-semibold text-zinc-500">
          <div className="flex items-center gap-1.5 bg-emerald-50/60 text-emerald-700 px-2.5 py-1 rounded-full border border-emerald-100/50">
            <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></span>
            Servidor de Proxy RDAP Online
          </div>
          <span className="text-zinc-200">|</span>
          <span className="font-mono text-[10px] text-zinc-400">v1.0.0 (Manifest V3)</span>
        </div>
      </header>

      {/* Main Container Grid */}
      <main className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 p-6 max-w-[1600px] w-full mx-auto" id="main-grid">
        
        {/* LEFT COLUMN: Simulated Chrome Browser Environment (7/12 cols) */}
        <section className="lg:col-span-7 flex flex-col gap-4.5" id="simulador-col">
          
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-2">
              <span>🖥️</span> Simulador Operacional do Navegador Chrome
            </h2>
            <p className="text-[11px] text-zinc-400 italic">Interativo: experimente pesquisar ou clicar nas opções</p>
          </div>

          {/* Chrome OS Browser Frame */}
          <div className="bg-white border border-zinc-200 rounded-2xl shadow-xs overflow-hidden flex flex-col flex-1 min-h-[600px] relative" id="chrome-window">
            
            {/* Window title bar / tabs */}
            <div className="bg-zinc-50 px-4 pt-2.5 flex items-end gap-2 border-b border-zinc-200/80" id="chrome-header-tabs">
              <div className="flex items-center gap-1.5 pb-2.5 pr-4">
                <span className="w-2.5 h-2.5 bg-zinc-200 rounded-full inline-block"></span>
                <span className="w-2.5 h-2.5 bg-zinc-200 rounded-full inline-block"></span>
                <span className="w-2.5 h-2.5 bg-zinc-200 rounded-full inline-block"></span>
              </div>
              
              {/* Browser active tab */}
              <div className="bg-white px-4 py-1.5 rounded-t-xl border-t border-x border-zinc-200/80 text-xs font-semibold text-zinc-700 flex items-center gap-2 max-w-[200px] truncate">
                <Globe className="w-3.5 h-3.5 text-zinc-400" />
                <span className="truncate">{activeTabDomain}</span>
              </div>
              <div className="text-xs text-zinc-400 pb-2 pl-2">
                + Nova aba
              </div>
            </div>

            {/* Address Bar controls row */}
            <div className="bg-white border-b border-zinc-200/60 p-2 flex items-center gap-2.5" id="chrome-controls">
              <div className="flex items-center gap-2 text-zinc-400">
                <span className="cursor-not-allowed hover:text-zinc-600">◀</span>
                <span className="cursor-not-allowed hover:text-zinc-600">▶</span>
                <RefreshCw className="w-3.5 h-3.5 cursor-pointer hover:text-zinc-700 transition-colors" onClick={() => fetchWhois(activeTabDomain)} />
              </div>

              {/* URL Address bar with custom submission */}
              <form onSubmit={handleNavigate} className="flex-1 flex items-center gap-2 bg-zinc-50 rounded-xl px-3 py-1.5 border border-zinc-200/80 focus-within:border-zinc-300 focus-within:bg-white transition-all">
                <Lock className="w-3.5 h-3.5 text-emerald-600" />
                <span className="text-xs text-zinc-400 font-mono select-none">https://</span>
                <input
                  type="text"
                  value={domainInput}
                  onChange={(e) => setDomainInput(e.target.value)}
                  placeholder="Pesquise um Domínio (ex: google.com.br...)"
                  className="bg-transparent text-zinc-700 text-xs font-mono w-full focus:outline-none"
                  id="browser-url-input"
                />
                <button type="submit" className="text-zinc-400 hover:text-zinc-700 transition" title="Ir para domínio">
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>

              {/* SIMULATED CHROMES EXTENSION TOOLBAR */}
              <div className="flex items-center gap-1.5 border-l border-zinc-200/60 pl-3 relative" id="extension-toolbar">
                <span className="p-1 text-zinc-400 cursor-help" title="Configurar Extensões">
                  <Puzzle className="w-4 h-4 hover:text-zinc-600" />
                </span>
                
                {/* OUR WHOIS EXTENSION LAUNCHER ICON */}
                <button
                  type="button"
                  onClick={() => setShowPopupDropdown(!showPopupDropdown)}
                  className={`p-1.5 rounded-xl border flex items-center justify-center transition-all cursor-pointer relative group ${
                    showPopupDropdown 
                      ? "bg-zinc-900 border-zinc-900 text-white" 
                      : "bg-zinc-50 border-zinc-200/80 text-zinc-700 hover:bg-zinc-100 hover:border-zinc-300"
                  }`}
                  title="Clique para testar o PopUp da Extensão de WHOIS"
                  id="whois-ext-toggle-btn"
                >
                  <Shield className="w-4 h-4" />
                  
                  {/* Indicator tooltip ring */}
                  <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-rose-500 rounded-full border-2 border-white animate-bounce"></span>
                </button>

                {/* EXTENSION POPUP SCREEN CONTAINER DROPDOWN */}
                <AnimatePresence>
                  {showPopupDropdown && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.98 }}
                      transition={{ duration: 0.12 }}
                      className="absolute right-0 top-12.5 w-[360px] bg-white border border-zinc-200/90 rounded-2xl shadow-xl z-50 text-zinc-800 flex flex-col overflow-hidden text-left"
                      id="simulated-popup"
                    >
                      {/* Fake PopUp Header */}
                      <div className="bg-zinc-50/50 border-b border-zinc-200/60 p-4 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="w-6.5 h-6.5 rounded-lg flex items-center justify-center text-white font-bold text-xs tracking-tight" style={{ backgroundColor: themeColor.hex }}>
                            W
                          </div>
                          <div>
                            <h3 className="font-bold text-[11.5px] tracking-tight" style={{ color: themeColor.hex }}>
                              Consulta WHOIS Rápida
                            </h3>
                            <p className="text-[9.5px] text-zinc-400 font-mono tracking-tight font-semibold max-w-[190px] truncate">
                              {activeTabDomain}
                            </p>
                          </div>
                        </div>

                        {/* Agency Badge */}
                        {whoisData && whoisData.isRegistered && (
                          <span className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded-full border ${
                            whoisData.registry === "Registro.BR" 
                              ? "bg-sky-50 text-sky-700 border-sky-100/70" 
                              : "bg-purple-50 text-purple-700 border-purple-100/70"
                          }`}>
                            {whoisData.registry}
                          </span>
                        )}
                      </div>

                      {/* Restricted LGPD Warning Banner if hide Whois */}
                      {whoisData && whoisData.isRegistered && whoisData.restrictedWhois && (
                        <div className="bg-amber-50/50 border-b border-amber-100 px-3 py-2 text-[10px] text-amber-800 font-semibold flex items-start gap-1.5 leading-normal">
                          <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                          <div>
                            <strong>Dados Restritos (Hide Whois):</strong> Ocultos por LGPD/GDPR.
                          </div>
                        </div>
                      )}

                      {/* Modal tabs selector */}
                      <div className="flex border-b border-zinc-200/60 bg-zinc-50/50" id="popup-tabbar">
                        <button
                          type="button"
                          onClick={() => setPopupActiveTab("whois")}
                          className={`flex-1 text-center py-2.5 text-[11px] font-bold border-b-2 transition-all ${
                            popupActiveTab === "whois"
                              ? "text-zinc-950"
                              : "border-transparent text-zinc-400 hover:text-zinc-700"
                          }`}
                          style={{
                            borderBottomColor: popupActiveTab === "whois" ? themeColor.hex : "transparent"
                          }}
                        >
                          WHOIS
                        </button>
                        <button
                          type="button"
                          onClick={() => setPopupActiveTab("contact")}
                          className={`flex-1 text-center py-2.5 text-[11px] font-bold border-b-2 transition-all ${
                            popupActiveTab === "contact"
                              ? "text-zinc-950"
                              : "border-transparent text-zinc-400 hover:text-zinc-700"
                          }`}
                          style={{
                            borderBottomColor: popupActiveTab === "contact" ? themeColor.hex : "transparent"
                          }}
                        >
                          Contato
                        </button>
                        <button
                          type="button"
                          onClick={() => setPopupActiveTab("orgs")}
                          className={`flex-1 text-center py-2.5 text-[11px] font-bold border-b-2 transition-all ${
                            popupActiveTab === "orgs"
                              ? "text-zinc-950"
                              : "border-transparent text-zinc-400 hover:text-zinc-700"
                          }`}
                          style={{
                            borderBottomColor: popupActiveTab === "orgs" ? themeColor.hex : "transparent"
                          }}
                        >
                          Órgãos & TLDs
                        </button>
                      </div>

                      {/* Tab contents window */}
                      <div className="p-4 bg-white min-h-[220px] flex flex-col justify-between">
                        {loading ? (
                          <div className="flex-1 flex flex-col gap-2 items-center justify-center p-8 text-xs text-zinc-400">
                            <Loader2 className="w-6 h-6 animate-spin" style={{ color: themeColor.hex }} />
                            <span>Buscando registros técnicos...</span>
                          </div>
                        ) : !whoisData ? (
                          <div className="flex-1 flex flex-col gap-2 items-center justify-center p-8 text-center">
                            <span className="text-xl">🔍</span>
                            <span className="text-xs text-zinc-400">Sem dados do site ativo</span>
                          </div>
                        ) : !whoisData.isRegistered ? (
                          <div className="flex-1 flex flex-col gap-2.5 items-center justify-center p-8 text-center bg-zinc-50/50 rounded-xl border border-zinc-200/50">
                            <span className="text-xl">🟢</span>
                            <h4 className="font-bold text-xs text-zinc-800">Domínio Livre para Registro</h4>
                            <p className="text-[11px] text-zinc-450 leading-relaxed max-w-[220px]">
                              Nossos sistemas consultaram o <span className="font-semibold">{whoisData.registry}</span> e este endereço não possui registro ativo.
                            </p>
                          </div>
                        ) : (
                          <>
                            {/* TAB ACCORDION: WHOIS DATA */}
                            {popupActiveTab === "whois" && (
                              <div className="space-y-3.5 flex-1">
                                {/* Titular */}
                                <div>
                                  <label className="text-[8px] font-bold tracking-wider text-zinc-400 block uppercase mb-0.5">
                                    Titular / Registrante
                                  </label>
                                  <span className="text-[11.5px] font-semibold text-zinc-800 font-sans block leading-normal">
                                    {whoisData.restrictedWhois 
                                      ? "Informações Restritas (LGPD / Privacy Protection)" 
                                      : (whoisData.titular || "Não retornado")}
                                  </span>
                                </div>

                                <div className="grid grid-cols-2 gap-3">
                                  {/* Pais */}
                                  <div>
                                    <label className="text-[8px] font-bold tracking-wider text-zinc-400 block uppercase mb-1">
                                      País de Origem
                                    </label>
                                    <div>
                                      {renderFlag(whoisData.pais)}
                                    </div>
                                  </div>

                                  {/* Status */}
                                  <div>
                                    <label className="text-[8px] font-bold tracking-wider text-zinc-400 block uppercase mb-1">
                                      Status
                                    </label>
                                    <span className="text-[11px] font-bold text-emerald-650 font-mono block">
                                      {whoisData.status}
                                    </span>
                                  </div>
                                </div>

                                {/* Servidores DNS */}
                                <div>
                                  <label className="text-[8px] font-bold tracking-wider text-zinc-400 block uppercase mb-1.5">
                                    Servidores DNS Autorizativos
                                  </label>
                                  <div className="bg-zinc-50/50 border border-zinc-200/40 rounded-lg p-2">
                                    {whoisData.dns && whoisData.dns.length > 0 ? (
                                      <ul className="space-y-1">
                                        {whoisData.dns.map((dns, idx) => (
                                          <li key={idx} className="font-mono text-[10px] text-zinc-600 flex items-center gap-1.5">
                                            <span className="text-zinc-350">⚙️</span> {dns}
                                          </li>
                                        ))}
                                      </ul>
                                    ) : (
                                      <span className="text-[10px] text-zinc-450 block py-0.5">Sem DNS associados</span>
                                    )}
                                  </div>
                                </div>

                                {/* Datas */}
                                <div className="grid grid-cols-3 gap-1 bg-zinc-50/50 p-2 rounded-xl border border-zinc-200/40 text-center">
                                  <div className="flex flex-col py-0.5">
                                    <span className="text-[8px] font-bold text-zinc-400 uppercase">Criação</span>
                                    <span className="font-mono text-[9px] text-zinc-600 font-semibold mt-0.5">
                                      {whoisData.dataCriacao || "Indisponível"}
                                    </span>
                                  </div>
                                  <div className="flex flex-col py-0.5 border-l border-zinc-200/60">
                                    <span className="text-[8px] font-bold text-zinc-400 uppercase">Expiração</span>
                                    <span className="font-mono text-[9px] text-zinc-600 font-semibold mt-0.5">
                                      {whoisData.dataExpiracao || "Indisponível"}
                                    </span>
                                  </div>
                                  <div className="flex flex-col py-0.5 border-l border-zinc-200/60">
                                    <span className="text-[8px] font-bold text-zinc-400 uppercase">Alteração</span>
                                    <span className="font-mono text-[9px] text-zinc-600 font-semibold mt-0.5">
                                      {whoisData.dataAlteracao || "Indisponível"}
                                    </span>
                                  </div>
                                </div>
                              </div>
                            )}

                            {/* TAB ACCORDION: CONTACT INFORMATION */}
                            {popupActiveTab === "contact" && (
                              <div className="space-y-4 flex-1">
                                <div className="bg-zinc-50/50 border border-zinc-200/50 rounded-xl p-3.5 relative overflow-hidden">
                                  <div className="absolute top-0 right-0 w-8 h-8 bg-zinc-150 rotate-45 transform translate-x-4 -translate-y-4"></div>
                                  <h4 className="text-xs font-bold text-zinc-700 uppercase tracking-tight flex items-center gap-1.5 mb-3">
                                    <Mail className="w-3.5 h-3.5 text-zinc-500" /> Responsável Contatável
                                  </h4>

                                  {whoisData.restrictedWhois ? (
                                    <div className="space-y-2.5">
                                      <div>
                                        <label className="text-[8px] font-bold text-zinc-400 block uppercase mb-0.5">Nome</label>
                                        <span className="text-[11px] font-semibold text-zinc-700">Administrador de Privacidade</span>
                                      </div>
                                      <div>
                                        <label className="text-[8px] font-bold text-zinc-400 block uppercase mb-0.5">Email Ocultado</label>
                                        <span className="text-[11px] font-mono text-zinc-800 font-bold selection:bg-rose-100">
                                          contato-oculto-lgpd@registro.br
                                        </span>
                                      </div>
                                    </div>
                                  ) : (
                                    <div className="space-y-2.5">
                                      <div>
                                        <label className="text-[8px] font-bold text-zinc-400 block uppercase mb-0.5">Nome</label>
                                        <span className="text-[11.5px] font-bold text-zinc-800">
                                          {whoisData.contatoDestaque.name || "Dono do Domínio"}
                                        </span>
                                      </div>
                                      <div>
                                        <label className="text-[8px] font-bold text-zinc-400 block uppercase mb-0.5">E-mail Técnico</label>
                                        <span className="text-[11.5px] font-mono text-zinc-800 font-bold tracking-tight selection:bg-sky-100 block truncate">
                                          {whoisData.contatoDestaque.email || "Não retornado"}
                                        </span>
                                      </div>
                                    </div>
                                  )}

                                  {/* Highlighted copy button */}
                                  <button
                                    onClick={copyContactData}
                                    type="button"
                                    className="mt-4 w-full py-2 px-3 text-[11px] font-bold text-white rounded-lg transition-all flex items-center justify-center gap-1.5 shadow-xs hover:opacity-95"
                                    style={{ backgroundColor: themeColor.hex }}
                                  >
                                    {copySuccess ? (
                                      <>
                                        <Check className="w-3.5 h-3.5 animate-bounce" /> Copiado!
                                      </>
                                    ) : (
                                      <>
                                        <Copy className="w-3.5 h-3.5" /> Copiar Nome & E-mail para contato
                                      </>
                                    )}
                                  </button>
                                </div>
                                <div className="text-[10px] text-zinc-400 leading-normal text-center font-medium">
                                  Pressione o botão para copiar o template de contato do responsável legal de Whois.
                                </div>
                              </div>
                            )}

                            {/* TAB ACCORDION: SUPPORTED ORGANS AND TRACKABLE LISTS */}
                            {popupActiveTab === "orgs" && (
                              <div className="space-y-3.5 text-xs text-zinc-650 flex-1">
                                <p className="text-[10.5px] leading-relaxed text-zinc-400 font-medium">
                                  A extensão atua lendo o endereço do host diretamente no navegador da aba ativa e consultando os seguintes órgãos:
                                </p>

                                <div className="space-y-2.5">
                                  <div className="flex gap-2.5 items-start">
                                    <span className="text-sky-600 font-bold mt-0.5">•</span>
                                    <div>
                                      <strong className="text-zinc-800 text-[11px] font-bold">Registro.BR (NIC.br):</strong>
                                      <p className="text-[10px] text-zinc-400 font-medium">Responsável por processar qualquer subdomínio ou TLD especial brasileiro (.br, .com.br, etc.).</p>
                                    </div>
                                  </div>
                                  <div className="flex gap-2.5 items-start">
                                    <span className="text-purple-600 font-bold mt-0.5">•</span>
                                    <div>
                                      <strong className="text-zinc-800 text-[11px] font-bold">Verisign RDAP Server:</strong>
                                      <p className="text-[10px] text-zinc-400 font-medium font-medium">Integração nativa de alta velocidade para domínios globais .com e .net.</p>
                                    </div>
                                  </div>
                                  <div className="flex gap-2.5 items-start">
                                    <span className="text-indigo-600 font-bold mt-0.5">•</span>
                                    <div>
                                      <strong className="text-zinc-800 text-[11px] font-bold">IANA Central / RDAP Router:</strong>
                                      <p className="text-[10px] text-zinc-400 font-medium">Efetua redirecionamento automatizado para TLDs internacionais (.org, .cc, .co, .io, etc.).</p>
                                    </div>
                                  </div>
                                </div>

                                <div className="border-t border-zinc-200/50 pt-3 flex items-center justify-between">
                                  <span className="text-[10px] text-zinc-400 font-semibold">Rastreável em qualquer site</span>
                                  <span className="text-[10px] bg-zinc-50 text-zinc-500 font-mono px-1.5 py-0.5 rounded-lg border border-zinc-250">
                                    {"Matches: <all_urls>"}
                                  </span>
                                </div>
                              </div>
                            )}
                          </>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* PRESET ACTIVE WEBPAGE VIEWPORT (Simulating current visited site) */}
            <div
              className="flex-1 bg-slate-50 relative p-8 flex flex-col items-center justify-center text-center cursor-default min-h-[460px]"
              onContextMenu={handleWebsiteContextMenu}
              id="chrome-web-viewport"
              style={{
                backgroundImage: "radial-gradient(#e4e4e7 1.2px, transparent 1.2px)",
                backgroundSize: "24px 24px"
              }}
            >
              {/* Floating guide indicator to suggest click on extension */}
              <div 
                className="absolute top-4 right-4 text-white text-[11px] font-bold px-3 py-1.5 rounded-full flex items-center gap-1.5 shadow-xs animate-pulse select-none"
                style={{ backgroundColor: themeColor.hex }}
              >
                <span>↗️</span>
                <span>Clique no ícone da extensão para abrir o popup!</span>
              </div>

              {/* Website mock details based on selected domain */}
              <div className="bg-white border border-zinc-200/75 rounded-2xl p-6.5 shadow-xs max-w-sm w-full mx-auto space-y-4">
                <div className="w-11 h-11 rounded-full border border-zinc-200 bg-zinc-50 flex items-center justify-center mx-auto text-lg select-none">
                  {activeTabDomain.endsWith(".br") ? "🇧🇷" : "🌐"}
                </div>
                
                <div>
                  <h3 className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Navegando em</h3>
                  <div className="text-md font-mono font-bold text-zinc-800 mt-1 select-all">
                    {activeTabDomain}
                  </div>
                </div>

                <p className="text-xs text-zinc-505 leading-relaxed font-semibold">
                  Este é um site simulado dentro de seu workbench para teste rápido de dados RDAP / Whois em tempo real.
                </p>

                {/* Simulated Right-Click Guide Info */}
                <div className="bg-zinc-50/50 rounded-xl p-3 border border-zinc-200/50 text-[11px] text-zinc-550 leading-relaxed flex items-start gap-2.5 text-left font-medium">
                  <span className="text-zinc-400 shrink-0 mt-0.5">💡</span>
                  <div>
                    <strong>Instrução:</strong> Dê um <strong className="text-zinc-800 font-bold block md:inline">Clique no Botão Direito</strong> em qualquer área desta tela para simular o menu de contexto oficial da Extensão do Chrome!
                  </div>
                </div>
              </div>

              {/* SIMULATED CHROMES CONTEXT MENU (RIGHT-CLICK OVERLAY) */}
              <AnimatePresence>
                {contextMenu.show && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.08 }}
                    className="absolute bg-white border border-zinc-200/80 rounded-xl shadow-lg z-50 py-1 w-[245px] text-left"
                    style={{
                      left: contextMenu.x,
                      top: contextMenu.y,
                    }}
                    onClick={(e) => e.stopPropagation()} // Overrides dismiss logic
                  >
                    <div className="px-3 py-1.5 text-[9px] text-zinc-450 font-bold uppercase tracking-wider border-b border-zinc-150">
                      Menu de Opções do Navegador
                    </div>
                    
                    <button
                      type="button"
                      className="w-full text-left px-3 py-2 text-xs text-zinc-700 hover:bg-zinc-50 transition-colors flex items-center justify-between"
                      onClick={() => {
                        window.print();
                        setContextMenu({ ...contextMenu, show: false });
                      }}
                    >
                      <span className="font-semibold">Imprimir página...</span>
                      <span className="text-[10px] font-mono text-zinc-400">Ctrl+P</span>
                    </button>
                    
                    <button
                      type="button"
                      className="w-full text-left px-3 py-2 text-xs text-zinc-700 hover:bg-zinc-50 transition-colors flex items-center justify-between"
                      onClick={() => {
                        window.location.reload();
                        setContextMenu({ ...contextMenu, show: false });
                      }}
                    >
                      <span className="font-semibold">Recarregar site</span>
                      <span className="text-[10px] font-mono text-zinc-400">F5</span>
                    </button>

                    <div className="border-t border-zinc-150 my-1"></div>

                    {/* ACTIVE EXTENSION CONTROLS MENU ITEM */}
                    <button
                      type="button"
                      onClick={() => {
                        setShowPopupDropdown(true);
                        setPopupActiveTab("whois");
                        setContextMenu({ ...contextMenu, show: false });
                      }}
                      className="w-full text-left px-3 py-2.5 text-xs hover:bg-zinc-50/50 text-zinc-900 font-semibold group transition-all flex items-center gap-2"
                      style={{
                        backgroundColor: `${themeColor.hex}10`,
                        color: themeColor.hex
                      }}
                    >
                      <Shield className="w-4 h-4 shrink-0 transition-transform group-hover:scale-105" />
                      <span className="flex-1 font-bold">🔍 Consulta Whois deste Domínio</span>
                      <span className="bg-white px-1.5 py-0.5 rounded-full text-[8.5px] font-bold border border-zinc-200">EXT</span>
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Bottom Suggestions Toolbar */}
            <div className="bg-zinc-50/50 border-t border-zinc-200/60 p-4" id="suggestions-toolbar">
              <span className="text-[10px] font-bold text-zinc-400 block uppercase mb-2 tracking-wide">
                Experimentar domínios modelo (Reais / Simulações):
              </span>
              <div className="flex flex-wrap gap-1.5">
                {defaultSugestions.map((sug, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => selectSuggestion(sug)}
                    className={`text-xs px-2.5 py-1 rounded-lg border font-mono tracking-tight transition-all font-semibold ${
                      activeTabDomain === sug
                        ? "bg-zinc-900 border-zinc-900 text-white"
                        : "bg-white border-zinc-200 text-zinc-550 hover:bg-zinc-50 hover:text-zinc-800"
                    }`}
                  >
                    {sug}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* RIGHT COLUMN: Extension Code Files Explorer & Direct Export (5/12 cols) */}
        <section className="lg:col-span-5 flex flex-col gap-4.5" id="desenvolvimento-col">
          
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-2">
              <span>🛠️</span> Painel Técnico de Exportação do Programador
            </h2>
          </div>

          {/* Code Viewer Panel */}
          <div className="bg-white border border-zinc-200 rounded-2xl shadow-xs overflow-hidden flex flex-col flex-1" id="editor-container">
            
            {/* Theme color customizer settings */}
            <div className="p-4 bg-zinc-50/50 border-b border-zinc-200/65 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">
                  🎨 Paleta Visual da Extensão
                </span>
                <span className="text-[10px] font-mono text-zinc-500 font-bold bg-white px-2.5 py-0.5 rounded-lg border border-zinc-200">
                  HEX: {themeColor.hex}
                </span>
              </div>
              <p className="text-xs text-zinc-400 font-medium leading-relaxed">
                Altere a cor primária para atualizar todos os códigos fonte de CSS e JS do bundle da extensão dinamicamente!
              </p>
              
              <div className="flex flex-wrap gap-1.5">
                {themes.map((theme, idx) => (
                  <button
                    key={idx}
                    onClick={() => setThemeColor(theme)}
                    type="button"
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-all ${
                      themeColor.hex === theme.hex
                        ? "bg-white border-zinc-950 text-zinc-950 font-bold shadow-xs"
                        : "bg-zinc-50 border-zinc-200 text-zinc-500 hover:bg-zinc-100/70 hover:text-zinc-750"
                    }`}
                  >
                    <span className={`w-2.5 h-2.5 rounded-full ${theme.bg} shrink-0`}></span>
                    {theme.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Simulated file selector tabs */}
            <div className="flex border-b border-zinc-200 bg-zinc-50/50 overflow-x-auto select-none" id="file-tabs">
              {extensionFiles.map((file, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedFileIndex(idx)}
                  className={`px-3.5 py-3 border-b-2 text-xs font-mono font-bold tracking-tight whitespace-nowrap transition shrink-0 flex items-center gap-1.5 ${
                    selectedFileIndex === idx
                      ? "border-zinc-900 text-zinc-950 bg-white"
                      : "border-transparent text-zinc-400 hover:text-zinc-800 hover:bg-zinc-50/50"
                  }`}
                >
                  <FileCode className={`w-3.5 h-3.5 ${selectedFileIndex === idx ? "text-zinc-800" : "text-zinc-400"}`} />
                  {file.name}
                </button>
              ))}
            </div>

            {/* Selected File presentation details */}
            <div className="px-4 py-3 bg-zinc-50/30 border-b border-zinc-200 flex items-center justify-between text-xs">
              <span className="text-zinc-400 font-medium italic max-w-[70%] leading-relaxed truncate">
                {extensionFiles[selectedFileIndex].description}
              </span>
              <div className="flex gap-1.5 shrink-0">
                <button
                  onClick={() => copyFileToClipboard(extensionFiles[selectedFileIndex].content)}
                  className="bg-white border border-zinc-200 hover:bg-zinc-50 text-zinc-700 px-2.5 py-1 rounded-lg flex items-center gap-1 font-bold cursor-pointer shadow-xs transition-colors"
                  title="Copiar código deste arquivo"
                >
                  {copiedFile ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" /> Copiado!
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" /> Copiar
                    </>
                  )}
                </button>
                <button
                  onClick={() => downloadSingleFile(extensionFiles[selectedFileIndex])}
                  className="bg-white border border-zinc-200 hover:bg-zinc-50 text-zinc-700 px-2.5 py-1 rounded-lg flex items-center gap-1 font-bold cursor-pointer shadow-xs transition-colors"
                  title="Salvar arquivo no disco"
                >
                  <Download className="w-3.5 h-3.5" /> Salvar
                </button>
              </div>
            </div>

            {/* Source code viewer */}
            <div className="flex-1 bg-zinc-950 p-4 font-mono text-[11px] text-zinc-300 leading-normal overflow-auto max-h-[380px] min-h-[300px] shadow-inner select-all">
              <pre className="whitespace-pre">
                <code>
                  {extensionFiles[selectedFileIndex].content}
                </code>
              </pre>
            </div>

            {/* Dynamic Export Guide Panel */}
            <div className="p-4 bg-zinc-50/50 border-t border-zinc-200/60 space-y-3.5">
              <h3 className="text-[10.5px] font-bold text-zinc-500 uppercase tracking-wider flex items-center gap-1.5">
                <Info className="w-4 h-4 text-zinc-400" /> Como Instalar no seu Google Chrome:
              </h3>
              
              <div className="text-xs text-zinc-500 space-y-2 leading-relaxed font-semibold">
                <div className="flex gap-2">
                  <span className="bg-zinc-200 text-zinc-700 font-mono font-bold w-4 h-4 rounded-full flex items-center justify-center text-[10px] l-0 mt-0.5 shrink-0">1</span>
                  <span>Clique no botão <strong>"Baixar Kit Completo da Extensão"</strong> abaixo para obter o arquivo ZIP único com todos os arquivos de configuração necessários.</span>
                </div>
                <div className="flex gap-2">
                  <span className="bg-zinc-200 text-zinc-700 font-mono font-bold w-4 h-4 rounded-full flex items-center justify-center text-[10px] l-0 mt-0.5 shrink-0">2</span>
                  <span>Extraia (descompacte) o arquivo ZIP baixado em uma pasta vazia em seu computador (por exemplo, <code className="bg-zinc-150 px-1.5 py-0.5 rounded font-mono font-bold text-zinc-800">Extension-Whois</code>).</span>
                </div>
                <div className="flex gap-2">
                  <span className="bg-zinc-200 text-zinc-700 font-mono font-bold w-4 h-4 rounded-full flex items-center justify-center text-[10px] l-0 mt-0.5 shrink-0">3</span>
                  <span>Abra o Google Chrome, digite <code className="bg-zinc-150 px-1.5 py-0.5 rounded font-mono font-bold text-zinc-800">chrome://extensions/</code> na barra de endereços do navegador e aperte Enter.</span>
                </div>
                <div className="flex gap-2">
                  <span className="bg-zinc-200 text-zinc-700 font-mono font-bold w-4 h-4 rounded-full flex items-center justify-center text-[10px] l-0 mt-0.5 shrink-0">4</span>
                  <span>Ative o interruptor do <strong>Modo do Desenvolvedor</strong> localizado no canto superior direito da tela.</span>
                </div>
                <div className="flex gap-2">
                  <span className="bg-zinc-200 text-zinc-700 font-mono font-bold w-4 h-4 rounded-full flex items-center justify-center text-[10px] l-0 mt-0.5 shrink-0">5</span>
                  <span>Clique no botão <strong>Carregar sem compactação</strong> (Load Unpacked) no canto superior esquerdo e selecione a pasta que você descompactou. Pronto!</span>
                </div>
              </div>

              {/* Combined export triggers */}
              <div className="pt-2">
                <button
                  type="button"
                  onClick={downloadAllFiles}
                  className="w-full py-2.5 px-4 text-white text-xs font-bold rounded-xl transition-opacity flex items-center justify-center gap-2 cursor-pointer hover:opacity-90"
                  style={{ backgroundColor: themeColor.hex }}
                >
                  <Download className="w-4 h-4" /> Baixar Kit Completo da Extensão (ZIP)
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer detailing project features */}
      <footer className="bg-white/80 border-t border-zinc-200/50 py-6 px-12 text-center text-xs text-zinc-400 select-none leading-relaxed" id="footer">
        <p className="max-w-2xl mx-auto font-medium">
          Esta plataforma de simulação é integrada de forma transparente com servidores RDAP globais e consulta em tempo real o <strong className="text-zinc-500 font-semibold">Registro.BR</strong> para domínios nacionais brasileiros, e as bases da <strong className="text-zinc-500 font-semibold">Verisign</strong> e <strong className="text-zinc-500 font-semibold">IANA</strong> para domínios internacionais.
        </p>
        <p className="mt-1 font-mono text-[10px] text-zinc-400">
          Copyright © 2026 - Analista Whois para Chrome Extension - Desenvolvido em conformidade com as diretrizes do Manifest V3.
        </p>
      </footer>
    </div>
  );
}
