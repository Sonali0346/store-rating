const http = require('http');
const urls = ['http://127.0.0.1:5000/', 'http://127.0.0.1:3000/'];

function fetchUrl(url) {
  return new Promise((resolve) => {
    const u = new URL(url);
    const req = http.get({ hostname: u.hostname, port: u.port, path: u.pathname, agent: false }, (res) => {
      let body = '';
      res.on('data', (chunk) => { body += chunk; });
      res.on('end', () => {
        resolve({ url, status: res.statusCode, headers: res.headers, body: body.slice(0, 400) });
      });
    });
    req.on('error', (err) => {
      resolve({ url, error: err.message });
    });
  });
}

(async () => {
  for (const url of urls) {
    const result = await fetchUrl(url);
    console.log('====', result.url, '====');
    if (result.error) {
      console.log('ERROR:', result.error);
    } else {
      console.log('STATUS:', result.status);
      console.log('BODY:', result.body.replace(/\n/g, ' '));
      console.log('HEADERS:', JSON.stringify(result.headers));
    }
  }
})();