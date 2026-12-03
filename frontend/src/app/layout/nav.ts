import { PapelUsuario } from '../core/models/usuario.models';

export interface ItemNav {
  readonly rota: string;
  readonly rotulo: string;
  readonly icone: string;
  readonly papeis?: readonly PapelUsuario[];
}

export interface GrupoNav {
  readonly titulo: string | null;
  readonly itens: readonly ItemNav[];
}

const ESCRITA: readonly PapelUsuario[] = ['ADMIN', 'COMISSAO'];

export const NAV: readonly GrupoNav[] = [
  {
    titulo: 'Cadastros',
    itens: [
      {
        rota: '/periodos',
        rotulo: 'Períodos letivos',
        icone: 'lucideCalendarRange',
        papeis: ESCRITA,
      },
      {
        rota: '/horarios',
        rotulo: 'Horário de funcionamento',
        icone: 'lucideClock',
        papeis: ['ADMIN'],
      },
      { rota: '/cursos', rotulo: 'Cursos', icone: 'lucideSchool', papeis: ESCRITA },
      { rota: '/disciplinas', rotulo: 'Disciplinas', icone: 'lucideBookOpen', papeis: ESCRITA },
      { rota: '/turmas', rotulo: 'Turmas', icone: 'lucideGraduationCap', papeis: ESCRITA },
      { rota: '/professores', rotulo: 'Professores', icone: 'lucideUsers', papeis: ESCRITA },
      { rota: '/salas', rotulo: 'Salas', icone: 'lucideLandmark', papeis: ESCRITA },
    ],
  },
  {
    titulo: 'Planejamento',
    itens: [
      { rota: '/ofertas', rotulo: 'Ofertas', icone: 'lucideLayers', papeis: ESCRITA },
      {
        rota: '/disponibilidades',
        rotulo: 'Disponibilidades',
        icone: 'lucideCalendarDays',
        papeis: ESCRITA,
      },
      {
        rota: '/planejamento',
        rotulo: 'Planejamento de Horários',
        icone: 'lucideTable',
        papeis: ESCRITA,
      },
    ],
  },
  {
    titulo: 'Consultas',
    itens: [
      { rota: '/horarios-professor', rotulo: 'Grade por professor', icone: 'lucideUserRound' },
      { rota: '/horarios-sala', rotulo: 'Grade por sala', icone: 'lucideDoorOpen' },
    ],
  },
  {
    titulo: 'Administração',
    itens: [
      {
        rota: '/usuarios',
        rotulo: 'Usuários',
        icone: 'lucideShieldUser',
        papeis: ['ADMIN'],
      },
      { rota: '/configuracoes', rotulo: 'Configurações', icone: 'lucideSettings' },
    ],
  },
  {
    titulo: 'Ajuda',
    itens: [{ rota: '/ajuda', rotulo: 'Manual do usuário', icone: 'lucideCircleHelp' }],
  },
];
