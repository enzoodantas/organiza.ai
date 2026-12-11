# Mascotes e guarda-roupa — atualização de 11/11/2026

Cada participante escolhe gato, cachorro, coelhinho ou jacarézinho, independentemente do parceiro, em `/mascotes`. A espécie e as peças vestidas são lidas do banco também na tela inicial. A descrição acessível identifica o dono real; não associa uma espécie a uma pessoa fixa.

A partir da nova migração, uma revisão autodeclarada do planejamento rende **20 XP e zero moedas**, uma vez por semana (segunda a domingo, America/Sao_Paulo). É necessário vínculo ativo e ao menos uma estimativa ativa no espaço. A interface convida a abrir o planejamento e exige confirmar que a revisão aconteceu; o aplicativo não verifica a qualidade dessa revisão. Nível exibido: `floor(XP / 100) + 1`.

Catálogo preservado: Suéter jardim e Suéter abraço (5 moedas cada), Jardineira dos sonhos (10), Chapéu de passeio (5) e Chapéu de celebração (10). Compras exigem confirmação; vestir e guardar não custam moedas. Uma roupa e um chapéu por vez, compatíveis com as quatro espécies. Trocar espécie preserva carteira, XP, inventário e equipamento.

Seis peças novas: Moletom nuvem (3), Capa de chuva ensolarada (4), Pijama de estrelinhas (6), Vestido girassol (8), Boina do jardim (3) e Gorro aconchego (4 moedas). Total: onze peças; uma roupa e um chapéu por mascote.

## Uma moeda por aporte

Pedido do usuário: uma moeda por depósito, independentemente do valor, acumulável para comprar roupas. A implementação considera depósito como aporte no Desafio; essa interpretação foi descrita na entrega antes da autorização para adicionar, fazer commit, push e deploy. Um aporte de R$ 1 e um de R$ 200 rendem exatamente uma moeda cada, para quem reservou. A proteção adotada conta cada número uma vez por pessoa/campanha: reversão não retira moedas já emitidas, mas reservar novamente o mesmo número não rende outra. Essa regra de reversão é uma decisão de implementação, não uma instrução específica recebida. O parceiro pode receber sua própria moeda se fizer um aporte nesse número após a liberação. Não há crédito para o histórico anterior à migração.

A migração `202611110001_mascots_deposit_rewards.sql` adiciona as espécies e roupas, troca a revisão para XP apenas e conecta um gatilho transacional à criação do aporte. O gatilho registra `reward_events` com a chave canônica `(relationship_id, user_id, 'challenge_deposit', campaign_id:slot)` e só incrementa a carteira quando consegue inserir um evento novo. Reenvio da RPC retorna o aporte existente; aporte rejeitado não cria evento nem moeda. Clientes continuam sem INSERT/UPDATE/DELETE em carteira e recompensas; não existe RPC pública de emissão de moedas.

Não há dinheiro real, venda de moedas, saque, transferência, sorteio, punição por pausa, prêmio por volume financeiro ou sequência obrigatória. Não há equipamento com efeito financeiro, inventário negociável, conquista adicional ou missão automática neste incremento. A projeção `src/domain/rewards.ts` não distribui prêmios; a emissão efetiva acontece no SQL, sem depender do valor do aporte ou da espécie.

## Persistência e autorização

Migração `202610300001_mascot_wardrobe.sql`: catálogo `mascot_items`, carteira `mascot_wallets`, propriedade/equipamento `mascot_inventory` e origens canônicas semanais `mascot_reviews`. São separados dos saldos financeiros. O incremento de 11/11 passa a usar `reward_events` para deduplicar e auditar a origem dos aportes; revisões continuam em `mascot_reviews`.

O cliente possui apenas SELECT sob RLS. Carteira e inventário são visíveis ao dono/parceiro ativo; revisões são privadas do dono. As RPCs não recebem um usuário: derivam `auth.uid()`, verificam vínculo ativo e bloqueiam a carteira com `FOR UPDATE`. A chave `(user_id, week_start)` deduplica revisão; `(user_id, item_id)` deduplica compra. Pedidos simultâneos são serializados para impedir saldo negativo e equipamento duplicado por slot. Não é permitido equipar uma peça que não pertence ao usuário. Todos os writes da economia passam pelas RPCs; as funções SECURITY DEFINER têm search_path vazio, nomes qualificados e execução revogada de public/anon.

Referências consultadas no Context7: [funções de banco Supabase](https://supabase.com/docs/guides/database/functions), [importação de usuários preservando hashes](https://supabase.com/docs/guides/platform/migrating-to-supabase/auth0). O Context7 forneceu orientação técnica; a regra de uma moeda por depósito foi solicitada pelo usuário em 11/11/2026; a interpretação de depósito e o tratamento de reversões foram decisões de implementação descritas na entrega, após a qual o usuário autorizou prosseguir.

## Verificação

- `supabase/tests/mascot_wardrobe.sql`: fixtures sintéticas e rollback; revisão única com XP apenas, saldo insuficiente, compra repetida, propriedade, slots, troca de espécie, RLS, parceiro, estranho, revogação e anônimo.
- `node tests/mascot-smoke.mjs`: somente Supabase local; cria/remove fixtures, disputa oito revisões (XP), oito reenvios de aporte (uma moeda) e oito compras, disputa duas peças por um único saldo, testa seletor/equipamento/reload/dashboard e largura de 320 px.
- `tests/production-access-smoke.mjs`: lê configuração privada pelo stdin, cria sessões temporárias sem enviar e-mail, verifica as duas contas, planejamento e rotas publicadas sem gravar dados financeiros ou recompensas. Encerra somente suas próprias sessões de teste. Não substitui o login manual por senha nem a validação de recuperação por e-mail.

- `supabase/tests/deposit_rewards.sql`: fixtures com rollback para valores de R$ 1/R$ 200, reenvios, rejeições, reversão após compra, nova reserva sem duplicação, carteira por participante e bloqueio de escrita direta.
- `tests/mascot-wardrobe.test.tsx`: quatro espécies, seletor persistente via RPC, confirmação de compra, saldo insuficiente e revisão sem promessa de moedas.

## Estado e histórico

Em 30/10/2026 a revisão emitia 5 moedas e 20 XP, com cinco peças e duas espécies. Os registros de validação daquela data descrevem esse comportamento anterior. Em 11/11/2026, a migração nova foi validada em ambiente local descartável e aplicada ao Supabase usado pela produção, após conferência de destino e dry-run. As seis suítes SQL, o smoke autenticado de concorrência/persistência e os dez cenários E2E passaram. Consultar [VALIDATION](VALIDATION.md) para os resultados e o registro de publicação.

## Raposinha, fantasias e lelecoins — 11/12/2026

Raposinha com cauda clara, orelhas pontudas e focinho creme, desenhada no SVG existente. As cinco espécies podem vestir a Roupa do Mickey (14 lelecoins), o Vestido da Bela (16), o Traje do Wolverine (17) e o Vestido da Rapunzel (18). A Trança da Rapunzel (15) e as Orelhinhas do Mickey (19) ficam em Chapéus e cabelos. Cada acessório pode ser combinado com qualquer roupa.

Ao adicionar peças, escolha um preço em lelecoins que ainda não esteja no catálogo. Reserve os valores mais altos para as fantasias e acessórios que têm mais detalhes. O banco garante preços distintos e aplica o valor vigente a novas compras.

O desafio passa a acumular números riscados sem bloquear ou gastar Saldo livre. A recompensa existente de uma moeda por número/pessoa é preservada, inclusive sua deduplicação. A linguagem da loja foi ajustada para números riscados, em vez de depósito de dinheiro.

### Guarda-roupa e lelecoin

O botão Abrir guarda-roupa fica abaixo do mascote do próprio usuário em `/mascotes`, junto do saldo de lelecoins. A loja passa a ter rota própria `/mascotes/guarda-roupa`; o perfil dos mascotes conserva seleção de espécie, progressão e revisão semanal, sem listar o catálogo inteiro.

A loja reúne provador com o personagem em destaque, saldo com ícone vetorial da lelecoin, categorias Roupinhas/Chapéus e filtro Só minhas peças. Escolher um cartão apenas experimenta a peça no provador: não grava equipamento nem debita moedas. Comprar exige confirmação; a peça comprada pode então ser vestida. Vestir/Guardar seguem as RPCs existentes, mantendo apenas uma peça por slot. A prévia conserva o outro slot equipado. A rota é autenticada, a navegação mantém Mascotes selecionado e o atalho financeiro flutuante fica ausente nessa área para liberar os controles do provador.

Lelecoin é o nome de apresentação da moeda virtual já existente. Saldo, histórico e regras não são reiniciados; o banco continua usando `coins`/`virtual_coins`. Uma nova marcação canônica por número/pessoa rende uma lelecoin, independente do valor do número. O Saldo livre financeiro não participa da loja. As categorias usam controles radio nativos com rótulos, foco e seleção por setas; não houve instalação de componente adicional.
