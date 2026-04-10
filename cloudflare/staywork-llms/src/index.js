import { llmsContent } from './content.js'

const llmsHeaders = {
  'content-type': 'text/markdown; charset=utf-8',
  'cache-control': 'public, max-age=3600',
  'x-robots-tag': 'all',
  'access-control-allow-origin': '*',
}

function buildHomeResponse(origin) {
  const body = [
    'StayWork CDMX llms worker',
    '',
    `Use ${origin}/llms.txt for the markdown discovery file.`,
  ].join('\n')

  return new Response(body, {
    status: 200,
    headers: {
      'content-type': 'text/plain; charset=utf-8',
      'cache-control': 'public, max-age=300',
    },
  })
}

export default {
  async fetch(request) {
    const url = new URL(request.url)

    if (url.pathname === '/llms.txt') {
      return new Response(llmsContent, {
        status: 200,
        headers: llmsHeaders,
      })
    }

    if (url.pathname === '/health') {
      return new Response('ok', {
        status: 200,
        headers: {
          'content-type': 'text/plain; charset=utf-8',
        },
      })
    }

    return buildHomeResponse(url.origin)
  },
}
