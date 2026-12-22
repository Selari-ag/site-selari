---
# Exigências do WhatsApp: developers.facebook.com/docs/whatsapp/link-previews, lida em 22/12/2026. Tamanho recomendado: developers.facebook.com/docs/sharing/webmasters/images. Medição própria em 22/12/2026: conteudo-selari/estudo-beleza/foto_link.py nos 82 sites lidos do estudo de 20/12/2026 (81 abriram). Conta: 35 sem foto + 14 fora do pedido (6 pesadas, 3 fora dos primeiros 300 KB, 2 pequenas, 2 não abrem, 1 comprida) + 32 dentro = 81.
titulo: "Mandei o link do meu site no WhatsApp e veio sem foto: como arrumar"
tituloGoogle: "Link sem foto no WhatsApp: por que acontece e como arrumar"
curto: "Link sem foto no WhatsApp"
descricao: "De 81 sites de beleza, 35 não indicam foto para o link e 14 indicam uma fora do que o WhatsApp pede. Veja como conferir o seu e o que pedir a quem fez."
resposta: "Porque o site não diz ao WhatsApp qual foto usar, ou a foto foge do que ele pede: menos de 600 KB e pelo menos 300 pixels de largura. Quem arruma é quem mexe no site, em poucos minutos. Medimos 81 sites de salões, barbearias e estéticas em 22/12/2026: 35 não indicavam foto nenhuma e só 32 estavam dentro do pedido."
publicado: 2026-12-22
coleta: 2026-12-22
tema: guias
palavra: WhatsApp
dados: /dados/foto-do-link-2026-12.csv
rascunho: false
perguntas:
  - pergunta: "Por que o link do meu site aparece sem foto no WhatsApp?"
    resposta: "Na maioria dos casos, porque a página não tem a etiqueta og:image, que indica a foto. Também acontece quando a foto tem 600 KB ou mais, menos de 300 pixels de largura ou um endereço que não abre."
  - pergunta: "Qual o tamanho da foto do link no WhatsApp?"
    resposta: "O WhatsApp pede menos de 600 KB e pelo menos 300 pixels de largura. Para servir também no Facebook, use 1200 por 630 pixels, o tamanho que a Meta recomenda."
  - pergunta: "Troquei a foto e o WhatsApp mostra a antiga. O que fazer?"
    resposta: "A prévia pode ter ficado guardada. Salve a foto nova com outro nome de arquivo e teste o link com ?teste=1 no fim. As mensagens que já foram enviadas não mudam."
  - pergunta: "Dá para escolher a foto na hora de mandar o link?"
    resposta: "Não pelo link: a prévia vem do que está configurado no site. O que dá para fazer é enviar a foto como imagem e escrever o link na legenda."
  - pergunta: "O link do WhatsApp (wa.me) mostra a minha foto?"
    resposta: "O link wa.me é do WhatsApp, não do seu site, então a prévia não é você que configura. A foto que você controla é a do link do seu próprio site."
---

*Artigo da Selari, que faz sites para pequenos negócios. Os números são de uma medição nossa com 81 sites de salões, barbearias e estéticas, em 22/12/2026.*

## Por que o link do site chega sem foto no WhatsApp?

**Porque o site não disse qual foto usar.** Quando você cola um link, o WhatsApp abre a página e procura uma etiqueta escondida com o título, o texto e a foto. Se ela não existe, a mensagem chega seca, só com o endereço.

E isso é comum. Dos 81 sites que medimos:

| Situação da foto do link | Sites |
|---|---|
| Não indica foto nenhuma | 35 (43%) |
| Indica, mas fora do que o WhatsApp pede | 14 (17%) |
| Dentro do que o WhatsApp pede | 32 (40%) |

Ou seja: **6 em cada 10 podem chegar sem foto** quando a cliente manda o link para uma amiga.

## O que o WhatsApp pede para mostrar a foto?

**Uma foto leve, com pelo menos 300 pixels de largura, indicada no começo da página.** É o que está na [documentação do WhatsApp](https://developers.facebook.com/docs/whatsapp/link-previews/), lida em 22/12/2026:

| O que ele pede | Quantos dos 81 erraram |
|---|---|
| Foto com menos de 600 KB | 6 |
| Etiqueta nos primeiros 300 KB da página | 3 |
| Pelo menos 300 pixels de largura | 2 |
| Foto que abre | 2 |
| Largura de no máximo 4 vezes a altura | 1 |

O erro mais comum entre quem indicou é a **foto pesada**: tirada da câmera e colocada sem diminuir.

## Como saber se o meu link tem foto?

**Mande o link para você mesmo.** Leva um minuto:

1. abra a conversa com o seu próprio número;
2. cole o endereço do site e espere uns 10 segundos, sem enviar;
3. veja se aparece um quadro com foto, título e uma frase.

Confira também **qual** foto apareceu. Logo cortado ou foto velha conta a história errada.

## Como colocar a foto no link do site?

**Se você mesmo edita o site, procure por "imagem de compartilhamento" ou "redes sociais"** nas configurações da página. O nome muda em cada criador.

Escolha uma foto assim:

- **1200 por 630 pixels**, o tamanho que a Meta recomenda para links;
- **menos de 600 KB**;
- uma foto sua, do espaço ou do trabalho, com o nome do negócio legível no centro.

**Se outra pessoa cuida do site, copie esta mensagem:**

> Oi! Quando mando o link do meu site no WhatsApp, ele chega sem foto. Você pode colocar og:title, og:description, og:url e og:image no começo da página? A foto precisa ter menos de 600 KB, de preferência 1200 por 630 pixels.

É um ajuste pequeno.

## Troquei a foto e continua a antiga. E agora?

**A prévia antiga pode ter ficado guardada.** O WhatsApp não diz por quanto tempo. Tente nesta ordem:

1. salve a foto nova com **outro nome** e peça para trocar no site;
2. teste com `?teste=1` no fim do endereço, como `seunegocio.com.br/?teste=1`;
3. se aí a foto nova aparecer, o site está certo. É só esperar.

Mensagem que já foi enviada não muda.

## A foto do link faz diferença?

**Não medimos quantas pessoas a mais clicam, então não vamos inventar um número.** O que dá para ver é a diferença na conversa: com foto, a pessoa reconhece o negócio antes de tocar. Sem foto, é um endereço azul no meio de outros.

Para quem vive de indicação, o link é o cartão de visita que a cliente passa adiante.

## Como fizemos a medição?

1. **Quais sites:** os 82 que conseguimos ler no nosso [estudo com sites de beleza](/blog/estudo-sites-de-salao-2026/). Um bloqueou a leitura desta vez, e ficaram 81.
2. **O que olhamos:** a página inicial de cada um, uma única vez, em 22/12/2026, comparada com o que o WhatsApp pede para a foto. Dos 32 com a foto certa, 2 ainda estavam sem o texto ou o endereço que ele pede junto.
3. **O que não dizemos:** não mandamos os 81 links no WhatsApp. Ele pode mostrar algo em casos fora do pedido, e a conta não vale para todos os salões do Brasil.
4. **Nenhum negócio aparece pelo nome**, nem aqui nem na planilha.

No site da Selari, a foto do link já vem pronta, com a cara do seu negócio. Veja um [exemplo para salão de beleza](/site-para-salao-de-beleza/). E, se você só precisa do link que abre a conversa, use o [gerador grátis](/gerador-de-link-whatsapp/).
