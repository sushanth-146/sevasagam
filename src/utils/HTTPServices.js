import { clearStoredAuthState, getBrahmashreeAuthHeaders } from './authSession';
import { getSessionExpiredState, triggerSessionExpired } from './sessionExpiry';

const DEFAULT_HEADERS = {
  Accept: 'application/json',
};

const tryParseJson = value => {
  if (typeof value !== 'string') {
    return value;
  }

  const trimmedValue = value.trim();

  if (!trimmedValue) {
    return value;
  }

  if (
    (trimmedValue.startsWith('{') && trimmedValue.endsWith('}'))
    || (trimmedValue.startsWith('[') && trimmedValue.endsWith(']'))
  ) {
    try {
      return JSON.parse(trimmedValue);
    } catch (error) {
      return value;
    }
  }

  return value;
};

const parseResponse = async response => {
  const contentType = response?.headers?.get('content-type') ?? '';
  const isJson = contentType.toLowerCase().includes('application/json');
  const data = isJson
    ? await response.json()
    : tryParseJson(await response.text());

  return {
    ok: response.ok,
    status: response.status,
    data,
  };
};

const isBrahmashreeUrl = url =>
  String(url || '').toLowerCase().includes('api.brahmashree.in');

const buildHeaders = async (url, config = {}) => {
  const brahmashreeRequest = isBrahmashreeUrl(url);
  const authHeaders = isBrahmashreeUrl(url) && !config.skipAuth
    ? await getBrahmashreeAuthHeaders()
    : {};
  const customHeaders = config.headers || {};
  const hasAcceptHeader = Object.keys(customHeaders).some(
    key => key.toLowerCase() === 'accept',
  );

  return {
    ...DEFAULT_HEADERS,
    ...(brahmashreeRequest && !hasAcceptHeader ? { Accept: 'text/plain' } : {}),
    ...authHeaders,
    ...customHeaders,
  };
};

const buildBody = (body, headers) => {
  if (body === undefined) {
    return undefined;
  }

  const contentTypeHeaderKey = Object.keys(headers || {}).find(
    key => key.toLowerCase() === 'content-type',
  );
  const contentType = contentTypeHeaderKey
    ? String(headers[contentTypeHeaderKey] || '').toLowerCase()
    : '';
  const shouldSerializeJson =
    body !== null &&
    typeof body === 'object' &&
    !(body instanceof FormData) &&
    (!contentType || contentType.includes('application/json'));

  if (shouldSerializeJson) {
    if (!contentTypeHeaderKey) {
      headers['Content-Type'] = 'application/json';
    }
    return JSON.stringify(body);
  }

  return body;
};

const httpService = {
  request: async (url, config = {}) => {
    const headers = await buildHeaders(url, config);
    const response = await fetch(url, {
      ...config,
      headers,
      body: buildBody(config.body, headers),
    });
    const parsedResponse = await parseResponse(response);

    if (
      isBrahmashreeUrl(url)
      && !config.skipAuth
      && [401, 403].includes(parsedResponse.status)
    ) {
      await clearStoredAuthState();
      if (!getSessionExpiredState()) {
        triggerSessionExpired({
          status: parsedResponse.status,
        });
      }
    }

    return parsedResponse;
  },
  get: async (url, config = {}) => {
    return httpService.request(url, {
      method: 'GET',
      ...config,
    });
  },
  post: async (url, body, config = {}) =>
    httpService.request(url, {
      method: 'POST',
      ...config,
      body,
    }),
};

export default httpService;
