import { Routes } from '@angular/router';
import { Dashboard } from './pages/dashboard/dashboard';
import { Produtos } from './pages/produtos/produtos';
import { EmDesenvolvimento } from './pages/em-desenvolvimento/em-desenvolvimento';
import { Autenticacao } from './pages/autenticacao/autenticacao';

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
    component: EmDesenvolvimento,
    title: 'Movimentações | NoEstoque',
    data: { titulo: 'Movimentações' },
  },
  {
    path: 'conferencia',
    component: EmDesenvolvimento,
    title: 'Conferência | NoEstoque',
    data: { titulo: 'Conferência' },
  },
  {
    path: 'aprovacoes',
    component: EmDesenvolvimento,
    title: 'Aprovações | NoEstoque',
    data: { titulo: 'Aprovações' },
  },
  {
    path: 'equipe',
    component: EmDesenvolvimento,
    title: 'Equipe | NoEstoque',
    data: { titulo: 'Equipe' },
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
