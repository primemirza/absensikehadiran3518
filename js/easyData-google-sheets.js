// Google Sheets

const GS_SCOPE = "https://www.googleapis.com/auth/spreadsheets.readonly";
const GS_API_URL = "https://sheets.googleapis.com/$discovery/rest?version=v4";
const GS_LOADED_EVENT = 'gapi-loaded';
const GS_ERROR_EVENT = 'gapi-error';

function dispatchGapiError(error) {
  console.error(error);
  document.dispatchEvent(new CustomEvent(GS_ERROR_EVENT, { detail: error }));
  return error;
}

function toError(e, fallbackMessage) {
  if (e instanceof Error) return e;
  const message = (e && (e.message || (e.result && e.result.error && e.result.error.message) || e.error || e.details)) || fallbackMessage;
  const error = new Error(message);
  error.cause = e;
  return error;
}

function loadGapiModules(modules) {
  return new Promise((resolve, reject) => {
    if (typeof gapi === 'undefined' || !gapi.load) {
      reject(new Error('Google API script (apis.google.com/js/api.js) is not available'));
      return;
    }
    gapi.load(modules, {
      callback: resolve,
      onerror: (e) => reject(toError(e, 'Failed to load Google API modules: ' + modules)),
      timeout: 30000,
      ontimeout: () => reject(new Error('Timed out loading Google API modules: ' + modules))
    });
  });
}

function initOAuthClient(credentials = null) {
  let ready;

  if (credentials && typeof credentials.clientId === 'string') {
    ready = loadGapiModules('client:auth2')
      .then(() => gapi.auth2.init({ client_id: credentials.clientId }))
      .catch((e) => { throw toError(e, 'Failed to initialize Google OAuth client'); });
  } else if (credentials && typeof credentials.apiKey === 'string') {
    ready = loadGapiModules('client')
      .then(() => gapi.client.setApiKey(credentials.apiKey))
      .catch((e) => { throw toError(e, 'Failed to initialize Google API client'); });
  } else {
    ready = Promise.reject(new Error('clientId or apiKey not defined'));
  }

  return ready.then(
    () => document.dispatchEvent(new Event(GS_LOADED_EVENT)),
    (e) => { throw dispatchGapiError(e); }
  );
}

function signIn(scope = GS_SCOPE) {
  return gapi.auth2.getAuthInstance().signIn({ scope }).then(() => {
    setCookie('guser-loggedin', 'true', 1);
    location.reload();
  }, (e) => { throw dispatchGapiError(toError(e, 'Google sign in failed')); });
}

function signOut() {
  return gapi.auth2.getAuthInstance().signOut().then(() => {
    setCookie('guser-loggedin', 'true', -1);
    location.reload();
  }, (e) => { throw dispatchGapiError(toError(e, 'Google sign out failed')); });
}

function loadClient(apiPath = GS_API_URL) {
  if (typeof gapi === 'undefined' || !gapi.client) {
    return Promise.reject(new Error('Google API client is not initialized'));
  }
  return Promise.resolve(gapi.client.load(apiPath))
    .catch((e) => { throw toError(e, 'Failed to load Google Sheets API discovery document'); });
}

function getValues(query, cb, err) {
  return loadClient()
    .then(() => gapi.client.sheets.spreadsheets.values.get(query))
    .then(
      (res) => (cb ? cb(res) : res),
      (e) => {
        const error = dispatchGapiError(toError(e, 'Failed to read spreadsheet values'));
        if (!err) throw error;
        return err(error);
      }
    );
}

function getPublicValues(query, cb, err) {
  return getValues(query, cb, err);
}

function isSignedIn() {
  if (getCookie('guser-loggedin') === 'true') return true;
  return false;
}

function setCookie(cname = 'guser-loggedin', cvalue, exdays) {
  const d = new Date();
  d.setTime(d.getTime() + (exdays * 24 * 60 * 60 * 1000));
  let expires = "expires=" + d.toUTCString();
  document.cookie = cname + "=" + cvalue + ";" + expires + ";path=/";
}

function getCookie(cname) {
  let name = cname + "=";
  let ca = document.cookie.split(';');
  for (let i = 0; i < ca.length; i++) {
    let c = ca[i];
    while (c.charAt(0) == ' ') {
      c = c.substring(1);
    }
    if (c.indexOf(name) == 0) {
      return c.substring(name.length, c.length);
    }
  }
  return "";
}
