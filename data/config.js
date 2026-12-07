/* ==========================================================
   EDIT THIS FILE ONLY. No need to touch the layout code.

   TEXT FIELDS: anywhere you see { "pt-BR": "...", "en-US": "..." } you can
   also write a plain string (it is then shown in every language).
   ========================================================== */
window.MEDIA_KIT_CONFIG = {

  /* Languages offered by the switcher. "default" is used when the visitor has no saved
     choice and their browser is neither Portuguese nor English. */
  languages: {
    default: "pt-BR",
    labels: { "pt-BR": "PT-BR", "en-US": "EN-US" }
  },

  theme: {
    primaryColor: "#0f766e"     // any hex colour; text colour and dark-mode accent adapt automatically
  },

  meta: {
    pageTitle: "Bárbara Lima | Media Kit",
    description: {
      "pt-BR": "Media kit de Bárbara Lima, criadora de viagens e lifestyle.",
      "en-US": "Media kit for Bárbara Lima, travel & lifestyle creator."
    },
    updated: { "pt-BR": "dezembro de 2026", "en-US": "December 2026" },
    footer: {
      "pt-BR": "© 2026 Bárbara Lima. Todos os direitos reservados. | Criado por {credit}",
      "en-US": "© 2026 Bárbara Lima. All rights reserved. | Created by {credit}"
    },
    credit: {
      name: "Pedro Leal",
      url: "https://github.com/pstk0"   // leave "" to show the name without a link
    }
  },

  profile: {
    name: "Bárbara Lima",
    tagline: { "pt-BR": "Criadora de conteúdo de Carreiras & Lifestyle", "en-US": "Career & Lifestyle Content Creator" },
    image: "assets/profile.jpg",   // path or full URL; initials are shown if it fails to load
    imageAlt: { "pt-BR": "Retrato de Bárbara Lima", "en-US": "Portrait of Bárbara Lima" }
  },

  about: {
    maxChars: 400,                 // per language; longer text is cut with "…" (see console warning)
    bio: {
      "pt-BR": "Oi, eu sou a Bárbara, criadora de conteúdo baseada em São Paulo que compartilha sobre minha carreira, dicas de entrevista e estilo de vida. Há dois anos construo uma comunidade engajada que confia nas minhas recomendações sinceras. Faço parcerias com marcas de educação, inteligência artificial, bem-estar e design para criar histórias autênticas que inspiram ação.",
      "en-US": "Hi, I'm Bárbara, a São Paulo-based content creator sharing about my career, interview tips and lifestyle. For two years I've built a warm, engaged community that trusts my honest recommendations. I partner with brands in education, artificial intelligence, wellness and design to create authentic stories that feel natural and inspire action."
    }
  },

  /* platform: instagram | x | youtube | tiktok | pinterest (any other value shows a link icon) */
  socials: [
    { platform: "instagram", handle: "@eu.babilima",  url: "https://instagram.com/eu.babilima" },
    { platform: "x",         handle: "@eu.babilima",   url: "https://x.com/eu.babilima" },
    { platform: "youtube",   handle: "@BárbaraLimaTV", url: "https://youtube.com/@BárbaraLimaTV" },
    { platform: "tiktok",    handle: "@eu.babilima",  url: "https://tiktok.com/@eu.babilima" },
    { platform: "pinterest", handle: "eu.babilima",   url: "https://pinterest.com/eu.babilima" },
    { platform: "linktree", handle: "eu.babilima",   url: "https://linktr.ee/eu.babilima" },
  ],

  /* Raw numbers; formatted automatically (125000 -> 125K). engagementRate is a percentage
     (4.8 = 4.8%). Delete any field you don't want shown. */
  stats: [
    { platform: "instagram", followers: 125000,  avgViews: 48000,  engagementRate: 4.8, avgLikes: 5900, avgComments: 310 },
    { platform: "x",         followers: 32400,   avgViews: 11500,  engagementRate: 2.1 },
    { platform: "youtube",   followers: 86500,   avgViews: 27000,  engagementRate: 6.3, avgLikes: 2100, avgComments: 190 },
    { platform: "tiktok",    followers: 1200000, avgViews: 310000, engagementRate: 7.4 }
  ],

  audience: {
    enabled: true,
    ageRanges: [
      { label: "18–24", value: 24 },
      { label: "25–34", value: 46 },
      { label: "35–44", value: 21 },
      { label: "45+",   value: 9 }
    ],
    gender: [
      { label: { "pt-BR": "Mulheres", "en-US": "Women" }, value: 71 },
      { label: { "pt-BR": "Homens",   "en-US": "Men" },   value: 29 },
    ],
    locations: [
      { label: { "pt-BR": "Brazil",      "en-US": "Brazil" },       value: 78 },
      { label: { "pt-BR": "Estados Unidos", "en-US": "United States" },  value: 12 },
      { label: { "pt-BR": "Reino Unido",    "en-US": "United Kingdom" }, value: 7 },
      { label: { "pt-BR": "Portugal",       "en-US": "Portugal" },        value: 3 }
    ]
  },

  collaborations: {
    enabled: true,
    items: [
      { brand: "Wanderly Hotels",
        title: { "pt-BR": "Série de estadias boutique (4 reels + stories)", "en-US": "Boutique stay series (4 reels + stories)" },
        image: "assets/collabs/brand-1.jpg", link: "" },
      { brand: "Verde Skincare",
        title: { "pt-BR": "Campanha do kit de viagem sustentável", "en-US": "Sustainable travel kit campaign" },
        image: "assets/collabs/brand-2.jpg", link: "https://example.com" },
      { brand: "Nomad Gear Co.",
        title: { "pt-BR": "Integração no YouTube + cupom de desconto", "en-US": "YouTube integration + discount code" },
        image: "assets/collabs/brand-3.jpg", link: "" }
    ]
  },

  rates: {
    enabled: true,                 // false hides the whole section
    currency: "R$",
    note: {
      "pt-BR": "Valores iniciais, que variam conforme direitos de uso e exclusividade. Pacotes personalizados disponíveis.",
      "en-US": "Rates are starting prices and vary by usage rights and exclusivity. Custom packages available."
    },
    items: [
      { name: { "pt-BR": "Sequência de Stories", "en-US": "Instagram Story set" }, price: 450,
        description: { "pt-BR": "3 quadros com figurinha de link", "en-US": "3 frames with link sticker" } },
      { name: { "pt-BR": "Reel no Instagram", "en-US": "Instagram Reel" }, price: 1200, featured: true,
        description: { "pt-BR": "1 reel, 30 dias de direitos de uso", "en-US": "1 reel, 30 days usage rights" } },
      { name: { "pt-BR": "Integração no YouTube", "en-US": "YouTube integration" }, price: 2500,
        description: { "pt-BR": "Trecho dedicado de 60–90 segundos", "en-US": "60–90 second dedicated segment" } }
    ]
  },

  contact: {
    email: "contatobabilima@gmail.com",
    phone: "+55 11 99999-9999",     // optional: remove or leave "" to hide
    location: { "pt-BR": "São Paulo, Brasil", "en-US": "São Paulo, Brazil" },   // optional
    availability: { "pt-BR": "Respondo em até 24 horas", "en-US": "Replies within 24 hours" }  // optional
  },

  /* ----------------------------------------------------------
     INTERFACE TEXT (labels, buttons, section titles).
     To add a string: add the SAME key under every language, then use it in
     index.html with data-i18n="key" or in main.js with t("key").
     {name} placeholders are replaced by values passed to t().
     ---------------------------------------------------------- */
  i18n: {
    "pt-BR": {
      "skip": "Ir para o conteúdo",
      "nav.label": "Seções da página",
      "nav.about": "Sobre",
      "nav.social": "Redes",
      "nav.stats": "Números",
      "nav.audience": "Audiência",
      "nav.collabs": "Parcerias",
      "nav.rates": "Preços",
      "nav.contact": "Contato",
      "controls.group": "Preferências",
      "theme.toggle": "Modo escuro",
      "lang.switchLabel": "Idioma atual: {current}. Mudar para {target}.",
      "hero.eyebrow": "Media Kit",
      "hero.updated": "Atualizado em {date}",
      "hero.cta": "Trabalhe comigo",
      "hero.print": "Salvar em PDF",
      "profile.altDefault": "Foto de {name}",
      "about.title": "Sobre mim",
      "social.title": "Me encontre online",
      "social.opensNewTab": "(abre em nova aba)",
      "stats.title": "Estatísticas das redes",
      "stats.followers": "Seguidores",
      "stats.subscribers": "Inscritos",
      "stats.avgViews": "Média de views / alcance",
      "stats.engagement": "Taxa de engajamento",
      "stats.avgLikes": "Média de curtidas",
      "stats.avgComments": "Média de comentários",
      "audience.title": "Audiência",
      "audience.age": "Faixa etária",
      "audience.gender": "Gênero",
      "audience.locations": "Principais localizações",
      "collabs.title": "Parcerias anteriores",
      "rates.title": "Tabela de preços",
      "rates.from": "a partir de",
      "rates.popular": "Mais pedido",
      "contact.title": "Vamos trabalhar juntos",
      "contact.email": "E-mail",
      "contact.phone": "Telefone",
      "contact.location": "Localização",
      "contact.availability": "Tempo de resposta"
    },
    "en-US": {
      "skip": "Skip to content",
      "nav.label": "Page sections",
      "nav.about": "About",
      "nav.social": "Social",
      "nav.stats": "Stats",
      "nav.audience": "Audience",
      "nav.collabs": "Collaborations",
      "nav.rates": "Rates",
      "nav.contact": "Contact",
      "controls.group": "Preferences",
      "theme.toggle": "Dark mode",
      "lang.switchLabel": "Current language: {current}. Switch to {target}.",
      "hero.eyebrow": "Media Kit",
      "hero.updated": "Updated {date}",
      "hero.cta": "Work with me",
      "hero.print": "Save as PDF",
      "profile.altDefault": "Portrait of {name}",
      "about.title": "About me",
      "social.title": "Find me online",
      "social.opensNewTab": "(opens in a new tab)",
      "stats.title": "Social media statistics",
      "stats.followers": "Followers",
      "stats.subscribers": "Subscribers",
      "stats.avgViews": "Avg. views / reach",
      "stats.engagement": "Engagement rate",
      "stats.avgLikes": "Avg. likes",
      "stats.avgComments": "Avg. comments",
      "audience.title": "Audience",
      "audience.age": "Age range",
      "audience.gender": "Gender split",
      "audience.locations": "Top locations",
      "collabs.title": "Past collaborations",
      "rates.title": "Rate card",
      "rates.from": "from",
      "rates.popular": "Popular",
      "contact.title": "Let's work together",
      "contact.email": "Email",
      "contact.phone": "Phone",
      "contact.location": "Based in",
      "contact.availability": "Response time"
    }
  }
};