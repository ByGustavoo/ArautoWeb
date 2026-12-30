<div align="center"> <br>
  <img align="center" alt="arauto-react" height="150" width="150" src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/react/react-original.svg" />
</div>

<br>

<div align="center">
  <strong>Arauto</strong> é um sistema web de portaria para condomínios. Reúne entradas de visitantes e entregadores, visitas autorizadas, encomendas e recados entre turnos em um só lugar, com acessos diferentes para o porteiro e para o síndico. As telas estão prontas; o Login já usa a ArautoAPI, e o restante ainda funciona com dados fictícios.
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

**Etapa 1 — Telas:** todas construídas.

**Etapa 2 — Funcionamento:** em andamento. O Login, a sessão e a troca da senha provisória já são da API; as outras telas passam para ela uma parte por vez.

| Tela | Quem acessa | Situação |
|---|---|---|
| Login | Todos | Construída |
| Portaria | Porteiro e síndico | Construída |
| Consulta | Porteiro e síndico | Construída |
| Registrar entrada | Porteiro e síndico | Construída |
| Entradas | Porteiro e síndico | Construída |
| Encomendas | Porteiro e síndico | Construída |
| Autorizações e bloqueios | Porteiro e síndico | Construída |
| Recados da portaria | Porteiro e síndico | Construída |
| Unidades e moradores | Porteiro e síndico | Construída |
| Página da unidade | Porteiro e síndico | Construída |
| Dashboard | Só síndico | Construída |
| Importar planilha | Só síndico | Construída, fora do menu até a Etapa 3 |
| Relatórios | Só síndico | Construída, abre pelo Dashboard |
| Quem fez o quê | Só síndico | Construída |
| Usuários e senhas | Só síndico | Construída |
| Nome do condomínio | Só síndico | Construída |
| Página não encontrada (404) | Todos | Construída |
| Falha geral | Todos | Construída |

<br>

## ✨ Funcionalidades

🔹 **Login**

* **Maquete animada:** um condomínio em perspectiva, com luzes, carros e visitantes chegando, feito em SVG.

* **Perfil pelo usuário:** o porteiro abre na Portaria e o síndico no Dashboard, sem escolher o perfil na tela.

* **Senha provisória:** quem recebe uma do síndico cria a própria antes de entrar.

* **Esqueci a senha:** o link abre uma tela que pede só o usuário e manda o pedido ao síndico. A resposta é a mesma para um usuário que não existe, e a senha atual continua valendo até o síndico gerar outra.

* **Sessão no servidor:** fica num cookie que o código da página não lê, então recarregar não derruba. A do porteiro acaba 12 horas depois de entrar, e a do síndico, depois de 30 minutos sem uso.

* **Sessão expirada:** o Login avisa o motivo, já traz o usuário preenchido e, depois da senha, volta para a tela em que a pessoa estava.

* **Entrada e saída animadas:** a logo se monta, o nome sai de dentro dela e os campos sobem, sempre nessa ordem. Ao trocar de tela ou mostrar um erro, as peças deslizam até o lugar novo, e o tema se espalha a partir do botão. Ao entrar, os textos se recolhem na logo, que voa até o menu, enquanto as luzes do condomínio se apagam, ele se desmonta e o painel sai pela direita. No celular as telas só se dissolvem, e com movimento reduzido a troca é direta.
* **Maquete viva:** o condomínio se constrói na abertura, com lua e estrelas no tema escuro e sol e pássaros no claro. A cancela responde ao login: treme quando a senha está errada e abre quando está certa. Um motoboy para na vaga dele e entrega encomenda ou comida ao porteiro. Com o mouse no lado direito, a maquete se inclina e a janela apontada mostra o apartamento.
* **Ajuda na hora de digitar:** aviso de Caps Lock ligado e, depois de 5 senhas erradas, a contagem do tempo que falta, lida do cabeçalho `Retry-After` da API.

* **Senhas erradas:** depois de 5 seguidas, o usuário espera 5 minutos.

🔹 **Portaria**

* **Quem está no portão:** campo de busca por nome ou placa, que leva à Consulta.

* **Atalhos:** falam do que aconteceu no portão: visitante chegou, entregador vai entrar, encomenda chegou e morador veio buscar.

* **Pendências:** os recados para resolver e as encomendas que esperam há mais tempo, com o ramal da unidade.

* **Esperados hoje:** quem é esperado, a unidade e a validade da autorização.

* **Últimas entradas:** hora, nome, tipo, placa e unidade.

🔹 **Consulta**

* **Status em destaque:** autorizado, bloqueado, já conhecido, novo ou morador, com o que fazer em cada caso.

* **Nomes parecidos:** a lista mostra quem tem nome próximo, com unidade e placa, para não confundir as pessoas.

* **Confirmar com o morador:** ramal grande e a marcação de quem deixou entrar, obrigatória para registrar.

* **Cadastro rápido:** pessoa nova com nome e unidade; placa e documento são opcionais, e uma placa bloqueada impede o registro.

* **Histórico de visitas:** quando veio, quem visitou e qual porteiro atendeu, com as vezes em que a pessoa não entrou em vermelho.

🔹 **Registrar entrada**

* **Três perguntas:** quem é, para onde vai e quem deixou entrar, lado a lado, para visitante ou entregador.

* **Quem já veio:** ao digitar o nome completo, a placa, o documento, a empresa e a última unidade vêm preenchidos.

* **Autorizados:** quem tem autorização para hoje já vem com a unidade e com quem pediu marcados.

* **Bloqueados:** a pessoa bloqueada mostra o crachá da Consulta no lugar do registro, e uma placa bloqueada impede a entrada.

🔹 **Entradas**

* **Lista do dia:** hora, nome, tipo, placa, unidade e quem deixou entrar, com os totais no título e um calendário para abrir qualquer um dos últimos 30 dias.

* **Filtros e busca:** todas, visitantes, entregadores e quem não entrou, que reúne as pessoas barradas e as entradas registradas por engano, mais a busca por nome ou placa.

* **Ficha da entrada:** placa, unidade, quem deixou entrar, autorização e porteiro que registrou. A de quem não entrou mostra o motivo, e a anulada, quem anulou e quando.

* **Anular:** o porteiro tem 10 minutos para anular a própria entrada; depois, só o síndico. A anulada continua na lista, riscada, e sai dos totais.

🔹 **Encomendas**

* **Para retirar:** as mais antigas primeiro, com destaque a partir de 7 dias e busca por unidade, nome ou transportadora.

* **Entregar:** o que é, o ciclo da encomenda, com chegada, quem recebeu e dias na portaria, e a marcação de quem está retirando, obrigatória para confirmar.

* **Encomenda chegou:** unidade, para quem é, transportadora ou loja, quantos pacotes e como é o pacote.

* **Retiradas:** lista por dia com quem retirou, e ao lado o ciclo completo da encomenda, com o morador que buscou marcado.

* **Contadores:** o menu, o sino e a Portaria acompanham cada chegada e cada retirada.

🔹 **Autorizações e bloqueios**

* **Lista única:** bloqueados primeiro, depois quem vale hoje e as próximas, com filtros e busca por nome, placa ou unidade.

* **Autorizar:** nome, placa, unidade, quem pediu e quando vale: um dia, um período ou dias da semana, com uma frase que resume a regra.

* **Editar e cancelar:** pelo menu de três pontos de cada linha. O porteiro e o síndico podem mexer em qualquer autorização, e fica gravado quem mexeu.

* **Bloquear:** só o síndico, pelo nome, pela placa ou pelos dois, com motivos prontos. O bloqueio vale para o condomínio todo e cancela a autorização que a pessoa tinha.

* **Desbloquear:** só o síndico, com motivo opcional. A autorização antiga não volta a valer.

🔹 **Recados da portaria**

* **Números do turno:** entradas, pessoas barradas e encomendas que chegaram e que foram retiradas.

* **Recados:** texto e assunto obrigatórios. Marcar como resolvido risca o recado e oferece desfazer, e os resolvidos aparecem por 7 dias, com quem resolveu e quando.

* **Recados novos:** o contador do menu é de cada pessoa e some quando ela abre a tela.

* **Passar o turno:** só quem está no turno, a qualquer hora, com o aviso de quanto falta. O sistema volta para o Login já com o usuário de quem assume.

🔹 **Unidades e moradores**

* **Cartões:** titular, quantos moram ali, ramal, veículos e encomendas para retirar, com filtro por bloco e casas.

* **Busca:** por unidade, morador ou placa, mostrando no cartão quem foi encontrado.

* **Nova unidade:** só o síndico cadastra, com ramal sugerido, titular opcional e aviso quando a unidade ou o ramal já existe.

🔹 **Página da unidade**

* **Cadastro:** ramal, moradores com telefone, veículos com a placa desenhada e vagas.

* **Entradas e encomendas:** o que aconteceu na unidade numa linha do tempo, com filtros e atalho para entregar o que ainda está na portaria.

* **Edição:** só o síndico adiciona, edita e remove moradores e veículos. Há sempre um titular: quando ele sai, alguém assume.

* **Conferências:** placa bloqueada ou de outra unidade não é aceita, e vaga repetida gera um aviso.

* **Exclusão:** só de unidade sem moradores, veículos, movimento nem autorizações.

🔹 **Dashboard**

* **Números:** entradas no período e de hoje, encomendas pendentes e entradas negadas. Cada cartão tem uma frase curta que explica o número e um desenho: a linha do período, a barra de hoje com a marca do normal, um quadradinho por encomenda e, nas negadas, o nome e a hora da última pessoa barrada. O cartão abre a tela com os detalhes.

* **Cores:** azul é movimento, amarelo pede atenção, vermelho é alerta e verde é melhora.

* **Período:** 7, 30 ou 90 dias, ou as datas escolhidas no calendário, com o primeiro e o último dia em dois cliques. Fica guardado no endereço da tela.

* **Movimento:** ao abrir, inclusive vindo do Login, a tela aparece primeiro com o formato dela em cinza; quando os dados chegam, os números sobem do zero e as barras crescem; ao trocar o período, os números contam do valor antigo até o novo, as barras do gráfico descem e as novas sobem da esquerda para a direita, cada total junto com a sua barra, e, nos rankings, as barras recolhem e a lista nova entra linha por linha, de cima para baixo. Quem pede menos movimento no sistema vê tudo já pronto.
* **Entradas por dia:** gráfico com visitantes e entregadores, com os números do dia num balão ao passar o mouse, tocar ou usar as setas do teclado, e os mesmos números em tabela para leitores de tela. No alto, em letra grande e com palavras do dia a dia, ficam quantas entradas há em um dia comum (a média, sem contar o dia de hoje), o dia mais movimentado e o mais tranquilo; passar o mouse num desses dias destaca a barra dele. Acima de 45 dias, o gráfico mostra uma barra por semana, de segunda a domingo, com o total em cima de cada uma.

* **Rankings:** as cinco unidades com mais visitas e com mais encomendas, com o nome do titular, somadas dos mesmos registros que aparecem na página de cada unidade.

* **Encomendas mais antigas:** as cinco que esperam há mais tempo, com o relógio verde até 6 dias, amarelo de 7 a 14 e vermelho a partir de 15, com atalho para a tela Encomendas.

🔹 **Importar planilha**

* **Envio:** arraste o arquivo ou escolha no computador, em .xlsx ou .csv, com uma planilha modelo para baixar. Nesta etapa, a leitura é simulada: qualquer arquivo aceito mostra a mesma planilha de exemplo.

* **Prévia:** cada linha é comparada com o cadastro antes de salvar, separando o que é novo, o que muda, o que está igual e o que tem erro.

* **Correção na hora:** placa, unidade e titular errados são corrigidos na própria linha, com opção de desfazer.

* **Quem não está na planilha não muda:** nenhum morador, veículo ou unidade é removido pela importação.

🔹 **Relatórios**

* **Onde fica:** fora do menu. Abre pelo cartão de entradas no período, no Dashboard.

* **Período:** 7, 30 ou 90 dias, ou as datas escolhidas no calendário, como no Dashboard.

* **Entradas por dia:** o mesmo gráfico do Dashboard, com os números de cada dia ou, acima de 45 dias, de cada semana.

* **Rankings:** as seis unidades que mais recebem visitas e encomendas, com o total de todas as unidades no canto. Só números, sem classificar morador.

🔹 **Quem fez o quê**

* **Tudo com nome e hora:** entradas, encomendas, autorizações, bloqueios, cadastro e turno numa tabela só, montada com o que as outras telas guardam. É só consulta: ninguém edita nem apaga.

* **Filtros:** tipo da ação, usuário, período e busca por pessoa, placa ou unidade. Quem foi desativado continua na lista de usuários.

* **Período:** hoje, hoje e ontem, 7 ou 30 dias, ou as datas escolhidas no calendário. Fica guardado no endereço da tela.

* **Importação numa linha só:** a planilha importada aparece como uma ação, e as mudanças abrem num painel ao lado.

🔹 **Usuários e senhas**

* **Lista e ficha:** quem tem acesso, o último acesso e, ao lado, nome, usuário, perfil e turno para editar.

* **Novo usuário:** o usuário é sugerido a partir do nome, e a senha provisória aparece uma vez só, com botão de copiar.

* **Nova senha:** a atual deixa de valer na hora, e a pessoa cria a própria no próximo acesso.

* **Pedidos de senha:** quem pediu pelo Login aparece marcado na lista e no contador do menu, e a ficha oferece gerar a senha ou dispensar o pedido. O pedido some sozinho se a pessoa lembrar a senha e entrar.

* **Desativar e reativar:** ninguém é excluído. A tela avisa quando a pessoa está no turno ou assume o próximo, e o que ela fez continua em Quem fez o quê.

* **Proteção:** ninguém desativa a si mesmo nem muda o próprio perfil, então sempre há um síndico.

🔹 **Nome do condomínio**

* **Nome do condomínio:** aparece no menu e no Login, e só o síndico muda.

* **Prévia:** o menu e a tela de entrada mudam enquanto o nome é digitado, com aviso quando ele não cabe inteiro.

🔹 **Páginas de erro**

* **Página não encontrada:** um carro com a placa 404 para na cancela. A página sugere a tela mais parecida com o endereço digitado, só entre as que a pessoa pode abrir.

* **Uma tela só:** quando uma tela quebra, o menu e o cabeçalho continuam funcionando. No lugar dela aparece um quadro de chaves, com a chave que caiu e as outras telas a um clique, e dá para tentar de novo sem recarregar.

* **Falha geral:** quando o sistema inteiro quebra, a tela orienta a recarregar e, se acontecer de novo, a anotar as entradas no papel e avisar o síndico.

🔹 **Carregamento**

* **Todas as telas:** enquanto os dados não chegam, a tela já aparece com o formato dela. Títulos, filtros e campos ficam prontos, e só o que vem do sistema fica em cinza.

* **Troca de tela:** a tela antiga sai e a nova entra, com as linhas aparecendo uma depois da outra. Quem pede menos movimento no sistema não vê essas animações.

🔹 **Menu e cabeçalho**

* **Hora e data:** sempre à vista no topo, com o nome do condomínio no menu.

* **Sino de avisos:** encomendas paradas há 7 dias ou mais, com o ramal para interfonar, e, para o síndico, os pedidos de nova senha.

* **Menu do usuário:** andamento do turno, quem assume depois, pendências, passar o turno e sair.

* **Menu por perfil:** as telas de gestão só aparecem e só abrem para o síndico.

* **Grupos do menu:** Dia a dia e Só do síndico abrem e fecham, e o sistema lembra a escolha de cada pessoa. Fechado, o grupo mostra a soma dos avisos das telas de dentro; com o menu recolhido, o ícone abre a lista ao lado.

<br>

## ⚙️ Pré-requisitos

* Node.js 20.19 ou superior da versão 20, ou 22.12 em diante

* ArautoAPI no ar em `http://localhost:9019`, com o banco dela

<br>

## 📦 Instalação

```bash
# Baixa o projeto
$ git clone https://github.com/ByGustavoo/ArautoWeb.git

# Entra na pasta
$ cd ArautoWeb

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

Para entrar, use um dos usuários de exemplo do banco de desenvolvimento da ArautoAPI, com a senha de `src/mocks/usuarios.ts`:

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

* **Origem:** tudo o que aparece nas telas vem de `src/mocks`, menos quem está usando o sistema, que vem da API. Nomes, placas e unidades são inventados.

* **Data parada:** as listas e os registros consideram sempre 26/12/2026, às 14:32, para os números baterem entre as telas. Só o relógio do cabeçalho mostra a data e a hora de verdade, do computador de quem usa.

* **Histórico:** há 90 dias de entradas e encomendas inventadas. As telas Entradas e Encomendas mostram os últimos 30.

* **Usuários e senhas:** a tela ainda é fictícia. Quem for criado, desativado ou mudar de senha nela não muda no Login, que já é da API. O pedido de nova senha também é fictício: só chega ao síndico que entrar na mesma aba, sem recarregar.

* **Registros da sessão:** o que é registrado na Consulta, em Registrar entrada, em Encomendas e em Autorizações e bloqueios aparece nas outras telas e em Quem fez o quê, quando for o caso, e some ao recarregar a página.

* **Serviços:** as telas buscam os dados por `src/services`. O de autenticação chama a API por `src/api`; os outros devolvem os DTOs com uma pequena espera, como uma API faria.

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
├── api             # Chamadas à ArautoAPI, rotas e erros
├── components
│   ├── autorizacoes  # Lista de regras, formulários de autorizar e bloquear e fichas
│   ├── comum         # Marca, placa de veículo, ramal e botão de tema
│   ├── condominio    # Prévia do nome no menu e na tela de entrada
│   ├── consulta      # Lista de pessoas, crachá com o status, ações e histórico
│   ├── encomendas    # Listas de pendentes e retiradas, ciclo da encomenda e painéis
│   ├── erro          # Páginas de erro, cancela animada, quadro de chaves e proteção contra falhas
│   ├── entradas      # Tabela do dia, navegação por dia, ficha e anulação da entrada
│   ├── indicadores   # Números, período, entradas por dia, rankings e encomendas mais antigas
│   ├── layout        # Menu lateral, cabeçalho, sino de avisos e menu do usuário
│   ├── login         # Maquete animada do condomínio
│   ├── passagem      # Números do turno, recados e o que o próximo turno recebe
│   ├── portaria      # Atalhos, pendências, autorizados e últimas entradas
│   ├── registro      # Três perguntas do registro de entrada
│   ├── registroDeAcoes # Tabela de ações, período, usuário e mudanças da importação
│   ├── unidades      # Cartões, cadastro da unidade, moradores, veículos e movimento
│   ├── usuarios      # Lista, ficha, perfil, turno e senha provisória
│   └── ui            # Botão, campos, abas, alternador, caixa de marcar, calendário, seletores, menu de ações, contador, escolhas, avisos, cartão e painel flutuante
├── constants       # Nome do sistema, navegação, status da consulta e categorias de recado
├── hooks           # Busca e envio de dados, registro de entradas, título da aba e preferências
├── layouts         # Moldura das telas, com menu e cabeçalho
├── mocks           # Dados fictícios
├── pages           # Uma pasta por tela
├── providers       # Sessão, tema, nome do condomínio e resumo da portaria
├── regras          # Regras de login, turno e passagem, entradas, movimento no período, unidades, autorizações e bloqueios, calendário, encomendas, usuários e senhas, fim da sessão, sugestão de tela, nome do condomínio, busca, status, cadastro e preenchimento, com testes
├── routes          # Caminhos, rotas e proteção por perfil
├── services        # Acesso aos dados: autenticação pela API, o resto fictício
├── styles          # Tokens, estilos globais e cena do login
├── types           # DTOs e tipos do domínio
└── utils           # Datas, unidades, placas, telefones, nomes, foco e classes
```

<br>

## 🗺️ Próximas Etapas

* ☕ **Etapa 2 — Funcionamento:** API em Java com Spring Boot e PostgreSQL, com permissões conferidas no servidor, em 9 partes. A primeira, do Login, está pronta.

* 📊 **Etapa 3 — Dados reais:** importação de planilha e relatórios.

<br>

## 🖥️ Desenvolvedor

### 🔵 LinkedIn: [Gustavo Correa](https://www.linkedin.com/in/gustavo-chauar-correa-946168269/)
