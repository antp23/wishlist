(function () {
  const grid = document.getElementById("wishes");
  const cards = Array.from(grid.querySelectorAll(".card"));
  const sortEl = document.getElementById("sort");
  const chips = Array.from(document.querySelectorAll(".chip"));
  const surpriseBtn = document.getElementById("surprise-btn");
  const statusEl = document.getElementById("status");
  const emptyEl = document.getElementById("empty");

  let filter = "all";
  let lastPickId = null;

  function usdPrice(card) {
    if (!card.dataset.price) return null;
    const price = Number(card.dataset.price);
    return Number.isFinite(price) ? price : null;
  }

  function matches(card) {
    const price = usdPrice(card);
    if (filter === "all") return true;
    if (price === null) return false;
    if (filter === "under-200") return price < 200;
    if (filter === "mid") return price >= 200 && price <= 400;
    if (filter === "over-400") return price > 400;
    return true;
  }

  function visibleCards() {
    return cards.filter(function (card) {
      return !card.hidden;
    });
  }

  function apply() {
    const sort = sortEl.value;
    const ordered = cards.slice().sort(function (a, b) {
      if (sort === "price-asc" || sort === "price-desc") {
        const priceA = usdPrice(a);
        const priceB = usdPrice(b);
        if (priceA === null && priceB === null) return Number(a.dataset.order) - Number(b.dataset.order);
        if (priceA === null) return 1;
        if (priceB === null) return -1;
        return sort === "price-asc" ? priceA - priceB : priceB - priceA;
      }
      return Number(a.dataset.order) - Number(b.dataset.order);
    });

    ordered.forEach(function (card) {
      grid.appendChild(card);
      card.hidden = !matches(card);
      card.classList.remove("is-picked");
    });

    const shown = visibleCards();
    emptyEl.hidden = shown.length > 0;
    const label = shown.length === 1 ? "wish" : "wishes";
    statusEl.textContent = "Showing " + shown.length + " " + label + ".";
  }

  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      filter = chip.dataset.filter;
      chips.forEach(function (other) {
        const on = other === chip;
        other.classList.toggle("is-on", on);
        other.setAttribute("aria-pressed", on ? "true" : "false");
      });
      apply();
    });
  });

  sortEl.addEventListener("change", apply);

  surpriseBtn.addEventListener("click", function () {
    const shown = visibleCards();
    if (!shown.length) {
      statusEl.textContent = "Nothing to pick in this filter.";
      return;
    }

    let pool = shown;
    if (shown.length > 1 && lastPickId) {
      pool = shown.filter(function (card) {
        return card.id !== lastPickId;
      });
    }

    const pick = pool[Math.floor(Math.random() * pool.length)];
    lastPickId = pick.id;
    shown.forEach(function (card) {
      card.classList.toggle("is-picked", card === pick);
    });

    const name = pick.querySelector("h2").textContent;
    const price = pick.querySelector(".price").textContent;
    statusEl.textContent = "How about " + name + " for " + price + "?";
    pick.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "center" });
    pick.querySelector(".view").focus({ preventScroll: true });
  });

  apply();
})();
