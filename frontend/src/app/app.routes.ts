import { Routes } from '@angular/router';
import { CursosComponent } from './features/cursos/cursos';
import { DisciplinasComponent } from './features/disciplinas/disciplinas';
import { PeriodosComponent } from './features/periodos/periodos';
import { GradeComponent } from './features/grade/grade';
import { GradeConsultaComponent } from './features/grade-consulta/grade-consulta';
import { ProfessoresComponent } from './features/professores/professores';
import { TurmasComponent } from './features/turmas/turmas';
import { SalasComponent } from './features/salas/salas';
import { HorariosComponent } from './features/horarios/horarios';
import { OfertasComponent } from './features/ofertas/ofertas';
import { DisponibilidadesComponent } from './features/disponibilidades/disponibilidades';
import { LoginComponent } from './features/login/login';
import { TrocarSenhaComponent } from './features/trocar-senha/trocar-senha';
import { UsuariosComponent } from './features/usuarios/usuarios';
import { ConfiguracoesComponent } from './features/configuracoes/configuracoes';
import { GradePublicaComponent } from './features/grade-publica/grade-publica';
import { ManualComponent } from './features/manual/manual';
import { ShellComponent } from './layout/shell/shell';
import { authGuard } from './core/auth/auth-guard';
import { papeisGuard } from './core/auth/papeis-guard';
import { trocarSenhaGuard } from './core/auth/trocar-senha-guard';

const escritaGuard = papeisGuard('ADMIN', 'COMISSAO');
const adminGuard = papeisGuard('ADMIN');

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: 'trocar-senha', component: TrocarSenhaComponent, canActivate: [trocarSenhaGuard] },
  { path: 'publica', component: GradePublicaComponent },
  { path: 'publica/:codigo', component: GradePublicaComponent },
  {
    path: '',
    component: ShellComponent,
    canActivate: [authGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'planejamento' },
      {
        path: 'cursos',
        component: CursosComponent,
        canActivate: [escritaGuard],
        data: { titulo: 'Cursos' },
      },
      {
        path: 'professores',
        component: ProfessoresComponent,
        canActivate: [escritaGuard],
        data: { titulo: 'Professores' },
      },
      {
        path: 'disciplinas',
        component: DisciplinasComponent,
        canActivate: [escritaGuard],
        data: { titulo: 'Disciplinas' },
      },
      {
        path: 'turmas',
        component: TurmasComponent,
        canActivate: [escritaGuard],
        data: { titulo: 'Turmas' },
      },
      {
        path: 'salas',
        component: SalasComponent,
        canActivate: [escritaGuard],
        data: { titulo: 'Salas' },
      },
      {
        path: 'periodos',
        component: PeriodosComponent,
        canActivate: [escritaGuard],
        data: { titulo: 'Períodos letivos' },
      },
      {
        path: 'horarios',
        component: HorariosComponent,
        canActivate: [adminGuard],
        data: { titulo: 'Horário de funcionamento' },
      },
      {
        path: 'ofertas',
        component: OfertasComponent,
        canActivate: [escritaGuard],
        data: { titulo: 'Ofertas' },
      },
      {
        path: 'disponibilidades',
        component: DisponibilidadesComponent,
        canActivate: [escritaGuard],
        data: { titulo: 'Disponibilidades' },
      },
      {
        path: 'planejamento',
        component: GradeComponent,
        canActivate: [escritaGuard],
        data: { titulo: 'Planejamento de Horários' },
      },
      {
        path: 'horarios-professor',
        component: GradeConsultaComponent,
        data: { titulo: 'Grade por professor', dimensao: 'professor' },
      },
      {
        path: 'horarios-sala',
        component: GradeConsultaComponent,
        data: { titulo: 'Grade por sala', dimensao: 'sala' },
      },
      {
        path: 'usuarios',
        component: UsuariosComponent,
        canActivate: [adminGuard],
        data: { titulo: 'Usuários' },
      },
      {
        path: 'configuracoes',
        component: ConfiguracoesComponent,
        data: { titulo: 'Configurações' },
      },
      {
        path: 'ajuda',
        component: ManualComponent,
        data: { titulo: 'Manual do usuário' },
      },
      {
        path: 'ajuda/:capitulo',
        component: ManualComponent,
        data: { titulo: 'Manual do usuário' },
      },
      { path: '**', redirectTo: 'planejamento' },
    ],
  },
];
