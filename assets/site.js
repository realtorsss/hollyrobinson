{
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const homes = window.LISTINGS || [];
  const usd = n => "$" + Math.round(n).toLocaleString("en-US");
  const short = n => n >= 1e6 ? "$" + (n / 1e6).toFixed(1) + "M" : "$" + Math.round(n / 1000) + "K";
  const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const plural = (n, w) => `<b>${n}</b> ${w}${n === 1 ? "" : "s"}`;
  // Built from parts, because "YYYY-MM-DD" alone parses as UTC and shows a day early here.
  const day = s => { const [y, m, d] = s.split("-"); return new Date(y, m - 1, d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }); };
  const place = h => `${h.street}, ${h.city}, WA ${h.zip}`;
  const mapUrl = h => "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(place(h));
  const askUrl = h => `index.html?home=${encodeURIComponent(h.id)}#contact`;

  const photo = (h, sizes, lazy) => `<button class="shot" type="button" data-photo="${esc(h.id)}" aria-label="Enlarge photo of ${esc(h.street)}">
    <img src="images/listings/${esc(h.photo)}-720.webp" srcset="images/listings/${esc(h.photo)}-720.webp 720w, images/listings/${esc(h.photo)}.webp 1170w" sizes="${sizes}" width="1350" height="900" alt="${esc(h.alt)}"${lazy ? ' loading="lazy"' : ""}>
    <span class="tag ${h.status === "active" ? "active" : ""}">${h.status === "active" ? "For sale" : "Sold " + day(h.sold)}</span></button>`;
  const spec = h => `<ul class="spec"><li>${plural(h.beds, "bed")}</li><li>${plural(h.baths, "bath")}</li><li><b>${h.sqft.toLocaleString("en-US")}</b> sq ft</li></ul>`;
  const card = (h, sizes) => `<article class="home" id="${esc(h.id)}">${photo(h, sizes, true)}
    <h3>${usd(h.price)}</h3><p class="addr">${esc(h.street)}<br>${esc(h.city)}, WA ${esc(h.zip)}</p>${spec(h)}${h.status === "sold" ? `<p class="side">Holly represented the ${h.side}</p>` : ""}
    <p class="links"><a href="${askUrl(h)}">${h.status === "active" ? "Ask about this home" : "Ask about homes like this"}</a><a href="${mapUrl(h)}" target="_blank" rel="noopener">Map</a></p></article>`;

  const row = h => `<li><div><b>${esc(h.street)}</b>${esc(h.city)}, WA ${esc(h.zip)}</div><span>${h.side === "buyer" ? "Represented the buyer" : "Represented the seller"}</span><span>${day(h.sold)}</span><strong>${usd(h.price)}</strong></li>`;

  /* menu */
  const menu = $(".menu"), nav = $("#nav");
  const setMenu = open => { nav.classList.toggle("open", open); menu.setAttribute("aria-expanded", open); };
  menu.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
  nav.addEventListener("click", e => e.target.closest("a") && setMenu(false));
  document.addEventListener("click", e => e.target.closest(".top") || setMenu(false));
  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && nav.classList.contains("open")) { setMenu(false); menu.focus(); }
  });

  /* enlarged photo */
  const box = $("#photo");
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-photo]");
    if (!b || !box) return;
    const h = homes.find(x => x.id === b.dataset.photo);
    const img = $("img", box);
    img.src = `images/listings/${h.photo}.webp`;
    img.alt = h.alt;
    $("p", box).textContent = `${place(h)} · ${usd(h.price)}`;
    box.showModal();
  });
  box?.addEventListener("click", e => { if (e.target === box || e.target.closest("button")) box.close(); });

  /* featured home and payment estimate */
  const feature = $("#feature"), active = homes.find(h => h.status === "active" && h.photo);
  if (feature && !active) $("#for-sale").remove();
  if (feature && active) {
    feature.innerHTML = `${photo(active, "(max-width:960px) 92vw, 720px")}
      <div><p class="price">${usd(active.price)}</p><p class="addr">${esc(active.street)}<br>${esc(active.city)}, WA ${esc(active.zip)}</p>${spec(active)}
      <p class="acts"><a class="btn rose" href="${askUrl(active)}" data-home="${esc(active.id)}">Ask about this home</a><a class="btn line" href="${mapUrl(active)}" target="_blank" rel="noopener">View map</a></p>
      <div class="pay"><h3 id="payh">Estimate the monthly payment</h3><output id="monthly" for="down rate" aria-labelledby="payh"></output>
      <div><label for="down">Down payment <b id="downv"></b><input id="down" type="range" min="0" max="50" value="20"></label>
      <label for="rate">Interest rate <b id="ratev"></b><input id="rate" type="range" min="3" max="10" step="0.125" value="6.5"></label></div>
      <small>Principal and interest on a 30-year fixed loan. Taxes, insurance and mortgage insurance are extra. The starting rate is an example, not a quote.</small></div></div>`;
    const calc = () => {
      const pct = +$("#down").value, apr = +$("#rate").value;
      const loan = active.price * (1 - pct / 100), r = apr / 1200;
      const pay = loan * r / (1 - (1 + r) ** -360);
      $("#monthly").textContent = usd(pay) + " a month";
      $("#downv").textContent = `${pct}% (${usd(active.price * pct / 100)})`;
      $("#ratev").textContent = apr + "%";
    };
    feature.addEventListener("input", calc);
    calc();
  }
  const sold = $("#sold");
  if (sold) sold.innerHTML = homes.filter(h => h.status === "sold" && h.photo).sort((a, b) => b.sold.localeCompare(a.sold)).slice(0, 3).map(h => card(h, "(max-width:760px) 92vw, 400px")).join("");

  /* closed sales */
  // "1 year" and "2 years" run from the start of the quarter that many years before
  // the newest sale, the same way Homes.com counts them.
  const closed = homes.filter(h => h.status === "sold");
  const newest = closed.map(h => h.sold).sort().pop() || "";
  const dealsFor = years => {
    const [y, m] = newest.split("-").map(Number);
    const from = `${y - years}-${String(m - (m - 1) % 3).padStart(2, "0")}-01`;
    const sum = side => {
      const p = closed.filter(h => h.side === side && h.sold >= from).map(h => h.price);
      return { n: p.length, total: p.reduce((a, b) => a + b, 0), lo: Math.min(...p), hi: Math.max(...p) };
    };
    return { seller: sum("seller"), buyer: sum("buyer") };
  };
  const results = $("#results");
  if (results) {
    const at = v => (v - 50000) / 1100000 * 100 + "%";
    const show = key => {
      const d = dealsFor(+key), n = d.seller.n + d.buyer.n, total = d.seller.total + d.buyer.total;
      $("#n").textContent = n;
      $("#total").textContent = short(total);
      $("#mean").textContent = short(total / n);
      for (const side of ["seller", "buyer"]) {
        const s = d[side], el = $("#" + side), avg = s.total / s.n;
        $("p", el).textContent = `${s.n} sales, ${usd(s.total)}`;
        const [bar, mark, lo, hi] = $(".track", el).children;
        bar.style.left = lo.style.left = at(s.lo);
        bar.style.width = (s.hi - s.lo) / 11000 + "%";
        hi.style.left = at(s.hi);
        mark.style.left = at(avg);
        lo.textContent = short(s.lo);
        hi.textContent = short(s.hi);
        mark.firstElementChild.textContent = "Average " + short(avg);
      }
      $$(".seg button", results).forEach(b => b.setAttribute("aria-pressed", b.dataset.range === key));
    };
    $(".seg", results).addEventListener("click", e => e.target.dataset.range && show(e.target.dataset.range));
    show("2");
  }

  /* homes page */
  const list = $("#list");
  if (list) {
    let want = "all";
    const draw = () => {
      const by = $("#sort").value;
      const rows = homes.filter(h => want === "all" || h.status === want).sort((a, b) =>
        by === "low" ? a.price - b.price : by === "high" ? b.price - a.price :
        (b.sold || "9999").localeCompare(a.sold || "9999"));
      const bare = rows.filter(h => !h.photo);
      $("#more").hidden = !bare.length;
      $("#rows").innerHTML = bare.map(row).join("");
      list.innerHTML = rows.filter(h => h.photo).map(h => card(h, "(max-width:760px) 92vw, 400px")).join("") || `<p class="none">Nothing for sale here right now. <a href="index.html#contact">Tell Holly what you're looking for.</a></p>`;
      $("#count").textContent = `${rows.length} home${rows.length === 1 ? "" : "s"} shown`;
      $$(".seg button").forEach(b => b.setAttribute("aria-pressed", b.dataset.show === want));
    };
    $$(".seg button").forEach(b => {
      const n = homes.filter(h => b.dataset.show === "all" || h.status === b.dataset.show).length;
      b.textContent += ` (${n})`;
      b.addEventListener("click", () => { want = b.dataset.show; draw(); });
    });
    $("#sort").addEventListener("change", draw);
    draw();
    if (location.hash.length > 1) document.getElementById(location.hash.slice(1))?.scrollIntoView();
  }

  /* contact: writes the message, then hands it to the visitor's own mail or text app */
  const form = $("#ask");
  if (form) {
    const f = form.elements, name = f["name"], status = $(".status", form);
    const fillHome = id => {
      const h = homes.find(x => x.id === id);
      if (!h) return;
      f.goal.value = "buy";
      f.message.value = h.status === "active" ? `I'd like to know more about ${place(h)}.` : `I'm looking for something like ${place(h)}.`;
    };
    const fillArea = a => { f.area.value = a; };
    const q = new URLSearchParams(location.search);
    if (q.has("home")) {
      fillHome(q.get("home"));
      // The sections above are filled in by script, so land on the form after they have their height.
      requestAnimationFrame(() => $("#contact").scrollIntoView({ behavior: "instant" }));
    }
    document.addEventListener("click", e => {
      const a = e.target.closest("[data-area],[data-home],a[href^='index.html?home=']");
      if (!a) return;
      e.preventDefault();
      if ("area" in a.dataset) fillArea(a.dataset.area);
      else fillHome(new URL(a.href).searchParams.get("home"));
      $("#contact").scrollIntoView();
      name.focus({ preventScroll: true });
    });
    const goals = { buy: "buying a home", sell: "selling a home", both: "buying and selling" };
    const compose = () => [
      `Hi Holly, this is ${name.value.trim()}. I'm interested in ${goals[f.goal.value]}${f.area.value.trim() ? " in " + f.area.value.trim() : ""}.`,
      f.when.value && `Timeline: ${f.when.value}.`,
      f.message.value.trim()
    ].filter(Boolean).join("\n\n");
    const check = () => {
      const bad = !name.value.trim();
      name.setAttribute("aria-invalid", bad);
      $("#name-err").hidden = !bad;
      if (bad) { status.textContent = ""; name.focus(); }
      return !bad;
    };
    name.addEventListener("input", () => { if (name.value.trim()) { name.removeAttribute("aria-invalid"); $("#name-err").hidden = true; } });
    form.addEventListener("submit", async e => {
      e.preventDefault();
      if (!check()) return;
      const text = compose(), how = e.submitter?.value || "email";
      if (how === "copy") {
        try { await navigator.clipboard.writeText(text); status.textContent = "Copied. Paste it into any message to Holly."; }
        catch { status.textContent = "Your browser blocked copying. Use the email or text button instead."; }
        return;
      }
      status.textContent = how === "text" ? "Opening your messages app. Press send there to finish." : "Opening your email app. Press send there to finish.";
      location.href = how === "text"
        ? "sms:+12538610187?&body=" + encodeURIComponent(text)
        : `mailto:hollyrobinsonwarealtor@gmail.com?subject=${encodeURIComponent("Real estate inquiry from " + name.value.trim())}&body=${encodeURIComponent(text)}`;
    });
  }
}
