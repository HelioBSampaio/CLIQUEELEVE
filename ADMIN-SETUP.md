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
