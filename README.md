<div align="center"> <br>
  <img align="center" alt="vesta-react" height="150" width="150" src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/react/react-original.svg" />
</div>

<br>

<div align="center">
  <strong>Vesta</strong> é um sistema web de portaria para condomínios. Reúne entradas de visitantes e entregadores, visitas autorizadas, encomendas e recados entre turnos em um só lugar, com acessos diferentes para o porteiro e para o síndico. O projeto está na etapa das telas, que funcionam com dados fictícios, ainda sem API e sem banco.
</div>

<br> <br>

## 🚀 Ferramentas Utilizadas

* ⚡ Vite 7

* 🧪 Vitest 4

* ⚛️ React 18

* 🎨 HTML e CSS

* 🖼️ Lucide React

* 🔷 TypeScript 5

* 🧭 React Router 7

* 🔤 Archivo e Instrument Sans

<br>

## 📌 Status do Projeto

**Etapa 1 — Telas: em andamento.** O nome Vesta é provisório.

| Tela | Quem acessa | Situação |
|---|---|---|
| Login | Todos | Construída |
| Portaria | Porteiro e síndico | Construída |
| Consulta | Porteiro e síndico | A construir |
| Registrar entrada | Porteiro e síndico | A construir |
| Entradas | Porteiro e síndico | A construir |
| Encomendas | Porteiro e síndico | A construir |
| Autorizações e bloqueios | Porteiro e síndico | A construir |
| Passagem de turno | Porteiro e síndico | A construir |
| Unidades e moradores | Porteiro e síndico | A construir |
| Página da unidade | Porteiro e síndico | A construir |
| Dashboard | Só síndico | A construir |
| Importar planilha | Só síndico | A construir |
| Relatórios | Só síndico | A construir |
| Registro de ações | Só síndico | A construir |
| Usuários do sistema | Só síndico | A construir |

As telas a construir já têm endereço e abrem uma página provisória, menos a Página da unidade.

<br>

## ✨ Funcionalidades

🔹 **Login**

* **Maquete animada:** um condomínio em perspectiva, com luzes, carros e visitantes chegando, feito em SVG.

* **Perfil pelo usuário:** o porteiro abre na Portaria e o síndico no Dashboard, sem escolher o perfil na tela.

* **Sessão só em memória:** recarregar a página sai do sistema. O navegador guarda só o tema e o menu recolhido.

🔹 **Portaria**

* **Quem está no portão:** campo de busca por nome ou placa, que leva à Consulta.

* **Atalhos:** registrar visitante, registrar entregador, chegada e entrega de encomenda.

* **Pendências:** recados em aberto e encomendas mais antigas, com o ramal da unidade.

* **Autorizados para hoje:** quem é esperado, a unidade e a validade da autorização.

* **Últimas entradas:** hora, nome, tipo, placa e unidade.

🔹 **Menu e cabeçalho**

* **Sino de avisos:** encomendas paradas há 7 dias ou mais, com o ramal para interfonar.

* **Menu do usuário:** andamento do turno, quem assume depois, pendências, passar o turno e sair.

* **Menu por perfil:** as telas de gestão só aparecem e só abrem para o síndico.

<br>

## ⚙️ Pré-requisitos

* Node.js 20.19 ou superior da versão 20, ou 22.12 em diante

<br>

## 📦 Instalação

```bash
# Baixa o projeto
$ git clone https://github.com/ByGustavoo/VestaWeb.git

# Entra na pasta
$ cd VestaWeb

# Instala as dependências do projeto
$ npm install
```

<br>

## ▶️ Como Executar

```bash
# Sobe o servidor de desenvolvimento em http://localhost:5230
$ npm run dev
```

<br>

Para entrar, use um dos usuários fictícios de `src/mocks/usuarios.ts`, onde também está a senha de exemplo:

| Usuário | Perfil |
|---|---|
| `marcos.ribeiro` | Porteiro, no turno atual |
| `joana.melo` | Porteira, do turno seguinte |
| `helena.prado` | Síndica |

<br>

## 📜 Scripts Disponíveis

🔹 dev
```bash
# Servidor de desenvolvimento com HMR
$ npm run dev
```

🔹 build
```bash
# Checagem de tipos e build de produção em dist/
$ npm run build
```

🔹 preview
```bash
# Serve o build de produção em http://localhost:4173
$ npm run preview
```

🔹 typecheck
```bash
# Apenas a checagem de tipos
$ npm run typecheck
```

🔹 test
```bash
# Testes das regras, dos serviços e dos utilitários
$ npm run test
```

<br>

## 🧾 Dados Fictícios

* **Origem:** tudo o que aparece nas telas vem de `src/mocks`. Nomes, placas e unidades são inventados.

* **Data parada:** o sistema considera sempre 26/12/2026, às 14:32, para os números baterem entre as telas.

* **Serviços:** as telas buscam os dados por `src/services`, que devolve os DTOs em português com uma pequena espera, como uma API faria.

<br>

## 🌗 Tema e Responsividade

* 🎨 **Cores** em `src/styles/tokens.css`, com tema claro como padrão e tema escuro pelo botão do cabeçalho.

* 🚦 **Verde, vermelho e âmbar** são reservados a status.

* 📱 **Abaixo de 1100px**, o menu lateral vira uma gaveta.

* 🎬 **Movimento reduzido:** as animações respeitam o `prefers-reduced-motion`.

<br>

## 📁 Estrutura

```
src
├── components
│   ├── comum       # Marca, placa de veículo, ramal e botão de tema
│   ├── layout      # Menu lateral, cabeçalho, sino de avisos e menu do usuário
│   ├── login       # Maquete animada do condomínio
│   ├── portaria    # Atalhos, pendências, autorizados e últimas entradas
│   └── ui          # Botão, campos, cartão, carregamento e painel flutuante
├── constants       # Nome do sistema, navegação por perfil e categorias de recado
├── hooks           # Busca de dados, painel flutuante, título da aba e preferências
├── layouts         # Moldura das telas, com menu e cabeçalho
├── mocks           # Dados fictícios
├── pages           # Uma pasta por tela
├── providers       # Sessão, tema e resumo da portaria
├── regras          # Regras de login, turno e encomendas, com testes
├── routes          # Caminhos, rotas e proteção por perfil
├── services        # Acesso aos dados, hoje fictícios
├── styles          # Tokens, estilos globais e cena do login
├── types           # DTOs e tipos do domínio
└── utils           # Datas, unidades, iniciais, foco e classes
```

<br>

## 🗺️ Próximas Etapas

* 🖥️ **Etapa 1 — Telas:** construir as telas que faltam, com dados fictícios.

* ☕ **Etapa 2 — Funcionamento:** API em Java com Spring Boot e PostgreSQL, login de verdade e permissões conferidas no servidor.

* 📊 **Etapa 3 — Dados reais:** importação de planilha e relatórios.

<br>

## 🖥️ Desenvolvedor

### 🔵 LinkedIn: [Gustavo Correa](https://www.linkedin.com/in/gustavo-chauar-correa-946168269/)
