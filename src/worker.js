// Worker do site: serve a página (pasta public) e a rota do autodiagnóstico.
import { handleDiagnostico, metodoNaoPermitido, statusConfig } from './diagnostico.js';

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    // Endereço principal com www: o domínio sem www redireciona para ele (melhor para o Google).
    // Só para páginas (GET/HEAD). A rota /api nunca é redirecionada, para não perder o POST do diagnóstico.
    if (url.hostname === 'suzaneantunes.com.br' && !url.pathname.startsWith('/api/') && (request.method === 'GET' || request.method === 'HEAD')) {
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
