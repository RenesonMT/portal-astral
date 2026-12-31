# Resultado de validação v1.1.0

Suíte Chromium revisão R2: 8 PASS (editor desktop/mobile, login desktop/mobile, acesso GM, pausa desktop/mobile, migração legado). A fixture utiliza apenas jogadores fictícios e senha de teste fictícia, em formulários locais; nenhum servidor de autenticação é chamado.
- JSON: versão/kind/campos/tamanho/media validados, importação por modelo, salvar simulado, publicação FilePicker simulada com caminho world e releitura.
- Sandbox: origem opaca (contentDocument inacessível), allow-scripts apenas, CSP sem rede/form/worker; HTML com script/iframe/links externos descartado; comandos fetch e loops rejeitados; SVG arbitrário e URL CSS rejeitados.
- Host: mensagens de fonte, origem e token falsos recusadas; seleção válida altera seletor nativo, form permanece fora do iframe, nenhuma submissão automática; botão nativo fictício testado; rollback visual.
- GM-only: menu restricted, abertura e funções exportadas de editor/publicação recusadas para não-GM.
- Pausa: frame sandbox sem pointer-events; texto nativo preservado; estado de pausa inalterado e fallback se desativar.
- Instalador/rollback: PASS em cópia temporária com template próprio do build instalado (não distribuído); este teste não modificou Foundry real.
- Visuais desktop: screenshot de prévia genérica inspecionado. Limites mobile verificados por fixtures.
- A API FilePicker.upload e regras de extensão/overwrite JSON foram inspecionadas no código local 14.369. O teste em mundo descartável real no Foundry 14.369 confirmou módulo reconhecido, editor aberto, HTML/CSS/JS restrito alterando prévia, salvar funcionando, resposta de publicação do login com sucesso e overlay de pausa customizada. O JSON público de tema publicado via FilePicker foi confirmado no disco. A leitura pré-login real não foi comprovada (timeout da consulta), e não instalamos o companion sobre outra personalização ativa. O Foundry ativo não foi alterado.

A pasta de release não contém dados reais da campanha ou template proprietário.
- R2: instalação nova sem tema/preset; seleção explícita do preset, restauração nativa e migração v1.0 explicitamente ativa, todos PASS. Corrigida transparência do iframe via color-scheme escuro coerente (documento e host), background transparente e allowtransparency. Captura Chromium confirmou RGB 45,83,105 dentro e fora do frame; captura visual R2 em Electron confirmou transparência real (sem retângulo branco). O botão Restaurar padrão nativo desmarcou o tema, salvou e a pausa retornou ao ícone original do Foundry. Nenhum dado do mundo real foi incluído na documentação.