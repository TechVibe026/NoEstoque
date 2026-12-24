import { Component } from '@angular/core';
import { apenasVisitante, protegerArea } from './core/auth/auth.guard';
import { Feedback } from './shared/feedback/feedback';
import { CanDeactivateFn, Routes } from '@angular/router';
import { Autenticacao } from './pages/autenticacao/autenticacao';


@Component({
  imports: [Feedback],
  template: '<app-feedback tipo="acesso-negado" titulo="Acesso negado" mensagem="Seu perfil não permite este acesso. Escolha outra área no menu." />',
})
class AcessoNegado {}

const aguardarEnvio: CanDeactivateFn<Autenticacao> = (tela) => !tela?.carregando();

export const routes: Routes = [
  {
    path: '',
    component: Autenticacao,
    canActivate: [protegerArea()],
    runGuardsAndResolvers: 'always',
    pathMatch: 'full',
  },
  {
    path: 'login',
    canActivate: [apenasVisitante],
    runGuardsAndResolvers: 'always',
    component: Autenticacao,
    canDeactivate: [aguardarEnvio],
    title: 'Entrar | NoEstoque',
    data: { modo: 'login', layoutPublico: true },
  },
  {
    path: 'recuperar-senha',
    canActivate: [apenasVisitante],
    runGuardsAndResolvers: 'always',
    component: Autenticacao,
    canDeactivate: [aguardarEnvio],
    title: 'Recuperar senha | NoEstoque',
    data: { modo: 'recuperacao', layoutPublico: true },
  },
  {
    path: 'redefinir-senha',
    component: Autenticacao,
    canDeactivate: [aguardarEnvio],
    title: 'Redefinir senha | NoEstoque',
    data: { modo: 'redefinicao', layoutPublico: true },
  },
  {
    path: 'acesso-negado',
    component: AcessoNegado,
    title: 'Acesso negado | NoEstoque',
    canActivate: [protegerArea('acesso-negado')],
    runGuardsAndResolvers: 'always',
  },
  {
    path: 'dashboard',
    canActivate: [protegerArea('dashboard')],
    runGuardsAndResolvers: 'always',
    loadComponent: () => import('./pages/dashboard/dashboard').then((m) => m.Dashboard),
    title: 'Visão geral | NoEstoque',
  },
  {
    path: 'produtos',
    canActivate: [protegerArea('produtos')],
    runGuardsAndResolvers: 'always',
    loadComponent: () => import('./pages/produtos/produtos').then((m) => m.Produtos),
    title: 'Produtos | NoEstoque',
  },
  {
    path: 'movimentacoes',
    canActivate: [protegerArea('movimentacoes')],
    runGuardsAndResolvers: 'always',
    loadComponent: () => import('./pages/movimentacoes/movimentacoes').then((m) => m.Movimentacoes),
    title: 'Movimentações | NoEstoque',
  },
  {
    path: 'conferencia',
    canActivate: [protegerArea('conferencia')],
    runGuardsAndResolvers: 'always',
    loadComponent: () => import('./pages/conferencia/conferencia').then((m) => m.Conferencia),
    title: 'Conferência | NoEstoque',
  },
  {
    path: 'aprovacoes',
    canActivate: [protegerArea('aprovacoes')],
    runGuardsAndResolvers: 'always',
    loadComponent: () => import('./pages/aprovacoes/aprovacoes').then((m) => m.Aprovacoes),
    title: 'Aprovações | NoEstoque',
  },
  {
    path: 'equipe',
    canActivate: [protegerArea('equipe')],
    runGuardsAndResolvers: 'always',
    loadComponent: () => import('./pages/equipe/equipe').then((m) => m.Equipe),
    title: 'Equipe | NoEstoque',
  },
  {
    path: 'personalizacao',
    canActivate: [protegerArea('personalizacao')],
    runGuardsAndResolvers: 'always',
    loadComponent: () => import('./pages/configuracoes/configuracoes').then((m) => m.Configuracoes),
    title: 'Configurações da empresa | NoEstoque',
  },
  {
    path: '**',
    redirectTo: '',
  },
];
