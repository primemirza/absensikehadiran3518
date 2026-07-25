// Redirects to a Google Apps Script web app after a Google Form iframe is
// submitted. The form reloads the iframe on submit, so the second load event
// marks the submission.
function initGformRedirect(iframe) {
  const redirectUrl = iframe.dataset.redirectUrl;
  if (!redirectUrl) return;
  let load = 0;
  iframe.addEventListener('load', function () {
    load++;
    if (load > 1) {
      document.location = redirectUrl;
    }
  });
}

document.querySelectorAll('iframe[data-redirect-url]').forEach(initGformRedirect);
