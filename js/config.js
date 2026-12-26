/* =====================================================================
   CONFIGURAÇÕES CENTRAIS — edite apenas este arquivo para alterar os dados
   comerciais (nome, contatos, horários, pagamentos, produtos, destaques).
   Campos vazios ("") aparecem no site como "a configurar".
   ===================================================================== */
const CONFIG = {
  nome: "Stefany Gourmet",
  // WhatsApp comercial com DDI + DDD + número, só dígitos. Ex.: "5511999999999". NÃO preenchido de propósito.
  whatsapp: 19986081270,
  // Taxa de entrega em reais (0 = sem taxa / a combinar)
  taxaEntrega: 0,
  // Formas de pagamento aceitas (remova as que não forem aceitas)
  pagamentos: ["PIX", "Cartão de débito", "Cartão de crédito"],
  // ---- Contatos comerciais (deixe "" até serem informados; telefone: só dígitos com DDD) ----
  contatos: { email: "", telefone: "" },
  // ---- Redes sociais: URL completa do perfil oficial, ex.: "https://www.instagram.com/usuario". Vazio = ícone "a configurar" ----
  redes: { instagram: "", facebook: "" },
  // ---- Horário de funcionamento (deixe "" para exibir "a configurar"). Ex.: "9h às 18h" ----
  horarios: [
    { dia: "Segunda a sexta-feira", horas: "" },
    { dia: "Sábados", horas: "" },
    { dia: "Domingos e feriados", horas: "" }
  ],
  // ---- Textos sobre recebimento mostrados no rodapé (editáveis) ----
  recebimento: {
    entrega: "Consulte a disponibilidade, a região atendida e as condições de entrega pelo WhatsApp.",
    retirada: "Combine o local e o horário de retirada com a confeiteira."
  },
  // ---- Bandeiras de cartão aceitas. Preencha só as confirmadas. Ex.: ["Visa", "Mastercard", "Elo", "Hipercard", "American Express"] ----
  bandeiras: [],
  // ---- Produtos da seção "Os queridinhos". Escolha manual (IDs de produtos abaixo); NÃO são dados de vendas ----
  queridinhos: ["bolo-01", "brig-01", "fest-01", "pers-01"],
  // ---- Seção "Sobre" da página inicial (textos editáveis, sem informações históricas) ----
  sobre: {
    titulo: "Doces feitos para os seus momentos especiais",
    texto: [
      "A Stefany Gourmet é uma confeitaria autônoma com bolos, brigadeiros, doces para festas e produtos personalizados.",
      "Navegue pelo catálogo, monte seu pedido e envie direto para o WhatsApp da confeiteira, que confirma tudo com você."
    ],
    destaques: [
      { arte: "bolo", titulo: "Bolos", texto: "Confira as opções no catálogo." },
      { arte: "brigadeiro", titulo: "Brigadeiros", texto: "Confira as opções no catálogo." },
      { arte: "cupcake", titulo: "Doces para festas", texto: "Confira as opções no catálogo." },
      { arte: "laco", titulo: "Personalizados", texto: "Sob orçamento, direto com a confeiteira." }
    ]
  },
  categorias: ["Bolos", "Brigadeiros", "Doces para festas", "Doces personalizados", "Sobremesas", "Outros produtos"],
  /* Produtos DEMONSTRATIVOS: nomes, preços e descrições são exemplos editáveis, não dados reais.
     Para usar foto real, coloque o arquivo em /img e preencha "imagem" (se vazio, usa a ilustração do campo "arte") (ex.: "img/bolo.jpg"). */
  produtos: [
    { id: "bolo-01", nome: "Bolo (exemplo)", descricao: "Produto demonstrativo. Substitua pela descrição real.", preco: 10, categoria: "Bolos", disponivel: true, personalizado: false, destaque: true, arte: "bolo", emoji: "🎂", imagem: "" },
    { id: "bolo-02", nome: "Bolo de festa (exemplo)", descricao: "Produto demonstrativo sob encomenda.", preco: 20, categoria: "Bolos", disponivel: false, personalizado: false, destaque: false, arte: "bolo", emoji: "🍰", imagem: "" },
    { id: "brig-01", nome: "Brigadeiro (exemplo)", descricao: "Produto demonstrativo. Preço por unidade de exemplo.", preco: 3, categoria: "Brigadeiros", disponivel: true, personalizado: false, destaque: true, arte: "brigadeiro", emoji: "🍫", imagem: "" },
    /* CAIXA PERSONALIZADA (montável): o cliente escolhe a quantidade total e a distribuição por sabor.
       "preco" = valor por unidade (exemplo editável) · "sabores" = lista de sabores disponíveis · "minimo" = total mínimo de unidades */
    { id: "brig-pers", nome: "Brigadeiros personalizados (exemplo)", descricao: "Monte sua caixa escolhendo a quantidade de cada sabor. Produto, sabores e preço demonstrativos.", preco: 3, categoria: "Brigadeiros", disponivel: true, personalizado: false, montavel: true, minimo: 1, sabores: ["Chocolate", "Ninho", "Beijinho", "Ninho com morango"], destaque: false, arte: "brigadeiro", emoji: "🍫", imagem: "" },
    { id: "fest-01", nome: "Doces para festa (exemplo)", descricao: "Produto demonstrativo.", preco: 2.5, categoria: "Doces para festas", disponivel: true, personalizado: false, destaque: true, arte: "cupcake", emoji: "🧁", imagem: "" },
    { id: "pers-01", nome: "Doce personalizado (exemplo)", descricao: "Depende de orçamento e confirmação com a confeiteira.", preco: 0, categoria: "Doces personalizados", disponivel: true, personalizado: true, destaque: true, arte: "laco", emoji: "🎀", imagem: "" },
    { id: "sobr-01", nome: "Sobremesa (exemplo)", descricao: "Produto demonstrativo.", preco: 8, categoria: "Sobremesas", disponivel: true, personalizado: false, destaque: false, arte: "pudim", emoji: "🍮", imagem: "" },
    { id: "outr-01", nome: "Outro produto (exemplo)", descricao: "Produto demonstrativo.", preco: 6, categoria: "Outros produtos", disponivel: true, personalizado: false, destaque: false, arte: "biscoito", emoji: "🍪", imagem: "" }
  ]
};
