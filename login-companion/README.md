# Portal Astral — Editor Universal v1.1.0
Personalização visual do Foundry VTT, com editor de temas para **entrada** e **pausa**. O preset Portal Astral é um ponto de partida, não uma restrição de estilo. A versão anterior (v1.0.0) permanece disponível.

![Estado inicial: tema nativo](previews/editor-native.png)

![Preset astral escolhido explicitamente](previews/editor.png)



## Novidades v1.2.0 — transições e pausa em tela inteira

## Publicação por mundo, em um único clique

1. Abra o editor como Mestre e configure as abas Tela de entrada e Pausa.
2. Use **Publicar tema do mundo**: ambos os temas são validados antes da publicação. A entrada é gravada no JSON público do mundo atual; a pausa e as configurações são gravadas nos ajustes do mesmo mundo.
3. Outros mundos não são modificados. A aparência nativa continua sendo o padrão em mundos sem tema publicado e ativo.
4. A ponte de entrada é instalada uma vez, pois o Foundry carrega os módulos de mundo depois da entrada. O código de login agora fica em login-runtime.mjs, no próprio módulo: novos temas e futuras atualizações desse runtime não exigem patch por mundo.
5. Ao clicar no usuário, o módulo usa o formulário nativo para uma única tentativa com senha vazia. Se o servidor aceitar, entra diretamente; caso contrário, o campo de senha é revelado. Não há tentativa automática repetida, leitura de credenciais pelo tema nem alteração na autenticação do servidor. A entrada clássica permanece disponível.
6. Restaurar padrão nativo desabilita o tema da aba atual. Publique as duas abas para efetivar o retorno.
Em Configurações → Configurações de Jogo → Portal Astral, marque **Pausa em tela inteira** (desmarcada por padrão). A opção só vale para temas personalizados ativos; a pausa nativa permanece intacta. A animação é pré-carregada e sua área é exibida imediatamente ao pausar, sem o ícone nativo por trás. Um watchdog restaura a pausa original se o tema não carregar em 3,2 segundos.
O companion de login agora inclui preflight com watchdog de 5 segundos para evitar o flash da entrada nativa enquanto o tema é carregado. Em mundos sem tema ativo, ausente, inválido ou incompatível, o login volta ao nativo. Se já usa companion anterior, execute o rollback do instalador antigo antes de instalar o novo. Não empilhe patches personalizados. Os testes isolados de preflight e autenticação passaram; como o servidor de validação tem um patch próprio em um mundo com portal preexistente, a ponte foi instalada com preservação do portal preexistente, e o login foi validado em um mundo descartável.
## Manual integrado ao Foundry
Após ativar o módulo, abra **Compêndios → Portal Astral — Manual do Mestre → Portal Astral — Manual do Mestre**. O diário bloqueado contém nove páginas, incluindo instalação, editor, HTML/CSS/JS restrito, segurança, companion, reversão e compatibilidade. As imagens estão incluídas, sem acesso à internet. O compêndio é destinado ao Mestre. O motor visual permanece o da v1.1.0 e nenhum tema é ativado automaticamente. A abertura e a navegação do diário, as imagens e o código foram verificados no Foundry real 14.369 no mundo descartável Portal Astral Validacao.
## Instalação do módulo
Compatibilidade declarada: Foundry VTT geração **14, build 369**. A primeira revisão 1.1.0 foi validada em um mundo descartável real no Foundry 14.369: módulo reconhecido, editor abriu, edição HTML/CSS/JS restrito atualizou a prévia, salvamento funcionou, publicação de login retornou sucesso e pausa customizada apareceu. A revisão R2 foi validada em Electron no mesmo ambiente descartável: a pausa customizada ficou transparente, sem retângulo branco, e Restaurar padrão nativo desabilitou o tema, salvou e devolveu o ícone original do Foundry. A entrada real foi validada em um mundo descartável. Não afirmamos compatibilidade com 14.371 ou outros builds sem teste.

No instalador de módulos do Foundry, cole:

    https://github.com/RenesonMT/portal-astral/releases/latest/download/module.json

Habilite o módulo no mundo desejado e abra Configurações → Configurar ajustes → Portal Astral → **Editor universal de temas / Abrir editor**. O painel é restrito ao Game Master. **Instalação nova começa sempre com login e pausa nativos do Foundry.** Nada visual é alterado até o Mestre escolher explicitamente um preset ou criar um tema e habilitá-lo. Um mundo que tinha a opção legada v1.0 explicitamente salva como ativa mantém esse comportamento; nenhuma migração automática ativa o preset. A primeira escolha salva no editor tem prioridade sobre o legado.

### Como usar
1. Escolha **Tela de entrada** ou **Pausa**.
2. Dê um nome ao tema e habilite/desabilite sua personalização.
3. Alterne entre **HTML**, **CSS** e **JavaScript restrito**. A prévia fictícia é atualizada enquanto você edita.
4. Use **Adicionar imagem** para PNG/JPEG/WebP/GIF local (até 700 KB por imagem, oito imagens e 2,8 MB por tema). Copie o trecho <img data-media="imagem1"> mostrado pelo editor.
5. **Salvar no mundo** salva a configuração do mundo, usando permissões nativas de configurações. **Exportar JSON** baixa apenas o tema; **Importar JSON** valida o arquivo sem executá-lo; revise e salve se fizer sentido.
6. **Preset Portal Astral** carrega e habilita a composição astral apenas no editor; salve/publique somente quando quiser aplicar. **Restaurar padrão nativo** desativa a personalização, com prévia sinalizada; salve para pausa e publique para restaurar login real. A galáxia vetorial é um recurso próprio disponível por data-galaxy. Você também pode criar temas completamente diferentes dentro das restrições visuais.
7. Para a tela de entrada real, instale o companion uma vez (abaixo), então clique **Publicar tema do mundo** após editar entrada e pausa. Não é necessário executar o instalador por tema. Abra uma nova aba /join para conferir antes de encerrar uma sessão.

### HTML, CSS e JavaScript restrito
Exemplo HTML de tema de entrada:

    <main class="castelo">
      <h1 id="title">Salão de entrada</h1>
      <p id="intro">Escolha seu personagem.</p>
      <div data-users></div>
      <img data-media="imagem1">
    </main>

- data-users: o motor gera botões de usuários disponíveis, usando nomes/cores já públicos no seletor nativo. Se faltar, o motor adiciona um seletor visual.
- data-pause-label: na pausa, recebe a legenda nativa original.
- data-galaxy: exibe a galáxia vetorial própria do preset.
- data-media: chave de imagem local embutida. Não há URLs externas.
- São permitidas apenas tags de apresentação (main, div, section, header, títulos, textos, listas, button, img etc.). Scripts HTML, formularios, iframes externos, links navegáveis e eventos inline são descartados.

Exemplo CSS:

    body { margin:0; background:#101321; color:#e2f0ff; }
    .castelo { padding:48px; text-align:center; }
    h1 { color:var(--accent,#a7d6ff); }
    .users button { border-radius:50%; }

CSS pode usar animações, responsividade e classes. URLs, @import, @font-face, expression, behavior e recursos de rede são bloqueados; fontes do sistema e mídia local são permitidas.

**A aba JavaScript não executa JavaScript arbitrário.** É uma linguagem declarativa restrita, autorizada para interações visuais. Não há eval, window, document, fetch, loops, funções personalizadas, armazenamento, acesso à API Foundry ou chamadas de autenticação. Um comando por linha, com argumentos de texto JSON entre aspas duplas:

    // Ajustar o cabeçalho e a cor
    theme.text("#intro", "Bem-vindo ao castelo.");
    theme.class(".castelo", "glow");
    theme.setVar("--accent", "#a7d6ff");

Os seletores são simples (tag, .classe ou #id), os dados são limitados e interpretados somente no frame. CSS controla as animações. Os nomes gerados de usuários não são substituídos por comandos de texto. O host de login verifica a conta selecionada antes de exibir o formulário original.

### Segurança e permissões
A personalização fica em iframe sandbox com **allow-scripts apenas**, sem allow-same-origin, popups, navegação de topo ou forms. A política CSP bloqueia rede/conexões, objetos, subframes, workers e formulários. O único script é o bootstrap próprio, autorizado por nonce. HTML é reconstruído por uma allowlist de elementos/atributos; CSS é inserido exclusivamente no frame. O código do tema nunca é avaliado no documento principal. Não existe acesso de tema a senha, tokens, cookies, atores, fichas, armazenamento ou APIs do Foundry.

A ponte aceita somente mensagens da janela específica do iframe com origem opaca, tipo definido e token de usuário da lista validada. A tela nativa do Foundry permanece responsável por selecionar e autenticar o usuário, inclusive mensagens de erro. A senha fica fora do iframe, e nenhuma senha é lida pelo tema; selecionar um usuário inicia no máximo uma tentativa nativa com campo vazio, e o servidor decide se ela é aceita. Na pausa, o frame é puramente visual e não aceita seleção de contas.

**Apenas GM** pode abrir, importar, exportar, alterar, salvar ou publicar pelo editor. As funções também verificam game.user.isGM. Configurações de mundo usam a autorização do servidor Foundry; upload utiliza FilePicker oficial. Configure Files Upload/Upload de arquivos somente para GM: o servidor Foundry pode permitir upload direto a outras funções se o administrador concedeu essa permissão. Não é possível impor nova ACL de arquivo por meio de um módulo cliente. Não inclua dados secretos no tema de login: ele é um arquivo público intencionalmente acessível antes da autenticação.

## Companion de login (opcional, Windows)
O manifesto do módulo não instala o companion. A entrada é carregada antes dos módulos do mundo; por isso é necessário um patch inicial separado, restrito e reversível.

Baixe https://github.com/RenesonMT/portal-astral/releases/download/v1.2.0/portal-astral-login-companion.zip.

### Atualizando de v1.0.0
Não empilhe patches. Se instalou a versão 1.0.0 do companion, entre em sua pasta original e execute o rollback do instalador antigo, como administrador, fora da sessão. Depois instale o companion 1.1.0. Se você já usa um patch personalizado, não force o instalador: a verificação de build/hash o bloqueará.

### Instalação
1. Confirme o build 14.369 e faça backup dos dados do Foundry.
2. Extraia ZIP, abra PowerShell como administrador na pasta extraída, fora de sessão com jogadores.
3. Execute:

       .\Instalar-Login.ps1 -WorldId all

   all aplica somente quando existe configuração de tema válida e ativa publicada no mundo. Para restringir a um mundo, use -WorldId "meu-mundo". Opcionalmente -Title "Meu Título" fixa o título no companion; vazio usa o título nativo. Cores e animações agora são configuráveis no editor HTML/CSS/JS restrito.
4. Se instalado em outro local, passe -FoundryApp "D:\Foundry\resources\app".
5. Ative o módulo normal no mundo, abra editor GM, escolha Tela de entrada, revise as duas abas e **Publique o tema do mundo**. O arquivo público worlds/<id>/portal-astral-login.json será enviado via FilePicker e relido para confirmar seu conteúdo. A estrutura ou upload local da versão 14.369 foi conferida no código instalado; a primeira revisão retornou sucesso no FilePicker em um mundo descartável real no Foundry 14.369 e o JSON público de tema foi confirmado no disco. A leitura pelo companion pré-login real em sessão separada não foi comprovada; a tentativa de consulta teve timeout. Nenhum companion foi instalado sobre outra personalização ativa. Se houver erro de publicação, o editor permite exportar o JSON e o administrador pode colocar esse arquivo manualmente no caminho world indicado. Depois confira /join em sessão separada.
6. Não é preciso reinstalar para alterar temas; publique novamente. Se nenhum JSON válido existir, se estiver desabilitado ou se o frame falhar, permanece a entrada clássica.
7. Em caso de cache, atualize a aba. Não reinicie com jogadores conectados.

### Reversão
No diretório do companion, PowerShell administrador:

    .\Instalar-Login.ps1 -Rollback

O script verifica versão/hashes, restaura o template original de backup local e remove só seus arquivos. Ele se recusa a editar um template desconhecido. O pacote contém exclusivamente código próprio, sem template ou código original do núcleo Foundry. Atualizações de Foundry podem sobrescrever o patch; aguarde uma nova versão compatível e nunca force um hash desconhecido.
Para voltar ao tema nativo sem desinstalar, use Restaurar padrão nativo e publique o tema do mundo novamente. Para pausa, restaure o padrão nativo e salve. O botão também tem prioridade sobre a configuração legada v1.0. Para desativar tudo, desative o módulo (e faça rollback do companion se desejado).

## Testes e limites
Executar testes/Executar-Testes.ps1 no PowerShell com Chrome instalado. Fixtures fictícias: editor, importação/serialização/validação, publicação simulada, sandbox e mensagens falsificadas, GM-only, login nativo sem envio de credenciais pelo tema, pausa e fallback; desktop/mobile. Instalação e rollback passaram em cópia temporária, sem alteração real do Foundry.
A instalação, menu, edição, salvamento e publicação do módulo foram verificados no mundo descartável real; o JSON do tema de login foi confirmado no disco. A transparência corrigida foi verificada pixel a pixel em Chrome (fundo RGB 45,83,105 dentro e fora do frame) e confirmada no Electron sem retângulo branco. Restaurar padrão nativo e salvar devolveu o ícone de pausa original em Electron. O companion foi confirmado no mundo descartável, incluindo seleção e login direto sem senha. Não promete execução arbitrária de JS, mídia externa, plugins/DAWs nem acesso a dados do jogo.

## English
Version 1.1.0 introduces a GM-only universal visual editor for login/pause. HTML and CSS are limited to a sandboxed iframe; JavaScript is a declarative visual-command language only, not arbitrary code. Themes can be imported/exported as JSON and use vetted embedded images. The optional Windows pre-login companion is installed once and loads a public, validated, world-scoped theme; authenticating remains native. Tested in Chromium fixtures and a disposable Foundry 14.369 world for module/editor/save/publish, including confirmation of the published JSON file. Corrected transparency and restore-native pause behavior were also verified in Electron. The companion and pre-login fetch were verified in a disposable world, including passwordless native submission. Protected-account rejection was tested in fixtures. Fresh installs always use Foundry native appearance until GM explicitly chooses a theme. Restrict Foundry's FILES_UPLOAD permission to GM roles. Use the previous installer's rollback before upgrading the companion. Do not apply on unsupported builds.




### Carregamento visual
O tema prepara a estrutura, decodifica as imagens incorporadas e calcula o layout antes de sinalizar prontidão. Imagens corrompidas não liberam o quadro; o watchdog devolve o visual nativo. Teste adicional em Chromium com tempo real.
