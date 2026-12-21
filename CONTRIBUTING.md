# Contribuindo

## Fluxo

1. Crie uma issue descrevendo o problema ou a entrega.
2. Trabalhe em uma branch curta a partir de `main`.
3. Rode `npm run lint` e `npm run build` antes de abrir o pull request.
4. Explique o que mudou, como foi testado e quais são os riscos.
5. Não inclua `.env.local`, banco SQLite, credenciais ou dados pessoais.

## Padrões

- TypeScript estrito.
- Textos públicos em português do Brasil.
- Dados de profissionais somente com origem, consentimento e status claros.
- Não publique perfis fictícios como reais.
- Mudanças de SEO devem incluir impacto de indexação e teste do sitemap.
- Alterações de moderação e privacidade precisam ser revisadas antes do deploy.

## Commits

Use mensagens curtas no formato Conventional Commits, por exemplo:

```text
feat: adicionar filtro por bairro
fix: impedir cadastro duplicado
chore: atualizar dependencias
```
