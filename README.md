# Clique & Leve — gestão multicanal sob demanda

Painel administrativo para uma operação sem estoque próprio: catálogo de fornecedores, formação de preço, pedidos e acompanhamento da expedição, com preparação para Mercado Livre, Shopee, TikTok Shop e SHEIN.

## O que o protótipo já apresenta
- Visão geral com indicadores demonstrativos.
- Catálogo de produtos de fornecedores, disponibilidade informada, custo e preço de venda.
- Cadastro demonstrativo de fornecedores.
- Registro de pedidos de teste e avanço manual do fluxo: recebido, validar fornecedor, aguardando envio, enviado e entregue.
- Calculadora simplificada de preço, lucro e margem.
- Links para cadastros oficiais dos quatro marketplaces.
- Layout responsivo para desktop e celular.

## Limitações atuais — importante
Esta entrega é um protótipo de interface. Os registros de produtos, fornecedores e pedidos ficam apenas na memória da página e são perdidos ao atualizar/reabrir. Não há login, banco de dados, persistência, publicação de anúncios, integração API/OAuth, sincronização de pedidos, pagamento, etiqueta ou rastreamento automático. Os produtos e números iniciais são exemplos fictícios para demonstrar o fluxo; não são fornecedores, ofertas ou vendas reais.

## Fluxo operacional proposto
1. Cadastrar fornecedor, produto, custo, prazo e condição de envio.
2. Confirmar disponibilidade e preço com o fornecedor antes de ofertar/confirmar cada pedido, conforme as regras do canal.
3. Receber pedido do marketplace por integração oficial ou lançamento manual provisório.
4. Validar fornecedor, prazo, custo, endereço e política de envio.
5. Solicitar expedição ao parceiro e registrar rastreio.
6. Acompanhar entrega, cancelamento, devolução e conciliação financeira.

## Próximas etapas técnicas
1. Definir domínio HTTPS e autenticação administrativa.
2. Criar backend (por exemplo, Cloudflare Workers) e banco de dados com isolamento por organização.
3. Persistir produtos, fornecedores, custos, pedidos, eventos e auditoria.
4. Implementar conectores oficiais individualmente, começando pelo Mercado Livre e Shopee, após cadastro e aprovação.
5. Adicionar webhooks, idempotência, retentativas, conciliação e alertas de disponibilidade.
6. Implementar permissões, LGPD, retenção mínima e trilha de auditoria.
7. Testar fluxo de ponta a ponta em ambiente autorizado antes de ativar vendas reais.

## Regras de segurança
Nunca inserir Client Secret, access token, refresh token, senhas ou dados bancários no frontend ou no GitHub. Guardar segredos no backend (por exemplo, Cloudflare Worker Secrets), criptografar tokens em repouso, validar OAuth state e assinaturas de webhook, mascarar logs e restringir permissões. Não coletar documentos pessoais neste painel de demonstração.

## Portais oficiais
- Mercado Livre seller: https://www.mercadolivre.com.br/registration
- Mercado Livre developers: https://developers.mercadolivre.com.br/pt_br
- TikTok Shop seller: https://seller-br.tiktok.com/account/register
- TikTok Shop Partner Center: https://partner.tiktokshop.com/
- Shopee seller center: https://seller.shopee.com.br/
- Shopee Open Platform: https://open.shopee.com/
- SHEIN seller: https://seller-br.shein.com/step/
- SHEIN Open Platform: https://open.sheincorp.com/pt

Consulte [ONBOARDING.md](ONBOARDING.md) para o roteiro de cadastro e autorização.
