# EixSensor

Aplicativo mobile feito com React Native e Expo para acompanhar leituras do acelerometro em tempo real.

O app mostra a forca total em G, indica o eixo dominante do movimento, registra o maior impacto da sessao e salva os registros no historico quando a medicao e encerrada.

## Funcionalidades

- Leitura do acelerometro nos eixos X, Y e Z.
- Atualizacao das leituras a cada 100 ms.
- Calculo da forca total em G usando os tres eixos.
- Registro do maior impacto da sessao atual.
- Identificacao do eixo com maior inclinacao.
- Feedback haptico quando o eixo dominante muda.
- Historico de medicoes salvas.
- Classificacao visual dos registros por faixa de impacto.

## Telas

### Dashboard

Tela principal do app. Exibe:

- status do sensor;
- gauge do impacto maximo atual;
- barras de leitura dos eixos X, Y e Z;
- eixo dominante;
- botao para iniciar ou parar a medicao;
- acesso ao historico.

### Historico

Lista os impactos salvos ao parar uma sessao. A tela tambem mostra um resumo com:

- maior impacto registrado;
- eixo dominante mais frequente, quando disponivel;
- quantidade total de salvamentos.

As faixas usadas para destacar os registros sao:

| Faixa | Classificacao |
| --- | --- |
| Abaixo de 1.5 G | Normal |
| De 1.5 G ate 2.49 G | Atencao |
| A partir de 2.5 G | Alerta |

## Tecnologias

- React Native 0.81
- Expo SDK 54
- React 19
- React Navigation
- expo-sensors
- expo-haptics
- react-native-svg

## Requisitos

- Node.js compativel com Expo SDK 54
- npm
- Expo Go no celular, ou um emulador Android/iOS configurado

## Como rodar

Instale as dependencias:

```bash
npm install
```

Inicie o servidor de desenvolvimento:

```bash
npm start
```

Depois, abra o app pelo Expo Go usando o QR Code exibido no terminal.

Tambem e possivel iniciar diretamente para uma plataforma:

```bash
npm run android
npm run ios
npm run web
```

## Estrutura

```text
.
|-- App.js
|-- src
|   `-- screens
|       |-- HomeScreen.js
|       `-- HistoryScreen.js
|-- assets
|-- app.json
|-- package.json
`-- README.md
```

## Como a medicao funciona

O acelerometro e iniciado com intervalo de 100 ms. A cada leitura, o app:

1. atualiza os valores de X, Y e Z;
2. calcula a forca total com `sqrt(x^2 + y^2 + z^2)`;
3. compara o valor atual com o maior pico da sessao;
4. identifica o eixo dominante;
5. dispara feedback haptico quando o eixo dominante muda.

Ao parar a sessao, o maior valor de impacto e salvo no historico com o horario do registro.

## Ajuste do sensor

O intervalo de atualizacao fica em `App.js`:

```js
Accelerometer.setUpdateInterval(100);
```

Valores menores aumentam a frequencia das leituras e podem consumir mais bateria. Valores maiores reduzem a frequencia e deixam a medicao mais leve.

## Observacoes

- As medicoes dependem do sensor do dispositivo.
- O historico fica no estado da aplicacao durante a execucao.
- Ao fechar ou recarregar o app, os registros salvos em memoria sao perdidos.
