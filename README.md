# Clique & Leve — Plataforma de gestão multicanal

Painel administrativo inicial para centralizar Mercado Livre, TikTok Shop, Shopee e SHEIN.

## Situação atual
A interface inicial contém os links oficiais para iniciar os cadastros de vendedor e para acessar os portais de desenvolvedor. Nenhuma loja foi conectada; vendas e pedidos estão zerados. Os links não realizam integração automática.

## Ordem de implantação
1. Criar e validar as quatro contas de vendedor.
2. Criar/aprovar os aplicativos de integração nos portais oficiais.
3. Definir domínio HTTPS, callbacks e webhooks.
4. Implantar backend Cloudflare Workers, autenticação e banco.
5. Implementar OAuth/autorizações, armazenamento seguro de tokens e sincronização.
6. Testar com contas próprias e validar regras de cada canal antes de operar.

## Segurança
Nunca inserir Client Secret, access token, refresh token ou credenciais privadas no frontend ou no GitHub. Usar secrets do Cloudflare Workers ou cofre seguro no backend. Implementar state anti-CSRF, criptografia em repouso, validação de assinatura de webhooks, idempotência, trilha de auditoria e minimização de dados pessoais.

## Portais
- Mercado Livre seller: https://www.mercadolivre.com.br/registration
- Mercado Livre developers: https://developers.mercadolivre.com.br/pt_br
- TikTok Shop seller: https://seller-br.tiktok.com/account/register
- TikTok Shop Partner Center: https://partner.tiktokshop.com/
- Shopee seller center: https://seller.shopee.com.br/
- Shopee Open Platform: https://open.shopee.com/
- SHEIN seller: https://seller-br.shein.com/step/
- SHEIN Open Platform: https://open.sheincorp.com/pt

Veja [ONBOARDING.md](ONBOARDING.md) para o roteiro detalhado.
