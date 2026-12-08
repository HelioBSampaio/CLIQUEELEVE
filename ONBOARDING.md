# Onboarding de marketplaces — Clique & Leve

## Antes de começar
Prepare, conforme o tipo de empresa e o que cada portal solicitar:
- CNPJ ativo e razão social correta (TikTok Shop Brasil exige CNPJ, inclusive MEI).
- CPF/documento do representante legal e comprovante de endereço, se solicitado.
- Dados bancários empresariais quando exigidos.
- E-mail e telefone que a empresa controla.
- Documentação societária e fiscal atualizada.
- Dados de produtos: descrição, categoria, preço, estoque, peso, dimensões e dados fiscais.

Não envie esses documentos para o repositório ou para o chat. Envie somente nos portais oficiais.

## 1. Mercado Livre
1. Abra https://www.mercadolivre.com.br/registration e escolha o cadastro adequado.
2. Para operar como empresa, informe CNPJ e razão social e conclua a validação do representante.
3. Acesse o DevCenter em https://developers.mercadolivre.com.br/pt_br e crie a aplicação em nome e sob controle da empresa.
4. Configure o Redirect URI HTTPS exato que será fornecido após a publicação do backend.
5. Solicite apenas os escopos necessários. O OAuth deve validar state; tokens e refresh tokens ficam somente no servidor.
6. O refresh token é rotativo e de uso único: cada renovação deve persistir o novo token imediatamente.

## 2. TikTok Shop
1. Abra https://seller-br.tiktok.com/account/register e selecione Brasil.
2. A documentação oficial brasileira informa que vendedor precisa de CNPJ; CPF isolado não é aceito atualmente. MEI pode ser elegível.
3. Prepare dados da empresa, representante, conta bancária e informações fiscais/logísticas solicitadas no Seller Center.
4. Aguarde análise e aprovação da loja.
5. Para integração, acesse https://partner.tiktokshop.com/, registre a solução, solicite as permissões adequadas e siga o processo de aprovação para API.
6. Autorize a loja pelo fluxo oficial do aplicativo. Não presumir que a aprovação do cadastro seller também aprova o aplicativo de API.

## 3. Shopee
1. Acesse https://seller.shopee.com.br/ e conclua o cadastro da loja e a verificação solicitada.
2. Acesse https://open.shopee.com/ para a jornada de desenvolvedor no Brasil.
3. Registre o perfil/aplicativo conforme o modelo disponível para integrador e solicite aprovação/permissões.
4. Depois da aprovação, configure credenciais, URL de retorno e notificações conforme o guia/API vigente.
5. Não compartilhar senha da Central do Vendedor com sistemas externos.

## 4. SHEIN
1. Inicie o pré-cadastro em https://seller-br.shein.com/step/.
2. Envie os dados da empresa e aguarde análise; a página brasileira descreve verificação KYC e ativação da loja.
3. Acesse https://open.sheincorp.com/pt e solicite uma conta de desenvolvedor/Open Platform.
4. Crie o aplicativo, solicite os pacotes de permissões necessários e aguarde revisão.
5. Configure o callback de webhook e aguarde aprovação. A documentação da SHEIN descreve autorização do vendedor e troca do tempToken por credenciais de integração.
6. A autorização deve ser feita pela conta principal da loja, conforme documentação da plataforma.

## Arquitetura de conexão planejada
- Uma conexão isolada por marketplace e por loja/tenant.
- OAuth ou fluxo de autorização próprio de cada plataforma.
- Secrets somente em Cloudflare Worker secrets/cofre; nunca no navegador.
- Webhooks com verificação criptográfica, idempotência e fila de reprocessamento.
- Sincronização de catálogo, estoque, pedidos, status e logística somente nos escopos autorizados.
- Logs sem tokens nem dados pessoais desnecessários.
- Painel mostra "não conectado", "aguardando aprovação", "conectado" ou "erro" com data da última sincronização.

## Limites importantes
A criação da conta seller não cria automaticamente credenciais de API. Algumas plataformas exigem cadastro de desenvolvedor, revisão do aplicativo, escopos específicos e autorização separada da conta principal da loja. Não há como ativar conexões reais antes dessas aprovações e credenciais.

## Fontes oficiais
- Mercado Livre seller: https://www.mercadolivre.com.br/registration
- Mercado Livre OAuth: https://developers.mercadolivre.com.br/autenticacao-e-autorizacao
- TikTok Shop seller: https://seller-br.tiktok.com/account/register
- TikTok Shop Partner Center: https://partner.tiktokshop.com/
- Shopee seller: https://seller.shopee.com.br/
- Shopee Open Platform: https://open.shopee.com/
- SHEIN seller: https://seller-br.shein.com/step/
- SHEIN Open Platform: https://open.sheincorp.com/pt
