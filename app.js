// Grand Theft Opus — bootstrap. #host = host (setup + the shared Stage with its control bar), #remote = host's phone remote, #stage = legacy shared screen, otherwise = player.
(function () {
  const run = location.hash === "#host" ? window.GTO_HOST : location.hash === "#remote" ? window.GTO_REMOTE : location.hash === "#stage" ? window.GTO_STAGE : window.GTO_PLAYER;
  window.addEventListener("hashchange", () => location.reload());
  run().catch(err => {
    console.error(err);
    window.GTO_FAIL(`Couldn't connect to the game server.<br><span class="dim" style="font-size:13px">${window.GTO.esc(err && err.message || err)}</span><br>Check your internet connection (a work network or ad blocker can block it; try another network) and try again.`, true);
  });
})();
