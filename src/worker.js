// Worker do site: serve a página (pasta public) e a rota do autodiagnóstico.
import { handleDiagnostico, metodoNaoPermitido, statusConfig } from './diagnostico.js';

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    // Endereço principal com www: o domínio sem www redireciona para ele (melhor para o Google).
    if (url.hostname === 'suzaneantunes.com.br') {
      url.hostname = 'www.suzaneantunes.com.br';
      return Response.redirect(url.toString(), 301);
    }
    if (url.pathname === '/api/status') return statusConfig(env);
    if (url.pathname === '/api/diagnostico') {
      return request.method === 'POST' ? handleDiagnostico(request, env, ctx) : metodoNaoPermitido();
    }
    return env.ASSETS.fetch(request);
  }
};
