import { Routes } from '@angular/router';
import { Dashboard } from './pages/dashboard/dashboard';
import { Produtos } from './pages/produtos/produtos';
import { EmDesenvolvimento } from './pages/em-desenvolvimento/em-desenvolvimento';
import { Autenticacao } from './pages/autenticacao/autenticacao';
import { Movimentacoes } from './pages/movimentacoes/movimentacoes';
import { Conferencia } from './pages/conferencia/conferencia';
import { Aprovacoes } from './pages/aprovacoes/aprovacoes';
import { Equipe } from './pages/equipe/equipe';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'dashboard',
    pathMatch: 'full',
  },
  {
    path: 'login',
    component: Autenticacao,
    title: 'Entrar | NoEstoque',
    data: { modo: 'login', layoutPublico: true },
  },
  {
    path: 'recuperar-senha',
    component: Autenticacao,
    title: 'Recuperar senha | NoEstoque',
    data: { modo: 'recuperacao', layoutPublico: true },
  },
  {
    path: 'dashboard',
    component: Dashboard,
    title: 'Visão geral | NoEstoque',
  },
  {
    path: 'produtos',
    component: Produtos,
    title: 'Produtos | NoEstoque',
  },
  {
    path: 'movimentacoes',
    component: Movimentacoes,
    title: 'Movimentações | NoEstoque',
  },
  {
    path: 'conferencia',
    component: Conferencia,
    title: 'Conferência | NoEstoque',
  },
  {
    path: 'aprovacoes',
    component: Aprovacoes,
    title: 'Aprovações | NoEstoque',
  },
  {
    path: 'equipe',
    component: Equipe,
    title: 'Equipe | NoEstoque',
  },
  {
    path: 'personalizacao',
    component: EmDesenvolvimento,
    title: 'Personalização | NoEstoque',
    data: { titulo: 'Personalização' },
  },
  {
    path: '**',
    redirectTo: 'dashboard',
  },
];
