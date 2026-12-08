# Auditoria funcional — Clique & Leve

**Branch de correção:** `audit/fix-interactions-2026-12-08`  
**Base auditada:** `main`  
**Produção:** nenhuma publicação ou implantação realizada.

## Escopo inspecionado

Inventário completo da árvore Git no momento da auditoria: 13 caminhos, incluindo 1 página HTML ativa, 4 arquivos JavaScript de frontend/protótipo, 1 folha CSS, 1 configuração pública do Supabase, 1 Edge Function e 4 documentos Markdown.

A página ativa é `index.html`. Ela carrega somente `affiliate-app.js`, `supabase-config.js` e a biblioteca oficial `supabase-js`. Não há React, TypeScript de frontend, roteador SPA, páginas HTML adicionais ou configuração de build/teste no repositório.

## Achados da auditoria inicial

- A interface pública e o painel administrativo estavam concentrados em uma única página.
- O catálogo, busca, filtros, login, cadastro, edição e exclusão de produtos já tinham conexões reais com o Supabase.
- O painel mostrava comissões como integração pendente, embora as tabelas `affiliate_commissions` e `affiliate_commission_imports` já existissem e tivessem políticas RLS administrativas.
- A tabela `affiliate_campaigns` existia com política administrativa, mas não havia gerenciamento de campanhas na interface.
- Logout não verificava adequadamente o resultado antes de atualizar a interface; falhas de operações administrativas tinham tratamento inconsistente.
- A exclusão de produtos podia falhar quando havia registros históricos relacionados.
- Os filtros não incluíam a categoria `Outros`.
- Os arquivos `app.js`, `products.js` e `script.js` são artefatos de um protótipo anterior de dropshipping/vitrine estática e não são carregados pela página ativa. `products.js` contém oito exemplos sem URL de afiliado; `script.js` renderiza “Link em breve” para esses exemplos; `app.js` contém pedidos, fornecedores e dados de demonstração. Eles foram preservados, não conectados à operação de afiliados, para evitar reativar o modelo de estoque/pedidos que não corresponde ao negócio atual.

## Correções implementadas nesta branch

1. Tratamento de sessão, login e logout com estados de carregamento, erros visíveis e confirmação do resultado da operação.
2. Validação dos links de afiliado por HTTPS e domínio correspondente ao marketplace, alinhada à allowlist da Edge Function.
3. Validação de URL de imagem, preço e campos obrigatórios antes de gravar produtos.
4. Cadastro e edição de produtos com seleção de campanha e status editorial.
5. Exclusão segura: produto com cliques ou comissões relacionados é arquivado; produto sem histórico pode ser excluído definitivamente.
6. Gerenciamento real de campanhas: criar, editar, excluir, canal, origem, período e status.
7. Ao excluir campanha, produtos associados são preservados e desvinculados da campanha.
8. Importação real de CSV para `affiliate_commission_imports` e `affiliate_commissions`, com validação de campos, valores, status, datas, um marketplace por arquivo e deduplicação pela chave marketplace + referência externa.
9. Suporte a CSV separado por vírgula ou ponto e vírgula e valores monetários no padrão brasileiro ou decimal.
10. Exportação paginada das comissões existentes para CSV, com proteção contra fórmulas em células exportadas.
11. Mensagens de carregamento, sucesso e erro, estados desabilitados, confirmação de ações destrutivas e estilos responsivos para os novos controles.
12. Inclusão do filtro `Outros` e atualização automática do ano no rodapé.
13. Sincronização do código-fonte versionado da Edge Function `go` com a versão ativa no Supabase, preservando CORS e allowlist de destinos; nenhuma implantação foi feita.
14. Documentação do formato CSV e dos fluxos administrativos em `ADMIN-SETUP.md`.

## Quantidade de placeholders encontrados

- **1 placeholder funcional na interface ativa:** a área de comissões marcada como integração pendente; foi substituída por importação e exportação CSV reais.
- **8 URLs de afiliado vazias em dados legados:** os oito itens de exemplo em `products.js`; esse arquivo não é carregado pela página ativa.
- **1 padrão de fallback desabilitado em código legado:** `script.js` exibe “Link em breve” quando os dados legados não possuem link. Também não é carregado pela página ativa.
- **0 links vazios ou `href="#"` na interface ativa.**
- **0 botões estáticos sem conexão de evento na interface ativa.**

## Contagem estática após as correções

| Verificação | Resultado |
|---|---:|
| Botões HTML estáticos | 20 |
| Links HTML estáticos | 8 |
| Controles de formulário (input/select/textarea) | 18 |
| IDs HTML | 42 |
| IDs duplicados | 0 |
| Referências de IDs no JavaScript sem elemento correspondente | 0 (37 seletores conferidos) |
| Referências a campos de formulário sem atributo name correspondente | 0 |
| Links vazios ou `href="#"` | 0 |
| Alvos de âncoras internas inexistentes | 0 |
| Handlers inline no HTML | 0 |

Os botões de produto e campanha em tabelas, e os botões de oferta nos cards, são gerados dinamicamente a partir dos registros existentes; por isso, não entram na contagem estática de 20 botões.

## Testes executados

- Compilação sintática V8 de `affiliate-app.js`, `app.js`, `script.js` e `products.js`: **PASS**.
- Parse sintático do código da Edge Function após remover somente as anotações TypeScript (Deno não está instalado no ambiente): **PASS**.
- Verificação de IDs únicos, seletores JS, nomes de campos de formulário e links/âncoras: **PASS**.
- Teste de fumaça da interface com DOM e cliente Supabase simulados: login e abertura do painel, abertura/fechamento dos modais de login/produto/campanha, validação de arquivo obrigatório, envio de cadastro de produto, criação de campanha, upsert de CSV de comissões e logout: **13 verificações PASS** em duas execuções.
- Verificação de estrutura do banco Supabase, políticas RLS, função de autorização administrativa e Edge Function `go`: **PASS** em consultas de leitura.
- Confirmação de que a conta administrativa existente está ativa: **PASS**.
- Nenhuma escrita de teste foi feita no banco; nenhum registro fictício foi inserido. O verificador de segurança do Supabase também apontou a proteção contra senhas vazadas desativada; essa configuração de Auth não foi alterada.

## Limitações que impedem declarar teste ponta a ponta completo

- Não foi executado um navegador real nem um teste automatizado cross-browser. O teste de fumaça usou DOM e Supabase simulados; não substitui teste visual e de interação em Chrome, Firefox, Safari ou dispositivos móveis.
- Não foi possível testar o redirecionamento com um produto real: as tabelas de produtos, campanhas, cliques e comissões estavam sem registros na consulta de auditoria.
- Não foi possível validar importação contra um arquivo de relatório real de marketplace. O importador segue o modelo CSV documentado e não presume APIs ou formatos proprietários.
- A Edge Function TypeScript foi inspecionada, consta ativa no Supabase (versão 1) e seu fonte foi sincronizado na branch; não foi compilada localmente com Deno nem republicada.
- As integrações de comissão via API dos marketplaces continuam dependentes de aprovação, credenciais e documentação oficial de cada programa. A importação manual de CSV agora está conectada.
- Os artefatos legados de dropshipping continuam no repositório, mas não são carregados pela aplicação ativa.

## Segurança e produção

- Nenhuma política RLS foi removida ou enfraquecida.
- Nenhuma migration ou alteração estrutural de banco foi executada.
- Nenhuma chave secreta/service-role foi adicionada ao frontend.
- Nenhuma operação de produção foi publicada. As alterações estão isoladas na branch indicada; o site público e a Edge Function em produção não foram atualizados.

## Arquivos alterados

- `affiliate-app.js`
- `index.html`
- `style.css`
- `supabase/functions/go/index.ts`
- `ADMIN-SETUP.md`
- `AUDIT-REPORT.md` (este relatório)

## Próxima etapa necessária

Revisar esta branch, executar o teste em navegador com credenciais administrativas e um produto/relatório de afiliado real de homologação e, somente após autorização explícita, publicar a versão aprovada.
