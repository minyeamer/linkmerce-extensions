function cookieApiEndpoint(address, filename) {
  let url;
  try {
    url = new URL(address);
  } catch {
    throw new Error('Enter a valid HTTPS cookie API URL.');
  }
  if (url.protocol !== 'https:' || url.hostname.includes('*') || url.username || url.password || url.search || url.hash) {
    throw new Error('Use an HTTPS API URL without credentials, query parameters, or a fragment.');
  }
  if (!/^[A-Za-z0-9_-]{1,128}$/.test(filename)) {
    throw new Error('Enter a filename using letters, digits, hyphens, or underscores.');
  }
  url.pathname = url.pathname.replace(/\/+$/, '') + '/' + filename;
  return url;
}

function cookieApiPermission(url) {
  return 'https://' + url.host + '/*';
}

function validateCookieApiToken(token) {
  if (!/^[A-Za-z0-9_-]{32,}$/.test(token)) {
    throw new Error('Enter a valid cookie API token of at least 32 characters.');
  }
}

async function sendCookieToApi(url, token, cookie) {
  if (!(await chrome.permissions.contains({ origins: [cookieApiPermission(url)] }))) {
    throw new Error('Run Extract & Send once and grant access to the API server.');
  }

  let response;
  try {
    response = await fetch(url.href, {
      method: 'POST',
      headers: {
        'Authorization': 'Bearer ' + token,
        'Content-Type': 'text/plain; charset=utf-8',
      },
      body: cookie,
      credentials: 'omit',
      redirect: 'error',
      signal: AbortSignal.timeout(20000),
    });
  } catch {
    throw new Error('Could not reach the cookie API. Check the address, network, and TLS certificate.');
  }
  if (response.status !== 204) {
    throw new Error('Cookie API update failed (HTTP ' + response.status + ').');
  }
}
