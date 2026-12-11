// Fills the base name on token-help.html from the one place it is defined,
// so the instructions cannot drift from the store if CEI renames the base.
(function () {
  const store = window.CCBETeamStuff;
  if (!store) return;
  document.querySelectorAll('.ts-base-name').forEach((el) => { el.textContent = store.BASE_NAME; });
})();
