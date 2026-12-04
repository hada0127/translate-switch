# Translate Switch - Alternador de tradução — página na Chrome Web Store (português do Brasil)

## Summary (≤132 chars)
Traduz só o idioma escolhido com o tradutor no dispositivo do Chrome. ⌘K / Ctrl+K liga e desliga; passe o mouse para ver o original.

## Description
O Translate Switch substitui apenas as frases em idioma estrangeiro de uma página pelo seu idioma e deixa todo o resto intacto. Ele não recarrega nem redesenha a página; você pode usar o tradutor integrado do Chrome no dispositivo ou um mecanismo CLI Claude ou Codex opcional.

Pressione ⌘K (Mac) / Ctrl+K (Windows) para ativar ou desativar a tradução da página que você está lendo. Quando o alternador já está na página, não é preciso clicar no ícone da barra de ferramentas.

Recursos
- O atalho ⌘K (Mac) / Ctrl+K (Windows) liga e desliga a tradução na hora; funciona com qualquer layout de teclado.
- (mecanismo integrado) Tradução no dispositivo (Translator API integrada do Chrome). Nenhum conteúdo da página é enviado a servidores.
- Com o mecanismo CLI Claude ou Codex, o texto das páginas a traduzir é enviado à Anthropic ou à OpenAI pela CLI instalada neste computador, sob os termos desse provedor. A retenção e o uso seguem os termos e a política de privacidade do provedor.
- O texto traduzido aparece com fundo claro e sublinhado pontilhado; passe o mouse para ver o original e o idioma detectado.
- Idioma de origem: detecção automática ou um idioma fixo. Destino: qualquer um dos 39 idiomas compatíveis com o Chrome (o padrão é o idioma do navegador).
- Ative por site ou permita todos os sites de uma vez. A tradução automática ao abrir a página vale só para os sites em que você a configurou; em um site novo, o alternador aparece e você ativa a tradução com ⌘K / Ctrl+K ou pelo próprio alternador.
- Botão do alternador que pode ser movido e ocultado; cor de destaque configurável.
- Interface disponível em 40 idiomas.

Primeiro uso (mecanismo integrado)
1. Clique no ícone e baixe o modelo de tradução uma única vez em “Baixar modelo” (por par de idiomas; compartilhado em todo o Chrome).
2. Clique em “Ativar” (ou pressione ⌘K / Ctrl+K) para traduzir a página atual. Permita o acesso ao site se quiser que o alternador apareça automaticamente na próxima visita.
3. Em cada site novo, o Chrome exige um clique dentro da página antes da primeira tradução; pressione o alternador quando ele mostrar “Clique para traduzir”.

Configuração CLI opcional (Mac e Windows)
Instale sua própria CLI Claude Code ou Codex, faça login e selecione-a nas Opções. Permita a permissão opcional nativeMessaging e baixe e execute o instalador do host exibido ali. A extensão não distribui CLI nem exige chave de API. Voltar ao mecanismo integrado remove a permissão. Para desinstalar o host, execute o instalador do Mac com --uninstall ou o do Windows com -Uninstall.
Verificado com Claude Code 2.1.336 e Codex CLI 0.172.0. Outras versões podem se comportar de maneira diferente; verifique novamente o funcionamento e o isolamento após mudar de versão. Os logs do host registram apenas horário, mecanismo, código de saída e um tipo fixo de erro, sem a saída da CLI.

Permissões
- storage: salva suas configurações.
- activeTab, scripting: coloca o alternador na guia em que você clicou no ícone.
- Acesso opcional a sites: apenas aos sites que você permitir explicitamente, para que o alternador apareça automaticamente da próxima vez.
- nativeMessaging opcional: solicitada apenas ao selecionar um mecanismo CLI, para se comunicar com o host local instalado.

Requer o Chrome 138 ou mais recente. A qualidade da tradução depende do mecanismo selecionado.
