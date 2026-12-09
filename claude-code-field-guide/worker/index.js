// Minimal Worker so the project has a script alongside its static assets.
// Requests matching a file in ./dist are served by the assets layer before
// reaching this handler; anything else falls through to the assets binding.
export default {
  fetch(request, env) {
    return env.ASSETS.fetch(request);
  },
};
