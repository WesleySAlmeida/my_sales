# My Sales

API REST de gerenciamento de vendas desenvolvida com **Node.js, TypeScript e Express**. O projeto reúne cadastro de usuários, clientes e produtos, autenticação JWT, criação de pedidos e controle de estoque.

## Objetivo

Centralizar operações de vendas em uma API organizada, com persistência de dados, autenticação e regras de negócio. Ao criar um pedido simples, a aplicação registra o preço do produto no momento da venda e reduz o estoque dentro de uma transação do PostgreSQL.

## Tecnologias

- **Node.js + TypeScript + Express:** servidor HTTP e regras de aplicação.
- **PostgreSQL + TypeORM:** persistência, relacionamentos e transações.
- **Redis:** cache da listagem de produtos e limitação de requisições.
- **JWT + bcrypt:** autenticação e hash de senhas.
- **TypeDI:** injeção de dependências.
- **Celebrate/Joi:** validação de requisições.
- **Jest:** testes unitários com repositórios fake e mocks.

## Funcionalidades

- Cadastro e autenticação de usuários.
- Consulta e atualização de perfil, avatar e recuperação de senha.
- Gerenciamento de clientes e produtos.
- Criação e consulta de pedidos.
- Validação de quantidade e estoque para pedidos simples.
- Atualização transacional do estoque após uma venda.
- Cache de produtos com invalidação após alterações.
- Rate limiting por IP.

## Arquitetura

O código está organizado em módulos (`users`, `customers`, `products` e `orders`) e camadas:

1. **Routes e middlewares:** recebem as requisições, validam dados, autenticam e aplicam limites.
2. **Controllers:** interpretam parâmetros HTTP e chamam os serviços.
3. **Services:** implementam regras de negócio e lançam erros de domínio.
4. **Repositories:** encapsulam o acesso ao banco via TypeORM.
5. **Entities e models:** representam dados persistidos e contratos da aplicação.

O **TypeDI** injeta implementações de repositórios nos serviços. Nos testes, repositórios fake substituem o banco, e mocks simulam integrações como Redis e e-mail.


## Pré-requisitos

- Node.js e npm
- PostgreSQL
- Redis
- Configuração de e-mail, caso deseje testar recuperação de senha

## Instalação

```bash
git clone <URL_DO_REPOSITORIO>
cd my_sales
npm install
```

Copie o modelo de variáveis de ambiente:

```bash
cp .env.example .env
```

No Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Preencha o `.env` com os valores de seu ambiente. Configure PostgreSQL e Redis antes de iniciar a API. O `.env` **não deve ser versionado**.

### Variáveis de ambiente

Confira `.env.example` para a lista completa. Entre as variáveis identificadas no projeto estão:

| Variável | Finalidade |
| --- | --- |
| `APP_SECRET` | Chave de assinatura e validação dos JWTs |
| `APP_API_URL` | URL base usada em links de avatar |
| `REDIS_HOST` | Host do Redis |
| `REDIS_PORT` | Porta do Redis, normalmente `6379` |
| `REDIS_PASS` | Senha do Redis, quando aplicável |

**Antes de publicar:** confirme os nomes exatos das variáveis de PostgreSQL em `src/shared/infra/typeorm/data-source.ts` e de e-mail em `src/config/email.ts`.

### Banco de dados e migrations

Crie o banco configurado no `.env`. Execute as migrations usando o script definido no `package.json` do projeto.

```bash
npm run
```

> Substitua esta orientação pelo comando exato de migration após conferir os scripts do projeto. Não use `synchronize: true` como substituto de migrations em produção.

### Iniciar o servidor

```bash
npm run dev
```

No ambiente de desenvolvimento apresentado, a API utiliza `http://localhost:3333`.

## Endpoints principais

Os caminhos abaixo foram utilizados nos testes manuais do projeto. Confirme os demais em `src/shared/infra/http/routes/index.ts` e nos arquivos de rotas de cada módulo.

| Método | Endpoint | Descrição |
| --- | --- | --- |
| `POST` | `/users` | Cadastrar usuário |
| `POST` | `/sessions` | Autenticar e obter JWT |
| `GET` | `/products` | Listar produtos |
| `POST` | `/products` | Cadastrar produto |
| `POST` | `/orders` | Criar pedido simples |

### Exemplo: criar pedido

```http
POST /orders
Content-Type: application/json
Authorization: Bearer <TOKEN_SE_A_ROTA_EXIGIR>
```

```json
{
  "customer_id": 1,
  "product_id": 3,
  "quantity": 5
}
```

Resposta resumida ilustrativa:

```json
{
  "message": "Pedido criado com sucesso!",
  "stock_message": "Estoque atualizado com sucesso!",
  "order": {
    "id": 8,
    "order_products": [
      { "product_id": 3, "price": "10.00", "quantity": 5 }
    ]
  }
}
```

O valor real dos campos depende dos dados cadastrados.

### Autenticação JWT

1. Envie e-mail e senha para `POST /sessions`.
2. Copie o campo `token` da resposta.
3. Nas rotas protegidas, envie o cabeçalho `Authorization: Bearer <TOKEN>`.
4. O middleware valida a assinatura e a expiração do JWT.

### Códigos HTTP

- `200 OK`: consulta ou operação bem-sucedida.
- `201 Created`: recurso criado.
- `400 Bad Request`: dados inválidos ou estoque insuficiente.
- `401 Unauthorized`: autenticação ausente ou inválida.
- `404 Not Found`: recurso não encontrado.
- `409 Conflict`: registro duplicado.
- `429 Too Many Requests`: limite de requisições excedido.
- `500 Internal Server Error`: falha interna inesperada.

## Testes automatizados

Executar todos os testes:

```bash
npx jest --runInBand
```

Gerar relatório de cobertura:

```bash
npx jest --coverage --runInBand
```

Na execução registrada durante o desenvolvimento, **74 testes em 20 suítes passaram**, com **100% de cobertura nos services incluídos na configuração do Jest**. Esse percentual não representa necessariamente controllers, repositories ou middlewares. Atualize esta informação se o relatório mudar.

Verificar a tipagem:

```bash
npx tsc --noEmit
```

## Antes de publicar

- [ ] Confirmar que o `.env` não está rastreado e que segredos antigos foram rotacionados, se necessário.
- [ ] Revisar a resposta de login para não expor hash de senha.
- [ ] Conferir variáveis reais no `.env.example`.
- [ ] Documentar o comando exato de migrations.
- [ ] Confirmar os endpoints e requisitos de autenticação nas rotas.
- [ ] Adicionar capturas sem dados sensíveis.
- [ ] Executar Jest e TypeScript sem falhas.

## Autor

Desenvolvido como projeto de portfólio backend.

WesleySAlmeida
https://github.com/WesleySAlmeida
