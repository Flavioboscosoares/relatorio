/**
 * Fonte única de dados do Relatório de Atividades da 57ª Legislatura (DECOM / 2023–2026).
 *
 * COMO ATUALIZAR NÚMEROS PENDENTES:
 * - Nas tabelas "tabelaProposicoes" e "tabelaEventos", substitua `null` pelos valores de 2023, 2024 ou 2026.
 * - Os totais das linhas e os gráficos comparativos serão recalculados automaticamente.
 *
 * COMO ADICIONAR IMAGENS DEFINITIVAS:
 * - Salve os arquivos na pasta `imagens/` e preencha o campo `src` abaixo (ex.: src: "imagens/diretor-flavio.jpg").
 * - Enquanto `src` estiver vazio (""), a página exibe uma moldura editorial elegante com pré-visualização por arrastar-e-soltar.
 */
window.DECOM_DATA = {
  meta: {
    instituicao: "CÂMARA DOS DEPUTADOS",
    orgaoSuperior: "SECRETARIA-GERAL DA MESA",
    titulo: "Relatório de Atividades da 57ª Legislatura",
    departamento: "Departamento de Comissões (DECOM)",
    periodo: "2023–2026"
  },

  // Séries históricas dos Gráficos 1, 2 e 3 + séries derivadas (Seção 2)
  series: {
    comissoes: [
      { ano: 2015, valor: 23, nota: "Estrutura anterior com 23 colegiados" },
      { ano: 2016, valor: 25, nota: "Estabilidade mantida de 2016 a 2022" },
      { ano: 2018, valor: 25, nota: "25 comissões permanentes" },
      { ano: 2020, valor: 25, nota: "25 comissões permanentes" },
      { ano: 2022, valor: 25, nota: "Último ano com 25 colegiados" },
      { ano: 2023, valor: 30, nota: "Resolução nº 1/2023: +5 comissões (+20%)", destaque: true },
      { ano: 2026, valor: 30, nota: "30 permanentes (+ CMO e Parlasul = 32 secretarias)" }
    ],
    servidores: [
      { ano: 2019, valor: 247, nota: "Marco inicial da série histórica" },
      { ano: 2021, valor: 233, nota: "-14 servidores em relação a 2019" },
      { ano: 2023, valor: 223, nota: "Início da 57ª Legislatura (-24 vs. 2019)", destaque: true },
      { ano: 2024, valor: 216, nota: "Redução contínua mesmo com nomeações" },
      { ano: 2025, valor: 215, nota: "215 servidores efetivos lotados no DECOM" },
      { ano: 2026, valor: 206, nota: "-17 na legislatura (-8%) | -41 desde 2019 (-17%)", destaque: true }
    ],
    proposicoesAprovadas: [
      { ano: 2017, valor: 300, nota: "Base comparativa de 2017" },
      { ano: 2019, valor: 464, nota: "464 proposições aprovadas conclusivamente" },
      { ano: 2021, valor: 408, nota: "408 proposições aprovadas conclusivamente" },
      { ano: 2022, valor: 488, nota: "Último ano da 56ª Legislatura", destaque: true },
      { ano: 2025, valor: 670, nota: "Recorde histórico: +37% vs. 2022 e mais que o dobro de 2017", destaque: true }
    ],
    // Efeito Tesoura: evolução percentual relativa à base de cada série
    efeitoTesoura: {
      anos: [2017, 2019, 2021, 2022, 2023, 2024, 2025, 2026],
      series: [
        {
          id: "proposicoes",
          label: "Proposições aprovadas conclusivamente",
          baseLabel: "Base 2017 = 300",
          cor: "#34B374",
          corClara: "#1A6B43",
          pontos: [
            { ano: 2017, pct: 0, abs: 300, unidade: "proposições" },
            { ano: 2019, pct: 54.7, abs: 464, unidade: "proposições" },
            { ano: 2021, pct: 36.0, abs: 408, unidade: "proposições" },
            { ano: 2022, pct: 62.7, abs: 488, unidade: "proposições" },
            { ano: 2024, pct: 66.0, abs: 498, unidade: "proposições" },
            { ano: 2025, pct: 123.3, abs: 670, unidade: "proposições" }
          ]
        },
        {
          id: "comissoes",
          label: "Comissões permanentes",
          baseLabel: "Base 2016–2022 = 25",
          cor: "#6FD49E",
          corClara: "#2B8A5B",
          pontos: [
            { ano: 2017, pct: 0, abs: 25, unidade: "comissões" },
            { ano: 2019, pct: 0, abs: 25, unidade: "comissões" },
            { ano: 2021, pct: 0, abs: 25, unidade: "comissões" },
            { ano: 2022, pct: 0, abs: 25, unidade: "comissões" },
            { ano: 2023, pct: 20.0, abs: 30, unidade: "comissões" },
            { ano: 2025, pct: 20.0, abs: 30, unidade: "comissões" },
            { ano: 2026, pct: 20.0, abs: 30, unidade: "comissões" }
          ]
        },
        {
          id: "servidores",
          label: "Servidores efetivos do DECOM",
          baseLabel: "Base 2019 = 247",
          cor: "#EA7A52",
          corClara: "#C85A32",
          pontos: [
            { ano: 2019, pct: 0, abs: 247, unidade: "servidores" },
            { ano: 2021, pct: -5.7, abs: 233, unidade: "servidores" },
            { ano: 2023, pct: -9.7, abs: 223, unidade: "servidores" },
            { ano: 2024, pct: -12.6, abs: 216, unidade: "servidores" },
            { ano: 2025, pct: -13.0, abs: 215, unidade: "servidores" },
            { ano: 2026, pct: -16.6, abs: 206, unidade: "servidores" }
          ]
        }
      ]
    },
    // Indicadores derivados de pressão operacional e produtividade
    servidoresPorComissao: [
      { ano: 2019, valor: 9.88, servidores: 247, comissoes: 25 },
      { ano: 2021, valor: 9.32, servidores: 233, comissoes: 25 },
      { ano: 2023, valor: 7.43, servidores: 223, comissoes: 30 },
      { ano: 2024, valor: 7.20, servidores: 216, comissoes: 30 },
      { ano: 2025, valor: 7.17, servidores: 215, comissoes: 30 },
      { ano: 2026, valor: 6.87, servidores: 206, comissoes: 30 }
    ],
    proposicoesPorServidor: [
      { ano: 2019, valor: 1.88, proposicoes: 464, servidores: 247 },
      { ano: 2021, valor: 1.75, proposicoes: 408, servidores: 233 },
      { ano: 2024, valor: 2.31, proposicoes: 498, servidores: 216 },
      { ano: 2025, valor: 3.12, proposicoes: 670, servidores: 215 }
    ]
  },

  // Seção 3 — DECOM em Números
  kpis: [
    {
      valor: 670,
      sufixo: "",
      rotulo: "Projetos aprovados conclusivamente (2025)",
      destaque: "Maior marca da série histórica"
    },
    {
      valor: 71951,
      sufixo: "",
      rotulo: "Proposições recebidas nas comissões (2025)",
      destaque: "Volume anual de tramitação"
    },
    {
      valor: 3430,
      sufixo: " h",
      rotulo: "Horas totais em reuniões de comissão (2025)",
      destaque: "2.450 reuniões realizadas no ano"
    },
    {
      valor: 34,
      sufixo: "",
      rotulo: "Comissões atendidas pela Equipe de Apoio (2026)",
      destaque: "Dobro do alcance registrado em 2025"
    }
  ],

  tabelaProposicoes: [
    {
      indicador: "Pareceres a projetos e a PEC",
      curto: "Pareceres (PL / PEC)",
      v2023: null,
      v2024: 2980,
      v2025: 5536,
      v2026: null
    },
    {
      indicador: "Pareceres a outros tipos de proposições deliberados (MSC, PFC, REC, REP, SAP, SUG e TVR)",
      curto: "Pareceres (demais proposições)",
      v2023: null,
      v2024: null,
      v2025: 750,
      v2026: null
    },
    {
      indicador: "Projetos aprovados conclusivamente",
      curto: "Aprovados conclusivamente",
      v2023: null,
      v2024: 498,
      v2025: 670,
      v2026: null
    },
    {
      indicador: "Requerimentos deliberados",
      curto: "Req. deliberados",
      v2023: 5629,
      v2024: 2855,
      v2025: 5188,
      v2026: null
    },
    {
      indicador: "Requerimentos procedimentais",
      curto: "Req. procedimentais",
      v2023: 13921,
      v2024: 10980,
      v2025: 23979,
      v2026: null
    },
    {
      indicador: "Redações finais aprovadas",
      curto: "Redações finais",
      v2023: null,
      v2024: 483,
      v2025: 670,
      v2025Suffix: "*",
      v2026: null
    },
    {
      indicador: "Proposições recebidas",
      curto: "Proposições recebidas",
      v2023: null,
      v2024: null,
      v2025: 71951,
      v2026: null
    }
  ],

  tabelaEventos: [
    {
      indicador: "Reuniões totais realizadas",
      curto: "Reuniões totais",
      v2023: null,
      v2024: 1692,
      v2025: 2450,
      v2026: null
    },
    {
      indicador: "Reuniões deliberativas",
      curto: "Deliberativas",
      v2023: null,
      v2024: 752,
      v2025: 1093,
      v2026: null
    },
    {
      indicador: "Audiências públicas e outros eventos",
      curto: "Audiências e outros",
      v2023: null,
      v2024: 940,
      v2025: 1357,
      v2026: null
    },
    {
      indicador: "Horas totais em reuniões",
      curto: "Horas em reuniões",
      v2023: null,
      v2024: 2486,
      v2025: 3430,
      v2026: null
    },
    {
      indicador: "Convidados ouvidos em reuniões",
      curto: "Convidados ouvidos",
      v2023: null,
      v2024: null,
      v2025: 4610,
      v2026: null
    }
  ],

  equipeApoioResumo: [
    {
      indicador: "Comissões solicitantes*",
      curto: "Comissões atendidas",
      v2025: 17,
      v2026: 34,
      v2025Texto: "17",
      v2026Texto: "34"
    },
    {
      indicador: "Solicitações recebidas**",
      curto: "Solicitações recebidas",
      v2025: 55,
      v2026: 120,
      v2025Texto: "55",
      v2026Texto: "120"
    },
    {
      indicador: "Solicitações atendidas",
      curto: "Solicitações atendidas",
      v2025: 42,
      v2026: 94,
      v2025Texto: "42",
      v2026Texto: "94"
    },
    {
      indicador: "Horas totais de atendimento (incluindo atividades prévias à reunião)",
      curto: "Horas de atendimento",
      v2025: 103.77,
      v2026: 222.13,
      v2025Texto: "103h46min",
      v2026Texto: "222h08min"
    }
  ],

  equipeApoioTipos: [
    { tipo: "Reunião deliberativa", v2025: 36, v2026: 60 },
    { tipo: "Reunião de audiência pública", v2025: 3, v2026: 7 },
    { tipo: "Reunião de instalação e eleição", v2025: 2, v2026: 16 },
    { tipo: "Reunião de comparecimento de ministro", v2025: 1, v2026: 2 },
    { tipo: "Seminário e outros eventos", v2025: 0, v2026: 4 },
    { tipo: "Treinamentos pontuais", v2025: 0, v2026: 5 }
  ],

  coata: [
    { indicador: "Eventos apoiados", quantidade: 500 },
    { indicador: "Processos administrativos despachados", quantidade: 800 }
  ],

  // Seção 4 — 5 Eixos Estratégicos (textos 100% preservados)
  transicoesTech: [
    { legado: "Sileg", novo: "PLD", papel: "Processo Legislativo Digital" },
    { legado: "VotDecom", novo: "SEV-COM", papel: "Presença e Votação Nominal" },
    { legado: "GDR", novo: "SIPRO", papel: "Requerimentos Procedimentais e Destaques" }
  ],

  eixos: [
    {
      id: "eixo-a",
      codigo: "EIXO A",
      titulo: "Inovação em Sistemas e Tecnologia",
      resumo: "O eixo tecnológico concentrou o maior esforço de modernização da legislatura, com a substituição gradual de sistemas legados críticos (Sileg, GDR e VotDecom), ampliação da automação no suporte às reuniões e início da adoção de soluções de inteligência artificial voltadas à rotina legislativa.",
      fotoSlotId: "eixo-a-tecnologia",
      destaques: [
        {
          titulo: "Implantação do Processo Legislativo Digital (PLD)",
          acao: "Homologações etapa por etapa para entrada do PLD em produção, abrangendo Processado Legislativo, Processado Administrativo, Fluxo de Proposições, Gerenciador de Proposições e Fluxo de Reuniões/Sessões.",
          impacto: "Primeira fase focada na substituição tecnológica do Sileg, reduzindo significativamente os riscos de descontinuidade operacional e preparando a base para a modernização contínua do processo legislativo.",
          unidades: ["SGM", "DITEC"]
        },
        {
          titulo: "Controle de Presença e Votação (SEV-COM)",
          acao: "Substituição do sistema VotDecom pelo SEV-COM e evolução contínua da ferramenta, com novas funcionalidades como agendamento e abertura automática do registro de presenças, totens nos corredores do Anexo II e registro de \"plenário em espera\".",
          impacto: "Melhoria no controle de presença e nas votações nominais, com disponibilização imediata das informações nos painéis de plenário e no App Infoleg.",
          unidades: ["DITEC"]
        },
        {
          titulo: "Controle de Requerimentos Procedimentais e Destaques (SIPRO)",
          acao: "Substituição do sistema GDR pelo SIPRO e evolução contínua da ferramenta. No período inicial de funcionamento, instabilidades exigiram correções e atualizações em produção em momentos de alta demanda legislativa, demandando adaptação e flexibilidade das secretarias para assegurar o bom andamento dos trabalhos.",
          impacto: "Disponibilização imediata de requerimentos procedimentais de reunião (RPD) e melhor integração com o Infoleg Autenticador e com o sistema de votação (VotDecom, posteriormente substituído pelo SEV-COM).",
          unidades: ["SGM", "DITEC"]
        },
        {
          titulo: "Sistema de Indicações para Emendas Orçamentárias (SINEC)",
          acao: "Desenvolvimento de sistema dedicado à apresentação e ao acompanhamento de indicações para emendas orçamentárias de comissão.",
          impacto: "Adaptação segura da rotina de deliberação e acompanhamento de indicações às alterações promovidas na Resolução nº 1/2006-CN.",
          unidades: ["CONOF", "DITEC"]
        }
      ],
      demais: [
        {
          titulo: "Participação remota de deputadas gestantes",
          acao: "Adaptação dos sistemas de presença e votação e das configurações de videoconferência.",
          impacto: "Garantia da participação inteiramente remota às deputadas gestantes, conforme o Ato da Mesa nº 45/2023.",
          unidades: ["DITEC"]
        },
        {
          titulo: "Reestruturação dos Resultados de Reunião",
          acao: "Nova estrutura para inserção de resultados de reunião no Sileg, posteriormente importada para o PLD-Reuniões.",
          impacto: "Maior visibilidade on-line do andamento e das deliberações das reuniões deliberativas.",
          unidades: ["DITEC"]
        },
        {
          titulo: "Perfis individuais para videoconferências",
          acao: "Aquisição de contas individuais de Zoom específicas para cada comissão.",
          impacto: "Maior agilidade e segurança nas participações remotas em reuniões e audiências.",
          unidades: ["DITEC"]
        },
        {
          titulo: "Roteiro Eletrônico",
          acao: "Desenvolvimento e implementação do sistema Roteiro Eletrônico para apoio à condução das reuniões.",
          impacto: "Maior clareza e agilidade na disponibilização de falas e informações ao presidente do colegiado.",
          unidades: ["DITEC"]
        },
        {
          titulo: "Notificações para controle de pauta",
          acao: "Atualizações no Sileg, posteriormente importadas ao PLD, para alertar sobre alterações pós-pauta (novas apensações, redistribuições e pareceres incompletos).",
          impacto: "Redução de erros operacionais e maior segurança no controle das proposições pautadas.",
          unidades: ["DITEC"]
        },
        {
          titulo: "Movimentação de membros e indicação de candidatos",
          acao: "Criação de novo sistema de gestão de membros (SGM/DITEC), com recebimento de indicações diretamente das Lideranças.",
          impacto: "Agilidade e segurança na movimentação parlamentar, especialmente no período de instalação das comissões.",
          unidades: ["SGM", "DITEC", "Lideranças"]
        },
        {
          titulo: "Ampliação da integração do Infoleg Comunica",
          acao: "Ampliação de automações no Infoleg Comunica, com janelas automáticas em operações no Sileg e inclusão no PLD de solicitações de parlamentares.",
          impacto: "Melhoria na integração entre sistemas e maior eficácia na comunicação com os parlamentares.",
          unidades: ["DITEC"]
        },
        {
          titulo: "Melhorias no SIOP",
          acao: "[Completar descrição das melhorias implementadas no SIOP.]",
          impacto: "Aumento do uso das inscrições para a palavra diretamente pelo Infoleg.",
          unidades: ["DITEC"]
        },
        {
          titulo: "Desenvolvimento e institucionalização do SIGEC",
          acao: "Sistema desenvolvido por servidores do Departamento para consolidar e gerenciar a base de convidados das comissões. [Completar descrição.]",
          impacto: "[Completar impacto operacional no trabalho das comissões.]",
          unidades: ["DITEC"]
        },
        {
          titulo: "Aplicações com uso de Inteligência Artificial",
          acao: "Desenvolvimento inicial de soluções voltadas a pesquisa, gerenciamento de prompts e apoio a questões de ordem. [Completar detalhamento.]",
          impacto: "[Completar impacto operacional no trabalho das comissões.]",
          unidades: ["DITEC"]
        },
        {
          titulo: "Novo Console do Presidente",
          acao: "[Completar descrição da ação implementada.]",
          impacto: "[Completar impacto operacional no trabalho das comissões.]",
          unidades: ["DITEC"]
        }
      ]
    },
    {
      id: "eixo-b",
      codigo: "EIXO B",
      titulo: "Otimização de Processos e Normativos",
      resumo: "As ações deste eixo buscaram padronizar entendimentos técnico-legislativos, eliminar fluxos em papel ou por e-mail e elevar a segurança jurídica e a rastreabilidade documental nas secretarias de comissão.",
      fotoSlotId: "eixo-b-processos",
      destaques: [
        {
          titulo: "Padronização na Análise de Pareceres",
          acao: "Edição de Orientação Técnico-Legislativa, criação de tutoriais de análise e elaboração de pareceres e colaboração na 5ª edição do Manual de Redação de Documentos Legislativos.",
          impacto: "Maior uniformidade, qualidade redacional e segurança técnica na elaboração de pareceres de comissão.",
          unidades: ["CONLE", "SGM"]
        },
        {
          titulo: "Processado Administrativo Digital",
          acao: "Disponibilização do Processado Administrativo no PLD para registro e gestão de atas, atos do presidente, ofícios e expediente recebido pelas comissões.",
          impacto: "Organização, rastreabilidade e facilidade na guarda e no arquivamento de documentos administrativos dos colegiados.",
          unidades: ["CEDI", "DITEC"]
        }
      ],
      demais: [
        {
          titulo: "Assinaturas digitais no Infoleg",
          acao: "Implementação de assinaturas digitais via Infoleg Autenticador ou PLD e disponibilização de chancela eletrônica aos secretários.",
          impacto: "Agilidade na coleta de assinaturas dos presidentes e redução de trâmites físicos.",
          unidades: ["DITEC"]
        },
        {
          titulo: "Reclassificação dos subtipos de requerimentos",
          acao: "Redefinição da classificação em subtipos de requerimentos, saneamento de dados já registrados e acompanhamento dos novos lançamentos.",
          impacto: "Maior precisão estatística e qualidade nos registros de requerimentos das comissões.",
          unidades: ["CEDI"]
        },
        {
          titulo: "Requerimentos de moção",
          acao: "Edição de Orientação Técnico-Legislativa específica para o tratamento de requerimentos com pedidos de moção.",
          impacto: "Padronização do entendimento, das condições regimentais e da classificação desse tipo de requerimento.",
          unidades: ["Atuação interna (DECOM)"]
        },
        {
          titulo: "Comunicação digital com o TCU (Sistema Conecta)",
          acao: "Inclusão das comissões permanentes e da COTEM no sistema Conecta do Tribunal de Contas da União (TCU).",
          impacto: "Tramitação segura, rastreável e totalmente digital de documentos junto ao TCU, eliminando o uso de e-mails.",
          unidades: ["Atuação interna (DECOM)"]
        }
      ]
    },
    {
      id: "eixo-c",
      codigo: "EIXO C",
      titulo: "Comunicação, Transparência e Acessibilidade",
      resumo: "Voltado à relação com a sociedade e à clareza das informações públicas, este eixo consolidou avanços em acessibilidade em LIBRAS, prestação de contas anual dos colegiados, participação cidadã e padronização da comunicação institucional.",
      fotoSlotId: "eixo-c-libras",
      destaques: [
        {
          titulo: "Tradução em LIBRAS",
          acao: "Instalação de cabine própria e estrutura técnica dedicada para filmagem e transmissão de intérpretes de LIBRAS.",
          impacto: "Ampliação da acessibilidade e melhoria na disponibilização da tradução em LIBRAS nos painéis de plenário e nas transmissões oficiais.",
          unidades: ["CAVS", "DETEC", "DITEC"]
        },
        {
          titulo: "Portal para os Relatórios de Atividades",
          acao: "Criação de página única para os Relatórios de Atividades de Comissões Permanentes no Portal Transparência e Prestação de Contas, além da coleção \"Relatório das Comissões\" na Biblioteca Digital da Câmara dos Deputados.",
          impacto: "Acesso público simplificado e preservação institucional dos resultados anuais produzidos pelas comissões.",
          unidades: ["DIREX", "CEDI", "SGM"]
        }
      ],
      demais: [
        {
          titulo: "Legendas para transmissão",
          acao: "Padronização de títulos e legendas de divulgação e integração entre os sistemas legislativo, de áudio e vídeo e de transmissão.",
          impacto: "Maior clareza na identificação dos eventos na TV Câmara e nas transmissões pelo YouTube.",
          unidades: ["DIREX", "DETEC", "DITEC"]
        },
        {
          titulo: "Debate Interativo",
          acao: "Retomada da ferramenta Debate Interativo, agora integrada diretamente à página da reunião no Portal da Câmara.",
          impacto: "Ampliação e facilidade da participação popular nos debates das comissões.",
          unidades: ["DIREX", "DITEC"]
        },
        {
          titulo: "Gestão de pedidos de informação (LAI) e denúncias",
          acao: "Atualização do sistema de acompanhamento (Novo Prisma) das demandas de acesso à informação e denúncias recebidas dos cidadãos.",
          impacto: "Maior controle nas respostas à sociedade, com contabilização e transparência nos atendimentos realizados.",
          unidades: ["CEDI", "DITEC"]
        },
        {
          titulo: "Redes Sociais",
          acao: "Padronização de publicações em redes sociais conforme o novo direcionamento institucional da Casa apresentado pela DIREX.",
          impacto: "Uniformidade visual e reforço da identidade institucional nas divulgações das comissões.",
          unidades: ["DIREX"]
        },
        {
          titulo: "Registro de escusas em reuniões",
          acao: "Edição de Orientação Técnico-Legislativa sobre a forma e o tratamento de faltas e escusas em reuniões de comissão.",
          impacto: "Maior clareza para o público e para os parlamentares sobre os critérios de registro de presença.",
          unidades: ["DIREX"]
        }
      ]
    },
    {
      id: "eixo-d",
      codigo: "EIXO D",
      titulo: "Estrutura Física e Logística",
      resumo: "A ampliação do número de comissões permanentes exigiu intervenções imediatas de logística e espaço físico no Anexo II, combinadas à modernização dos plenários, dos corredores e da gestão de agendas.",
      fotoSlotIds: ["eixo-d-plenarios", "eixo-d-corredores"],
      destaques: [
        {
          titulo: "Infraestrutura para as Novas Comissões (Resolução nº 1/2023)",
          acao: "Redefinição de espaços físicos, realocação de equipes e redistribuição dos horários de uso dos plenários para acomodar as cinco novas comissões permanentes criadas no início da legislatura.",
          impacto: "Viabilização do funcionamento imediato dos novos colegiados sem interrupção das atividades das demais comissões.",
          unidades: ["DIRAD", "DETEC"]
        }
      ],
      demais: [
        {
          titulo: "Novo Sistema de Agendamento de Plenários",
          acao: "Implantação de novo sistema corporativo voltado ao gerenciamento das reservas de plenários.",
          impacto: "Melhor organização dos serviços de agenda e do suporte logístico às reuniões.",
          unidades: ["DITEC", "DIREX"]
        },
        {
          titulo: "Renovação nos plenários",
          acao: "Reforma de cadeiras e carpetes dos plenários e substituição das fechaduras por sistema mais moderno e seguro.",
          impacto: "Melhoria no conforto, na conservação e na segurança dos ambientes de reuniões e debates.",
          unidades: ["DETEC"]
        },
        {
          titulo: "Reforma dos corredores",
          acao: "Modernização da iluminação, das paredes e dos pisos dos corredores de acesso aos plenários.",
          impacto: "Qualificação estética e funcional dos espaços de circulação no Anexo II.",
          unidades: ["DETEC"]
        }
      ]
    },
    {
      id: "eixo-e",
      codigo: "EIXO E",
      titulo: "Gestão de Pessoas e Conhecimento",
      resumo: "Diante da retração do quadro efetivo, o DECOM priorizou a flexibilidade na alocação da força de trabalho, a capacitação contínua dos servidores e a estruturação do conhecimento técnico acumulado em bases digitais acessíveis e interativas.",
      fotoSlotId: "eixo-e-pessoas",
      destaques: [
        {
          titulo: "Equipe de Apoio às Comissões (Pool Matricial)",
          acao: "Estruturação de equipe de apoio composta por 5 servidores especializados, alocados sob demanda para apoiar reuniões críticas, ações institucionais e projetos prioritários do Departamento (detalhada nas Seções 2 e 3).",
          impacto: "Atendimento ágil a insuficiências momentâneas de pessoal nas secretarias, compartilhamento de boas práticas e suporte técnico-regimental em reuniões de maior complexidade.",
          unidades: ["Atuação interna (DECOM)"]
        },
        {
          titulo: "Reformulação do DecomNet e Integração com IA",
          acao: "Revisão integral de conteúdo e criação de nova comunidade exclusiva do DECOM (DecomNet), mais completa e acessível, com disponibilização do acervo em cadernos do NotebookLM e integração ao Ulysses (ver Seção 6).",
          impacto: "Aprimoramento da gestão do conhecimento corporativo e acesso rápido e interativo a normativos, rotinas e orientações do Departamento.",
          unidades: ["DITEC"]
        }
      ],
      demais: [
        {
          titulo: "Tratamento de informações sigilosas e LGPD",
          acao: "Atualização de rotinas operacionais e realização de treinamentos sobre manuseio de documentos sigilosos e Lei Geral de Proteção de Dados (LGPD).",
          impacto: "Mitigação de riscos jurídicos e operacionais no tratamento de dados pessoais sensíveis e informações sigilosas.",
          unidades: ["CEDI"]
        },
        {
          titulo: "Formação de profissionais de comissão",
          acao: "Criação de ação educacional interna estruturada para formar novos profissionais e reciclar servidores atuantes nas secretarias de comissão.",
          impacto: "Atualização técnica contínua, aceleração da curva de aprendizagem e formação de quadros qualificados.",
          unidades: ["CEFOR"]
        },
        {
          titulo: "Capacitações internas com instrutores do DECOM",
          acao: "Oferta de ações formativas conduzidas por instrutores internos sobre emendas à LOA e à LDO, relatórios legislativos e gerenciais, assessoramento legislativo, requerimentos procedimentais e operação do PLD.",
          impacto: "Disseminação prática do conhecimento especializado e nivelamento técnico entre as secretarias.",
          unidades: ["Atuação interna (DECOM)"]
        },
        {
          titulo: "Mapeamento de processos de trabalho",
          acao: "Mapeamento e publicação de oito processos de trabalho essenciais relacionados às reuniões de comissão e ao tratamento de proposições no Departamento.",
          impacto: "Padronização de rotinas e acesso facilitado a procedimentos críticos para as equipes das secretarias.",
          unidades: ["Atuação interna (DECOM)"]
        }
      ]
    }
  ],

  // Manifesto dos 14 espaços planejados para imagens
  imagens: {
    "capa-hero": {
      src: "",
      arquivoEsperado: "imagens/capa-hero.jpg",
      proporcao: "16/9",
      titulo: "Imagem de capa — Câmara dos Deputados / Plenários de Comissão",
      sugestao: "Foto panorâmica de plenário de comissão ou fachada/arquitetura do Anexo II.",
      legenda: "Departamento de Comissões — 57ª Legislatura (2023–2026)"
    },
    "diretor-flavio": {
      src: "",
      arquivoEsperado: "imagens/diretor-flavio.jpg",
      proporcao: "4/5",
      titulo: "Retrato — Flávio Bosco Soares",
      sugestao: "Retrato editorial do Diretor do Departamento de Comissões (proporção vertical 4:5).",
      legenda: "Flávio Bosco Soares — Diretor do Departamento de Comissões"
    },
    "contexto-comissoes": {
      src: "",
      arquivoEsperado: "imagens/contexto-comissoes.jpg",
      proporcao: "21/9",
      titulo: "Ambiente das Comissões em funcionamento",
      sugestao: "Registro amplo de reunião deliberativa ou trabalho das secretarias nos plenários.",
      legenda: "32 Secretarias Executivas em operação contínua ao longo da legislatura."
    },
    "eixo-a-tecnologia": {
      src: "",
      arquivoEsperado: "imagens/eixo-a-tecnologia.jpg",
      proporcao: "16/9",
      titulo: "Eixo A — Sistemas e Totens SEV-COM",
      sugestao: "Totens de registro de presença no Anexo II ou interface do PLD / SIPRO / SEV-COM.",
      legenda: "Modernização tecnológica: substituição de sistemas legados em produção."
    },
    "eixo-b-processos": {
      src: "",
      arquivoEsperado: "imagens/eixo-b-processos.jpg",
      proporcao: "16/9",
      titulo: "Eixo B — Otimização de Processos e Normativos",
      sugestao: "Equipe técnica em análise documental ou mesa de secretaria executiva.",
      legenda: "Padronização redacional, assinatura digital e tramitação eletrônica rastreável."
    },
    "eixo-c-libras": {
      src: "",
      arquivoEsperado: "imagens/eixo-c-libras.jpg",
      proporcao: "16/9",
      titulo: "Eixo C — Cabine de LIBRAS e Transmissão",
      sugestao: "Cabine dedicada de interpretação em LIBRAS ou painel de transmissão oficial.",
      legenda: "Acessibilidade ampliada nos painéis de plenário e transmissões da Câmara."
    },
    "eixo-d-plenarios": {
      src: "",
      arquivoEsperado: "imagens/eixo-d-plenarios.jpg",
      proporcao: "16/9",
      titulo: "Eixo D — Plenários Renovados",
      sugestao: "Plenário após reforma de cadeiras, carpetes e novo sistema de fechaduras.",
      legenda: "Plenários do Anexo II modernizados para conforto e segurança dos debates."
    },
    "eixo-d-corredores": {
      src: "",
      arquivoEsperado: "imagens/eixo-d-corredores.jpg",
      proporcao: "16/9",
      titulo: "Eixo D — Corredores do Anexo II",
      sugestao: "Corredores de acesso aos plenários após modernização de iluminação, pisos e paredes.",
      legenda: "Qualificação estética e funcional dos espaços de circulação no Anexo II."
    },
    "eixo-e-pessoas": {
      src: "",
      arquivoEsperado: "imagens/eixo-e-pessoas.jpg",
      proporcao: "16/9",
      titulo: "Eixo E — Capacitação e Equipe de Apoio",
      sugestao: "Treinamento conduzido por instrutores internos do DECOM ou equipe em atuação.",
      legenda: "Gestão do conhecimento, capacitações internas e atuação matricial."
    },
    "evento-p20": {
      src: "",
      arquivoEsperado: "imagens/evento-p20.jpg",
      proporcao: "4/3",
      titulo: "Encontro do P20",
      sugestao: "Registro da Cúpula de Presidentes dos Parlamentos do G20 (P20).",
      legenda: "Diplomacia parlamentar — Cúpula de Presidentes dos Parlamentos do G20."
    },
    "evento-brics": {
      src: "",
      arquivoEsperado: "imagens/evento-brics.jpg",
      proporcao: "4/3",
      titulo: "Encontro de Parlamentares do BRICS",
      sugestao: "Registro do Encontro de Parlamentares do BRICS na Câmara dos Deputados.",
      legenda: "Diplomacia parlamentar — Fórum de Parlamentares do BRICS."
    },
    "evento-camara-mirim": {
      src: "",
      arquivoEsperado: "imagens/evento-camara-mirim.jpg",
      proporcao: "4/3",
      titulo: "Câmara Mirim",
      sugestao: "Estudantes participantes das comissões e sessões do Câmara Mirim.",
      legenda: "Educação para a democracia — Câmara Mirim."
    },
    "evento-pjb": {
      src: "",
      arquivoEsperado: "imagens/evento-pjb.jpg",
      proporcao: "4/3",
      titulo: "Parlamento Jovem Brasileiro",
      sugestao: "Jovens parlamentares em atividade nas comissões temáticas do PJB.",
      legenda: "Educação para a democracia — Parlamento Jovem Brasileiro."
    },
    "evento-politeia": {
      src: "",
      arquivoEsperado: "imagens/evento-politeia.jpg",
      proporcao: "4/3",
      titulo: "Politéia",
      sugestao: "Simulação legislativa universitária do programa Politéia nos plenários.",
      legenda: "Educação para a democracia — Programa Politéia."
    }
  }
};
