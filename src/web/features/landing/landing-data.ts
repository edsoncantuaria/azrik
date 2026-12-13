export interface PassagemStage {
  id: number;
  label: string;
  icon: string;
  bay: number;
  statusText: string;
  buttonLabel: string;
  cardAction: string;
  paymentBadge: string;
}

export const PASSAGEM_STAGES: readonly PassagemStage[] = [
  {
    id: 0,
    label: "Novo",
    icon: "●",
    bay: 0,
    statusText: "Mesa 4 entrou pelo QR e caiu na passagem da cozinha.",
    buttonLabel: "Avançar comanda da Mesa 4",
    cardAction: "tocar para avançar →",
    paymentBadge: "Falta R$ 96,00",
  },
  {
    id: 1,
    label: "Preparando",
    icon: "▲",
    bay: 1,
    statusText: "Cozinha assumiu a comanda. O salão acompanha o mesmo estado.",
    buttonLabel: "Marcar Mesa 4 como pronta",
    cardAction: "na chapa · tocar para avançar →",
    paymentBadge: "Falta R$ 96,00",
  },
  {
    id: 2,
    label: "Pronto",
    icon: "✓",
    bay: 2,
    statusText: "Pronto na passagem. Só chamar a mesa e levar os pratos.",
    buttonLabel: "Fechar a conta da Mesa 4",
    cardAction: "pronto · tocar para a conta →",
    paymentBadge: "Falta R$ 96,00",
  },
  {
    id: 3,
    label: "Conta",
    icon: "◆",
    bay: 2,
    statusText: "Conta da Mesa 4 fechada: inteira, metade ou parcelada.",
    buttonLabel: "Pendurar nova comanda",
    cardAction: "conta fechada · tocar para recomeçar",
    paymentBadge: "Conta fechada",
  },
] as const;

export interface TempoItem {
  num: string;
  title: string;
  subtitle: string;
  caption: string;
}

export const TEMPOS_SERVICO: readonly TempoItem[] = [
  {
    num: "1º",
    title: "Entrada — QR na mesa",
    subtitle: "Aponta a câmera, abre o cardápio. Sem aplicativo.",
    caption: "QR próprio de cada mesa: o pedido já nasce com o número certo.",
  },
  {
    num: "2º",
    title: "Pedido — direto na comanda",
    subtitle: "Itens e observações no aparelho, sem repetir no balcão.",
    caption: "Cardápio no celular da mesa, com observação por item e total na hora.",
  },
  {
    num: "3º",
    title: "Cozinha — pela passagem",
    subtitle: "Novo, preparando, pronto. Salão e cozinha no mesmo estado.",
    caption: "A cozinha trabalha pela passagem; o salão acompanha o mesmo estado.",
  },
  {
    num: "4º",
    title: "Conta — fecha na mesa",
    subtitle: "Inteira, metade ou parcelada, com recibo registrado no painel.",
    caption: "A conta nasce somada da comanda — inteira, metade ou dividida.",
  },
] as const;

export interface DemoMenuItem {
  id: string;
  name: string;
  note?: string;
  priceCents: number;
}

export const DEMO_MENU_ITEMS: readonly DemoMenuItem[] = [
  { id: "prato", name: "Prato do dia", note: "sem cebola", priceCents: 3400 },
  { id: "suco", name: "Suco da feira", note: "pouco açúcar", priceCents: 1200 },
  { id: "sobremesa", name: "Sobremesa da casa", priceCents: 1600 },
] as const;

export type MesaStatusKind = "livre" | "novo" | "prep" | "pronto" | "conta";

export interface DemoMesa {
  n: number;
  estado: string;
  icone: string;
  classe: MesaStatusKind;
  frase: string;
  totalCents: number;
  itens: readonly string[];
}

export const DEMO_MESAS: readonly DemoMesa[] = [
  {
    n: 1,
    estado: "Livre",
    icone: "○",
    classe: "livre",
    frase: "Livre para a próxima mesa",
    totalCents: 0,
    itens: [],
  },
  {
    n: 2,
    estado: "Pronto",
    icone: "✓",
    classe: "pronto",
    frase: "Pronto na passagem",
    totalCents: 3200,
    itens: ["2× Sobremesa da casa"],
  },
  {
    n: 3,
    estado: "Conta",
    icone: "◆",
    classe: "conta",
    frase: "Pediu a conta",
    totalCents: 9200,
    itens: ["2× Prato do dia", "2× Suco da feira"],
  },
  {
    n: 4,
    estado: "Preparando",
    icone: "▲",
    classe: "prep",
    frase: "Preparando na cozinha",
    totalCents: 9600,
    itens: ["2× Prato do dia · sem cebola", "1× Suco da feira", "1× Sobremesa da casa"],
  },
  {
    n: 5,
    estado: "Livre",
    icone: "○",
    classe: "livre",
    frase: "Livre para a próxima mesa",
    totalCents: 0,
    itens: [],
  },
  {
    n: 6,
    estado: "Novo",
    icone: "●",
    classe: "novo",
    frase: "Pedido novo na cozinha",
    totalCents: 4600,
    itens: ["1× Prato do dia", "1× Suco da feira"],
  },
  {
    n: 7,
    estado: "Novo",
    icone: "●",
    classe: "novo",
    frase: "Pedido novo na cozinha",
    totalCents: 4600,
    itens: ["1× Suco da feira", "1× Prato do dia"],
  },
  {
    n: 8,
    estado: "Preparando",
    icone: "▲",
    classe: "prep",
    frase: "Preparando na cozinha",
    totalCents: 10200,
    itens: ["3× Prato do dia"],
  },
] as const;

export const FAQ_ITEMS = [
  {
    q: "O cliente precisa instalar aplicativo?",
    a: "Não. O cardápio abre direto no navegador do celular assim que a câmera lê o QR da mesa.",
  },
  {
    q: "Funciona sem internet?",
    a: "Não. Salão e cozinha precisam de conexão para sincronizar pedidos ao vivo. Se a rede cair, a cozinha avisa e reconecta sozinha.",
  },
  {
    q: "O Azrik cobra pagamento online?",
    a: "Não cobra online. O painel registra os pagamentos recebidos no balcão em Pix, dinheiro ou cartão — inteira, metade ou parcelada — com recibo.",
  },
  {
    q: "Serve para balcão e retirada?",
    a: "Sim. Basta cadastrar uma mesa chamada Balcão ou Retirada e colar o QR no caixa.",
  },
] as const;
