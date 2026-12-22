---
# Lidos em 22/12/2026: support.google.com/chrome/answer/95617 (avisos), /95669 (conexão não é particular), /99020 (site perigoso); letsencrypt.org/pt-br/docs/faq (certificado grátis). Dado próprio: 80 de 82 sites do estudo de 20/12/2026 abrem com https. Não citar validade do certificado: a página em português está desatualizada. Revisar a cada 6 meses.
titulo: "Apareceu \"Não seguro\" no meu site: o que o cliente vê e quem resolve"
tituloGoogle: "Site \"Não seguro\": o que significa e como resolver"
curto: "Site \"Não seguro\": quem resolve"
descricao: "O aviso \"Não seguro\" quer dizer que falta o cadeado (HTTPS), não que o site tem vírus. Veja os 3 avisos do Chrome e o que pedir a quem fez o site."
resposta: "\"Não seguro\" quer dizer que o site não usa HTTPS, a conexão protegida. Não significa vírus. Quem resolve é a hospedagem ou quem fez o site, e existe certificado grátis para isso. Já a tela vermelha de \"site perigoso\" é outro caso e pede ação no mesmo dia. No nosso estudo, 80 de 82 sites de beleza já abriam com a conexão protegida."
publicado: 2026-12-22
coleta: 2026-12-22
tema: guias
palavra: Segurança
rascunho: false
perguntas:
  - pergunta: "O que significa \"Não seguro\" no site?"
    resposta: "Que o site não usa uma conexão protegida, o HTTPS. Segundo o Chrome, alguém pode conseguir ver ou mudar as informações que você envia ou recebe por ele. Não quer dizer que o site tem vírus."
  - pergunta: "Quanto custa deixar o site seguro?"
    resposta: "O certificado pode ser grátis: a Let's Encrypt não cobra por ele. A sua hospedagem pode cobrar pelo serviço de instalar, então pergunte antes de pagar."
  - pergunta: "Quem resolve o aviso de site não seguro?"
    resposta: "Quem cuida da hospedagem ou quem fez o site. É lá que se instala o certificado e se manda o endereço antigo, com http, abrir direto no https."
  - pergunta: "O que é \"Sua conexão não é particular\"?"
    resposta: "É o aviso de que o Chrome não conseguiu confirmar o certificado do site. Pode ser problema do site, da rede ou do aparelho. Se aparece para todo mundo, é o site."
  - pergunta: "Meu site ficou com a tela vermelha de perigoso. O que fazer?"
    resposta: "Avise quem cuida do site no mesmo dia. O Google marcou a página por suspeita de golpe ou programa perigoso. É preciso limpar o site e depois pedir uma nova análise pelo Search Console."
---

*Guia da Selari, que faz sites para pequenos negócios. Os avisos vêm da Ajuda do Google Chrome, lida em 22/12/2026.*

## O que significa "Não seguro" no meu site?

**Significa que falta a conexão protegida, o HTTPS. Não quer dizer que o site tem vírus.** O Chrome explica assim: "O site não usa uma conexão particular."

Só que o seu cliente não sabe disso. Ele lê "Não seguro" ao lado do nome do seu negócio, bem na hora de decidir se chama.

E quase ninguém mais está assim: no nosso [estudo com sites de beleza](/blog/estudo-sites-de-salao-2026/), **80 de 82** já abriam com a conexão protegida.

## Qual aviso está aparecendo?

**São três avisos diferentes, e a pressa muda em cada um:**

| O que aparece | O que quer dizer | Pressa |
|---|---|---|
| "Não seguro" ao lado do endereço | O site não usa HTTPS | Resolva nesta semana |
| "Sua conexão não é particular" | O certificado do site não foi confirmado, ou há problema na rede ou no aparelho | Teste hoje em outro celular |
| Tela vermelha de site perigoso | O Google marcou a página por suspeita de golpe ou programa perigoso | Resolva hoje |

## Como tirar o "Não seguro" do site?

**Peça para ligar o HTTPS a quem cuida da hospedagem.** Você não precisa entender como funciona. Copie esta mensagem:

> Oi! Meu site aparece como "Não seguro" no Chrome. Você pode instalar o certificado (HTTPS) e fazer o endereço com http abrir direto no https? Confere também se a versão com www funciona. Tem algum custo?

Depois, abra o site no celular e no computador, com e sem www.

## Preciso pagar pelo certificado?

**Pelo certificado, não necessariamente.** A [Let's Encrypt](https://letsencrypt.org/pt-br/docs/faq/), uma das que emitem, diz: "Não cobramos taxas por nossos certificados." Ela mesma avisa que a hospedagem pode cobrar pelo serviço.

Se pedirem um valor alto só para "deixar o site seguro", pergunte o que está incluso e compare.

## E quando aparece "Sua conexão não é particular"?

**Teste em outro aparelho e fora do seu Wi-Fi.**

- **Aparece em todos:** o problema é do site. Certificado vencido ou instalado para outro endereço são causas comuns. Chame quem cuida dele.
- **Aparece só num aparelho:** pode ser o Wi-Fi que pede login, o antivírus ou o sistema desatualizado, segundo a [Ajuda do Chrome](https://support.google.com/chrome/answer/95669?hl=pt-BR).

Não ensine o cliente a passar por cima do aviso. Resolva o site.

## E se a tela ficou vermelha?

**Aí é sério: avise quem cuida do site no mesmo dia.** O Google mostra essa tela quando suspeita que a página engana as pessoas ou instala algo ruim. Às vezes o dono é a vítima, porque alguém invadiu o site.

1. Pare de divulgar o link até resolver.
2. Peça para limparem o site e trocarem as senhas.
3. Depois da limpeza, peça uma nova análise pelo Search Console, do Google.

## Como não passar por isso de novo?

**Confira o seu site uma vez por mês, pelo celular.** Três perguntas bastam:

1. ele abre?
2. aparece algum aviso ao lado do endereço?
3. o botão do WhatsApp chama você?

Se ele nem abre, o motivo pode ser outro: [por que o site sai do ar](/blog/por-que-o-site-do-salao-sai-do-ar/). E, se o problema é a mensagem sem foto, veja [link sem foto no WhatsApp](/blog/link-sem-foto-no-whatsapp/).

No site da Selari, a conexão protegida já vem ligada, e o domínio fica no seu nome. Veja um [exemplo pronto](/site-para-salao-de-beleza/).
