// netlify/functions/gdfb-proxy.js
// Leitet WMS-Requests an gdfbmapserver.marum.de weiter (kein CORS dort)

const https = require('https');

exports.handler = async function(event) {
  // Query-String 1:1 durchreichen
  const qs = event.rawQuery || new URLSearchParams(event.queryStringParameters).toString();
  const targetUrl = `https://gdfbmapserver.marum.de/cgi-bin/mapserv?${qs}`;

  return new Promise((resolve) => {
    https.get(targetUrl, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        resolve({
          statusCode: 200,
          headers: {
            'Access-Control-Allow-Origin': '*',
            'Content-Type': res.headers['content-type'] || 'text/html',
          },
          body: body,
        });
      });
    }).on('error', (err) => {
      resolve({ statusCode: 502, body: 'Proxy error: ' + err.message });
    });
  });
};
