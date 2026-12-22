// Conta do simulador "quantos clientes pagam o site": só aritmética com os números da pessoa e o preço do site.
export const reais = (n: number) => 'R$\u00a0' + n.toLocaleString('pt-BR');

export function contaDoSite(preco: number, gasto: number, novos: number) {
  const clientes = Math.ceil(preco / gasto);
  const mes = Math.ceil(clientes / novos);
  const ano = gasto * novos * 12;
  const teto = Math.max(ano, preco);
  // cada barra soma o que entrou até aquele mês: primeiro paga o site, depois é o que vem a mais
  const meses = Array.from({ length: 12 }, (_, i) => {
    const total = gasto * novos * (i + 1), paga = Math.min(total, preco);
    return { paga: (paga / teto) * 100, mais: ((total - paga) / teto) * 100 };
  });
  return { clientes, mes, ano, meses };
}
