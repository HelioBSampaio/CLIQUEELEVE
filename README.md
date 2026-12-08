# Clique & Leve — central de afiliados mult marketplace

A Clique & Leve é uma vitrine própria de produtos divulgados por programas oficiais de afiliados. O visitante descobre produtos no site e conclui a compra diretamente no marketplace de origem. A receita da plataforma é a comissão atribuída pelo programa de afiliados, conforme as regras de cada canal.

## Modelo de negócio
- Sem estoque e sem compra de mercadorias.
- Sem fornecedores para atendimento de pedidos.
- Sem carrinho, checkout ou processamento de pagamentos de consumidores.
- Sem gestão de pedidos, expedição, rastreamento ou entrega.
- Produtos divulgados por links de afiliado autorizados.
- O marketplace/vendedor processa pagamento e logística.
- Comissões e conversões só são consideradas confirmadas quando reportadas pelo programa.

## Canais planejados
- Mercado Livre — programa de afiliados/criadores.
- Shopee — programa de afiliados.
- TikTok Shop — recursos/programa de afiliados para participantes elegíveis.
- SHEIN — programa de afiliados.

A existência de API de seller não significa que exista API de afiliados ou acesso aos dados de comissão. Cada integração dependerá de aprovação, documentação e permissões oficiais. O MVP deve começar com cadastro manual de links e importação de relatórios.

## Funcionalidades do produto
- Vitrine pública, categorias, pesquisa e páginas de produto.
- Botão “Ver oferta no marketplace” com redirecionamento afiliado.
- Painel administrativo para produtos, links, campanhas e canais.
- Registro de cliques e relatórios próprios.
- Importação CSV de relatórios de conversão/comissão.
- Comissões estimadas, pendentes, aprovadas, canceladas e pagas.
- Páginas institucionais, aviso de afiliado e privacidade.

## Estado do repositório
O protótipo anterior foi desenvolvido para dropshipping e contém conceitos incompatíveis com o modelo escolhido. Esta especificação passa a ser a referência funcional para a reformulação. Não considerar carrinho, checkout, fornecedores, pedidos, estoque ou rastreamento como requisitos do produto.

Consulte [AFFILIATE-MODEL.md](AFFILIATE-MODEL.md) para a especificação funcional e técnica detalhada e [ADMIN-SETUP.md](ADMIN-SETUP.md) para criar o primeiro acesso administrativo.

## Segurança
- Não armazenar segredos, tokens ou credenciais no frontend ou no GitHub.
- Usar backend/secret manager para integrações.
- Validar destinos de redirecionamento com allowlist.
- Minimizar dados de clique e aplicar retenção adequada.
- Respeitar LGPD, regras de publicidade e termos de cada programa.

## Portais
- Mercado Livre Afiliados/Criadores: https://www.mercadolivre.com.br/l/afiliados
- Shopee: https://affiliate.shopee.com.br/
- TikTok Shop: https://seller-br.tiktok.com/
- SHEIN: https://br.shein.com/
