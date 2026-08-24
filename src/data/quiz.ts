export type QuizOption = {
  id: string;
  text: string;
};

export type QuizQuestion = {
  id: string;
  question: string;
  options: QuizOption[];
  correctId: string;
  explanation: string;
  sourceLabel: string;
  sourceUrl: string;
};

export const encephalitisQuiz: QuizQuestion[] = [
  {
    id: 'definition',
    question: 'O que a palavra encefalite descreve?',
    options: [
      { id: 'brain-inflammation', text: 'Inflamação do cérebro' },
      { id: 'meninges-only', text: 'Inflamação apenas das meninges' },
      { id: 'muscle-infection', text: 'Infecção dos músculos' },
      { id: 'blood-vessel', text: 'Obstrução de um vaso sanguíneo' }
    ],
    correctId: 'brain-inflammation',
    explanation: 'Encefalite é uma condição caracterizada por inflamação do cérebro. Ela pode ter causas diferentes e gravidade variável.',
    sourceLabel: 'OMS — Technical brief on encephalitis',
    sourceUrl: 'https://www.who.int/publications/i/item/9789240106475'
  },
  {
    id: 'types',
    question: 'Quais são dois grandes grupos de encefalite apresentados nesta experiência?',
    options: [
      { id: 'infectious-autoimmune', text: 'Infecciosa e autoimune' },
      { id: 'mild-severe', text: 'Leve e grave' },
      { id: 'adult-child', text: 'Adulta e infantil' },
      { id: 'acute-chronic', text: 'Aguda e crônica apenas' }
    ],
    correctId: 'infectious-autoimmune',
    explanation: 'Uma encefalite pode ocorrer por infecção do sistema nervoso ou por uma resposta imune que ataca estruturas do próprio cérebro.',
    sourceLabel: 'Mayo Clinic — Symptoms and causes',
    sourceUrl: 'https://www.mayoclinic.org/diseases-conditions/encephalitis/symptoms-causes/syc-20356136'
  },
  {
    id: 'urgent-scenario',
    question: 'Uma pessoa apresenta febre, confusão intensa e uma convulsão. Qual atitude é mais adequada?',
    options: [
      { id: 'urgent', text: 'Buscar avaliação médica imediatamente' },
      { id: 'wait', text: 'Esperar até o dia seguinte para ver se melhora' },
      { id: 'sleep', text: 'Dormir e observar somente em casa' },
      { id: 'exercise', text: 'Fazer atividade física para testar a coordenação' }
    ],
    correctId: 'urgent',
    explanation: 'Confusão intensa, convulsões e alteração de consciência são sinais neurológicos que justificam atendimento médico urgente.',
    sourceLabel: 'Mayo Clinic — When to see a doctor',
    sourceUrl: 'https://www.mayoclinic.org/diseases-conditions/encephalitis/symptoms-causes/syc-20356136'
  },
  {
    id: 'autoimmune-mechanism',
    question: 'O que acontece na encefalite autoimune?',
    options: [
      { id: 'immune-attack', text: 'O sistema imune reage contra alvos do próprio sistema nervoso' },
      { id: 'oxygen-only', text: 'O cérebro recebe menos oxigênio por causa de um vaso bloqueado' },
      { id: 'bone', text: 'O crânio inflama e comprime o cérebro em todos os casos' },
      { id: 'muscle', text: 'A inflamação começa obrigatoriamente nos músculos' }
    ],
    correctId: 'immune-attack',
    explanation: 'Na encefalite autoimune, células ou anticorpos do sistema imunológico podem atacar proteínas ou receptores do sistema nervoso.',
    sourceLabel: 'Mayo Clinic — Autoimmune encephalitis',
    sourceUrl: 'https://www.mayoclinic.org/diseases-conditions/autoimmune-encephalitis/symptoms-causes/syc-20576380'
  },
  {
    id: 'infectious-cause',
    question: 'Qual afirmação sobre encefalite infecciosa está correta?',
    options: [
      { id: 'viruses-common', text: 'Vírus são causas importantes, embora outros agentes também possam estar envolvidos' },
      { id: 'only-bacteria', text: 'Ela é causada exclusivamente por bactérias' },
      { id: 'never-virus', text: 'Vírus não conseguem causar encefalite' },
      { id: 'always-autoimmune', text: 'Toda encefalite infecciosa se transforma obrigatoriamente em autoimune' }
    ],
    correctId: 'viruses-common',
    explanation: 'Vírus são as causas mais comuns de encefalite infecciosa; bactérias, fungos e parasitas podem estar envolvidos mais raramente.',
    sourceLabel: 'Mayo Clinic — Symptoms and causes',
    sourceUrl: 'https://www.mayoclinic.org/diseases-conditions/encephalitis/symptoms-causes/syc-20356136'
  },
  {
    id: 'vectors',
    question: 'Alguns vírus capazes de causar encefalite podem ser transmitidos por:',
    options: [
      { id: 'vectors', text: 'Mosquitos ou carrapatos' },
      { id: 'sound', text: 'Som alto' },
      { id: 'screen', text: 'Luz de telas' },
      { id: 'exercise', text: 'Exercício físico' }
    ],
    correctId: 'vectors',
    explanation: 'Existem vírus transmitidos por vetores, como mosquitos e carrapatos, que podem causar encefalite.',
    sourceLabel: 'OMS — Encephalitis technical brief',
    sourceUrl: 'https://www.who.int/news/item/17-02-2025-who-launches-new-technical-brief-on-encephalitis'
  },
  {
    id: 'hsv',
    question: 'Qual vírus é destacado como uma causa importante de encefalite infecciosa?',
    options: [
      { id: 'hsv', text: 'Herpes simplex (HSV)' },
      { id: 'allergy', text: 'Um vírus de alergia' },
      { id: 'none', text: 'Nenhum vírus pode causar encefalite' },
      { id: 'only-flu', text: 'Somente o vírus da gripe' }
    ],
    correctId: 'hsv',
    explanation: 'O herpes simplex é uma causa importante e reconhecida de encefalite viral, além de outros vírus possíveis.',
    sourceLabel: 'OMS — Encephalitis technical brief',
    sourceUrl: 'https://www.who.int/news/item/17-02-2025-who-launches-new-technical-brief-on-encephalitis'
  },
  {
    id: 'diagnosis-combination',
    question: 'Como o diagnóstico de encefalite costuma ser construído?',
    options: [
      { id: 'combined', text: 'Com história clínica, exame e combinação de diferentes testes' },
      { id: 'one-home-test', text: 'Com um único teste caseiro definitivo' },
      { id: 'temperature-only', text: 'Somente pela temperatura corporal' },
      { id: 'age-only', text: 'Somente pela idade da pessoa' }
    ],
    correctId: 'combined',
    explanation: 'Não existe um único teste universal. A investigação pode combinar história clínica, exame neurológico, imagem, LCR, EEG e exames laboratoriais.',
    sourceLabel: 'Mayo Clinic — Diagnosis and treatment',
    sourceUrl: 'https://www.mayoclinic.org/diseases-conditions/encephalitis/diagnosis-treatment/drc-20356142'
  },
  {
    id: 'csf',
    question: 'O que a punção lombar permite analisar na investigação de encefalite?',
    options: [
      { id: 'csf', text: 'Líquido cefalorraquidiano (LCR)' },
      { id: 'saliva-only', text: 'Somente saliva' },
      { id: 'bone', text: 'Um fragmento do crânio' },
      { id: 'muscle', text: 'Um músculo da perna' }
    ],
    correctId: 'csf',
    explanation: 'A punção lombar coleta uma pequena quantidade de LCR, que pode mostrar sinais de inflamação, infecção ou anticorpos associados a determinadas causas.',
    sourceLabel: 'Mayo Clinic — Diagnosis and treatment',
    sourceUrl: 'https://www.mayoclinic.org/diseases-conditions/encephalitis/diagnosis-treatment/drc-20356142'
  },
  {
    id: 'eeg',
    question: 'Qual exame registra a atividade elétrica do cérebro?',
    options: [
      { id: 'eeg', text: 'Eletroencefalograma (EEG)' },
      { id: 'xray-leg', text: 'Radiografia da perna' },
      { id: 'spirometry', text: 'Espirometria' },
      { id: 'vision', text: 'Teste de acuidade visual' }
    ],
    correctId: 'eeg',
    explanation: 'O EEG registra a atividade elétrica cerebral e pode ajudar a detectar padrões anormais e convulsões durante a investigação.',
    sourceLabel: 'Mayo Clinic — Diagnosis and treatment',
    sourceUrl: 'https://www.mayoclinic.org/diseases-conditions/encephalitis/diagnosis-treatment/drc-20356142'
  },
  {
    id: 'imaging',
    question: 'Qual é uma função da ressonância magnética ou da tomografia na investigação?',
    options: [
      { id: 'swelling-other', text: 'Procurar alterações cerebrais e outras possíveis causas dos sintomas' },
      { id: 'guarantee', text: 'Confirmar sozinha todos os tipos de encefalite' },
      { id: 'measure-fever', text: 'Medir diretamente a febre' },
      { id: 'replace-exam', text: 'Substituir sempre o exame clínico e todos os demais testes' }
    ],
    correctId: 'swelling-other',
    explanation: 'A imagem pode revelar edema ou outras alterações e ajudar a excluir diagnósticos alternativos, mas faz parte de uma investigação mais ampla.',
    sourceLabel: 'Mayo Clinic — Diagnosis and treatment',
    sourceUrl: 'https://www.mayoclinic.org/diseases-conditions/encephalitis/diagnosis-treatment/drc-20356142'
  },
  {
    id: 'meningitis-difference',
    question: 'Qual é a diferença básica entre encefalite e meningite?',
    options: [
      { id: 'brain-vs-meninges', text: 'Encefalite envolve o tecido cerebral; meningite envolve as meninges' },
      { id: 'same', text: 'São exatamente a mesma condição' },
      { id: 'bones', text: 'Encefalite afeta apenas ossos; meningite apenas músculos' },
      { id: 'age', text: 'A diferença é apenas a idade do paciente' }
    ],
    correctId: 'brain-vs-meninges',
    explanation: 'Na encefalite há inflamação do cérebro. Na meningite, a inflamação envolve as meninges. Os dois processos também podem ocorrer juntos.',
    sourceLabel: 'NHS — Encephalitis overview',
    sourceUrl: 'https://www.nhs.uk/conditions/encephalitis/'
  },
  {
    id: 'treatment-depends',
    question: 'Por que o tratamento da encefalite não é igual em todos os casos?',
    options: [
      { id: 'cause', text: 'Porque depende da causa e das complicações apresentadas' },
      { id: 'same', text: 'Na verdade, todos os casos recebem exatamente o mesmo tratamento' },
      { id: 'height', text: 'Porque depende somente da altura da pessoa' },
      { id: 'season', text: 'Porque depende apenas da estação do ano' }
    ],
    correctId: 'cause',
    explanation: 'Algumas causas virais podem exigir antivirais, enquanto formas autoimunes podem exigir terapias que modulam o sistema imune, além do tratamento de suporte.',
    sourceLabel: 'Mayo Clinic — Diagnosis and treatment',
    sourceUrl: 'https://www.mayoclinic.org/diseases-conditions/encephalitis/diagnosis-treatment/drc-20356142'
  },
  {
    id: 'autoimmune-treatment',
    question: 'Em uma encefalite confirmada como autoimune, qual abordagem pode fazer parte do tratamento?',
    options: [
      { id: 'immune', text: 'Tratamentos que modulam ou reduzem a resposta imune inadequada' },
      { id: 'antibiotic-only', text: 'Somente antibiótico em todos os casos' },
      { id: 'no-treatment', text: 'Nunca é necessário tratamento' },
      { id: 'exercise-only', text: 'Somente exercício físico intenso' }
    ],
    correctId: 'immune',
    explanation: 'Quando a causa é autoimune, podem ser usados tratamentos direcionados ao sistema imunológico, escolhidos pela equipe médica conforme o quadro.',
    sourceLabel: 'Mayo Clinic — Autoimmune encephalitis treatment',
    sourceUrl: 'https://www.mayoclinic.org/diseases-conditions/autoimmune-encephalitis/diagnosis-treatment/drc-20576406'
  },
  {
    id: 'recovery',
    question: 'A alta hospitalar significa necessariamente que todos os efeitos da encefalite terminaram?',
    options: [
      { id: 'no', text: 'Não. Algumas pessoas podem precisar de acompanhamento e reabilitação' },
      { id: 'yes', text: 'Sim. A recuperação é sempre imediata e completa na alta' },
      { id: 'never', text: 'Não existe possibilidade de recuperação' },
      { id: 'same-day', text: 'Todos recuperam memória e movimento no mesmo dia' }
    ],
    correctId: 'no',
    explanation: 'A recuperação varia. Podem existir sequelas de memória, linguagem, movimento, convulsões ou outras funções, e algumas pessoas precisam de reabilitação.',
    sourceLabel: 'OMS — Encephalitis technical brief',
    sourceUrl: 'https://www.who.int/news/item/17-02-2025-who-launches-new-technical-brief-on-encephalitis'
  },
  {
    id: 'prevention',
    question: 'Qual afirmação sobre prevenção é mais correta?',
    options: [
      { id: 'some', text: 'Algumas causas podem ser prevenidas, mas não existe uma única forma de prevenir toda encefalite' },
      { id: 'all', text: 'Toda encefalite é totalmente evitável com uma única vacina' },
      { id: 'none', text: 'Nenhuma causa de encefalite pode ser prevenida' },
      { id: 'water', text: 'Beber mais água impede qualquer tipo de encefalite' }
    ],
    correctId: 'some',
    explanation: 'A prevenção depende da causa. Vacinação, prevenção de algumas infecções e proteção contra vetores podem reduzir certos riscos, mas não cobrem todas as encefalites.',
    sourceLabel: 'OMS — Encephalitis technical brief',
    sourceUrl: 'https://www.who.int/publications/i/item/9789240106475'
  },
  {
    id: 'symptom-variety',
    question: 'Por que pessoas com encefalite podem apresentar manifestações muito diferentes?',
    options: [
      { id: 'networks', text: 'Porque diferentes causas e redes cerebrais podem ser afetadas de maneiras diferentes' },
      { id: 'same', text: 'Na verdade, todas apresentam exatamente os mesmos sintomas' },
      { id: 'eye-color', text: 'Porque os sintomas dependem principalmente da cor dos olhos' },
      { id: 'handedness', text: 'Porque dependem apenas de a pessoa ser destra ou canhota' }
    ],
    correctId: 'networks',
    explanation: 'A apresentação varia conforme a causa, a intensidade da inflamação, as redes cerebrais envolvidas e características individuais.',
    sourceLabel: 'Mayo Clinic — Symptoms and causes',
    sourceUrl: 'https://www.mayoclinic.org/diseases-conditions/encephalitis/symptoms-causes/syc-20356136'
  },
  {
    id: 'not-every-fever',
    question: 'Febre e dor de cabeça, sozinhas, significam necessariamente encefalite?',
    options: [
      { id: 'no', text: 'Não. São sintomas inespecíficos e precisam ser interpretados junto do quadro clínico' },
      { id: 'always', text: 'Sim. Toda febre com dor de cabeça é encefalite' },
      { id: 'never', text: 'Não, porque encefalite nunca causa febre' },
      { id: 'only-child', text: 'Sim, mas somente em crianças' }
    ],
    correctId: 'no',
    explanation: 'Febre e dor de cabeça podem ocorrer em muitas condições. A presença de sinais neurológicos, evolução e avaliação clínica é que orientam a investigação.',
    sourceLabel: 'Mayo Clinic — Symptoms and causes',
    sourceUrl: 'https://www.mayoclinic.org/diseases-conditions/encephalitis/symptoms-causes/syc-20356136'
  },
  {
    id: 'complex-functions',
    question: 'Ao explorar o cérebro 3D, por que o site avisa que funções complexas não pertencem a um único ponto?',
    options: [
      { id: 'networks', text: 'Porque memória, linguagem, comportamento e movimento dependem de redes distribuídas' },
      { id: 'single', text: 'Porque cada função fica sempre em um único ponto minúsculo' },
      { id: 'none', text: 'Porque regiões cerebrais não têm relação alguma com funções' },
      { id: 'random', text: 'Porque a localização das funções muda aleatoriamente a cada minuto' }
    ],
    correctId: 'networks',
    explanation: 'Regiões têm especializações, mas funções complexas resultam da atividade coordenada de múltiplas áreas e conexões.',
    sourceLabel: 'Contexto anatômico da experiência',
    sourceUrl: 'https://www.ninds.nih.gov/health-information/public-education/brain-basics/know-your-brain'
  }
];
