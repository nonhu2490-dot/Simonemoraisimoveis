export interface BrokerConfig {
  nome: string;
  nomeExibicao: string;
  instagram: string;
  instagramUrl: string;
  cidadeAtuacao: string;
  creci: string;
  telefone: string;
  telefoneComercial?: string;
  telefoneLink: string;
  whatsappConfirmado: boolean;
  whatsappNumero: string;
  email?: string;
  endereco?: string;
  linkBio?: string;
  biografia: string;
  categoriasDestaque: string[];
  fotoCorretorUrl: string;
  videoEntradaDesktopUrl: string;
  videoEntradaMobileUrl: string;
  capaEntradaUrl: string;
  googleAnalyticsId?: string;
  googleAdsId?: string;
  googleAdsConversionLabel?: string;
  googleTagManagerId?: string;
}

export interface PropertyItem {
  id: string;
  titulo: string;
  descricao: string;
  preco: number | null;
  precoOriginal?: number | null;
  sobConsulta: boolean;
  finalidade: 'venda' | 'aluguel';
  tipo: string;
  empreendimento?: string;
  endereco?: string;
  bairro: string;
  cidade: string;
  iptu?: number | null;
  condominio?: number | null;
  quartos: number;
  suites: number;
  banheiros: number;
  vagas: number;
  areaM2: number;
  areaTotalM2?: number | null;
  areaTerrenoM2?: number | null;
  areaConstruidaM2?: number | null;
  dimensoes?: string;
  codigo: string;
  diferenciais: string[];
  caracteristicasEmpreendimento?: string[];
  destaque: boolean;
  status: 'publicado' | 'oculto';
  ordem: number;
  fotos: string[];
  capaUrl: string;
  videoUrl: string;
  aceitaPet?: boolean;
  isSample?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface TypologyItem {
  id: string;
  nome: string;
  quartos: number;
  suites: number;
  areaM2: number;
  precoAPartir: number | null;
  sobConsulta: boolean;
}

export interface DevelopmentItem {
  id: string;
  nome: string;
  construtora: string;
  bairro: string;
  cidade: string;
  statusObra: 'lançamento' | 'em obras' | 'pronto';
  entregaPrevista: string;
  descricao: string;
  diferenciais: string[];
  destaque: boolean;
  status: 'publicado' | 'oculto';
  ordem: number;
  fotos: string[];
  capaUrl: string;
  videoUrl: string;
  tipologias: TypologyItem[];
  createdAt: string;
  updatedAt: string;
}

export type LeadStatus =
  | 'novo'
  | 'em_atendimento'
  | 'visita_agendada'
  | 'convertido'
  | 'arquivado';

export type LeadOrigin =
  | 'Google Ads'
  | 'Google Orgânico'
  | 'Site Direto'
  | 'Instagram'
  | 'Outro';

export interface LeadItem {
  id: string;
  nome: string;
  telefone: string;
  email: string;
  interesse: string;
  bairro: string;
  imovelId?: string;
  imovelTitulo?: string;
  mensagem: string;
  origem: LeadOrigin;
  utmSource: string;
  utmMedium: string;
  utmCampaign: string;
  utmTerm: string;
  gclid: string;
  referrer: string;
  landingPage: string;
  status: LeadStatus;
  notas: string;
  createdAt: string;
  updatedAt: string;
}

export interface AnalyticsData {
  totalViews: number;
  propertyViews: Record<string, number>;
  developmentViews: Record<string, number>;
  dailyViews: Record<string, number>;
  sourceViews: Record<string, number>;
}

export const INITIAL_ANALYTICS: AnalyticsData = {
  totalViews: 0,
  propertyViews: {},
  developmentViews: {},
  dailyViews: {},
  sourceViews: {},
};

export const INITIAL_CONFIG: BrokerConfig = {
  nome: 'Simone Morais',
  nomeExibicao: 'Simone Morais | Corretora de Imóveis',
  instagram: '@simoneamorais_imoveis',
  instagramUrl: 'https://www.instagram.com/simoneamorais_imoveis/',
  cidadeAtuacao: 'Paraíba - PB',
  creci: 'CRECI: 11391-F',
  telefone: '(83) 98176-1648',
  telefoneComercial: '',
  telefoneLink: 'https://wa.me/5583981761648',
  whatsappConfirmado: true,
  whatsappNumero: '5583981761648',
  email: '',
  endereco: '',
  linkBio: 'https://wa.me/5583981761648',
  biografia:
    'Simone Morais Imóveis\nCRECI 11391-F\nSeu próximo imóvel começa aqui',
  categoriasDestaque: ['Vendidos', 'Alugados'],
  fotoCorretorUrl: '',
  videoEntradaDesktopUrl: '',
  videoEntradaMobileUrl: '',
  capaEntradaUrl: '',
  googleAnalyticsId: '',
  googleAdsId: '',
  googleAdsConversionLabel: '',
  googleTagManagerId: '',
};
