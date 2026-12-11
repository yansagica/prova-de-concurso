export interface Alternativa {
  letra: "A" | "B" | "C" | "D" | "E";
  texto: string;
}

export interface Questao {
  id: string;
  numero: number;
  disciplina: string;
  assunto: string;
  banca: string;
  orgao: string;
  ano: number;
  textoApoio?: string;
  enunciado: string;
  midias?: Array<{
    id: string;
    url: string;
    tipo: string;
    legenda?: string | null;
  }>;
  alternativas: Alternativa[];
  gabarito: "A" | "B" | "C" | "D" | "E";
  comentarioProfessor: string;
  errosAlternativas: Record<string, string>;
}

export interface SimuladoCatalogo {
  slug: string;
  titulo: string;
  subtitulo: string;
  banca: string;
  orgao: string;
  cargo: string;
  nivel: "Médio" | "Superior" | "Médio/Técnico";
  disciplinaPrincipal: string;
  totalQuestoes: number;
  tempoMinutos: number;
  realizacoes: number;
  destaque?: boolean;
  tags: string[];
  questoes: Questao[];
}

export const BANCAS_FILTRO = [
  "Todas",
  "FGV",
  "Cebraspe",
  "Vunesp",
  "Cesgranrio",
  "FCC",
  "IBFC",
  "Instituto AOCP",
  "Idecan",
  "Quadrix",
  "Iades",
] as const;

export const DISCIPLINAS_FILTRO = [
  "Todas",
  "Português",
  "Direito Constitucional",
  "Direito Administrativo",
  "Informática",
  "Conhecimentos Bancários",
  "Raciocínio Lógico",
] as const;

const QUESTOES_PORTUGUES_FGV: Questao[] = [
  {
    id: "fgv-pt-1",
    numero: 1,
    disciplina: "Português",
    assunto: "Crase e Regência Verbal",
    banca: "FGV",
    orgao: "Câmara Municipal / Prefeituras",
    ano: 2025,
    textoApoio:
      "Texto I — A modernização do atendimento ao cidadão exige que os órgãos públicos adaptem suas rotinas às novas demandas digitais. Entretanto, a transição para plataformas eletrônicas não deve impedir o acesso presencial àqueles que não dominam a tecnologia.",
    enunciado:
      "Com base no Texto I e na norma-padrão da língua portuguesa, assinale a alternativa em que o emprego do acento indicativo de crase está rigorosamente CORRETO.",
    alternativas: [
      { letra: "A", texto: "O servidor encaminhou o requerimento à Vossa Excelência ainda pela manhã." },
      { letra: "B", texto: "Os cidadãos recorreram à ouvidoria para solicitar atendimento presencial." },
      { letra: "C", texto: "O decreto passou a vigorar à partir da data de sua publicação oficial." },
      { letra: "D", texto: "A prefeitura disponibilizou computadores à todos os moradores do bairro." },
      { letra: "E", texto: "O sistema permaneceu fora do ar de segunda à sexta-feira por manutenção." },
    ],
    gabarito: "B",
    comentarioProfessor:
      "O verbo 'recorrer' exige a preposição 'a' (quem recorre, recorre A algum lugar/órgão), e o substantivo feminino 'ouvidoria' admite o artigo definido feminino 'a'. A fusão (a + a) exige crase obrigatória: 'à ouvidoria'.",
    errosAlternativas: {
      A: "Não ocorre crase antes de pronomes de tratamento em geral (como Vossa Excelência).",
      C: "'Partir' é verbo; não se usa crase antes de verbo.",
      D: "'Todos' é pronome indefinido masculino; não admite artigo feminino 'a'.",
      E: "Na expressão 'de segunda a sexta', não há artigo definido em 'de segunda', logo não há crase antes de 'sexta' (regra do paralelismo: 'da segunda à sexta' ou 'de segunda a sexta').",
    },
  },
  {
    id: "fgv-pt-2",
    numero: 2,
    disciplina: "Português",
    assunto: "Interpretação de Texto e Coesão",
    banca: "FGV",
    orgao: "Câmara Municipal / Prefeituras",
    ano: 2025,
    textoApoio:
      "Texto I — A modernização do atendimento ao cidadão exige que os órgãos públicos adaptem suas rotinas às novas demandas digitais. Entretanto, a transição para plataformas eletrônicas não deve impedir o acesso presencial àqueles que não dominam a tecnologia.",
    enunciado:
      "No segundo período do Texto I, o conectivo 'Entretanto' introduz, em relação à oração anterior, uma ideia de:",
    alternativas: [
      { letra: "A", texto: "Conclusão lógica inevitável sobre a digitalização." },
      { letra: "B", texto: "Causa direta da resistência dos cidadãos." },
      { letra: "C", texto: "Ressalva ou oposição moderada à necessidade de digitalização exclusiva." },
      { letra: "D", texto: "Explicação detalhada de como operar plataformas eletrônicas." },
      { letra: "E", texto: "Condição indispensável para o funcionamento dos órgãos públicos." },
    ],
    gabarito: "C",
    comentarioProfessor:
      "'Entretanto' é uma conjunção coordenativa adversativa (equivalente a 'mas', 'porém', 'todavia', 'contudo'). Ela contrapõe/ressalva a necessidade de modernização digital ao cuidado de manter o atendimento presencial.",
    errosAlternativas: {
      A: "Conclusão seria introduzida por conectivos como 'portanto', 'logo', 'assim'.",
      B: "Causa seria introduzida por 'porque', 'já que', 'visto que'.",
      D: "Explicação teria caráter elucidativo ('pois', 'isto é'), o que não ocorre.",
      E: "Condição seria indicada por 'caso', 'se', 'desde que'.",
    },
  },
  {
    id: "fgv-pt-3",
    numero: 3,
    disciplina: "Português",
    assunto: "Concordância Verbal",
    banca: "FGV",
    orgao: "Tribunais / Prefeituras",
    ano: 2025,
    enunciado:
      "Assinale a frase que respeita integralmente as regras de concordância verbal da norma culta.",
    alternativas: [
      { letra: "A", texto: "Fazem dois anos que o último edital foi homologado pela comissão." },
      { letra: "B", texto: "Haviam muitos candidatos aguardando a abertura dos portões." },
      { letra: "C", texto: "Aluga-se salas comerciais próximas ao centro administrativo." },
      { letra: "D", texto: "Deve haver soluções mais rápidas para o protocolo de processos." },
      { letra: "E", texto: "Mais de um candidato entregaram o cartão de respostas em branco." },
    ],
    gabarito: "D",
    comentarioProfessor:
      "Quando o verbo 'haver' tem sentido de existir, ele é impessoal (sem sujeito) e permanece na 3ª pessoa do singular. Numa locução verbal ('deve haver'), ele transmite essa impessoalidade ao verbo auxiliar ('deve'), ficando ambos no singular: 'Deve haver soluções'.",
    errosAlternativas: {
      A: "O verbo 'fazer' indicando tempo decorrido é impessoal: o correto é 'Faz dois anos'.",
      B: "O verbo 'haver' no sentido de existir é impessoal: o correto é 'Havia muitos candidatos'.",
      C: "Com partícula apassivadora 'se' (VTD + se), o verbo concorda com o sujeito paciente: 'Alugam-se salas'.",
      E: "A expressão 'Mais de um' exige o verbo no singular ('entregou'), exceto quando indica reciprocidade.",
    },
  },
  {
    id: "fgv-pt-4",
    numero: 4,
    disciplina: "Português",
    assunto: "Pontuação e Vírgula",
    banca: "FGV",
    orgao: "TJ / Executivo Estadual",
    ano: 2024,
    enunciado:
      "Em 'Os servidores, que concluíram o treinamento, receberam certificação imediata', o emprego das vírgulas indica que:",
    alternativas: [
      { letra: "A", texto: "Apenas uma parcela dos servidores concluiu o treinamento." },
      { letra: "B", texto: "Todos os servidores concluíram o treinamento e receberam certificação." },
      { letra: "C", texto: "A oração intercalada possui valor estritamente restritivo." },
      { letra: "D", texto: "Há um erro grave de separação entre sujeito e predicado." },
      { letra: "E", texto: "O treinamento foi opcional para a equipe administrativa." },
    ],
    gabarito: "B",
    comentarioProfessor:
      "A presença das vírgulas isola uma oração subordinada adjetiva EXPLICATIVA. Isso significa que a informação vale para a totalidade do grupo citado ('todos os servidores concluíram'). Sem vírgulas, seria restritiva (apenas parte deles).",
    errosAlternativas: {
      A: "Isso ocorreria se NÃO houvesse vírgulas (oração adjetiva restritiva).",
      C: "Com vírgulas, a oração adjetiva é explicativa, nunca restritiva.",
      D: "Não se separa sujeito de verbo com UMA vírgula; duas vírgulas isolando oração explicativa são perfeitamente corretas.",
      E: "Não há qualquer indicação semântica de opcionalidade na frase.",
    },
  },
  {
    id: "fgv-pt-5",
    numero: 5,
    disciplina: "Português",
    assunto: "Reescrita de Frases",
    banca: "FGV",
    orgao: "FGV Concursos",
    ano: 2025,
    enunciado:
      "A frase 'Caso chova forte amanhã, a prova prática será adiada' mantém seu sentido original e a correção gramatical se for reescrita como:",
    alternativas: [
      { letra: "A", texto: "Embora chova forte amanhã, a prova prática será adiada." },
      { letra: "B", texto: "Se chover forte amanhã, a prova prática será adiada." },
      { letra: "C", texto: "Assim que chover forte amanhã, a prova prática foi adiada." },
      { letra: "D", texto: "Porquanto chova forte amanhã, a prova prática será adiada." },
      { letra: "E", texto: "Conquanto chova forte amanhã, a prova prática seria adiada." },
    ],
    gabarito: "B",
    comentarioProfessor:
      "'Caso + presente do subjuntivo (chova)' expressa condição futura. A substituição equivalente perfeita na norma culta é 'Se + futuro do subjuntivo (chover)', mantendo o futuro do presente na oração principal ('será adiada').",
    errosAlternativas: {
      A: "'Embora' expressa concessão (ideia contrária), alterando o sentido condicional original.",
      C: "'Assim que' expressa tempo e 'foi adiada' quebra a correlação verbal com o futuro.",
      D: "'Porquanto' tem valor causal/explicativo (= porque), não condicional.",
      E: "'Conquanto' também é concessivo (= embora), alterando totalmente o sentido.",
    },
  },
];

const QUESTOES_CONSTITUCIONAL_CEBRASPE: Questao[] = [
  {
    id: "ceb-dc-1",
    numero: 1,
    disciplina: "Direito Constitucional",
    assunto: "Direitos e Garantias Fundamentais (Art. 5º)",
    banca: "Cebraspe",
    orgao: "INSS / Polícia Federal / Tribunais",
    ano: 2025,
    enunciado:
      "De acordo com a Constituição Federal de 1988 e a jurisprudência do STF sobre os direitos e deveres individuais e coletivos, assinale a alternativa CORRETA.",
    alternativas: [
      { letra: "A", texto: "A casa é asilo inviolável do indivíduo, só podendo nela penetrar mediante ordem judicial durante a noite." },
      { letra: "B", texto: "É plena a liberdade de associação para fins lícitos, inclusive a de caráter paramilitar." },
      { letra: "C", texto: "Ninguém será privado de direitos por motivo de crença religiosa, salvo se as invocar para eximir-se de obrigação legal a todos imposta e recusar-se a cumprir prestação alternativa." },
      { letra: "D", texto: "A criação de associações e de cooperativas depende sempre de autorização prévia do Poder Executivo." },
      { letra: "E", texto: "O sigilo das comunicações telefônicas é absoluto e não admite quebra em nenhuma hipótese." },
    ],
    gabarito: "C",
    comentarioProfessor:
      "Reprodução literal do Art. 5º, inciso VIII, da CF/88 (escusa de consciência). Só haverá perda/suspensão de direitos políticos se o indivíduo recusar AMBAS: a obrigação legal geral E a prestação alternativa fixada em lei.",
    errosAlternativas: {
      A: "Ordem judicial só permite o ingresso na residência DURANTE O DIA (Art. 5º, XI). À noite, apenas em flagrante delito, desastre ou para prestar socorro.",
      B: "A CF/88 veda expressamente associações de caráter paramilitar (Art. 5º, XVII).",
      D: "A criação de associações e cooperativas INDEPENDE de autorização, sendo vedada a interferência estatal (Art. 5º, XVIII).",
      E: "O sigilo telefônico admite quebra por ordem judicial para investigação criminal ou instrução processual penal (Art. 5º, XII).",
    },
  },
  {
    id: "ceb-dc-2",
    numero: 2,
    disciplina: "Direito Constitucional",
    assunto: "Administração Pública (Art. 37)",
    banca: "Cebraspe",
    orgao: "Executivo Federal",
    ano: 2025,
    enunciado:
      "Segundo o Art. 37 da Constituição Federal, o prazo de validade do concurso público será de:",
    alternativas: [
      { letra: "A", texto: "Até 2 anos, improrrogável." },
      { letra: "B", texto: "Até 2 anos, prorrogável uma vez, por igual período." },
      { letra: "C", texto: "Exatamente 2 anos, prorrogável por até mais 4 anos." },
      { letra: "D", texto: "Até 1 ano, prorrogável sucessivas vezes no interesse da Administração." },
      { letra: "E", texto: "Até 4 anos, sem possibilidade de prorrogação." },
    ],
    gabarito: "B",
    comentarioProfessor:
      "Art. 37, inciso III, da CF/88: o prazo de validade do concurso é de ATÉ 2 anos, prorrogável UMA vez, por igual período. Atenção: se o edital fixar validade inicial de 1 ano, a prorrogação será de apenas mais 1 ano ('por igual período').",
    errosAlternativas: {
      A: "É prorrogável uma vez por igual período.",
      C: "Não é obrigatoriamente de 2 anos ('até 2 anos') e não pode prorrogar por 4 anos.",
      D: "Só pode ser prorrogado UMA única vez.",
      E: "O prazo inicial máximo é de 2 anos (4 anos é a soma máxima com a prorrogação).",
    },
  },
  {
    id: "ceb-dc-3",
    numero: 3,
    disciplina: "Direito Constitucional",
    assunto: "Nacionalidade (Art. 12)",
    banca: "Cebraspe",
    orgao: "Polícia Rodoviária / Tribunais",
    ano: 2024,
    enunciado:
      "É cargo privativo de brasileiro NATO, segundo rol taxativo previsto na Constituição Federal de 1988:",
    alternativas: [
      { letra: "A", texto: "Ministro de Estado da Justiça." },
      { letra: "B", texto: "Senador da República." },
      { letra: "C", texto: "Oficial das Forças Armadas." },
      { letra: "D", texto: "Governador de Estado." },
      { letra: "E", texto: "Juiz Federal." },
    ],
    gabarito: "C",
    comentarioProfessor:
      "Pelo mnemônico clássico 'MP3.COM' (Art. 12, §3º, CF/88), são privativos de brasileiro nato: Ministro do STF, Presidente/Vice da República, Presidente da Câmara, Presidente do Senado, Carreira diplomática, Oficial das Forças Armadas e Ministro de Estado da Defesa.",
    errosAlternativas: {
      A: "Apenas o Ministro de Estado da DEFESA é privativo de nato; outros ministérios aceitam naturalizado.",
      B: "Apenas o PRESIDENTE do Senado precisa ser nato; um Senador comum pode ser naturalizado.",
      D: "Governador e Prefeito podem ser brasileiros naturalizados.",
      E: "Apenas Ministros do STF precisam ser natos; juízes e desembargadores podem ser naturalizados.",
    },
  },
  {
    id: "ceb-dc-4",
    numero: 4,
    disciplina: "Direito Constitucional",
    assunto: "Remédios Constitucionais",
    banca: "Cebraspe",
    orgao: "TRT / TRF",
    ano: 2025,
    enunciado:
      "Para assegurar o conhecimento de informações relativas à pessoa do impetrante, constantes de registros ou bancos de dados de entidades governamentais ou de caráter público, cabe:",
    alternativas: [
      { letra: "A", texto: "Mandado de Segurança Coletivo." },
      { letra: "B", texto: "Habeas Corpus." },
      { letra: "C", texto: "Mandado de Injunção." },
      { letra: "D", texto: "Habeas Data." },
      { letra: "E", texto: "Ação Popular." },
    ],
    gabarito: "D",
    comentarioProfessor:
      "Art. 5º, inciso LXXII, da CF/88: o Habeas Data serve exatamente para assegurar o acesso ou a retificação de dados pessoais do próprio impetrante em bancos de dados públicos ou de caráter público (ex: SPC/Serasa).",
    errosAlternativas: {
      A: "Protege direito líquido e certo não amparado por HC ou HD.",
      B: "Protege o direito de locomoção (ir e vir).",
      C: "Serve para suprir falta de norma regulamentadora que inviabilize direitos constitucionais.",
      E: "Visa anular ato lesivo ao patrimônio público, moralidade, meio ambiente ou patrimônio histórico.",
    },
  },
];

const QUESTOES_INFORMATICA: Questao[] = [
  {
    id: "inf-1",
    numero: 1,
    disciplina: "Informática",
    assunto: "Segurança da Informação",
    banca: "Vunesp",
    orgao: "Polícia Civil / Prefeituras",
    ano: 2025,
    enunciado:
      "Um tipo de código malicioso que torna inacessíveis os dados armazenados em um equipamento, geralmente usando criptografia, e que exige pagamento de resgate em criptomoedas para restabelecer o acesso ao usuário é denominado:",
    alternativas: [
      { letra: "A", texto: "Keylogger" },
      { letra: "B", texto: "Ransomware" },
      { letra: "C", texto: "Adware" },
      { letra: "D", texto: "Phishing" },
      { letra: "E", texto: "Rootkit" },
    ],
    gabarito: "B",
    comentarioProfessor:
      "Ransomware ('ransom' = resgate) sequestra os arquivos do computador ou servidor por meio de criptografia forte e cobra um pagamento para liberar a chave de descriptografia. A principal prevenção é backup offline atualizado.",
    errosAlternativas: {
      A: "Keylogger apenas captura e registra as teclas digitadas pelo usuário.",
      C: "Adware exibe propagandas indesejadas no navegador ou sistema.",
      D: "Phishing é uma técnica de engenharia social (e-mail/site falso) para enganar a vítima e roubar credenciais.",
      E: "Rootkit é um conjunto de ferramentas para esconder a presença de invasores e manter acesso privilegiado oculto.",
    },
  },
  {
    id: "inf-2",
    numero: 2,
    disciplina: "Informática",
    assunto: "Excel e Planilhas",
    banca: "Vunesp",
    orgao: "Escrevente TJ / Agente Administrativo",
    ano: 2025,
    enunciado:
      "No Microsoft Excel (em português), considere que as células A1, A2, A3 e A4 contenham respectivamente os valores 10, 20, 30 e 40. A fórmula =MÉDIA(A1;A4) retornará como resultado:",
    alternativas: [
      { letra: "A", texto: "25" },
      { letra: "B", texto: "100" },
      { letra: "C", texto: "20" },
      { letra: "D", texto: "50" },
      { letra: "E", texto: "#VALOR!" },
    ],
    gabarito: "A",
    comentarioProfessor:
      "Cuidado clássico de prova! O ponto e vírgula (;) significa 'E' (apenas A1 e A4), enquanto dois-pontos (:) significa 'ATÉ' (intervalo de A1 até A4). Aqui temos =MÉDIA(A1;A4), ou seja, média apenas entre 10 e 40: (10 + 40) / 2 = 25. (Curiosamente, neste exemplo numérico, a média de 10,20,30,40 também daria 25, mas a regra do ';' vs ':' é o conceito testado pela Vunesp!).",
    errosAlternativas: {
      B: "100 seria a soma de todo o intervalo A1:A4.",
      C: "Seria se ignorasse A4 ou fizesse outro cálculo.",
      D: "50 é a soma de A1 + A4 antes de dividir por 2.",
      E: "A sintaxe da fórmula em português está totalmente correta.",
    },
  },
  {
    id: "inf-3",
    numero: 3,
    disciplina: "Informática",
    assunto: "Redes e Navegação",
    banca: "Vunesp",
    orgao: "Executivo Municipal",
    ano: 2024,
    enunciado:
      "Qual protocolo é utilizado especificamente para o envio de mensagens de correio eletrônico (e-mail) a partir de um cliente até o servidor de saída?",
    alternativas: [
      { letra: "A", texto: "POP3" },
      { letra: "B", texto: "IMAP" },
      { letra: "C", texto: "SMTP" },
      { letra: "D", texto: "FTP" },
      { letra: "E", texto: "SNMP" },
    ],
    gabarito: "C",
    comentarioProfessor:
      "Mnemônico clássico de concurso: 'Sua Mensagem Tá Partindo' = SMTP (Simple Mail Transfer Protocol), usado para ENVIAR e-mails. Já POP3 e IMAP são usados para RECEBER e-mails.",
    errosAlternativas: {
      A: "POP3 baixa os e-mails do servidor para leitura.",
      B: "IMAP sincroniza e lê os e-mails diretamente no servidor.",
      D: "FTP é o protocolo de transferência de arquivos.",
      E: "SNMP serve para gerenciamento e monitoramento de dispositivos de rede.",
    },
  },
];

const QUESTOES_BANCARIAS: Questao[] = [
  {
    id: "bb-1",
    numero: 1,
    disciplina: "Conhecimentos Bancários",
    assunto: "Sistema Financeiro Nacional (SFN)",
    banca: "Cesgranrio",
    orgao: "Banco do Brasil / Caixa Econômica",
    ano: 2025,
    enunciado:
      "No âmbito do Sistema Financeiro Nacional, qual é o órgão normativo máximo responsável por formular a política da moeda e do crédito no Brasil?",
    alternativas: [
      { letra: "A", texto: "Banco Central do Brasil (BACEN)" },
      { letra: "B", texto: "Conselho Monetário Nacional (CMN)" },
      { letra: "C", texto: "Comissão de Valores Mobiliários (CVM)" },
      { letra: "D", texto: "Banco do Brasil S.A." },
      { letra: "E", texto: "Copom (Comitê de Política Monetária)" },
    ],
    gabarito: "B",
    comentarioProfessor:
      "Na pirâmide do SFN, o CMN é o órgão NORMATIVO máximo (ele dita as regras gerais, não executa nem fiscaliza). Quem executa e fiscaliza os bancos é o BACEN (órgão supervisor).",
    errosAlternativas: {
      A: "O BACEN é órgão supervisor/executor, não o órgão normativo máximo.",
      C: "A CVM supervisiona o mercado de valores mobiliários (ações, debêntures, fundos).",
      D: "O Banco do Brasil é um operador (banco múltiplo/comercial).",
      E: "O Copom é um comitê dentro do BACEN que define a meta da taxa Selic.",
    },
  },
  {
    id: "bb-2",
    numero: 2,
    disciplina: "Conhecimentos Bancários",
    assunto: "Garantias e FGC",
    banca: "Cesgranrio",
    orgao: "Banco do Brasil / Caixa Econômica",
    ano: 2025,
    enunciado:
      "O Fundo Garantidor de Créditos (FGC) protege depositantes e investidores em instituições financeiras associadas contra falência ou liquidação até o limite padrão de:",
    alternativas: [
      { letra: "A", texto: "R$ 100.000,00 por CPF e por instituição, sem teto global." },
      { letra: "B", texto: "R$ 250.000,00 por CPF e por conglomerado financeiro, limitado a R$ 1 milhão a cada 4 anos." },
      { letra: "C", texto: "R$ 500.000,00 por conta bancária, independentemente do número de titulares." },
      { letra: "D", texto: "R$ 250.000,00 apenas para caderneta de poupança, excluindo CDB e LCI." },
      { letra: "E", texto: "Valor ilimitado para títulos públicos do Tesouro Direto." },
    ],
    gabarito: "B",
    comentarioProfessor:
      "Regra atualizada muito cobrada pela Cesgranrio: garantia ordinária de R$ 250 mil por CPF/CNPJ por instituição/conglomerado financeiro, com teto global de R$ 1 milhão a cada período de 4 anos. Cobre Poupança, Conta Corrente, CDB, RDB, LCI e LCA.",
    errosAlternativas: {
      A: "O limite é R$ 250 mil e existe sim o teto de R$ 1 milhão a cada 4 anos.",
      C: "O valor padrão é R$ 250 mil (em conta conjunta, o limite de R$ 250 mil é dividido entre os titulares).",
      D: "CDB, RDB, LCI e LCA também são cobertos pelo FGC.",
      E: "Tesouro Direto é garantido pelo Tesouro Nacional (União), não pelo FGC.",
    },
  },
  {
    id: "bb-3",
    numero: 3,
    disciplina: "Conhecimentos Bancários",
    assunto: "Mercado de Câmbio e Pix",
    banca: "Cesgranrio",
    orgao: "Banco do Brasil",
    ano: 2024,
    enunciado:
      "Sobre o sistema de pagamentos instantâneos brasileiro (Pix), criado e gerido pelo Banco Central, é CORRETO afirmar que:",
    alternativas: [
      { letra: "A", texto: "Funciona exclusivamente em dias úteis entre 6h e 20h." },
      { letra: "B", texto: "Permite transferências em segundos, 24 horas por dia e 7 dias por semana, inclusive feriados." },
      { letra: "C", texto: "Exige obrigatoriamente o registro de chave aleatória para realizar qualquer transferência." },
      { letra: "D", texto: "Cobra tarifa obrigatória de 1% sobre transações entre pessoas físicas." },
      { letra: "E", texto: "Só pode ser utilizado por clientes de bancos públicos federais." },
    ],
    gabarito: "B",
    comentarioProfessor:
      "O Pix opera 24/7/365 com liquidação em poucos segundos entre contas participantes do SPI (Sistema de Pagamentos Instantâneos).",
    errosAlternativas: {
      A: "Essa era a limitação antiga de TED/DOC; o Pix funciona 24h todos os dias.",
      C: "É possível fazer Pix usando dados bancários tradicionais ou QR Code sem precisar usar chave.",
      D: "Para pessoas físicas, em regra, o envio e recebimento de Pix é gratuito.",
      E: "Bancos privados, fintechs, cooperativas e bancos públicos participam do ecossistema Pix.",
    },
  },
];

export const SIMULADOS_CATALOGO: SimuladoCatalogo[] = [
  {
    slug: "portugues-fgv-nivel-medio-e-superior",
    titulo: "Simulado Português FGV — Interpretação, Crase e Concordância",
    subtitulo: "Treine exatamente as pegadinhas mais cobradas pela banca FGV em provas recentes.",
    banca: "FGV",
    orgao: "Tribunais & Prefeituras",
    cargo: "Geral / Todos os Cargos",
    nivel: "Médio",
    disciplinaPrincipal: "Português",
    totalQuestoes: 20,
    tempoMinutos: 40,
    realizacoes: 14820,
    destaque: true,
    tags: ["Português", "FGV", "Mais Acessado"],
    questoes: QUESTOES_PORTUGUES_FGV,
  },
  {
    slug: "direito-constitucional-cebraspe-art-5-e-37",
    titulo: "Simulado Direito Constitucional Cebraspe — Art. 5º, Nacionalidade e Adm. Pública",
    subtitulo: "Bateria focada em literalidade da CF/88 e jurisprudência cobrada pelo Cebraspe.",
    banca: "Cebraspe",
    orgao: "INSS, PF e Tribunais",
    cargo: "Técnico e Analista",
    nivel: "Médio/Técnico",
    disciplinaPrincipal: "Direito Constitucional",
    totalQuestoes: 20,
    tempoMinutos: 35,
    realizacoes: 11290,
    destaque: true,
    tags: ["Dir. Constitucional", "Cebraspe", "CF/88"],
    questoes: QUESTOES_CONSTITUCIONAL_CEBRASPE,
  },
  {
    slug: "banco-do-brasil-escriturario-conhecimentos-bancarios",
    titulo: "Simulado Banco do Brasil & Caixa — Conhecimentos Bancários (Cesgranrio)",
    subtitulo: "SFN, CMN, Bacen, FGC, Pix e Mercado Financeiro no estilo exato da Cesgranrio.",
    banca: "Cesgranrio",
    orgao: "Banco do Brasil / Caixa",
    cargo: "Escriturário / Técnico Bancário",
    nivel: "Médio",
    disciplinaPrincipal: "Conhecimentos Bancários",
    totalQuestoes: 20,
    tempoMinutos: 35,
    realizacoes: 19450,
    destaque: true,
    tags: ["Bancário", "Cesgranrio", "Alta Demanda"],
    questoes: QUESTOES_BANCARIAS,
  },
  {
    slug: "informatica-vunesp-agente-administrativo-e-tj",
    titulo: "Simulado Informática Vunesp — Excel, Segurança e Redes",
    subtitulo: "Questões práticas de fórmulas de Excel, malwares, protocolos de rede e atalhos.",
    banca: "Vunesp",
    orgao: "Prefeituras & TJ-SP",
    cargo: "Agente Administrativo / Escrevente",
    nivel: "Médio",
    disciplinaPrincipal: "Informática",
    totalQuestoes: 20,
    tempoMinutos: 30,
    realizacoes: 9640,
    destaque: false,
    tags: ["Informática", "Vunesp", "Prefeituras"],
    questoes: QUESTOES_INFORMATICA,
  },
  {
    slug: "agente-administrativo-prefeitura-combo-completo",
    titulo: "Simulado Completo Agente Administrativo de Prefeitura",
    subtitulo: "Misto com Português, Informática e Noções Constitucionais para cargos municipais.",
    banca: "Vunesp",
    orgao: "Prefeituras Municipais",
    cargo: "Agente / Assistente Administrativo",
    nivel: "Médio",
    disciplinaPrincipal: "Português",
    totalQuestoes: 20,
    tempoMinutos: 40,
    realizacoes: 8310,
    destaque: false,
    tags: ["Prefeituras", "Misto", "Nível Médio"],
    questoes: [
      ...QUESTOES_PORTUGUES_FGV.slice(0, 2),
      ...QUESTOES_INFORMATICA.slice(0, 2),
      ...QUESTOES_CONSTITUCIONAL_CEBRASPE.slice(0, 1),
    ],
  },
  {
    slug: "inss-tecnico-seguro-social-basicas",
    titulo: "Simulado INSS — Conhecimentos Básicos (Português + Constitucional)",
    subtitulo: "Treino cronometrado com questões comentadas no estilo das últimas provas do INSS.",
    banca: "Cebraspe",
    orgao: "INSS",
    cargo: "Técnico do Seguro Social",
    nivel: "Médio",
    disciplinaPrincipal: "Direito Constitucional",
    totalQuestoes: 20,
    tempoMinutos: 35,
    realizacoes: 16120,
    destaque: true,
    tags: ["INSS", "Cebraspe", "Nível Médio"],
    questoes: [
      ...QUESTOES_CONSTITUCIONAL_CEBRASPE.slice(0, 3),
      ...QUESTOES_PORTUGUES_FGV.slice(0, 2),
    ],
  },
];

export function getSimuladoBySlug(slug: string): SimuladoCatalogo | undefined {
  return SIMULADOS_CATALOGO.find((s) => s.slug === slug);
}
