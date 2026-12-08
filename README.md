# Clique & Leve — Plataforma de gestão multicanal

Painel administrativo inicial para centralizar Mercado Livre, TikTok Shop, Shopee e SHEIN.

## Estado atual
A interface inicial está preparada para apresentar os quatro canais. Nenhuma conta está conectada ainda; indicadores estão zerados e não representam vendas reais. Os botões de conexão são informativos até a implantação do backend OAuth e dos aplicativos oficiais.

## Integrações a ativar
- Mercado Livre: OAuth 2.0, catálogo, pedidos e notificações.
- TikTok Shop: Partner Center, autorização da loja, produtos e pedidos.
- Shopee: Open Platform, autorização, catálogo, pedidos e webhooks.
- SHEIN: Open Platform, aprovação do aplicativo, catálogo, pedidos e logística.

## Segurança obrigatória
Não armazene Client Secret, access token, refresh token ou chaves privadas no frontend ou no GitHub. Use secrets do Cloudflare Worker ou cofre seguro no backend. Implemente renovação de tokens, validação de assinatura dos webhooks, idempotência, permissões por usuário e trilha de auditoria.

## Publicação e backend
A interface estática pode ser publicada no Cloudflare Pages. Para sincronização real, será necessário backend (Cloudflare Workers), banco/autenticação e endpoints públicos de callback e webhook.

## Documentação oficial
- Mercado Livre: https://developers.mercadolivre.com.br/
- TikTok Shop: https://partner.tiktokshop.com/docv2
- Shopee: https://open.shopee.com/
- SHEIN: https://open.sheincorp.com/pt
