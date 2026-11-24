// Informação institucional e navegação do website.
// Altere aqui o nome da empresa e os contactos para atualizar todo o site.

export const COMPANY = {
  name: 'Arquiva',
  tagline: 'Gestão inteligente de documentos',
  email: 'geral@arquiva.pt',
  phone: '+351 210 000 000',
  address: 'Lisboa, Portugal',
  hours: 'Segunda a sexta, 9h00 – 18h00',
}

export const NAV_LINKS = [
  { label: 'Início', to: '/' },
  { label: 'Sobre Nós', to: '/sobre-nos' },
  { label: 'Solução', to: '/solucao' },
  { label: 'Como Funciona', to: '/como-funciona' },
  { label: 'Notícias', to: '/noticias' },
  { label: 'Contactos', to: '/contactos' },
]

export const SOCIAL_LINKS = [
  { label: 'LinkedIn', href: 'https://www.linkedin.com', icon: 'linkedin' },
  { label: 'Instagram', href: 'https://www.instagram.com', icon: 'instagram' },
  { label: 'Facebook', href: 'https://www.facebook.com', icon: 'facebook' },
  { label: 'YouTube', href: 'https://www.youtube.com', icon: 'youtube' },
]
