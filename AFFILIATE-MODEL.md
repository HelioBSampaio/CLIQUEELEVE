# Clique & Leve — especificação do modelo de afiliados

## 1. Objetivo

A Clique & Leve será uma central própria de descoberta e divulgação de produtos de marketplaces por meio de programas oficiais de afiliados. A receita da operação será a comissão atribuída às compras válidas realizadas por meio dos links rastreáveis da afiliada.

A Clique & Leve NÃO será:
- uma loja que recebe pagamentos dos consumidores;
- uma operação de dropshipping;
- uma revendedora que compra mercadorias;
- uma gestora de estoque, pedidos ou entregas;
- um marketplace próprio de vendedores.

O consumidor escolhe um produto na vitrine da Clique & Leve e conclui a compra no site ou aplicativo do marketplace. O marketplace e o vendedor participante cuidam do pagamento, atendimento do pedido, envio, entrega, cancelamento e devolução, conforme as regras do canal.

## 2. Jornada do usuário

1. Visitante acessa a vitrine Clique & Leve.
2. Pesquisa ou navega por categorias e ofertas.
3. Abre a página informativa do produto.
4. Clica em “Comprar no marketplace”.
5. O sistema registra o clique e redireciona para a URL de afiliado aprovada.
6. O marketplace atribui a conversão segundo suas regras, janela de atribuição e elegibilidade.
7. O programa de afiliados informa a comissão, quando disponibilizar relatório/API.
8. O painel administrativo importa ou recebe dados de cliques, pedidos atribuídos e comissões.

A Clique & Leve não captura dados de cartão, endereço de entrega ou pagamento do consumidor e não cria checkout próprio.

## 3. Canais e integrações

Canais planejados:
- Mercado Livre Afiliados e Criadores.
- Programa de afiliados Shopee.
- TikTok Shop Affiliate / recursos de criadores elegíveis.
- Programa de afiliados SHEIN.

Cada canal deve ser implementado como adaptador independente. Antes de habilitar integração, confirmar a existência de API/relatório oficial disponível para a conta, país e tipo de participante. Não presumir que API de seller ou API de gestão de anúncios permita consultar comissões de afiliados.

Ordem inicial recomendada:
1. Começar com links de afiliado cadastrados manualmente.
2. Importar relatórios CSV/XLSX quando o programa fornecer exportação.
3. Implementar APIs oficiais somente quando o programa conceder acesso e documentar os escopos.
4. Não utilizar scraping, endpoints privados, automação de login ou técnicas que contornem controles dos marketplaces.

Status de integração por canal: Não configurado, Aguardando aprovação, Configurado, Importação manual, API conectada, Erro.

## 4. Funcionalidades do site público

- Página inicial com destaques e categorias.
- Busca e filtros.
- Página de categoria.
- Página de produto com imagem, título, descrição editorial, preço informativo, data/hora de atualização quando disponível, marketplace de origem e aviso de que preço/estoque podem mudar.
- Botão externo “Ver oferta no marketplace”.
- Páginas institucionais: Sobre, Contato, Política de Privacidade, Cookies, Termos e Aviso de Afiliados.
- Layout responsivo, acessibilidade, SEO e desempenho.

Não copiar imagens, descrições, marcas ou avaliações sem permissão/licença ou uso autorizado pelo programa. Exibir apenas conteúdo e feeds permitidos.

## 5. Painel administrativo

### Visão geral
- Cliques registrados pela própria plataforma.
- Cliques por canal, campanha e produto.
- Conversões e pedidos atribuídos, somente quando reportados pelo programa.
- Comissões estimadas, pendentes, aprovadas, canceladas e pagas, conforme nomenclatura do canal.
- Taxa de conversão calculada apenas quando houver denominadores comparáveis.
- Período, canal e campanha como filtros.

### Catálogo
Campos sugeridos:
- título, slug, descrição editorial e categoria;
- imagem e origem/licença da imagem;
- marketplace;
- URL de destino autorizada;
- URL de afiliado;
- identificador do produto no canal, se fornecido;
- preço exibido, moeda e data/hora da última atualização;
- status editorial: rascunho, publicado, pausado, removido;
- campanha, tags e observações;
- origem dos dados: manual, feed ou API oficial.

### Campanhas e links
- Criar campanhas e parâmetros de rastreamento próprios.
- Gerar redirecionamento interno curto, por exemplo /go/{slug}, que registra clique e responde com redirect para a URL de afiliado cadastrada.
- Validar domínio de destino por allowlist para evitar open redirect.
- Não alterar parâmetros de atribuição do programa nem remover identificadores do afiliado.
- Não prometer rastreamento de compra no próprio site: a conversão depende da atribuição do marketplace.

### Comissões
Campos:
- canal e identificador de relatório/transação;
- produto/campanha, quando fornecidos;
- data do clique/conversão;
- valor da venda atribuído, se reportado;
- comissão bruta;
- ajustes, estornos ou cancelamentos;
- comissão líquida;
- status e data de pagamento;
- fonte do dado (API, CSV ou lançamento manual);
- referência de importação para deduplicação.

Não estimar comissão como confirmada. Diferenciar claramente estimativa, pendente, aprovada e paga.

### Relatórios
- Cliques por período, produto, campanha e marketplace.
- Comissões por status e canal.
- Produtos com melhor desempenho, desde que existam dados suficientes.
- Exportação CSV.
- Conciliação de relatórios importados e histórico de importação.

## 6. Modelo de dados sugerido

Entidades:
- AdminUser: usuário administrativo, função e estado.
- MarketplaceProgram: canal, programa, estado da conexão e observações.
- AffiliateProduct: dados editoriais do produto e estado de publicação.
- AffiliateLink: produto, canal, URL afiliada, URL de destino, campanha e estado.
- ClickEvent: link, timestamp, campanha, referer limitado e identificador pseudônimo; evitar armazenar IP completo.
- Campaign: nome, origem, parâmetros e datas.
- CommissionImport: canal, arquivo/origem, data, estado e hash para evitar reimportação.
- CommissionRecord: referência externa, valores, status, datas e fonte.
- AuditEvent: ator, ação, entidade e timestamp.

Não criar tabelas de Customer, Address, Order, Payment, Shipment, Supplier ou Inventory para o fluxo principal de afiliados. Não precisamos coletar dados pessoais do comprador para receber comissão.

## 7. Segurança, privacidade e conformidade

- Autenticação administrativa com MFA quando possível.
- Controle de acesso por função.
- Segredos de API somente no backend/secret manager.
- RLS em tabelas expostas por API, quando aplicável.
- Validação de URLs e allowlist de domínios.
- Rate limiting no endpoint de redirecionamento.
- Proteção contra bots e cliques inválidos sem manipular métricas do marketplace.
- Minimização de dados, retenção definida e canal para solicitações LGPD.
- Banner de cookies somente para tecnologias não essenciais; não instalar rastreadores de publicidade sem base legal/consentimento aplicável.
- Aviso claro de que a Clique & Leve pode receber comissão por compras elegíveis.
- Respeitar políticas de marca, divulgação, tráfego pago, redes sociais, cupons e incentivos de cada programa.
- Não prometer aprovação, taxa de comissão, atribuição ou pagamento.

## 8. Stack sugerida (não obrigatória)

Manter a stack já escolhida pelo projeto se ela estiver em uso. Para uma evolução nova, opções:
- Frontend: Next.js + TypeScript.
- Banco: PostgreSQL/Supabase.
- Backend: API server-side ou Cloudflare Workers.
- Imagens: armazenamento autorizado/CDN.
- Deploy: Cloudflare Pages/Workers ou plataforma compatível.
- Importações: processamento assíncrono de CSV com validação e deduplicação.

Não introduzir Prisma, Redis, pagamentos ou fila de pedidos apenas porque apareciam no prompt antigo. Adicionar dependências somente quando uma necessidade real justificar.

## 9. Etapas de implementação

### Etapa 1 — MVP manual
- Reformular a interface atual para vitrine afiliada e painel administrativo.
- Cadastro manual de produtos e links.
- Redirecionador /go/{slug} com registro de clique.
- Dashboard de cliques.
- Importação CSV de comissões com validação e deduplicação.
- Páginas legais e aviso de afiliado.
- Dados de demonstração identificados como fictícios.

### Etapa 2 — integração de dados
- Confirmar programas e elegibilidade de cada conta.
- Implementar importadores/API oficiais por canal.
- Conciliação de comissões e pagamentos.
- Alertas para links quebrados e ofertas desatualizadas.

### Etapa 3 — crescimento
- SEO e conteúdo editorial.
- Campanhas por categoria e canal.
- Testes A/B de apresentação sem violar políticas.
- Automação editorial com revisão humana.
- Métricas de receita por clique e por campanha com base nos dados disponíveis.

## 10. Critérios de aceite do MVP

- Visitante consegue pesquisar e abrir uma página de produto.
- Botão de compra redireciona para o link afiliado correto.
- Clique fica registrado sem guardar dados pessoais desnecessários.
- Administrador consegue cadastrar, editar, pausar e publicar produtos.
- Administrador consegue importar relatório CSV de comissões e detectar duplicatas.
- Dashboard distingue cliques próprios de conversões/comissões informadas pelo programa.
- Site mostra aviso de afiliado e políticas de privacidade.
- Nenhuma funcionalidade simula checkout, pedido, estoque ou entrega.
- Nenhuma credencial ou token é armazenado no frontend ou commitado no Git.

## 11. Limites e dependências

A aprovação nos programas de afiliados é separada da construção do site. O CNPJ não deve ser tratado como requisito universal: cada programa define critérios próprios de elegibilidade, identificação e pagamento. O site pode ser desenvolvido antes da ativação do CNPJ, mas os cadastros e recebimentos devem seguir as regras vigentes de cada programa e a situação fiscal do participante.
