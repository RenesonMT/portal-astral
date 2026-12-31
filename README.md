# ✦ Portal Astral — Personalização Visual
Uma personalização visual para Foundry Virtual Tabletop, voltada a campanhas celestes. A galáxia espiral e as estrelas são vetoriais; não dependem de vídeo, bibliotecas externas ou tráfego de terceiros.

**Versão 1.0.0 | Foundry VTT 14, build 369.** As implementações de origem foram verificadas no Foundry 14.369, e o pacote genérico foi validado em fixtures de navegador. Não garantimos compatibilidade com builds posteriores sem teste. Em especial, o instalador de login verifica exatamente o build e o hash de origem conhecido. O módulo normal não modifica arquivos de núcleo.

![Prévia do login](previews/login.png)

![Prévia da pausa](previews/pausa.png)

## 1. Qual pacote instalar?

| Você quer… | Pacote |
| --- | --- |
| Galáxia girando quando o jogo pausa e legenda constelar | Módulo normal Portal Astral |
| Estrelas clicáveis na página de seleção de usuários | Companion de login opcional, separado |
| Os dois | Instale o módulo normal e siga o guia do companion |

O manifesto **não instala o companion de login automaticamente**. A tela de entrada do Foundry é carregada antes dos módulos do mundo, por isso esse componente requer instalação administrativa separada. A autenticação original permanece responsável por validar as contas e senhas.

## 2. Módulo normal de pausa

1. Abra o Foundry na tela de configuração.
2. Em **Módulos adicionais / Add-on Modules**, selecione **Instalar módulo / Install Module**.
3. Cole o URL do manifesto:
   
   https://github.com/RenesonMT/portal-astral/releases/latest/download/module.json

4. Instale e abra o mundo desejado.
5. Em Configurações → Gerenciar módulos, habilite **Portal Astral — Personalização Visual**. Recarregue o cliente quando solicitado.
6. Em Configurações → Configurar ajustes → Portal Astral, personalize as opções por mundo.

### Opções de pausa

- Pausa astral: habilitada ou desabilitada.
- Rotação: segundos por volta (5–120; padrão 18).
- Tonalidade: matiz em graus (-180 a +180; 0 = azul-prata).
- Tamanho máximo: 90–250 px (padrão 188); adapta-se à tela.
- Legenda constelar: ligada/desligada, preserva o texto e idioma nativos. Letras não suportadas mantêm a legenda normal.

A animação respeita a preferência do sistema por reduzir movimento. O mapa e a visibilidade da pausa continuam como no Foundry original. Para desativar, desligue o módulo no mundo e recarregue. Não é necessário alterar fichas ou dados de campanha.

### Instalação manual alternativa

Baixe **portal-astral.zip**, descompacte e copie a pasta dos arquivos (com module.json na raiz) para **Data/modules/portal-astral** da sua pasta de dados do Foundry. Reinicie o Foundry somente se necessário, quando não houver jogadores conectados, e habilite o módulo no mundo.

## 3. Companion de login (opcional, Windows)

Baixe separadamente: https://github.com/RenesonMT/portal-astral/releases/download/v1.0.0/portal-astral-login-companion.zip

A interface apresenta as opções habilitadas no seletor de usuário original. As estrelas recebem o nome, cor e, se publicamente disponível no mesmo servidor, avatar; caso contrário usam inicial estilizada. As estrelas orbitam um núcleo gravitacional, com pequenos satélites. A seleção abre o **próprio formulário nativo** integrado visualmente, sem ler, copiar, armazenar ou enviar senhas automaticamente. É possível retornar à entrada clássica.

**Antes de instalar**

- Confirme que o Foundry é 14.369 e que seu template de login não foi modificado.
- Faça isso fora de uma sessão; mantenha backup dos seus dados por boas práticas.
- Identifique o ID do mundo na pasta de dados: Data/worlds/<identificador>. Não é o título exibido.
- O instalador é PowerShell para Windows; não requer instalar dependências. Não há instalador macOS/Linux nesta versão.
- Extraia o ZIP completo para uma pasta sua. Leia o script; abra PowerShell como administrador e navegue até a pasta extraída.
- Nunca forneça senha, token, nome de jogador ou credencial ao instalador.

Exemplo (troque "meu-mundo" pelo ID real; o título é opcional):

    .\Instalar-Login.ps1 -WorldId "meu-mundo" -Title "Portal de Aventuras" -AccentColor "#b6d9ff" -OrbitSeconds 176

Para instalação em outro local, passe -FoundryApp com a pasta resources/app:

    .\Instalar-Login.ps1 -FoundryApp "D:\Aplicativos\Foundry\resources\app" -WorldId "meu-mundo"

Parâmetros:

- WorldId (obrigatório): limita o portal a **um mundo**; demais mundos conservam a tela normal.
- Title (opcional): título visual; se vazio, usa título nativo do mundo.
- AccentColor: hexadecimal #RRGGBB do título.
- OrbitSeconds: tempo para órbita completa (30–600).
- FoundryApp: pasta resources/app; padrão Program Files.
- Rollback: restaura cópia original e retira os dois arquivos do companion.

O ID e título são dados de apresentação, visíveis na página de entrada. Não inclua nada sigiloso. Para alterar a configuração, faça rollback e instale novamente com os novos argumentos. A proteção por hash evita sobrescrever outro patch.

O script valida build, hash do template original, copia apenas dois arquivos próprios (JS e configuração), cria backup local e registra hashes. Não distribui o template original do Foundry. Não inicia/reinicia nada. Abra uma sessão de navegador separada para verificar a página /join. Se houver cache, feche e reabra somente a aba; reiniciar o servidor deve ser agendado sem jogadores.

### Desinstalação e reversão

No mesmo PowerShell como administrador:

    .\Instalar-Login.ps1 -Rollback

Use -FoundryApp se instalou em outro local. O script só restaura quando verifica que os arquivos reconhecidos ainda são os mesmos. Se o Foundry foi atualizado ou outro patch foi aplicado, ele recusa a alteração: não force. O backup local é preservado dentro da pasta app/portal-astral-local-backup.

## 4. Troubleshooting

- **O módulo de pausa não aparece:** confirme que module.json está diretamente em Data/modules/portal-astral; reveja versão, lista de módulos e recarregue.
- **O texto aparece normal:** a legenda pode conter caracteres não suportados ou a medição do SVG ainda não passou; o texto original é o fallback proposital.
- **O login ainda é clássico:** confirme WorldId, versão 14.369, que o companion foi instalado no mesmo Foundry que está em execução e que sua aba foi atualizada. O companion funciona apenas em /join.
- **Meu template foi modificado:** não empilhe patches. O instalador recusa hashes desconhecidos. Faça rollback do outro patch ou preserve o login clássico.
- **Uma estrela está indisponível:** o Foundry bloqueia a opção nativa (por exemplo, conta já conectada). O portal respeita isso. Não tenta burlar a autenticação.
- **Não vejo avatar:** avatares só são exibidos se já disponíveis no mesmo servidor. A inicial é o fallback.
- **Credenciais e segurança:** o campo de senha, mensagens de erro e botão de entrada são do próprio Foundry. O companion não cria chamadas de autenticação. Não compartilhe credenciais com o projeto.
- **Atualização do Foundry:** pode substituir arquivos do núcleo e invalidar o companion. Não reinstale em build diferente; aguarde uma versão testada. O módulo normal também deve ser revisto após upgrades.

## 5. Desenvolvimento e testes

O código próprio está dividido em portal-astral/ (módulo) e login-companion/ (patch opcional); testes/ contém fixtures fictícias e script de teste. Nenhum template ou código do núcleo Foundry é distribuído. Não há arquivos de campanhas, usuários reais ou senhas.
Testes isolados Chromium: login desktop/mobile, guarda do mundo, 1/3/6/8/12 usuários, seleção e submissão do formulário fictício original, fallback clássico; pausa desktop/mobile, configuração por mundo, estado desativado, texto português/inglês original; instalação e rollback em cópia temporária.

Para repetir os testes isolados em Windows, execute testes/Executar-Testes.ps1 no PowerShell (não precisa de administrador, apenas Chrome ou Chromium instalado). O script usa uma pasta temporária e não modifica o Foundry real.

## English
Portal Astral is a Foundry VTT visual customization, specifically validated against generation 14 build 369. The standard module changes only the pause overlay and offers world-scoped visual settings. The optional Windows login companion is a separate administrative installation because the login view loads before world modules. It scopes itself to one configured world, keeps the native user selector, password field and submit handler, and supports rollback with verified local backups. Never run the companion on untested builds or stack it on other login patches. No credentials or proprietary Foundry source are included.