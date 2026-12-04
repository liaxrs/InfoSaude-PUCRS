Sistema para cadastro de informações clínicas e compartilhamento seguro em emergências por QR Code.

- **Backend:** ASP.NET Core 8 (Web API) + Entity Framework Core + SQLite + JWT + BCrypt
- **Frontend:** React 18 + Vite + React Router + qrcode.react
- **Banco de dados:** SQLite (arquivo `infosaude.db` criado automaticamente; script em `database/schema.sql`)

## Como executar

Pré-requisitos: [.NET SDK 8](https://dotnet.microsoft.com/download) e [Node.js 18+](https://nodejs.org).

### 1. Backend
```bash
cd backend
dotnet run
```
API em `http://localhost:5080` — documentação Swagger em `http://localhost:5080/swagger`.
O banco é criado automaticamente na primeira execução.

> Antes de publicar, troque `Jwt:Key` em `appsettings.json` por uma chave secreta própria (32+ caracteres).

### 2. Frontend
```bash
cd frontend
npm install
npm run dev
```
Aplicação em `http://localhost:5173`. Se a API estiver em outro endereço, copie `.env.example` para `.env` e ajuste `VITE_API_URL`.

### Build de produção do frontend
```bash
npm run build   # gera a pasta dist/
```

## Endpoints

| Método | Rota | Auth | User Story |
|---|---|---|---|
| POST | `/api/auth/register` | – | US01, US05 |
| POST | `/api/auth/login` | – | US02 |
| GET | `/api/clinical` | JWT | US03 (consulta) |
| PUT | `/api/clinical` | JWT | US03, US04, US05 |
| POST | `/api/clinical/regenerar-qrcode` | JWT | US06 (invalida o QR anterior) |
| POST | `/api/public/{token}/acesso` | – (senha pública) | US08, US09 |
| DELETE | `/api/account` | JWT | US10 |

## User Stories × implementação

| US | Onde está |
|---|---|
| US01 Criar conta | `AuthController.Register` / página `Register.jsx` |
| US02 Login | `AuthController.Login` / `Login.jsx` |
| US03 Cadastrar informações clínicas | `ClinicalController.Save` / formulário em `Dashboard.jsx` |
| US04 Senha pública | campo `senhaPublica` (guardada com hash BCrypt) |
| US05 Validação de campos | DataAnnotations em `Dtos.cs` + `validators.js` |
| US06 Gerar QR Code | `Dashboard.jsx` (QR aponta para `/p/{token}`) |
| US07 Imprimir/salvar QR Code | botões *Imprimir* e *Salvar imagem* |
| US08 Visitante informa a senha pública | `PublicController.Access` / `PublicAccess.jsx` |
| US09 Visualizar dados clínicos | tela de resultado em `PublicAccess.jsx` |
| US10 Excluir cadastro | `AccountController.Delete` (confirma com senha; remove dados em cascata) |

## Segurança
- Senhas de conta e senha pública armazenadas com hash BCrypt.
- Autenticação por JWT; endpoints de dados clínicos exigem token.
- Acesso público: após 5 senhas erradas, o QR Code é bloqueado por 5 minutos.
- O token do QR Code pode ser regenerado (o QR antigo deixa de funcionar).

## Entrega da Fase 2 (branch)
```bash
git checkout -b fase2-entrega
git add .
git commit -m "Entrega Fase 2 - InfoSaúde"
git push -u origin fase2-entrega
```
Depois da entrega, não faça novos commits nessa branch.
