<div align="center"> <br>
  <img align="center" alt="arauto-react" height="150" width="150" src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/react/react-original.svg" />
</div>

<br>

<div align="center">
  <strong>Arauto</strong> é um sistema web de portaria para condomínios. Reúne entradas de visitantes e entregadores, visitas autorizadas, encomendas e recados entre turnos em um só lugar, com acessos diferentes para o porteiro e para o síndico. As telas estão prontas e ainda funcionam com dados fictícios.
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

**Etapa 2 — Funcionamento:** em andamento. Por enquanto o sistema não pede senha: cada pessoa toca no próprio nome para entrar, e nenhuma tela usa a ArautoAPI. O login com senha dela está pronto e guardado para quando for a hora.

| Tela | Quem acessa | Situação |
|---|---|---|
| Primeira vez | Todos, uma vez só | Construída |
| Quem está entrando? | Todos | Construída |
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
| Usuários | Só síndico | Construída |
| Quem fez o quê | Só síndico | Construída |
| Nome do condomínio | Só síndico | Construída |
| Página não encontrada (404) | Todos | Construída |
| Falha geral | Todos | Construída |

<br>

## ✨ Funcionalidades

🔹 **Primeira vez**

* **Uma pergunta por vez:** o nome do condomínio, o do síndico (ou dos síndicos) e o dos porteiros, em três passos. Só aparece enquanto o sistema não foi preparado.

* **Conferência na hora:** pede nome e sobrenome, não aceita o mesmo nome duas vezes e arruma as maiúsculas. Enter passa para o próximo nome.

🔹 **Quem está entrando?**

* **Sem senha:** a pessoa toca no próprio nome e entra. Tudo o que ela fizer fica registrado no nome dela.

* **Portaria e síndicos separados:** o porteiro abre na Portaria e o síndico no Dashboard. A partir de 6 pessoas, os nomes ficam em duas colunas.

* **Quem está na portaria:** o porteiro que entra assume a portaria. O síndico entra sem mudar o turno.

* **Entrada e saída animadas:** a logo se monta, o nome sai de dentro dela e os blocos sobem. Ao trocar de passo, as peças deslizam até o lugar novo, e o tema se espalha a partir do botão. Ao entrar, os textos se recolhem na logo, que voa até o menu, enquanto as luzes do condomínio se apagam, ele se desmonta e o painel sai pela direita. A primeira tela aparece em cinza e se revela de cima para baixo: na Portaria, os desenhos ganham vida, com a visita, a moto, o porteiro e o morador entrando em cena; no Dashboard, os ícones saltam, os números sobem e as barras crescem. No celular as telas só se dissolvem, e com movimento reduzido a troca é direta.

* **Maquete viva:** um condomínio em perspectiva, feito em SVG, que se constrói na abertura, com lua e estrelas no tema escuro e sol e pássaros no claro. A cancela abre quando alguém entra. Um motoboy para na vaga dele e entrega encomenda ou comida ao porteiro. Com o mouse no lado direito, a maquete se inclina e a janela apontada mostra o apartamento.

🔹 **Portaria**

* **Quem está no portão:** campo de busca por nome ou placa, que leva à Consulta. Dá para começar a digitar sem clicar nele. O botão Registrar entrada do cabeçalho some só aqui, porque os atalhos já fazem isso.

* **Atalhos:** falam do que aconteceu no portão: visitante chegou, entregador vai entrar, encomenda chegou e morador veio buscar. Cada um tem um desenho próprio da cena, que acompanha o tema claro e o escuro.

* **Recado para você:** um recado por vez, em destaque, com uma bolinha que pisca enquanto falta resolver. Marcar como resolvido deixa o quadro verde, com a opção de desfazer, e o recado sai ao passar para o próximo. Quem resolveu e quando fica em Recados da portaria.

* **Aviso do sistema:** quando o porteiro registra que uma pessoa ou um veículo com bloqueio não entrou, o recado aparece sozinho, com quem tentou, a hora e quem avisar. Se tentar de novo, o mesmo recado mostra quantas vezes foram.

* **Esperados hoje:** quem é esperado, a unidade e a validade da autorização. O quadro só aparece quando alguém ainda vai chegar. A partir de 5 esperados, dá para procurar ali mesmo pelo nome ou pela unidade.

* **Últimas entradas:** hora, nome, tipo, placa e unidade. Aparecem quando ninguém é esperado ou quando há no máximo dois esperados.

🔹 **Consulta**

* **Status em destaque:** autorizado, bloqueado, já conhecido, novo ou morador, com o que fazer em cada caso.

* **Nomes parecidos:** a lista mostra quem tem nome próximo, com unidade e placa, para não confundir as pessoas.

* **Confirmar com o morador:** ramal grande e a marcação de quem deixou entrar, obrigatória para registrar.

* **Cadastro rápido:** pessoa nova com nome e unidade; placa e documento são opcionais, e uma placa bloqueada impede o registro.

* **Histórico de visitas:** quando veio, quem visitou e qual porteiro atendeu, com as vezes em que a pessoa não entrou em vermelho.

🔹 **Registrar entrada**

* **Uma pergunta por vez:** quem é, para onde vai e se pode entrar, para visitante ou entregador. As respostas ficam no alto, e tocar em uma delas volta para mudar.

* **Quem é:** ao digitar o nome completo de quem já veio, a placa, o documento e a empresa vêm preenchidos. Ao lado ficam os esperados de hoje ou, para o entregador, as empresas em botões grandes.

* **Para onde vai:** o bloco e depois o apartamento, com o nome do titular ao lado do número. A última unidade já vem marcada, e um prédio alto ganha botões por grupo de andares.

* **Pode entrar:** o ramal bem grande, o que dizer ao morador e a marcação de quem atendeu, obrigatória para deixar entrar.

* **Autorizados:** quem tem autorização para hoje vai direto para a última pergunta, com a unidade e quem pediu já marcados, sem precisar ligar.

* **Bloqueados:** a pessoa bloqueada mostra o crachá da Consulta no lugar do registro, e uma placa bloqueada impede a entrada.

🔹 **Entradas**

* **Linha do tempo do dia:** as entradas separadas por hora, com quantos registros houve em cada uma. Cada registro mostra hora, nome, tipo, placa, quem deixou entrar e unidade, com ícone e cor próprios para visitante, entregador, quem não entrou e o que foi por engano.

* **Poucos registros:** quando a lista não enche a altura da tela, os registros crescem até preencher o espaço, em qualquer opção ou busca. Com um a quatro, cada um vira um cartão com unidade, autorização, quem deixou entrar e porteiro, ou com o motivo para quem não entrou; com mais, as linhas só ficam mais altas. Em telas em que o crachá fica embaixo da lista, as linhas mantêm o tamanho comum.

* **Escolha do dia:** um botão com o dia por extenso, setas para o anterior e o seguinte e um calendário para abrir qualquer um dos últimos 30 dias. O seletor tem a largura do crachá, e o calendário abre centralizado nele.

* **Filtros e busca:** todas, visitantes, entregadores e quem não entrou, que reúne as pessoas barradas e as entradas registradas por engano, mais a busca por nome ou placa. A busca fica à esquerda e as opções à direita, com a contagem. Ao trocar de opção, a marca desliza até ela, a lista entra pelo mesmo lado e o crachá troca junto.

* **Crachá da entrada:** quem é, quando entrou e a placa, com unidade, autorização, quem deixou entrar e porteiro que registrou, nessa ordem. A faixa tem a cor do tipo e, para entregador, mostra a empresa em destaque. Ao abrir a tela, ninguém fica marcado na lista e o crachá mostra a última entrada do dia. A de quem não entrou mostra o motivo, e a anulada, quem anulou e quando.

* **Anular:** o porteiro tem 10 minutos para anular a própria entrada; depois, só o síndico. A anulada continua na lista, riscada, e sai dos totais.

🔹 **Encomendas**

* **Para retirar:** linha do tempo em três grupos, paradas há 7 dias ou mais, últimos dias e hoje, cada um com a sua cor e a contagem. Cada encomenda mostra unidade, nome, o que é, quando chegou e há quantos dias espera, com o ícone do volume. Há busca por unidade, nome ou loja e opções por grupo, com o mesmo desenho e a mesma animação de Entradas.

* **Etiqueta da encomenda:** a unidade, há quanto tempo está parada, o nome e o ramal, o que é, quando chegou e a marcação de quem está retirando, obrigatória para confirmar. Ao abrir a tela, ninguém fica marcado na lista e a etiqueta mostra a que espera há mais tempo.

* **Encomenda chegou:** um botão no alto abre a etiqueta em branco, com unidade, para quem é, transportadora ou loja, como é (caixa, pacote, envelope, sacola ou outro) e quantos volumes.

* **Já retiradas:** linha do tempo por dia com quem retirou e a que horas, filtro por hoje, ontem e dias anteriores, e uma etiqueta verde com o tempo na portaria, quem retirou e os porteiros que receberam e entregaram.

* **Contadores:** o menu, o sino e o menu do usuário acompanham cada chegada e cada retirada.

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

* **Passar o turno:** quem está na portaria toca no nome de quem vai ficar, ali mesmo. O sistema troca de pessoa na hora, e o que for feito depois fica no nome dela.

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

* **Movimento:** ao abrir, inclusive logo depois de entrar, a tela aparece primeiro com o formato dela em cinza; quando os dados chegam, os números sobem do zero e as barras crescem; ao trocar o período, os números contam do valor antigo até o novo, as barras do gráfico descem e as novas sobem da esquerda para a direita, cada total junto com a sua barra, e, nos rankings, as barras recolhem e a lista nova entra linha por linha, de cima para baixo. Quem pede menos movimento no sistema vê tudo já pronto.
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

🔹 **Usuários**

* **Lista e ficha:** quem pode entrar, o último acesso e, ao lado, nome, perfil e turno para editar.

* **Novo usuário:** depois de criado, o nome já aparece na tela de entrada.

* **Desativar e reativar:** ninguém é excluído. A tela avisa quando a pessoa está na portaria, e o que ela fez continua em Quem fez o quê.

* **Proteção:** ninguém desativa a si mesmo nem muda o próprio perfil, então sempre há um síndico.

🔹 **Nome do condomínio**

* **Nome do condomínio:** aparece no menu e na tela de entrada, e só o síndico muda.

* **Prévia:** o menu e a tela de entrada mudam enquanto o nome é digitado, com aviso quando ele não cabe inteiro.

🔹 **Páginas de erro**

* **Página não encontrada:** um carro com a placa 404 para na cancela. A página sugere a tela mais parecida com o endereço digitado, só entre as que a pessoa pode abrir.

* **Uma tela só:** quando uma tela quebra, o menu e o cabeçalho continuam funcionando. No lugar dela aparece um quadro de chaves, com a chave que caiu e as outras telas a um clique, e dá para tentar de novo sem recarregar.

* **Falha geral:** quando o sistema inteiro quebra, a tela orienta a recarregar e, se acontecer de novo, a anotar as entradas no papel e avisar o síndico.

🔹 **Carregamento**

* **Todas as telas:** enquanto os dados não chegam, a tela inteira aparece em cinza, com o formato dela; só o menu e o topo ficam prontos. Quando os dados chegam, ela se revela de cima para baixo. Se demorar mais de um segundo, títulos, busca e botões aparecem antes, e só o que vem do sistema continua em cinza.

* **Troca de tela:** a tela antiga sai e a nova entra, com as linhas aparecendo uma depois da outra. Quem pede menos movimento no sistema não vê essas animações.

🔹 **Menu e cabeçalho**

* **Hora e data:** sempre à vista no topo, com o nome do condomínio no menu.

* **Sino de avisos:** encomendas paradas há 7 dias ou mais, com o ramal para interfonar. Enquanto houver aviso, o sino balança de tempos em tempos, e toca na hora quando chega mais um.

* **Menu do usuário:** desde quando a pessoa está na portaria, pendências, passar o turno e sair.

* **Menu por perfil:** as telas de gestão só aparecem e só abrem para o síndico.

* **Grupos do menu:** Dia a dia e Só do síndico abrem e fecham, e o sistema lembra a escolha de cada pessoa. Fechado, o grupo mostra a soma dos avisos das telas de dentro; com o menu recolhido, o ícone abre a lista ao lado.

* **Recolher o menu:** os nomes entram e saem um depois do outro, e os ícones não saem do lugar.

* **Troca de tema:** o tema novo cresce em círculo a partir do botão, igual em todas as telas.

<br>

## ⚙️ Pré-requisitos

* Node.js 20.19 ou superior da versão 20, ou 22.12 em diante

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

Na primeira vez, o sistema pede os nomes do condomínio, dos síndicos e dos porteiros. Para ver essa tela de novo, apague o item `portaria:cadastro` do armazenamento local do navegador.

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

* **Origem:** tudo o que aparece nas telas vem de `src/mocks`, menos o nome do condomínio e as pessoas, que são os da primeira vez. Nomes, placas e unidades são inventados.

* **Data parada:** as listas e os registros consideram sempre 26/12/2026, às 14:32, para os números baterem entre as telas. Só o relógio do cabeçalho mostra a data e a hora de verdade, do computador de quem usa.

* **Histórico:** há 90 dias de entradas e encomendas inventadas. As telas Entradas e Encomendas mostram os últimos 30.

* **Cadastro:** o nome do condomínio, as pessoas e quem está na portaria ficam guardados no navegador deste computador. Recarregar mantém quem entrou; fechar a aba pergunta de novo.

* **Registros da sessão:** o que é registrado na Consulta, em Registrar entrada, em Encomendas e em Autorizações e bloqueios aparece nas outras telas e em Quem fez o quê, quando for o caso, e some ao recarregar a página.

* **Serviços:** as telas buscam os dados por `src/services`. Eles devolvem os DTOs com uma pequena espera, como uma API faria.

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
├── api             # Cliente da ArautoAPI, ainda sem uso nas telas
├── components
│   ├── autorizacoes  # Lista de regras, formulários de autorizar e bloquear e fichas
│   ├── comum         # Marca, placa de veículo, ramal e botão de tema
│   ├── condominio    # Prévia do nome no menu e na tela de entrada
│   ├── consulta      # Lista de pessoas, crachá com o status, ações e histórico
│   ├── encomendas    # Listas de pendentes e retiradas, ciclo da encomenda e painéis
│   ├── erro          # Páginas de erro, cancela animada, quadro de chaves e proteção contra falhas
│   ├── entradas      # Linha do tempo, navegação por dia, crachá e anulação da entrada
│   ├── indicadores   # Números, período, entradas por dia, rankings e encomendas mais antigas
│   ├── layout        # Menu lateral, cabeçalho, sino de avisos e menu do usuário
│   ├── login         # Primeira vez, quem está entrando e maquete animada
│   ├── passagem      # Números do turno, recados e escolha de quem assume
│   ├── portaria      # Atalhos, recado, autorizados e últimas entradas
│   ├── registro      # Uma pergunta por vez: quem é, para onde vai e se pode entrar
│   ├── registroDeAcoes # Tabela de ações, período, usuário e mudanças da importação
│   ├── unidades      # Cartões, cadastro da unidade, moradores, veículos e movimento
│   ├── usuarios      # Lista, ficha, perfil e turno
│   └── ui            # Botão, campos, abas, alternador, caixa de marcar, calendário, seletores, menu de ações, contador, escolhas, avisos, cartão e painel flutuante
├── constants       # Nome do sistema, navegação, status da consulta e categorias de recado
├── hooks           # Busca e envio de dados, registro de entradas, título da aba e preferências
├── layouts         # Moldura das telas, com menu e cabeçalho
├── mocks           # Dados fictícios
├── pages           # Uma pasta por tela
├── providers       # Sessão, tema, nome do condomínio e resumo da portaria
├── regras          # Regras da primeira vez, turno e passagem, entradas, movimento no período, unidades, autorizações e bloqueios, calendário, encomendas, usuários, sugestão de tela, nome do condomínio, busca, status, cadastro e preenchimento, com testes
├── routes          # Caminhos, rotas e proteção por perfil
├── services        # Acesso aos dados, ainda fictícios
├── styles          # Tokens, estilos globais e cena da entrada
├── types           # DTOs e tipos do domínio
└── utils           # Datas, unidades, placas, telefones, nomes, foco e classes
```

<br>

## 🗺️ Próximas Etapas

* ☕ **Etapa 2 — Funcionamento:** API em Java com Spring Boot e PostgreSQL, com permissões conferidas no servidor, em 9 partes. A primeira, do login com senha, está pronta e espera a decisão de voltar a usar senha.

* 📊 **Etapa 3 — Dados reais:** importação de planilha e relatórios.

<br>

## 🖥️ Desenvolvedor

### 🔵 LinkedIn: [Gustavo Correa](https://www.linkedin.com/in/gustavo-chauar-correa-946168269/)
