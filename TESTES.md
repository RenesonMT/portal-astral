# Validação v1.0.0
- node --check: pause.mjs, companion JS — PASS
- Chromium fixtures: login desktop, login mobile, world guard, pause desktop, pause mobile, disabled setting — PASS.
- Login fixture: 1/3/6/8/12 contas fictícias, título configurável, opções ocupadas excluídas, paginação, cor, avatar fallback, três satélites, movimento reduzido, seleção do formulário original, nenhuma submissão automática, envio fictício e botão voltar.
- Pausa fixture: Português/Inglês originais, SVG validado, velocidade configurável, visibilidade native, configuração desabilitada.
- Instalação e rollback do companion em cópia temporária de template original instalado localmente: PASS. Hash de origem revalidado; nenhum template original acompanha o pacote.
- Build testado das implementações de origem: Foundry v14.369. O pacote genérico não foi instalado no ambiente real para evitar alterar a campanha atual.