interface Env {
  ASSETS: Fetcher;
}

const CANONICAL_HOST = 'erg.monster';

function hasFileExtension(pathname: string): boolean {
  const lastSegment = pathname.split('/').pop() ?? '';
  return lastSegment.includes('.');
}

function toCanonicalUrl(requestUrl: URL): URL {
  const canonical = new URL(requestUrl.toString());
  canonical.protocol = 'https:';
  canonical.hostname = CANONICAL_HOST;
  canonical.port = '';

  // Match Astro trailingSlash: 'always' — skip root and asset-like paths.
  if (
    canonical.pathname !== '/' &&
    !canonical.pathname.endsWith('/') &&
    !hasFileExtension(canonical.pathname)
  ) {
    canonical.pathname = `${canonical.pathname}/`;
  }

  return canonical;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const canonical = toCanonicalUrl(url);

    const needsHostRedirect = url.hostname !== CANONICAL_HOST;
    const needsHttpsRedirect = url.protocol !== 'https:';
    const needsSlashRedirect = url.pathname !== canonical.pathname;

    if (needsHostRedirect || needsHttpsRedirect || needsSlashRedirect) {
      return Response.redirect(canonical.toString(), 301);
    }

    return env.ASSETS.fetch(request);
  },
};
