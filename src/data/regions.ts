import type { BrainRegion } from '../types';

export const brainRegions: BrainRegion[] = [
  {
    id: 'frontal',
    name: 'Lobo frontal',
    description: 'Participa de redes relacionadas a planejamento, controle do comportamento, atenção, movimento voluntário e produção da linguagem. Alterações cerebrais podem afetar essas funções de maneiras muito diferentes.',
    functions: ['planejamento', 'comportamento', 'atenção', 'movimento', 'linguagem'],
    position: [-0.72, 0.42, 1.08],
    cameraPosition: [-2.75, 1.25, 4.45]
  },
  {
    id: 'parietal',
    name: 'Lobo parietal',
    description: 'Integra informações sensoriais e participa da percepção espacial, atenção e representação do corpo. Essas funções dependem de circuitos distribuídos e conectados a outras regiões.',
    functions: ['sensibilidade', 'percepção espacial', 'atenção', 'integração'],
    position: [0.18, 1.02, 0.22],
    cameraPosition: [0.45, 3.55, 3.75]
  },
  {
    id: 'temporal',
    name: 'Lobo temporal',
    description: 'Tem papel importante em memória, processamento auditivo e linguagem. Algumas encefalites podem produzir alterações marcantes de memória, comportamento, linguagem ou convulsões, mas o padrão depende da causa e do indivíduo.',
    functions: ['memória', 'audição', 'linguagem', 'reconhecimento'],
    position: [-0.95, -0.12, 0.34],
    cameraPosition: [-4.05, 0.05, 2.65]
  },
  {
    id: 'occipital',
    name: 'Lobo occipital',
    description: 'É fortemente associado ao processamento visual. Alterações em redes visuais podem produzir diferentes sintomas, mas visão também depende de conexões que atravessam várias partes do cérebro.',
    functions: ['visão', 'interpretação visual', 'integração visual'],
    position: [0.64, 0.32, -1.12],
    cameraPosition: [2.65, 0.75, -4.15]
  },
  {
    id: 'cerebellum',
    name: 'Cerebelo',
    description: 'Contribui para coordenação, equilíbrio, precisão dos movimentos e aprendizado motor. Também participa de redes cognitivas mais amplas.',
    functions: ['coordenação', 'equilíbrio', 'precisão', 'aprendizado motor'],
    position: [0.55, -0.72, -0.86],
    cameraPosition: [2.65, -1.7, -3.55]
  },
  {
    id: 'brainstem',
    name: 'Tronco encefálico',
    description: 'Conecta o cérebro à medula e participa de funções vitais e de vias que atravessam o sistema nervoso. Comprometimento de estruturas profundas pode ser especialmente grave.',
    functions: ['vigília', 'respiração', 'vias motoras', 'vias sensitivas'],
    position: [0.05, -1.18, -0.12],
    cameraPosition: [1.45, -3.2, 2.75]
  }
];
