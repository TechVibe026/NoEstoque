import { capturarLink } from './app/core/auth/link-redefinicao';
import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';

// A página de recuperação de credenciais não carrega recursos externos.
if (/^\/redefinir-senha\/?$/.test(location.pathname)) {
  capturarLink();
}

bootstrapApplication(App, appConfig)
  .catch(() => console.error('Não foi possível iniciar o NoEstoque.'));
