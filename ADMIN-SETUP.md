# Configuração inicial do administrador — Clique & Leve

O catálogo público usa a chave publicável do Supabase no navegador. A chave publicável não é uma senha; o controle de acesso administrativo é feito pelo Supabase Auth e pelas políticas RLS do banco.

## 1. Criar a conta de acesso

1. Abra o projeto Supabase da Clique & Leve.
2. Entre em **Authentication → Users**.
3. Crie um usuário com o e-mail administrativo e uma senha forte.
4. Copie o UUID desse usuário na lista de usuários.

Não habilite cadastro público de administradores. A conta deve ser criada pelo proprietário do projeto.

## 2. Autorizar o usuário como administrador

No SQL Editor do Supabase, execute o comando abaixo substituindo o UUID pelo ID real copiado na etapa anterior:

```sql
insert into private.admin_users (user_id, active)
values ('COLE-AQUI-O-UUID-DO-USUARIO', true)
on conflict (user_id)
do update set active = true;
```

Para retirar o acesso posteriormente:

```sql
update private.admin_users
set active = false
where user_id = 'COLE-AQUI-O-UUID-DO-USUARIO';
```

## 3. Entrar no painel

Abra a vitrine, clique em **Área administrativa** e entre com o e-mail e a senha criados. Apenas usuários ativos em `private.admin_users` conseguem gerenciar produtos.

## 4. Cadastrar produtos

- Use a URL HTTPS do link de afiliado emitido pelo programa oficial.
- Selecione o marketplace correspondente ao domínio do link.
- O preço é apenas informativo; atualize-o quando necessário.
- Ao salvar, o produto fica publicado na vitrine.
- O botão de oferta passa pela Edge Function `go`, que registra o clique e redireciona para o marketplace.

## Observações técnicas

- A Edge Function `go` valida HTTPS e domínio do marketplace antes do redirecionamento.
- Links encurtados ou domínios de tracking externos não incluídos na allowlist serão recusados. Não altere a validação sem confirmar o domínio oficial do programa.
- A contagem de cliques é interna e não representa vendas ou comissões.
- Comissões só devem ser registradas a partir dos relatórios oficiais dos programas de afiliados.
- Nunca coloque a chave secreta/service-role do Supabase no navegador, neste repositório ou em arquivos públicos.


## 5. Campanhas e comissões no painel

- A seção **Campanhas** permite criar, editar e excluir campanhas, definir canal, origem, período e status, e associar produtos a uma campanha.
- Ao excluir uma campanha, os produtos vinculados são preservados e ficam sem campanha.
- Ao excluir um produto que já possui cliques ou comissões, ele é arquivado para preservar o histórico. Produtos sem histórico podem ser excluídos definitivamente.
- A seção **Comissões** importa CSVs oficiais. Use **Baixar modelo CSV** para obter os nomes de coluna esperados.
- Colunas obrigatórias: `marketplace`, `external_reference`, `commission_value` e `status`.
- Colunas opcionais: `sale_value`, `product_slug`, `converted_at` e `paid_at`.
- Faça um arquivo por marketplace. Valores monetários aceitam o padrão brasileiro (por exemplo, `12,50`) e o formato decimal com ponto (por exemplo, `12.50`). Datas devem estar em formato reconhecido pelo navegador; prefira ISO 8601.
- Status aceitos: `estimated`, `pending`, `approved`, `paid`, `cancelled` e `reversed`.
- A chave única marketplace + referência externa impede duplicação; linhas já importadas são ignoradas. A exportação gera CSV com os registros de comissão existentes.
- A importação não consulta automaticamente os marketplaces. Use apenas relatórios que o programa oficial disponibilizar para sua conta.

