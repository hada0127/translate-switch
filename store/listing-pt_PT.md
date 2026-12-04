# Translate Switch - Interruptor de tradução — página na Chrome Web Store (português europeu)

## Summary (≤132 chars)
Traduz só o idioma escolhido com o tradutor no dispositivo do Chrome. ⌘K / Ctrl+K ativa e desativa; passe o rato e veja o original.

## Description
O Translate Switch substitui apenas as frases em língua estrangeira de uma página pela sua língua e deixa tudo o resto intacto. Não recarrega nem volta a desenhar a página; pode utilizar o tradutor integrado do Chrome no dispositivo ou um motor CLI Claude ou Codex opcional.

Prima ⌘K (Mac) / Ctrl+K (Windows) para ativar ou desativar a tradução da página que está a ler. Quando o interruptor já está na página, não precisa de clicar no ícone da barra de ferramentas.

Funcionalidades
- O atalho ⌘K (Mac) / Ctrl+K (Windows) ativa e desativa a tradução de imediato; funciona com qualquer esquema de teclado.
- (motor integrado) Tradução no dispositivo (Translator API integrada do Chrome). Nenhum conteúdo da página é enviado para servidores.
- Com o motor CLI Claude ou Codex, o texto das páginas a traduzir é enviado à Anthropic ou à OpenAI através da CLI instalada neste computador, nos termos desse fornecedor. A conservação e a utilização seguem os termos e a política de privacidade do fornecedor.
- O texto traduzido é realçado com fundo claro e sublinhado pontilhado; passe o rato por cima para ver o original e o idioma detetado.
- Idioma de origem: deteção automática ou um idioma fixo. Destino: qualquer um dos 39 idiomas suportados pelo Chrome (por predefinição, o idioma do navegador).
- Ative por site ou permita todos os sites de uma só vez. A tradução automática ao abrir a página aplica-se apenas aos sites em que a configurou; num site novo, o interruptor é colocado e ativa a tradução com ⌘K / Ctrl+K ou com o interruptor.
- Botão do interruptor que pode ser movido e ocultado; cor de realce configurável.
- Interface disponível em 40 idiomas.

Primeira utilização (motor integrado)
1. Clique no ícone e transfira o modelo de tradução uma única vez em «Transferir modelo» (por par de idiomas; partilhado em todo o Chrome).
2. Clique em «Ativar» (ou prima ⌘K / Ctrl+K) para traduzir a página atual. Permita o acesso ao site se quiser que o interruptor seja colocado automaticamente na próxima visita.
3. Em cada site novo, o Chrome exige um clique dentro da página antes da primeira tradução; prima o interruptor quando mostrar «Clique para traduzir».

Configuração CLI opcional (Mac e Windows)
Instale a sua própria CLI Claude Code ou Codex, inicie sessão e selecione-a nas Opções. Autorize a permissão opcional nativeMessaging e transfira e execute o instalador do anfitrião apresentado. A extensão não distribui uma CLI nem exige uma chave de API. Voltar ao motor integrado remove a permissão. Para desinstalar o anfitrião, execute o instalador do Mac com --uninstall ou o do Windows com -Uninstall.
Verificado com Claude Code 2.1.336 e Codex CLI 0.172.0. Outras versões podem funcionar de forma diferente; volte a verificar o funcionamento e o isolamento após mudar de versão. Os registos do anfitrião contêm apenas hora, motor, código de saída e um tipo de erro fixo, sem a saída da CLI.

Permissões
- storage: guarda as suas definições.
- activeTab, scripting: coloca o interruptor no separador onde clicou no ícone.
- Acesso opcional a sites: apenas aos sites que permitir explicitamente, para que o interruptor possa ser colocado automaticamente da próxima vez.
- nativeMessaging opcional: pedida apenas ao selecionar um motor CLI, para comunicar com o anfitrião local instalado.

Requer o Chrome 138 ou posterior. A qualidade da tradução depende do motor selecionado.
