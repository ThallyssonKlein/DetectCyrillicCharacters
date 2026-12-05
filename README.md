# Detector de caracteres cirílicos

App Next.js para identificar ataques de homógrafos: domínios que parecem normais mas usam
letras de outro alfabeto (ex.: o "а" cirílico, U+0430, no lugar do "a" latino).

A análise roda inteiramente no navegador. Não há API nem envio do texto colado.

## O que detecta

- Cirílico, grego, armênio e cherokee, com destaque para a mistura com letras latinas
- Palavras inteiras em outro alfabeto que imitam o latino
- Caracteres invisíveis e de inversão de direção
- Letras de largura total, estilizadas e barras falsas
- Rótulos Punycode (`xn--`), decodificados e analisados

## Limitações

- A lista de sósias (`lib/detect.ts`) cobre os casos comuns, não toda a tabela de
  confusables do Unicode.
- Não detecta trocas dentro do próprio ASCII (`rn`/`m`, `1`/`l`, `0`/`O`).
- Letras de outros alfabetos são marcadas, mas sem indicar qual caractere latino imitam.

## Rodando

Requer Node 22.18 ou mais novo.

```bash
npm install
npm run dev    # http://localhost:3000
npm run lint
npm test       # testes com cobertura (mínimo de 80% por arquivo)
npm run build
```

## Deploy na Vercel

Suba o repositório para o GitHub e importe em https://vercel.com/new, ou rode `npx vercel`
na pasta do projeto. Não precisa de variáveis de ambiente nem de configuração extra.
