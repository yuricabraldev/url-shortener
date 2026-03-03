# URL Shortener

Encurtador de URL serverless com geração de QR Code. Uma única URL encurtada, destino configurável via painel web.

## Arquitetura

```
Usuário final                Admin
     │                         │
     ▼                         ▼
 GET /r                  Painel S3
     │               (HTML/CSS/JS)
     ▼                         │
API Gateway (HTTP API)  ◄──────┘
     │
     ▼
 Lambda (Node.js 20)
     │
     ▼
DynamoDB (PAY_PER_REQUEST)
```

**Recursos AWS provisionados:**
| Recurso | Função |
|---|---|
| API Gateway HTTP API | Endpoint público da URL encurtada + API admin |
| Lambda (Node.js 20) | Handler: redirect e CRUD da URL de destino |
| DynamoDB | Armazena a URL de destino (um único item) |
| S3 (website) | Hospeda o painel de administração |

Todos os recursos são **pay-per-usage** — sem custo enquanto não há tráfego.

## Pré-requisitos

- [Node.js 20+](https://nodejs.org)
- [Terraform 1.5+](https://terraform.io)
- [AWS CLI configurado](https://docs.aws.amazon.com/cli/latest/userguide/configure-cliv2.html) (`aws configure`)

## Deploy

```bash
# 1. Build do Lambda e apply da infraestrutura
make deploy

# O comando imprimirá ao final:
#   URL encurtada : https://xxxxxx.execute-api.us-east-1.amazonaws.com/r
#   Painel admin  : http://url-shortener-frontend-xxxx.s3-website-us-east-1.amazonaws.com
#   API Key       : <chave gerada>
```

## Uso

### Painel de administração

1. Acesse a **URL do painel admin** (output: `admin_panel_url`)
2. Na tela de configuração inicial, informe:
   - **URL do API Gateway**: output `api_gateway_url`
   - **API Key**: `terraform output api_key` (na pasta `terraform/`)
3. Clique em **Salvar e conectar**

Após conectado, você pode:
- Ver e copiar a URL encurtada
- Escanear o QR Code da URL encurtada
- Ver e alterar a URL de destino

### URL encurtada

Compartilhe a URL encurtada (output `short_url`). Quem acessar será redirecionado (HTTP 302) para o destino configurado.

## Comandos

```bash
make build    # Compila o Lambda TypeScript → JS
make plan     # Visualiza mudanças antes de aplicar
make deploy   # Build + terraform apply
make destroy  # Remove toda a infraestrutura
make clean    # Remove artefatos de build
```

## Estrutura do projeto

```
url-shortener/
├── backend/
│   ├── src/index.ts       # Lambda handler (redirect + API admin)
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── index.html         # Painel de administração
│   ├── style.css
│   └── app.js
├── terraform/
│   ├── main.tf            # Provider + recursos compartilhados
│   ├── variables.tf
│   ├── outputs.tf
│   ├── dynamodb.tf
│   ├── lambda.tf          # IAM + Lambda
│   ├── api_gateway.tf     # HTTP API + rotas
│   └── s3.tf              # Frontend estático
└── Makefile
```

## API

| Método | Rota | Auth | Descrição |
|---|---|---|---|
| `GET` | `/r` | Pública | Redireciona para o destino |
| `GET` | `/api/url` | API Key | Retorna a URL de destino atual |
| `PUT` | `/api/url` | API Key | Atualiza a URL de destino |

**Header de autenticação:** `x-api-key: <sua-api-key>`

## Segurança

- A API Key é gerada automaticamente pelo Terraform (32 caracteres aleatórios)
- A validação é feita dentro do Lambda (sem custo adicional do API Gateway)
- O painel admin é público no S3, mas requer a API Key para fazer qualquer alteração
- Mantenha o estado do Terraform (`terraform.tfstate`) em local seguro ou use um backend remoto (S3 + DynamoDB)
