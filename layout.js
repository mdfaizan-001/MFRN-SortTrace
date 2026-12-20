(function () {
  const NAV_ITEMS = [
    { href: "index.html", label: "Home" },
    { href: "visualizer.html", label: "Visualizer" },
    { href: "benchmark.html", label: "Benchmark" },
    { href: "about.html", label: "About" }
  ];

  const currentPage =
    window.location.pathname.split("/").pop() || "index.html";

  function renderHeader() {
    const mount = document.getElementById("site-header");
    if (!mount) return;

    const linksHtml = NAV_ITEMS.map((item) => {
      const activeClass = currentPage === item.href ? " class=\"active\"" : "";
      return `<a href="${item.href}"${activeClass}>${item.label}</a>`;
    }).join("");

    mount.innerHTML = `
      <header class="site-header">
        <div class="container nav-wrap">
          <a class="brand" href="index.html">
            <img
              class="brand-mark brand-logo"
              src="MFRN SortTrace-logo.png"
              alt="MFRN SortTrace logo"
              width="34"
              height="34"
            />
            <span>MFRN SortTrace</span>
          </a>
          <nav class="nav-links" aria-label="Primary Navigation">
            ${linksHtml}
          </nav>
        </div>
      </header>
    `;
  }

  function renderFooter() {
    const mount = document.getElementById("site-footer");
    if (!mount) return;

    mount.innerHTML = `
      <footer class="site-footer">
        <div class="container footer-wrap">
          <div>
            <strong>MFRN</strong> \u00b7 Built by Mohammad Faizan \u00b7 MFRN SortTrace
          </div>
          <div class="footer-links">
            <a href="visualizer.html">Visualizer</a>
            <a href="benchmark.html">Benchmark</a>
            <a href="about.html">About</a>
          </div>
        </div>
      </footer>
    `;
  }

  renderHeader();
  renderFooter();
})();