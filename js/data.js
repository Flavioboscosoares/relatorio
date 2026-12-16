/**
 * Fonte única de dados do Relatório de Atividades da 57ª Legislatura (DECOM / 2023–2026).
 *
 * COMO ATUALIZAR NÚMEROS E DADOS:
 * - Comissões e Servidores: edite `series.comissoes` e `series.servidores`.
 * - Proposições e Eventos (2023–2026, com 2026 apurado até 9/12): edite `tabelaProposicoes` e `tabelaEventos`.
 *   A linha "Projetos aprovados conclusivamente" alimenta automaticamente o Gráfico 3, o Efeito Tesoura e os indicadores derivados.
 * - Equipe de Apoio, COTEM e COATA: edite `equipeApoioResumo`, `equipeApoioTipos`, `cotem` e `coata`.
 * - Comissões Temporárias em Destaque: edite `comissoesTemporariasDestaque` (GT Reforma Tributária e CE PNE).
 * - Todos os gráficos, escalas, badges, totais das linhas, resumo consolidado (`volumeResumo`),
 *   séries derivadas (`efeitoTesoura`, `servidoresPorComissao`, `proposicoesPorServidor`) e `kpis`
 *   são recalculados automaticamente.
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
    periodo: "2023–2026",
    notaParcial2026: "Dados de 2026 apurados até 9/12/2026",
    notaParcial2026Curta: "até 9/12",
    secretariasExtras: 2 // CMO e Parlasul
  },

  // Séries históricas primárias (Gráficos 1, 2 e 3). As séries derivadas são calculadas automaticamente ao final deste arquivo.
  series: {
    comissoes: [
      { ano: 2015, valor: 23, nota: "Estrutura anterior com 23 colegiados" },
      { ano: 2016, valor: 25, nota: "Estabilidade mantida de 2016 a 2022" },
      { ano: 2018, valor: 25, nota: "25 comissões permanentes" },
      { ano: 2020, valor: 25, nota: "25 comissões permanentes" },
      { ano: 2022, valor: 25, nota: "Último ano com 25 colegiados" },
      { ano: 2023, valor: 30, destaque: true },
      { ano: 2026, valor: 30 }
    ],
    // Servidores efetivos (somente efetivos, sem CNEs; referência anual consolidada).
    // `valor`: Total DECOM (COPER + COATA + COTEM + Direção/Assessoria).
    // `comissoesPermanentes`: efetivos lotados diretamente nas secretarias das comissões permanentes
    //   (25 permanentes em 2019–2022; 30 permanentes em 2023–2026), excluindo COPER direta, CMO e Parlasul.
    servidores: [
      {
        ano: 2019,
        valor: 245,
        comissoesPermanentes: 166,
        detalhe: { coperDireta: 8, cmo: 10, parlasul: 6, coata: 12, cotem: 36, direcaoAssessoria: 7 },
        nota: "Marco inicial da série histórica"
      },
      {
        ano: 2021,
        valor: 233,
        comissoesPermanentes: 158,
        detalhe: { coperDireta: 6, cmo: 10, parlasul: 6, coata: 12, cotem: 36, direcaoAssessoria: 5 }
      },
      {
        ano: 2022,
        valor: 231,
        comissoesPermanentes: 150,
        detalhe: { coperDireta: 7, cmo: 10, parlasul: 6, coata: 14, cotem: 38, direcaoAssessoria: 6 }
      },
      {
        ano: 2023,
        valor: 223,
        comissoesPermanentes: 153,
        detalhe: { coperDireta: 5, cmo: 10, parlasul: 5, coata: 10, cotem: 32, direcaoAssessoria: 8 },
        destaque: true
      },
      {
        ano: 2024,
        valor: 215,
        comissoesPermanentes: 147,
        detalhe: { coperDireta: 12, cmo: 9, parlasul: 5, coata: 10, cotem: 24, direcaoAssessoria: 8 },
        nota: "Trajetória gradual de redução no quadro efetivo"
      },
      {
        ano: 2025,
        valor: 211,
        comissoesPermanentes: 146,
        detalhe: { coperDireta: 8, cmo: 9, parlasul: 4, coata: 9, cotem: 26, direcaoAssessoria: 9 }
      },
      {
        ano: 2026,
        valor: 207,
        comissoesPermanentes: 142,
        detalhe: { coperDireta: 6, cmo: 9, parlasul: 4, coata: 10, cotem: 25, direcaoAssessoria: 11 },
        destaque: true
      }
    ],
    // Histórico anterior à 57ª Legislatura (os anos 2023–2026 são sincronizados automaticamente de `tabelaProposicoes`)
    proposicoesAprovadas: [
      { ano: 2017, valor: 300, nota: "Base comparativa de 2017" },
      { ano: 2019, valor: 464 },
      { ano: 2021, valor: 408 },
      { ano: 2022, valor: 488, nota: "Último ano da 56ª Legislatura", destaque: true }
    ]
  },

  // Seção 3 — Volume oficial do trabalho legislativo nas comissões (2023–2026*, 2026 até 9/12)
  tabelaProposicoes: [
    {
      id: "pareceresDeliberados",
      indicador: "Pareceres a projetos, PEC e a outros tipos de proposições deliberados",
      curto: "Pareceres deliberados",
      v2023: 4923,
      v2024: 5374,
      v2025: 6286,
      v2026: 6923
    },
    {
      id: "aprovadosConclusivamente",
      indicador: "Projetos aprovados conclusivamente",
      curto: "Projetos aprovados conclusivamente",
      v2023: 577,
      v2024: 498,
      v2025: 670,
      v2026: 682
    },
    {
      id: "reqProcedimentais",
      indicador: "Requerimentos procedimentais",
      curto: "Requerimentos procedimentais",
      v2023: 13921,
      v2024: 10980,
      v2025: 23979,
      v2026: 12579
    }
  ],

  tabelaEventos: [
    {
      id: "reunioesTotais",
      indicador: "Reuniões totais realizadas",
      curto: "Reuniões totais",
      v2023: 2422,
      v2024: 1692,
      v2025: 2450,
      v2026: 1521
    },
    {
      id: "reunioesDeliberativas",
      indicador: "Reuniões deliberativas",
      curto: "Reuniões deliberativas",
      v2023: 1125,
      v2024: 752,
      v2025: 1093,
      v2026: 798
    },
    {
      id: "audienciasOutros",
      indicador: "Audiências públicas e outros eventos",
      curto: "Audiências e outros",
      v2023: 1297,
      v2024: 940,
      v2025: 1357,
      v2026: 723
    },
    {
      id: "horasReunioes",
      indicador: "Horas totais em reuniões",
      curto: "Horas em reuniões",
      v2023: 3290,
      v2024: 2368,
      v2025: 3430,
      v2026: 2129
    },
    {
      id: "convidadosOuvidos",
      indicador: "Convidados ouvidos em reuniões",
      curto: "Convidados ouvidos",
      v2023: 3090,
      v2024: 3321,
      v2025: 4610,
      v2026: 2434
    }
  ],

  equipeApoioResumo: [
    {
      id: "comissoesSolicitantes",
      indicador: "Comissões solicitantes*",
      curto: "Comissões atendidas",
      v2025: 17,
      v2026: 34
    },
    {
      id: "solicitacoesRecebidas",
      indicador: "Solicitações recebidas**",
      curto: "Solicitações recebidas",
      v2025: 55,
      v2026: 120
    },
    {
      id: "solicitacoesAtendidas",
      indicador: "Solicitações atendidas",
      curto: "Solicitações atendidas",
      v2025: 42,
      v2026: 94
    },
    {
      id: "horasAtendimento",
      indicador: "Horas totais de atendimento (incluindo atividades prévias à reunião)",
      curto: "Horas de atendimento",
      v2025: 103.77,
      v2026: 222.13,
      formato: "horas"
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

  equipeApoioComplementar: {
    ano: 2026,
    orientacoesTecnicas: 102,
    titulo: "Atuação técnica complementar (2026)",
    badge: "Tramitação • 2026",
    descricao: "Orientações e correções de inconsistências na tramitação de proposições realizadas pela Equipe de Apoio (tempo de atendimento não contabilizado na carga horária de eventos)."
  },

  coata: {
    kicker: "COATA",
    titulo: "Apoio técnico, administrativo e de plenários",
    subtitulo: "Atuação consolidada na 57ª Legislatura (2023–2026) no suporte aos plenários e na tramitação de processos administrativos.",
    processos: [
      {
        id: "processosDespachados",
        unidade: "Total geral",
        indicador: "Processos administrativos despachados",
        v2023: 1446,
        v2024: 903,
        v2025: 1126,
        v2026: 630
      }
    ],
    eventosPlenarios: [
      {
        id: "comissoes",
        demandante: "Comissões (reuniões deliberativas, audiências públicas e outros eventos)",
        curto: "Comissões",
        v2023: 2422,
        v2024: 1692,
        v2025: 2450,
        v2026: 1521,
        cor: "#45CC88"
      },
      {
        id: "outrosOrgaos",
        demandante: "Outros órgãos (lideranças, bancadas, gabinetes e unidades administrativas)",
        curto: "Outros órgãos",
        v2023: 1116,
        v2024: 866,
        v2025: 967,
        v2026: 758,
        cor: "#80D8AD"
      }
    ]
  },

  cotem: {
    kicker: "Comissões Temporárias",
    titulo: "Comissões Temporárias na 57ª Legislatura",
    subtitulo: "Total de colegiados temporários coordenados pela COTEM (2023–2026)",
    tipos: [
      { id: "especial", tipo: "Comissão Especial", curto: "Comissão Especial", quantidade: 28, cor: "#45CC88" },
      { id: "externa", tipo: "Comissão Externa", curto: "Comissão Externa", quantidade: 19, cor: "#6FD49E" },
      { id: "gt", tipo: "Grupo de Trabalho", curto: "Grupo de Trabalho", quantidade: 14, cor: "#258757" },
      { id: "cpi", tipo: "Comissão Parlamentar de Inquérito", curto: "CPI", quantidade: 4, cor: "#9AD2B6" }
    ]
  },

  comissoesTemporariasDestaque: {
    kicker: "Destaques",
    titulo: "Colegiados de alta complexidade e dedicação intensiva",
    introducao: "Algumas comissões apresentam características que extrapolam o padrão habitual de funcionamento, seja pelo volume de atividades, seja pela complexidade técnica e pela sensibilidade dos temas tratados. Esses colegiados costumam demandar um número maior de audiências e reuniões, além do processamento de grande quantidade de proposições, documentos e informações. Nesses casos, torna-se necessária a dedicação exclusiva ou prioritária de parte significativa da equipe, bem como acompanhamento sistemático e estrutura técnica compatível com o nível de responsabilidade institucional.",
    reformaTributaria: {
      id: "gt-reforma-tributaria",
      badge: "Grupo de Trabalho • 2024 • 49 dias",
      titulo: "Grupo de Trabalho sobre a Regulamentação da Reforma Tributária (PLP 68/2024)",
      descricao: "Um dos colegiados mais relevantes de 2024, o Grupo de Trabalho que analisou e debateu o Projeto de Lei Complementar (PLP) nº 68/2024 — regulamentação da Reforma Tributária — alcançou marcas expressivas em 49 dias de funcionamento.",
      destaqueHistorico: "Recorde histórico na Câmara: as três audiências públicas com o maior número de convidados presentes e registrados de forma estruturada na história da Câmara dos Deputados (43, 33 e 30 participantes).",
      fotoSlotId: "temp-reforma-tributaria",
      diasFuncionamento: 49,
      duracaoTotalMin: 13646,
      custoExpositores: 0,
      entidadesContribuicoesEscritas: 444,
      documentosEscritos: 939,
      atividades: [
        {
          id: "audiencias",
          categoria: "Audiências públicas",
          curto: "Audiências públicas",
          quantidadeLabel: "Audiências realizadas",
          quantidade: 22,
          participantesLabel: "Total de expositores presentes (entre representantes de entidades e especialistas)",
          participantes: 408,
          duracaoMin: 4636,
          cor: "#45CC88"
        },
        {
          id: "mesas",
          categoria: "Mesas de diálogo",
          curto: "Mesas de diálogo",
          quantidadeLabel: "Encontros realizados",
          quantidade: 231,
          participantesLabel: "Total de representantes recebidos",
          participantes: 936,
          duracaoMin: 5550,
          notaDuracao: "contabilizando os casos em que ocorreram mais de uma simultaneamente",
          cor: "#6FD49E"
        },
        {
          id: "imersao",
          categoria: "Reuniões de imersão para análise do texto",
          curto: "Reuniões de imersão",
          quantidadeLabel: "Reuniões de imersão realizadas",
          quantidade: 8,
          participantes: null,
          duracaoMin: 2357,
          cor: "#258757"
        },
        {
          id: "externos",
          categoria: "Eventos externos",
          curto: "Eventos externos",
          quantidadeLabel: "Eventos realizados",
          quantidade: 5,
          participantes: null,
          duracaoMin: 919,
          cor: "#9AD2B6"
        }
      ]
    },
    pne: {
      id: "ce-pne",
      badge: "Comissão Especial • 2025",
      titulo: "Comissão Especial — Plano Nacional de Educação (PL 2614/2024)",
      descricao: "A Comissão Especial que apreciou o Plano Nacional de Educação – PL 2614/2024 – constitui um exemplo desse cenário. Embora tenha sido instalada aproximadamente um mês após as comissões permanentes em 2025, registrou, durante alguns meses, o maior volume de horas de trabalho entre os colegiados da Casa. Ao longo de suas atividades, o colegiado desenvolveu uma agenda intensa, marcada pelo amplo debate com a sociedade e pela análise de um elevado volume de emendas parlamentares.",
      fotoSlotId: "temp-pne",
      duracaoReunioesMin: 16122,
      emendasPL: 3070,
      emendasSubstitutivo: 1380,
      expositoresOuvidos: 767,
      frentesTrabalho: [
        {
          id: "reunioesSociedade",
          label: "Reuniões técnicas com a sociedade civil",
          curto: "Reuniões com sociedade civil",
          quantidade: 67,
          cor: "#45CC88"
        },
        {
          id: "reunioesTecnicas",
          label: "Reuniões técnicas entre a presidente, o relator e a equipe técnica da comissão (Secretaria da Comissão e Consultoria Legislativa) para análise de emendas e elaboração do parecer do relator",
          curto: "Reuniões técnicas internas",
          quantidade: 34,
          cor: "#6FD49E"
        },
        {
          id: "seminariosEstaduais",
          label: "Seminários estaduais, realizados em todas as unidades da Federação",
          curto: "Seminários estaduais (27 UFs)",
          quantidade: 27,
          cor: "#258757"
        },
        {
          id: "reunioesComissao",
          label: "Reuniões da comissão, entre reuniões deliberativas e audiências públicas",
          curto: "Deliberativas e audiências",
          quantidade: 22,
          cor: "#9AD2B6"
        }
      ],
      agendaInternacional: [
        { id: "missaoInternacional", label: "Missão oficial internacional", quantidade: 1 },
        { id: "delegacaoEstrangeira", label: "Recepção de delegação oficial de parlamentares estrangeiros", quantidade: 1 }
      ]
    },
    cpis: {
      id: "cpis-destaque",
      badge: "CPIs • 2023 • Dedicação intensiva e sigilo legal",
      titulo: "Comissões Parlamentares de Inquérito (CPIs)",
      descricao: "O assessoramento às Comissões Parlamentares de Inquérito (CPIs) exigiu dedicação intensiva da equipe da COTEM, em razão do elevado volume e da sensibilidade das informações, bem como da necessidade de tratamento rigoroso de documentos protegidos por sigilo legal. Em 2023, quatro CPIs funcionaram concomitantemente, demandando estrutura técnica dedicada e controle seguro do acervo.",
      destaqueCaso: "Exemplo de escala operacional — CPI das Pirâmides Financeiras: análise de mais de 300 afastamentos de sigilo e recebimento de mais de 2.200 e-mails e quase 11 mil arquivos.",
      metricas: [
        { valor: "4", rotulo: "CPIs em funcionamento concomitante em 2023" },
        { valor: "+300", rotulo: "afastamentos de sigilo analisados (CPI das Pirâmides Financeiras)" },
        { valor: "+2.200", rotulo: "e-mails recebidos na CPI das Pirâmides Financeiras" },
        { valor: "~11 mil", rotulo: "arquivos recebidos e tratados sob sigilo legal" }
      ]
    }
  },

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
          acao: "Homologações etapa por etapa para entrada do PLD em produção, abrangendo Processado Legislativo, Processado Administrativo, Fluxo de Proposições, Gerenciador de Proposições e Gestão de Reuniões/Sessões.",
          impacto: "Primeira fase focada na substituição tecnológica do Sileg, reduzindo significativamente os riscos de descontinuidade operacional e preparando a base para a modernização contínua do processo legislativo. Melhorias na acessibilidade e na integração com outros sistemas.",
          unidades: ["SGM", "DITEC"]
        },
        {
          titulo: "Controle de Presença e Votação (SEV-COM)",
          acao: "Substituição do sistema VotDecom pelo SEV-COM e evolução contínua da ferramenta, com novas funcionalidades como totens nos corredores do Anexo II, registro de \"plenário em espera\" e possibilidade de eleição por aplicativo.",
          impacto: "Melhoria no controle de presença e nas votações nominais, com disponibilização imediata das informações nos painéis de plenário e no App Infoleg.",
          unidades: ["DITEC"]
        },
        {
          titulo: "Controle de Requerimentos Procedimentais e Destaques (SIPRO)",
          acao: "Substituição do sistema GDR pelo SIPRO e evolução contínua da ferramenta. Na fase inicial de implantação, ajustes e atualizações realizadas em paralelo a períodos de intensa atividade legislativa demandaram adaptação e articulação contínua das secretarias com a área técnica para assegurar a regularidade dos trabalhos.",
          impacto: "Melhorias na transparência, disponibilização imediata de requerimentos procedimentais e destaques de reunião (RPD e DTQ) e melhor integração com outros sistemas: Portal, App Infoleg, Infoleg Autenticador e sistema de votação (VotDecom, posteriormente substituído pelo SEV-COM).",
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
          impacto: "Maior visibilidade on-line do andamento e das deliberações das reuniões deliberativas. Maior uniformidade nos textos descritivos dos resultados.",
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
          acao: "Desenvolvimento de uma plataforma on-line que prepara as falas do presidente durante as reuniões das comissões. Integrada aos sistemas PLD, SIPRO e SIOP, a ferramenta importa automaticamente as pautas, insere os requerimentos procedimentais nos momentos adequados e incorpora os nomes dos deputados inscritos para discussão e encaminhamento de votação.",
          impacto: "Possibilitou significativa redução do prazo de elaboração dos roteiros, maior confiabilidade na inclusão dos requerimentos apresentados, possibilidade de realizar alterações de última hora nos textos do presidente com mais segurança e redução expressiva da quantidade e da circulação de documentos em papel. O resultado é mais eficiência, segurança e credibilidade na condução dos trabalhos legislativos.",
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
          acao: "Possibilidade de inscrição em reunião conjunta e inscrição automática do autor do requerimento ou do destaque.",
          impacto: "Aumento do uso das inscrições para a palavra diretamente pelo Infoleg.",
          unidades: ["DITEC"]
        },
        {
          titulo: "Desenvolvimento e institucionalização do SIGEC",
          acao: "Desenvolvido por servidores do Departamento, o sistema consolida e gerencia uma base única de convidados para os eventos das comissões, além de gerar relatórios gerenciais de apoio aos colegiados.",
          impacto: "Aumento na produtividade das equipes na organização dos eventos e na geração de relatórios gerenciais.",
          unidades: ["DITEC"]
        },
        {
          titulo: "Desenvolvimento de aplicações com uso de Inteligência Artificial",
          acao: "Criação de agente de inteligência artificial (Ulysses DECOM).",
          impacto: "Realização de pesquisas contextualizadas aos conteúdos disponíveis no DecomNet; gerenciamento institucional de prompts de uso do DECOM; e gestão de Banco de Questões de Ordem e incidentes em comissões (em fase de finalização da entrega).",
          unidades: ["DITEC"]
        },
        {
          titulo: "Modernização do Ambiente Seguro de CPI",
          acao: "A modernização proporcionou a automação de rotinas operacionais, como backups do ambiente e transferência do acervo para o CEDI.",
          impacto: "O novo ambiente reduz a necessidade de intervenção manual e traz maior segurança e agilidade na guarda das informações sigilosas das CPIs.",
          unidades: ["DITEC"]
        }
      ]
    },
    {
      id: "eixo-b",
      codigo: "EIXO B",
      titulo: "Otimização de Processos e Normativos",
      resumo: "As ações deste eixo buscaram padronizar entendimentos técnico-legislativos, eliminar fluxos em papel e elevar a segurança jurídica e a rastreabilidade documental nas secretarias de comissão.",
      fotoSlotId: "eixo-b-processos",
      destaques: [
        {
          titulo: "Padronização na Análise de Pareceres",
          acao: "Edição de Orientação Técnico-Legislativa, criação de tutoriais de análise e elaboração de pareceres e colaboração na 5ª edição do Manual de Redação de Documentos Legislativos.",
          impacto: "Uniformidade de procedimentos, padronização técnica e consolidação de boas práticas na análise de pareceres.",
          unidades: ["CONLE", "SGM"]
        },
        {
          titulo: "Processado Administrativo Digital",
          acao: "Disponibilização do Processado Administrativo no PLD para registro e gestão de atas, atos do presidente, ofícios e expediente recebido pelas comissões. Inclusão dos autos das Comissões Parlamentares de Inquérito (CPIs) no PLD.",
          impacto: "Organização, disponibilidade, rastreabilidade e facilidade na guarda e no arquivamento de documentos administrativos dos colegiados.",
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
        }
      ]
    },
    {
      id: "eixo-c",
      codigo: "EIXO C",
      titulo: "Comunicação, Transparência e Acessibilidade",
      resumo: "Voltado à relação com a sociedade, à clareza das informações públicas e à comunicação digital com órgãos externos, este eixo consolidou avanços em acessibilidade em LIBRAS, prestação de contas anual dos colegiados, participação cidadã, padronização da comunicação institucional e tramitação eletrônica com o TCU e o Poder Executivo.",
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
        },
        {
          titulo: "Comunicação digital com TCU e com o Poder Executivo",
          acao: "Inclusão das comissões permanentes e da COTEM no sistema Conecta do TCU, bem como integração do eDoc com o SEI para remessa e recebimento de documentos com o Poder Executivo, via protocolo de comunicação federal — PEN (Processo Eletrônico Nacional).",
          impacto: "Tramitação segura, rastreável e totalmente digital de documentos com órgãos externos, eliminando o uso de e-mails.",
          unidades: ["DITEC", "DIREX"]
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
          acao: "Reforma das cadeiras e carpetes, substituição das fechaduras por sistema mais moderno e seguro e troca do video wall por monitores de 85 polegadas nos plenários.",
          impacto: "Melhoria no conforto, na visualização e na segurança do ambiente de reuniões e debates.",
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
          acao: "Estruturação de equipe de apoio composta por 5 servidores especializados, alocados sob demanda para apoiar reuniões de maior complexidade, ações institucionais e projetos prioritários do Departamento (detalhada nas seções de Contexto e DECOM em Números).",
          impacto: "Atendimento ágil a insuficiências momentâneas de pessoal nas secretarias, compartilhamento de boas práticas e suporte técnico-regimental em reuniões de maior complexidade.",
          unidades: ["Atuação interna (DECOM)"]
        },
        {
          titulo: "Reformulação do DecomNet e Integração com IA",
          acao: "Revisão integral de conteúdo e criação de nova comunidade exclusiva do DECOM (DecomNet), mais completa e acessível, com disponibilização do acervo em cadernos do NotebookLM e integração ao Ulysses (ver Desafios para a próxima legislatura).",
          impacto: "Melhor gestão do conhecimento e acesso facilitado a normativos, rotinas e orientações do DECOM com ferramentas interativas.",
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
          acao: "Criação de ação educacional interna estruturada para capacitar novos profissionais e atualizar servidores atuantes nas secretarias de comissão.",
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

  // Manifesto dos 12 espaços planejados para fotografias (a capa já conta com arte do Congresso Nacional)
  imagens: {
    "contexto-comissoes": {
      src: "imagens/contexto-comissoes.jpg",
      arquivoEsperado: "imagens/contexto-comissoes.jpg",
      proporcao: "21/9",
      titulo: "Ambiente das Comissões em funcionamento",
      sugestao: "Registro amplo de reunião deliberativa ou trabalho das secretarias nos plenários.",
      legenda: "32 Secretarias Executivas em operação contínua ao longo da legislatura."
    },
    "eixo-a-tecnologia": {
      src: "imagens/eixo-a-tecnologia.jpg",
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
      src: "imagens/eixo-d-plenarios.jpg",
      arquivoEsperado: "imagens/eixo-d-plenarios.jpg",
      proporcao: "16/9",
      titulo: "Eixo D — Plenários Renovados",
      sugestao: "Plenário após reforma de cadeiras, carpetes, novo sistema de fechaduras e monitores de 85 polegadas.",
      legenda: "Plenários do Anexo II modernizados para conforto e segurança dos debates."
    },
    "eixo-d-corredores": {
      src: "imagens/eixo-d-corredores.jpg",
      arquivoEsperado: "imagens/eixo-d-corredores.jpg",
      proporcao: "16/9",
      titulo: "Eixo D — Corredores do Anexo II",
      sugestao: "Corredores de acesso aos plenários após modernização de iluminação, pisos e paredes.",
      legenda: "Qualificação estética e funcional dos espaços de circulação no Anexo II."
    },
    "eixo-e-pessoas": {
      src: "imagens/eixo-e-pessoas.jpg",
      arquivoEsperado: "imagens/eixo-e-pessoas.jpg",
      proporcao: "16/9",
      titulo: "Eixo E — Capacitação e Equipe de Apoio",
      sugestao: "Treinamento conduzido por instrutores internos do DECOM ou equipe em atuação.",
      legenda: "Gestão do conhecimento, capacitações internas e atuação matricial."
    },
    "evento-p20": {
      src: "imagens/evento-p20.jpg",
      arquivoEsperado: "imagens/evento-p20.jpg",
      proporcao: "4/3",
      titulo: "P20 — Cúpula de Presidentes dos Parlamentos do G20",
      sugestao: "Registro da Cúpula de Presidentes dos Parlamentos do G20 (P20).",
      legenda: "Diplomacia parlamentar — Cúpula de Presidentes dos Parlamentos do G20."
    },
    "evento-brics": {
      src: "imagens/evento-brics.jpg",
      arquivoEsperado: "imagens/evento-brics.jpg",
      proporcao: "4/3",
      titulo: "Fórum Parlamentar do BRICS",
      sugestao: "Registro do Fórum Parlamentar do BRICS na Câmara dos Deputados.",
      legenda: "Diplomacia parlamentar — Fórum Parlamentar do BRICS."
    },
    "evento-camara-mirim": {
      src: "imagens/evento-camara-mirim.jpg",
      arquivoEsperado: "imagens/evento-camara-mirim.jpg",
      proporcao: "4/3",
      titulo: "Câmara Mirim",
      sugestao: "Estudantes participantes das comissões e sessões do Câmara Mirim.",
      legenda: "Educação para a democracia — Câmara Mirim."
    },
    "evento-pjb": {
      src: "imagens/evento-pjb.jpg",
      arquivoEsperado: "imagens/evento-pjb.jpg",
      proporcao: "4/3",
      titulo: "Parlamento Jovem Brasileiro",
      sugestao: "Jovens parlamentares em atividade nas comissões temáticas do PJB.",
      legenda: "Educação para a democracia — Parlamento Jovem Brasileiro."
    },
    "evento-politeia": {
      src: "imagens/evento-politeia.jpg",
      arquivoEsperado: "imagens/evento-politeia.jpg",
      proporcao: "4/3",
      titulo: "Politeia",
      sugestao: "Simulação legislativa universitária do programa Politeia nos plenários.",
      legenda: "Educação para a democracia — Programa Politeia."
    },
    "temp-reforma-tributaria": {
      src: "imagens/temp-reforma-tributaria.jpg",
      arquivoEsperado: "imagens/temp-reforma-tributaria.jpg",
      proporcao: "16/9",
      titulo: "GT Regulamentação da Reforma Tributária (PLP 68/2024)",
      sugestao: "Registro de audiência pública ou mesa de diálogo do GT da Reforma Tributária.",
      legenda: "GT da Reforma Tributária (PLP 68/2024) — 227h26min de trabalhos em 49 dias."
    },
    "temp-pne": {
      src: "imagens/temp-pne.jpg",
      arquivoEsperado: "imagens/temp-pne.jpg",
      proporcao: "16/9",
      titulo: "Comissão Especial do PNE (PL 2614/2024)",
      sugestao: "Plenário em audiência pública ou seminário da Comissão Especial do PNE.",
      legenda: "Comissão Especial do Plano Nacional de Educação (PL 2614/2024) — 268h42min de reuniões."
    }
  }
};

/**
 * Recalcula automaticamente todas as séries derivadas, notas dinâmicas,
 * textos formatados e KPIs a partir dos dados primários em window.DECOM_DATA.
 */
(function () {
  const DATA = window.DECOM_DATA;
  const YEAR_KEYS = [
    { ano: 2023, key: "v2023" },
    { ano: 2024, key: "v2024" },
    { ano: 2025, key: "v2025" },
    { ano: 2026, key: "v2026" }
  ];

  // Preserva o histórico pré-2023 de proposições aprovadas para que chamadas repetidas sejam idempotentes
  const PROPOSICOES_HISTORICO_BASE = (DATA.series.proposicoesAprovadas || [])
    .filter((p) => p.ano < 2023)
    .map((p) => ({ ...p }));

  function fmtInt(n) {
    return Math.round(n).toLocaleString("pt-BR");
  }

  function fmtSigned(n) {
    return `${n > 0 ? "+" : ""}${n}`;
  }

  function formatHoursMin(val) {
    if (typeof val !== "number" || Number.isNaN(val)) return "—";
    const totalMinutes = Math.round(val * 60);
    const hours = Math.floor(totalMinutes / 60);
    const mins = totalMinutes % 60;
    return `${hours}h${String(mins).padStart(2, "0")}min`;
  }

  function formatMinutes(totalMinutes) {
    if (typeof totalMinutes !== "number" || Number.isNaN(totalMinutes)) return "—";
    const m = Math.max(0, Math.round(totalMinutes));
    const hours = Math.floor(m / 60);
    const mins = m % 60;
    return `${hours}h${String(mins).padStart(2, "0")}min`;
  }

  function getStepValue(series, ano) {
    if (!series || series.length === 0) return null;
    const sorted = [...series].sort((a, b) => a.ano - b.ano);
    let chosen = sorted[0].valor;
    for (const item of sorted) {
      if (item.ano <= ano) chosen = item.valor;
    }
    return chosen;
  }

  function findRowById(rows, id) {
    return (rows || []).find((r) => r.id === id) || null;
  }

  function enrichVolumeRows(rows) {
    (rows || []).forEach((row) => {
      let total = 0;
      let count = 0;
      let picoAno = null;
      let picoValor = -Infinity;
      YEAR_KEYS.forEach(({ ano, key }) => {
        const val = row[key];
        if (typeof val === "number" && !Number.isNaN(val)) {
          total += val;
          count += 1;
          if (val >= picoValor) {
            picoValor = val;
            picoAno = ano;
          }
        }
      });
      row.total = total;
      row.mediaAnual = count > 0 ? Math.round(total / count) : 0;
      row.picoAno = picoAno;
      row.picoValor = Number.isFinite(picoValor) ? picoValor : 0;
      row.pctPicoTotal = total > 0 ? Number(((row.picoValor / total) * 100).toFixed(1)) : 0;
    });
  }

  function formatYearTag(ano) {
    return ano === 2026 ? "2026*" : String(ano);
  }

  function recomputeDerived() {
    // 1. Ordenar e enriquecer notas dinâmicas das séries primárias
    DATA.series.comissoes.sort((a, b) => a.ano - b.ano);
    const comissoes = DATA.series.comissoes;
    const extras = DATA.meta.secretariasExtras || 0;
    comissoes.forEach((item, idx) => {
      if (idx === comissoes.length - 1) {
        item.nota = `${fmtInt(item.valor)} permanentes (+ CMO e Parlasul = ${fmtInt(item.valor + extras)} secretarias)`;
      } else if (item.ano === 2023 && idx > 0) {
        const prev = comissoes[idx - 1];
        const diff = item.valor - prev.valor;
        const pct = Math.round((diff / prev.valor) * 100);
        item.nota = `Resolução nº 1/2023: ${fmtSigned(diff)} comissões (${fmtSigned(pct)}%)`;
      } else if (!item.nota) {
        item.nota = `${fmtInt(item.valor)} comissões permanentes`;
      }
    });

    DATA.series.servidores.sort((a, b) => a.ano - b.ano);
    const servidores = DATA.series.servidores;
    const servFirst = servidores[0];
    const servLegStart = servidores.find((s) => s.ano === 2023) || servFirst;
    servidores.forEach((item, idx) => {
      if (idx === 0) {
        item.nota = item.nota || `Marco inicial da série histórica`;
        return;
      }
      const diffAll = item.valor - servFirst.valor;
      const pctAll = Math.round((diffAll / servFirst.valor) * 100);
      if (item.ano === 2023) {
        item.nota = `Início da 57ª Legislatura (${fmtSigned(diffAll)} vs. ${servFirst.ano})`;
      } else if (idx === servidores.length - 1) {
        const diffLeg = item.valor - servLegStart.valor;
        const pctLeg = Math.round((diffLeg / servLegStart.valor) * 100);
        item.nota = `${fmtSigned(diffLeg)} na legislatura (${fmtSigned(pctLeg)}%) | ${fmtSigned(diffAll)} desde ${servFirst.ano} (${fmtSigned(pctAll)}%)`;
      } else if (item.ano === 2021) {
        item.nota = `${fmtSigned(diffAll)} servidores em relação a ${servFirst.ano}`;
      } else if (item.ano === 2025) {
        item.nota = `${fmtInt(item.valor)} servidores efetivos lotados no DECOM`;
      } else if (!item.nota) {
        item.nota = `${fmtInt(item.valor)} servidores efetivos (${fmtSigned(pctAll)}% vs. ${servFirst.ano})`;
      }
    });

    // 2. Sincronizar proposicoesAprovadas (2023–2026) a partir de tabelaProposicoes
    const aprovRow = findRowById(DATA.tabelaProposicoes, "aprovadosConclusivamente");
    const mergedPropMap = new Map();
    PROPOSICOES_HISTORICO_BASE.forEach((p) => mergedPropMap.set(p.ano, { ...p }));
    if (aprovRow) {
      YEAR_KEYS.forEach(({ ano, key }) => {
        const val = aprovRow[key];
        if (typeof val === "number" && !Number.isNaN(val)) {
          mergedPropMap.set(ano, { ano, valor: val });
        }
      });
    }
    const propSeries = Array.from(mergedPropMap.values()).sort((a, b) => a.ano - b.ano);
    const propFirst = propSeries[0];
    const propRef2022 = propSeries.find((p) => p.ano === 2022) || propSeries[Math.max(0, propSeries.length - 2)];
    const propMaxVal = Math.max(...propSeries.map((p) => p.valor));
    propSeries.forEach((item, idx) => {
      if (item.ano >= 2023) {
        item.destaque = item.valor === propMaxVal;
      }
      if (idx === 0) {
        item.nota = item.nota || `Base comparativa de ${item.ano}`;
      } else if (item.valor === propMaxVal && propRef2022 && item.ano > propRef2022.ano) {
        const pctRef = Math.round(((item.valor - propRef2022.valor) / propRef2022.valor) * 100);
        const mult = (item.valor / propFirst.valor).toFixed(1).replace(".", ",");
        item.nota = `Recorde histórico: ${fmtSigned(pctRef)}% vs. ${propRef2022.ano} (${mult}x o volume de ${propFirst.ano})`;
      } else if (!item.nota) {
        item.nota = `${fmtInt(item.valor)} proposições aprovadas conclusivamente`;
      }
    });
    DATA.series.proposicoesAprovadas = propSeries;

    // 3. Calcular Efeito Tesoura dinamicamente
    const baseAnoProp = propFirst ? propFirst.ano : 2017;
    const allYearsSet = new Set();
    propSeries.forEach((p) => allYearsSet.add(p.ano));
    servidores.forEach((s) => allYearsSet.add(s.ano));
    comissoes.filter((c) => c.ano >= baseAnoProp).forEach((c) => allYearsSet.add(c.ano));
    const anosTesoura = Array.from(allYearsSet).sort((a, b) => a - b);

    const basePropVal = propFirst ? propFirst.valor : 1;
    const baseComVal = getStepValue(comissoes, baseAnoProp) || 1;
    const baseServVal = servFirst ? servFirst.valor : 1;

    DATA.series.efeitoTesoura = {
      anos: anosTesoura,
      series: [
        {
          id: "proposicoes",
          label: "Proposições aprovadas conclusivamente",
          baseLabel: `Base ${baseAnoProp} = ${fmtInt(basePropVal)}`,
          cor: "#45CC88",
          corClara: "#218553",
          pontos: propSeries.map((p) => ({
            ano: p.ano,
            pct: Number((((p.valor - basePropVal) / basePropVal) * 100).toFixed(2)),
            abs: p.valor,
            unidade: "proposições"
          }))
        },
        {
          id: "comissoes",
          label: "Comissões permanentes",
          baseLabel: `Base ${baseAnoProp} = ${fmtInt(baseComVal)}`,
          cor: "#6FD49E",
          corClara: "#2B8A5B",
          pontos: anosTesoura.map((ano) => {
            const abs = getStepValue(comissoes, ano);
            return {
              ano,
              pct: Number((((abs - baseComVal) / baseComVal) * 100).toFixed(2)),
              abs,
              unidade: "comissões"
            };
          })
        },
        {
          id: "servidores",
          label: "Servidores efetivos do DECOM",
          baseLabel: `Base ${servFirst ? servFirst.ano : 2019} = ${fmtInt(baseServVal)}`,
          cor: "#EA7A52",
          corClara: "#C85A32",
          pontos: servidores.map((s) => ({
            ano: s.ano,
            pct: Number((((s.valor - baseServVal) / baseServVal) * 100).toFixed(2)),
            abs: s.valor,
            unidade: "servidores"
          }))
        }
      ]
    };

    // 4. Calcular indicadores derivados de pressão operacional e produtividade
    DATA.series.servidoresPorComissao = servidores.map((s) => {
      const com = getStepValue(comissoes, s.ano) || 1;
      const efetivosPerm = typeof s.comissoesPermanentes === "number" ? s.comissoesPermanentes : s.valor;
      return {
        ano: s.ano,
        valor: Number((efetivosPerm / com).toFixed(2)),
        valorExato: efetivosPerm / com,
        servidores: efetivosPerm,
        comissoes: com
      };
    });

    const servByYear = new Map(servidores.map((s) => [s.ano, s.valor]));
    DATA.series.proposicoesPorServidor = propSeries
      .filter((p) => servByYear.has(p.ano))
      .map((p) => {
        const serv = servByYear.get(p.ano);
        return {
          ano: p.ano,
          valor: Number((p.valor / serv).toFixed(2)),
          valorExato: p.valor / serv,
          proposicoes: p.valor,
          servidores: serv
        };
      });

    // 5. Formatar textos derivados de equipeApoioResumo
    (DATA.equipeApoioResumo || []).forEach((item) => {
      if (item.formato === "horas") {
        item.v2025Texto = formatHoursMin(item.v2025);
        item.v2026Texto = formatHoursMin(item.v2026);
      } else {
        item.v2025Texto = typeof item.v2025 === "number" ? fmtInt(item.v2025) : "—";
        item.v2026Texto = typeof item.v2026 === "number" ? fmtInt(item.v2026) : "—";
      }
    });

    // 6. Enriquecer métricas do Volume Legislativo, gerar DATA.volumeResumo e os 4 KPIs consolidados
    enrichVolumeRows(DATA.tabelaProposicoes);
    enrichVolumeRows(DATA.tabelaEventos);

    const pareceresRow = findRowById(DATA.tabelaProposicoes, "pareceresDeliberados");
    const reqProcRow = findRowById(DATA.tabelaProposicoes, "reqProcedimentais");
    const reunioesRow = findRowById(DATA.tabelaEventos, "reunioesTotais");
    const delibRow = findRowById(DATA.tabelaEventos, "reunioesDeliberativas");
    const audRow = findRowById(DATA.tabelaEventos, "audienciasOutros");
    const horasRow = findRowById(DATA.tabelaEventos, "horasReunioes");
    const convidadosRow = findRowById(DATA.tabelaEventos, "convidadosOuvidos");

    const parTotal = pareceresRow ? pareceresRow.total : 0;
    const par2023 = pareceresRow ? pareceresRow.v2023 : 0;
    const par2026 = pareceresRow ? pareceresRow.v2026 : 0;
    const parCres = par2023 > 0 ? Number((((par2026 - par2023) / par2023) * 100).toFixed(1)) : 0;

    const concTotal = aprovRow ? aprovRow.total : 0;
    const concPicoAno = aprovRow ? aprovRow.picoAno : 2026;
    const concPicoValor = aprovRow ? aprovRow.picoValor : 0;
    const concRef2022 = propRef2022 ? propRef2022.valor : 488;
    const concRef2017 = propFirst ? propFirst.valor : 300;
    const concPct2022 = concRef2022 > 0 ? Math.round(((concPicoValor - concRef2022) / concRef2022) * 100) : 0;
    const concPct2017 = concRef2017 > 0 ? Math.round(((concPicoValor - concRef2017) / concRef2017) * 100) : 0;

    const reunTotal = reunioesRow ? reunioesRow.total : 0;
    const delibTotal = delibRow ? delibRow.total : 0;
    const audTotal = audRow ? audRow.total : 0;
    const safeReunTotal = Math.max(reunTotal, 1);

    const horasTotal = horasRow ? horasRow.total : 0;
    const mediaPorReuniaoHoras = horasTotal / safeReunTotal;

    const mixAnual = YEAR_KEYS.map(({ ano, key }) => {
      const pareceres = pareceresRow ? pareceresRow[key] || 0 : 0;
      const conclusivos = aprovRow ? aprovRow[key] || 0 : 0;
      const reqProc = reqProcRow ? reqProcRow[key] || 0 : 0;
      const reunioes = reunioesRow ? reunioesRow[key] || 0 : 0;
      const deliberativas = delibRow ? delibRow[key] || 0 : 0;
      const audiencias = audRow ? audRow[key] || 0 : 0;
      const horas = horasRow ? horasRow[key] || 0 : 0;
      const convidados = convidadosRow ? convidadosRow[key] || 0 : 0;
      const safeReun = Math.max(reunioes, 1);
      return {
        ano,
        anoLabel: formatYearTag(ano),
        pareceres,
        conclusivos,
        reqProc,
        reunioes,
        deliberativas,
        audiencias,
        pctDeliberativas: Number(((deliberativas / safeReun) * 100).toFixed(1)),
        pctAudiencias: Number(((audiencias / safeReun) * 100).toFixed(1)),
        horas,
        mediaMinReuniaoTexto: formatHoursMin(horas / safeReun),
        convidados,
        pareceresPorDeliberativa: deliberativas > 0 ? Number((pareceres / deliberativas).toFixed(1)) : 0
      };
    });

    DATA.volumeResumo = {
      pareceres: {
        total: parTotal,
        mediaAnual: pareceresRow ? pareceresRow.mediaAnual : 0,
        v2023: par2023,
        v2026: par2026,
        crescimento23a26Pct: parCres
      },
      conclusivos: {
        total: concTotal,
        mediaAnual: aprovRow ? aprovRow.mediaAnual : 0,
        picoAno: concPicoAno,
        picoValor: concPicoValor,
        pctVs2022: concPct2022,
        pctVs2017: concPct2017
      },
      reqProcedimentais: {
        total: reqProcRow ? reqProcRow.total : 0,
        mediaAnual: reqProcRow ? reqProcRow.mediaAnual : 0,
        picoAno: reqProcRow ? reqProcRow.picoAno : 2025,
        picoValor: reqProcRow ? reqProcRow.picoValor : 0,
        pctPicoTotal: reqProcRow ? reqProcRow.pctPicoTotal : 0
      },
      reunioes: {
        total: reunTotal,
        deliberativasTotal: delibTotal,
        audienciasTotal: audTotal,
        pctDeliberativas: Number(((delibTotal / safeReunTotal) * 100).toFixed(1)),
        pctAudiencias: Number(((audTotal / safeReunTotal) * 100).toFixed(1)),
        mediaAnual: reunioesRow ? reunioesRow.mediaAnual : 0,
        picoAno: reunioesRow ? reunioesRow.picoAno : 2025,
        picoValor: reunioesRow ? reunioesRow.picoValor : 0
      },
      horas: {
        total: horasTotal,
        mediaAnual: horasRow ? horasRow.mediaAnual : 0,
        mediaPorReuniaoHoras,
        mediaPorReuniaoTexto: formatHoursMin(mediaPorReuniaoHoras),
        picoAno: horasRow ? horasRow.picoAno : 2025,
        picoValor: horasRow ? horasRow.picoValor : 0
      },
      convidados: {
        total: convidadosRow ? convidadosRow.total : 0,
        mediaAnual: convidadosRow ? convidadosRow.mediaAnual : 0,
        picoAno: convidadosRow ? convidadosRow.picoAno : 2025,
        picoValor: convidadosRow ? convidadosRow.picoValor : 0,
        pctPicoTotal: convidadosRow ? convidadosRow.pctPicoTotal : 0
      },
      mixAnual
    };

    DATA.kpis = [
      {
        valor: parTotal,
        sufixo: "",
        rotulo: "Pareceres deliberados nas comissões (2023–2026*)",
        destaque: `Alta contínua: ${fmtInt(par2023)} (2023) → ${fmtInt(par2026)} (2026*)`
      },
      {
        valor: concTotal,
        sufixo: "",
        rotulo: "Projetos aprovados conclusivamente (2023–2026*)",
        destaque: `Recorde histórico em ${formatYearTag(concPicoAno)}: ${fmtInt(concPicoValor)} projetos`
      },
      {
        valor: horasTotal,
        sufixo: " h",
        rotulo: "Horas totais em reuniões de comissão (2023–2026*)",
        destaque: `${fmtInt(reunTotal)} reuniões realizadas no quadriênio`
      },
      {
        valor: DATA.volumeResumo.convidados.total,
        sufixo: "",
        rotulo: "Convidados ouvidos em reuniões (2023–2026*)",
        destaque: `Pico de ${fmtInt(DATA.volumeResumo.convidados.picoValor)} convidados em ${formatYearTag(DATA.volumeResumo.convidados.picoAno)}`
      }
    ];

    // 7. Recalcular derivados das Comissões Temporárias em Destaque
    const temp = DATA.comissoesTemporariasDestaque;
    if (temp) {
      const gt = temp.reformaTributaria;
      if (gt) {
        let sumAtivMin = 0;
        let sumParticipantes = 0;
        (gt.atividades || []).forEach((a) => {
          a.duracaoTexto = formatMinutes(a.duracaoMin);
          sumAtivMin += a.duracaoMin || 0;
          if (typeof a.participantes === "number" && !Number.isNaN(a.participantes)) {
            sumParticipantes += a.participantes;
          }
        });
        gt.duracaoTotalTexto = formatMinutes(gt.duracaoTotalMin);
        gt.duracaoOutrosMin = Math.max(0, (gt.duracaoTotalMin || 0) - sumAtivMin);
        gt.duracaoOutrosTexto = formatMinutes(gt.duracaoOutrosMin);
        gt.totalExpositoresRepresentantes = sumParticipantes;
        gt.custoExpositoresTexto = `R$ ${fmtInt(gt.custoExpositores || 0)}`;
      }

      const pne = temp.pne;
      if (pne) {
        pne.duracaoReunioesTexto = formatMinutes(pne.duracaoReunioesMin);
        pne.totalEmendas = (pne.emendasPL || 0) + (pne.emendasSubstitutivo || 0);
        const safeEmendas = Math.max(pne.totalEmendas, 1);
        pne.pctEmendasPL = Number((((pne.emendasPL || 0) / safeEmendas) * 100).toFixed(1));
        pne.pctEmendasSubstitutivo = Number((((pne.emendasSubstitutivo || 0) / safeEmendas) * 100).toFixed(1));
      }
    }

    // 8. Recalcular derivados da COTEM
    if (DATA.cotem && Array.isArray(DATA.cotem.tipos)) {
      const totalCotem = DATA.cotem.tipos.reduce((s, item) => s + (item.quantidade || 0), 0);
      DATA.cotem.total = totalCotem;
      const safeCotem = Math.max(totalCotem, 1);
      DATA.cotem.tipos.forEach((item) => {
        item.pct = Number((((item.quantidade || 0) / safeCotem) * 100).toFixed(1));
      });
    }

    // 9. Recalcular derivados da COATA
    if (DATA.coata && !Array.isArray(DATA.coata)) {
      const sumRowYears = (row) => YEAR_KEYS.reduce(
        (acc, { key }) => acc + (typeof row[key] === "number" && !Number.isNaN(row[key]) ? row[key] : 0),
        0
      );

      const processos = DATA.coata.processos || [];
      processos.forEach((row) => {
        row.total = sumRowYears(row);
      });

      const eventosPlenarios = DATA.coata.eventosPlenarios || [];
      eventosPlenarios.forEach((row) => {
        row.total = sumRowYears(row);
      });

      const sumCol = (rows, key) => rows.reduce(
        (acc, r) => acc + (typeof r[key] === "number" && !Number.isNaN(r[key]) ? r[key] : 0),
        0
      );

      const eventosTotais = {
        demandante: "Total geral",
        v2023: sumCol(eventosPlenarios, "v2023"),
        v2024: sumCol(eventosPlenarios, "v2024"),
        v2025: sumCol(eventosPlenarios, "v2025"),
        v2026: sumCol(eventosPlenarios, "v2026")
      };
      eventosTotais.total = sumRowYears(eventosTotais);
      DATA.coata.eventosTotais = eventosTotais;

      const safeEventosTotal = Math.max(eventosTotais.total, 1);
      eventosPlenarios.forEach((row) => {
        row.pct = Number(((row.total / safeEventosTotal) * 100).toFixed(1));
      });

      const processosTotais = {
        unidade: "Total geral",
        v2023: sumCol(processos, "v2023"),
        v2024: sumCol(processos, "v2024"),
        v2025: sumCol(processos, "v2025"),
        v2026: sumCol(processos, "v2026")
      };
      processosTotais.total = sumRowYears(processosTotais);
      DATA.coata.processosTotais = processosTotais;

      const comRow = eventosPlenarios.find((r) => r.id === "comissoes");
      const outRow = eventosPlenarios.find((r) => r.id === "outrosOrgaos");
      DATA.coata.resumo = {
        totalEventos: eventosTotais.total,
        totalEventosComissoes: comRow ? comRow.total : 0,
        pctComissoes: comRow ? comRow.pct : 0,
        totalEventosOutros: outRow ? outRow.total : 0,
        pctOutros: outRow ? outRow.pct : 0,
        totalProcessos: processosTotais.total,
        mediaAnualEventos: Math.round(eventosTotais.total / 4),
        mediaAnualProcessos: Math.round(processosTotais.total / 4)
      };
    }
  }

  recomputeDerived();
  DATA.recomputeDerived = recomputeDerived;
})();
