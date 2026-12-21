(() => {
  const storageKey = "maher-portfolio-theme";
  const preference = window.matchMedia("(prefers-color-scheme: dark)");
  let savedTheme;
  try { savedTheme = localStorage.getItem(storageKey); } catch {}
  const validTheme = savedTheme === "light" || savedTheme === "dark";
  document.documentElement.dataset.theme = validTheme ? savedTheme : preference.matches ? "dark" : "light";
})();
