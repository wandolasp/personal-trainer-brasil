# Personal Trainer Brasil

Diretório nacional de personal trainers com busca por cidade, bairro, objetivo e modalidade.

## Stack

- Next.js 16 com App Router
- React 19 e TypeScript
- SQLite com `better-sqlite3` no MVP local
- CSS responsivo sem dependência de UI externa
- GitHub como fonte oficial de versões

## Desenvolvimento

```bash
npm install
copy .env.example .env.local
npm run dev
```

Abra http://localhost:3000.

No PowerShell, use `Copy-Item .env.example .env.local` no lugar de `copy` se necessário.

## Variáveis de ambiente

```env
NEXT_PUBLIC_SITE_URL=http://localhost:3000
ADMIN_TOKEN=troque-este-token-local
TRUST_PROXY=false
```

O `ADMIN_TOKEN` é obrigatório para acessar `/admin`. Não publique `.env.local` nem compartilhe o token. O login tem rate limit local. Configure `TRUST_PROXY=true` apenas quando o deploy estiver atrás de um proxy que sobrescreve `X-Forwarded-For` com o IP real do cliente.

## Rotas principais

```text
/                                  Página inicial e busca
/cadastro/                         Cadastro de personal trainer
/admin/                            Painel de revisão protegido
/personal-trainer/sao-paulo-sp/    Página local inicial
/profissional/{slug}/              Perfil individual
/privacidade/                      Política de privacidade
/termos/                           Termos de uso
```

## API

```text
POST /api/cadastros                 Recebe cadastro de perfil em etapas
POST /api/contatos                  Recebe solicitação de contato de aluno
GET  /api/admin/contatos            Lista solicitações, exige sessão
GET  /api/health                    Health check do processo e banco
POST /api/admin/auth                Cria sessão administrativa
GET  /api/admin/cadastros           Lista cadastros, exige sessão
PATCH /api/admin/cadastros          Atualiza status, exige sessão
GET  /api/admin/cadastros/export    Exporta CSV, exige sessão
```

## Build de produção

```bash
npm run lint
npm run build
npm start
```

## Persistência local

O MVP cria `data/personal-trainer-brasil.sqlite` na primeira gravação. O banco não é versionado pelo Git. SQLite é adequado para validação local, mas deve ser migrado para PostgreSQL ou serviço gerenciado antes de um deploy com múltiplas instâncias.

## Estado do produto

A versão atual tem dados de demonstração nos perfis públicos e uma fila real de cadastros profissionais. Antes de publicar perfis reais, conectar o fluxo de aprovação ao diretório, implementar autenticação individual, validação documental de CREF, avaliações verificadas e revisão jurídica final da LGPD.
