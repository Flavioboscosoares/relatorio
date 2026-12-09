# Relatório de Atividades da 57ª Legislatura — DECOM (2023–2026)

Página web interativa em formato editorial (*scrollytelling*) do **Relatório de Atividades da 57ª Legislatura** do Departamento de Comissões (DECOM) da Câmara dos Deputados / Secretaria-Geral da Mesa.

## Como atualizar os dados

Todos os números dos gráficos e indicadores ficam centralizados no arquivo [`js/data.js`](js/data.js).
- Os valores oficiais de `tabelaProposicoes` e `tabelaEventos` (2023–2026, com 2026 apurado até 9/12) já estão consolidados e alimentam automaticamente os gráficos, o Efeito Tesoura e os indicadores derivados.
- No rodapé da página existe um alternador discreto entre **Modo Revisão** (sinaliza campos com `[Completar...]`) e **Modo Apresentação** (oculta avisos internos de rascunho durante apresentações).

## Como adicionar fotos

1. Coloque suas imagens na pasta [`imagens/`](imagens/) conforme a lista descrita em [`imagens/README.md`](imagens/README.md).
2. Abra [`js/data.js`](js/data.js) e preencha o campo `src` de cada imagem (por exemplo: `src: "imagens/diretor-flavio.jpg"`).
3. Também é possível clicar ou arrastar uma imagem diretamente para qualquer moldura na página no navegador para pré-visualizar o enquadramento antes de salvar os arquivos definitivos.

## Como publicar alterações na Vercel

O projeto está conectado ao repositório GitHub e à Vercel. Após editar fotos ou dados:

```bash
git add .
git commit -m "chore: atualiza fotos e dados do relatório"
git push
```

A Vercel publica a nova versão automaticamente no link de produção.
