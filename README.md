# Open submissions in a new tab (submissionNewTab)

![Version](https://img.shields.io/badge/version-5.0.0.0-blue) ![OJS](https://img.shields.io/badge/OJS-3.5-green) ![OMP](https://img.shields.io/badge/OMP-3.5-green)

**⬇️ Install package:** [OJS / OMP 3.5](https://github.com/OJSBR/submissionNewTab/releases/download/5.0.0.0/submissionNewTab-5.0.0.0.tar.gz) — or browse all [Releases](../../releases).

Lets each submission of the dashboard lists be opened in a new browser tab, as the submission lists allowed up to OJS 3.4. It relies only on the address the dashboard of the [Public Knowledge Project](https://pkp.sfu.ca) itself uses to open a submission (the one in the emails of the core).

[Português](#português)

## Why

Up to 3.4 each submission of the lists was a link: editors opened several submissions at once, one per browser tab. In 3.5 the dashboard opens a submission in a side panel through the "View" button, which has no address, so only one submission can be open at a time.

## How it works

- On the dashboard pages (editorial dashboard and "My submissions"), each row gets real links to the address that opens its submission, `dashboard/<page>?workflowSubmissionId=<id>`. The dashboard opens that submission when the page loads.
- The submission ID becomes a link: a plain click keeps opening the side panel, as "View" does; Ctrl/Cmd click, middle click or "Open link in new tab" opens it in a new tab.
- An icon "Open in a new tab" is added next to "View".
- Ctrl/Cmd, Shift or middle click on "View" itself also opens the submission in a new tab.
- A submission not completed yet, without "View", links to the submission wizard, as its button "Complete submission" does.
- Who sees which submission is still decided by the core: the plugin only adds links to rows the core shows, and the address checks access as usual. The review assignments of a reviewer are left untouched (their rows carry the id of the review assignment).
- Nothing in the core is changed; the rows are rendered by the core and the links are added again whenever the list changes.

## Compatibility

| Plugin | OJS | OMP |
|---|---|---|
| 5.0.0.0 | 3.5.0-x | 3.5.0-x |

One package for OJS and OMP, which share the dashboard. Tested in OJS 3.5.0-7 and OMP 3.5.0-7.

## Installation

Upload the release package in Settings > Website > Plugins > Upload a new plugin, or extract it to `plugins/generic/submissionNewTab` and run `php lib/pkp/tools/installPluginVersion.php plugins/generic/submissionNewTab/version.xml`. Then enable "Open submissions in a new tab" in the journal or press.

## Tests

- `tests/`: unit tests for what the plugin relies on in the core of the running application (template of the dashboard pages, address that opens a submission, markup of the rows) and for the translations (38 locales, the same keys as `en`).
- `cypress/tests/functional/`: the links of a row and their address, opening the submission from that address and the side panel on a plain click on the ID.
- Tested by hand in OJS 3.5.0-7 and OMP 3.5.0-7: links and addresses on the dashboard, the submission opened from the address in a new tab, the side panel on a plain click, Ctrl and middle click on "View", no error in the browser console or the PHP log, at 1366 px and 375 px, and nothing added with the plugin disabled.

## Credits

Developed by [OJSBR](https://ojsbr.com). The address that opens a submission and the dashboard are part of OJS and OMP, by the [Public Knowledge Project](https://pkp.sfu.ca); the plugin restores the behaviour of the submission lists of OJS 3.4.

## AI use

Generative AI was used for testing and review.

## License

GNU GPL v3. See `docs/COPYING`.

---

## Português

# Abrir submissões em nova aba (submissionNewTab)

Permite abrir cada submissão das listas do painel numa nova aba do navegador, como as listas de submissões permitiam até o OJS 3.4. Usa apenas o endereço que o próprio painel do [Public Knowledge Project](https://pkp.sfu.ca) usa para abrir uma submissão (o mesmo dos e-mails do núcleo).

### Por quê

Até o 3.4 cada submissão das listas era um link: os editores abriam várias submissões de uma vez, uma por aba. No 3.5 o painel abre a submissão num painel lateral pelo botão "Visualizar", que não tem endereço, e só uma submissão fica aberta por vez.

### Como funciona

- Nas páginas do painel (painel editorial e "Minhas submissões"), cada linha ganha links de verdade para o endereço que abre a sua submissão, `dashboard/<página>?workflowSubmissionId=<id>`. O painel abre essa submissão ao carregar a página.
- O ID da submissão vira um link: o clique normal continua abrindo o painel lateral, como "Visualizar"; Ctrl/Cmd + clique, o botão do meio do mouse ou "Abrir link em nova aba" abrem numa nova aba.
- Um ícone "Abrir em nova aba" aparece ao lado de "Visualizar".
- Ctrl/Cmd, Shift ou o botão do meio do mouse no próprio "Visualizar" também abrem a submissão numa nova aba.
- Submissão ainda não concluída, sem "Visualizar", leva ao assistente de submissão, como o botão "Completar submissão".
- Quem vê cada submissão continua decidido pelo núcleo: o plugin só acrescenta links às linhas que o núcleo mostra, e o endereço confere o acesso normalmente. As avaliações do avaliador ficam como estão (as linhas trazem o id da avaliação).
- Nada do núcleo é alterado; as linhas são desenhadas pelo núcleo e os links são acrescentados de novo sempre que a lista muda.

### Compatibilidade

| Plugin | OJS | OMP |
|---|---|---|
| 5.0.0.0 | 3.5.0-x | 3.5.0-x |

Um pacote só para OJS e OMP, que usam o mesmo painel. Testado no OJS 3.5.0-7 e no OMP 3.5.0-7.

### Instalação

Pacote para instalar: [OJS e OMP 3.5](https://github.com/OJSBR/submissionNewTab/releases/download/5.0.0.0/submissionNewTab-5.0.0.0.tar.gz).

Envie o pacote da versão em Configurações > Website > Plugins > Enviar novo plugin, ou extraia em `plugins/generic/submissionNewTab` e rode `php lib/pkp/tools/installPluginVersion.php plugins/generic/submissionNewTab/version.xml`. Depois ative "Abrir submissões em nova aba" na revista ou na editora.

### Testes

- `tests/`: testes unitários do que o plugin usa do núcleo da aplicação em execução (template das páginas do painel, endereço que abre a submissão, marcação das linhas) e das traduções (38 idiomas, as mesmas chaves do `en`).
- `cypress/tests/functional/`: os links de uma linha e o endereço deles, a submissão aberta por esse endereço e o painel lateral no clique normal no ID.
- Testado à mão no OJS 3.5.0-7 e no OMP 3.5.0-7: links e endereços no painel, a submissão aberta pelo endereço numa nova aba, o painel lateral no clique normal, Ctrl e botão do meio em "Visualizar", nenhum erro no console do navegador nem no log do PHP, a 1366 px e 375 px, e nada acrescentado com o plugin desligado.

### Créditos

Desenvolvido pela [OJSBR](https://ojsbr.com). O endereço que abre a submissão e o painel fazem parte do OJS e do OMP, do [Public Knowledge Project](https://pkp.sfu.ca); o plugin devolve o comportamento das listas de submissões do OJS 3.4.

### Uso de IA

IA generativa para testes e revisão.

### Licença

GNU GPL v3. Veja `docs/COPYING`.
