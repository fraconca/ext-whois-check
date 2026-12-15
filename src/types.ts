export interface WhoisResult {
  domain: string;
  registry: string;
  isRegistered: boolean;
  status: string;
  statusTags?: string[];
  titular: string;
  pais: string;
  contatoTitular: {
    name: string;
    email: string;
  };
  contatoTecnico: {
    name: string;
    email: string;
  };
  dns: string[];
  dataCriacao: string;
  dataExpiracao: string;
  dataAlteracao: string;
  contatoDestaque: {
    name: string;
    email: string;
  };
  restrictedWhois: boolean;
  error?: string;
}

export interface ExtensionFile {
  name: string;
  content: string;
  language: "json" | "html" | "javascript" | "css";
  description: string;
}
