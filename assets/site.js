{
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const homes = window.LISTINGS || [];
  const usd = n => "$" + Math.round(n).toLocaleString("en-US");
  const short = n => n >= 1e6 ? "$" + (n / 1e6).toFixed(n < 2e6 ? 2 : 1) + "M" : "$" + Math.round(n / 1000) + "K";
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

  /* phone bar: out of the way while a form is on screen */
  const dock = $(".dock");
  if ($("form.ask")) new IntersectionObserver(([e]) => dock.classList.toggle("away", e.isIntersecting)).observe($("form.ask"));

  /* enlarged photo, stepping through the homes on the page */
  const box = $("#photo");
  let at = 0;
  const shots = () => $$("[data-photo]").map(b => homes.find(h => h.id === b.dataset.photo));
  const open = i => {
    const all = shots();
    at = (i + all.length) % all.length;
    const h = all[at], img = $("img", box);
    img.src = `images/listings/${h.photo}.webp`;
    img.alt = h.alt;
    $("p", box).textContent = `${place(h)}, ${usd(h.price)}`;
    if (!box.open) box.showModal();
  };
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-photo]");
    if (b) open($$("[data-photo]").indexOf(b));
  });
  box.addEventListener("click", e => {
    const b = e.target.closest("[data-step]");
    if (b) open(at + +b.dataset.step);
    else if (e.target === box || e.target.closest("[data-close]")) box.close();
  });
  box.addEventListener("keydown", e => {
    if (e.key === "ArrowRight") open(at + 1);
    if (e.key === "ArrowLeft") open(at - 1);
  });

  const sizes = "(max-width:760px) 92vw, 400px";
  const newestFirst = (a, b) => (b.sold || "9999").localeCompare(a.sold || "9999");
  const sold = $("#sold");
  if (sold) sold.innerHTML = homes.filter(h => h.photo && (sold.dataset.side ? h.side === sold.dataset.side : true)).sort(newestFirst).slice(0, 3).map(h => card(h, sizes)).join("");

  /* areas */
  const cities = {};
  for (const h of homes.filter(h => h.status === "sold")) (cities[h.city] ??= []).push(h);
  const byCount = Object.entries(cities).sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]));
  if ($("#cities")) $("#cities").innerHTML = byCount.map(([city, all]) => {
    const p = all.map(h => h.price), top = all.filter(h => h.photo).sort((a, b) => b.price - a.price)[0];
    return `<a href="homes.html?city=${encodeURIComponent(city)}">${top ? `<img src="images/listings/${esc(top.photo)}-720.webp" width="720" height="458" loading="lazy" alt="">` : ""}<b>${esc(city)}</b><span>${all.length} sale${all.length === 1 ? "" : "s"}, ${all.length === 1 ? short(p[0]) : `${short(Math.min(...p))} to ${short(Math.max(...p))}`}</span></a>`;
  }).join("");

  /* payment and tax estimates */
  const amount = el => +el.value.replace(/[^\d.]/g, "") || 0;
  const tidy = el => el.addEventListener("change", () => { if (el.value) el.value = usd(amount(el)); });
  const loan = $("#loan");
  if (loan) {
    const calc = () => {
      const price = amount($("#p-price")), pct = +$("#p-down").value, apr = +$("#p-rate").value;
      const owed = price * (1 - pct / 100), r = apr / 1200, pay = owed * r / (1 - (1 + r) ** -360) + amount($("#p-extra"));
      $("#p-out").textContent = usd(pay);
      $("#p-downv").textContent = pct + "%";
      $("#p-ratev").textContent = apr + "%";
      $("#p-cash").textContent = usd(price * pct / 100);
      $("#p-loan").textContent = usd(owed);
      $("#p-ask").href = `index.html?goal=buy&note=${encodeURIComponent(`I'm looking around ${usd(price)} with ${pct}% down.`)}#contact`;
    };
    loan.addEventListener("input", calc);
    loan.addEventListener("submit", e => e.preventDefault());
    tidy($("#p-price")); tidy($("#p-extra"));
    calc();
  }
  const reet = $("#reet");
  if (reet) {
    // State brackets for sales from January 1, 2027. Source: dor.wa.gov real estate excise tax page.
    const brackets = [[551000, 1.1], [1551000, 1.28], [3051000, 2.75], [Infinity, 3]];
    const calc = () => {
      const price = amount($("#t-price"));
      let from = 0, tax = 0, rows = "";
      for (const [to, pct] of brackets) {
        const part = Math.min(price, to) - from;
        if (part <= 0) break;
        tax += part * pct / 100;
        rows += `<div><dt>${pct}% of ${usd(part)}</dt><dd>${usd(part * pct / 100)}</dd></div>`;
        from = to;
      }
      $("#t-out").textContent = usd(tax);
      $("#t-rows").innerHTML = rows;
    };
    reet.addEventListener("input", calc);
    reet.addEventListener("submit", e => e.preventDefault());
    tidy($("#t-price"));
    calc();
  }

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
  // Counts and prices written into the page text, so they follow the list.
  for (const el of $$("[data-stat]")) {
    const [who, what] = el.dataset.stat.split(".");
    const p = closed.filter(h => who === "all" || h.side === who).map(h => h.price);
    el.textContent = what === "n" ? p.length : what === "total" ? short(p.reduce((a, b) => a + b, 0)) : `${short(Math.min(...p))} to ${short(Math.max(...p))}`;
  }
  if ($("#recent h2") && homes.some(h => h.status === "active")) $("#recent h2").textContent = "For sale and recently sold";

  const results = $("#results");
  if (results) {
    const pos = v => (v - 50000) / 1100000 * 100 + "%";
    const show = key => {
      const d = dealsFor(+key), n = d.seller.n + d.buyer.n, total = d.seller.total + d.buyer.total;
      $("#n").textContent = n;
      $("#total").textContent = short(total);
      $("#mean").textContent = short(total / n);
      for (const side of ["seller", "buyer"]) {
        const s = d[side], el = $("#" + side), avg = s.total / s.n;
        $("p", el).textContent = `${s.n} sales, ${usd(s.total)}`;
        const [bar, mark, lo, hi] = $(".track", el).children;
        bar.style.left = lo.style.left = pos(s.lo);
        bar.style.width = (s.hi - s.lo) / 11000 + "%";
        hi.style.left = pos(s.hi);
        mark.style.left = pos(avg);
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
    const city = $("#city"), side = $("#side"), from = new URLSearchParams(location.search);
    city.insertAdjacentHTML("beforeend", Object.keys(cities).sort().map(c => `<option>${esc(c)}</option>`).join(""));
    if (cities[from.get("city")]) city.value = from.get("city");
    if (["buyer", "seller"].includes(from.get("side"))) side.value = from.get("side");
    const draw = () => {
      const by = $("#sort").value;
      const rows = homes.filter(h => (want === "all" || h.status === want) && (!city.value || h.city === city.value) && (!side.value || h.side === side.value)).sort((a, b) =>
        by === "low" ? a.price - b.price : by === "high" ? b.price - a.price : newestFirst(a, b));
      const bare = rows.filter(h => !h.photo);
      $("#more").hidden = !bare.length;
      $("#rows").innerHTML = bare.map(row).join("");
      list.innerHTML = rows.filter(h => h.photo).map(h => card(h, sizes)).join("") || `<p class="none">Nothing here matches right now. <a href="index.html#contact">Tell Holly what you're looking for.</a></p>`;
      $("#count").textContent = `${rows.length} home${rows.length === 1 ? "" : "s"} shown`;
      $$(".seg button").forEach(b => b.setAttribute("aria-pressed", b.dataset.show === want));
    };
    $$(".seg button").forEach(b => {
      const n = homes.filter(h => b.dataset.show === "all" || h.status === b.dataset.show).length;
      b.textContent += ` (${n})`;
      b.addEventListener("click", () => { want = b.dataset.show; draw(); });
    });
    for (const el of [city, side, $("#sort")]) el.addEventListener("change", draw);
    draw();
    if (location.hash.length > 1) document.getElementById(location.hash.slice(1))?.scrollIntoView();
  }

  /* forms: write the message, then hand it to the visitor's own mail or text app */
  const form = $("form.ask");
  if (form) {
    const f = form.elements, name = f["name"], status = $(".status", form), selling = form.id === "value";
    if (!selling) {
      const fillHome = id => {
        const h = homes.find(x => x.id === id);
        if (!h) return;
        f.goal.value = "buy";
        f.message.value = h.status === "active" ? `I'd like to know more about ${place(h)}.` : `I'm looking for something like ${place(h)}.`;
      };
      const q = new URLSearchParams(location.search);
      if (["buy", "sell", "both"].includes(q.get("goal"))) f.goal.value = q.get("goal");
      if (q.has("note")) f.message.value = q.get("note").slice(0, 300);
      if (q.has("home")) fillHome(q.get("home"));
      // The sections above are filled in by script, so land on the form after they have their height.
      if (q.size && location.hash === "#contact") requestAnimationFrame(() => $("#contact").scrollIntoView({ behavior: "instant" }));
      document.addEventListener("click", e => {
        const a = e.target.closest("[data-area],a[href^='index.html?home=']");
        if (!a) return;
        e.preventDefault();
        if ("area" in a.dataset) f.area.value = a.dataset.area;
        else fillHome(new URL(a.href).searchParams.get("home"));
        $("#contact").scrollIntoView();
        name.focus({ preventScroll: true });
      });
    }
    const goals = { buy: "buying a home", sell: "selling a home", both: "buying and selling" };
    const val = k => f[k].value.trim();
    const compose = () => [
      `Hi Holly, this is ${val("name")}. ` + (selling ? `What could my home at ${val("address")} sell for?` : `I'm interested in ${goals[f.goal.value]}${val("area") ? " in " + val("area") : ""}.`),
      selling && `Type: ${val("type")}.`,
      val("when") && `Timeline: ${val("when")}.`,
      val("message")
    ].filter(Boolean).join("\n\n");
    const need = $$("[required]", form);
    const mark = el => {
      const bad = !el.value.trim();
      el.toggleAttribute("aria-invalid", bad);
      if (bad) el.setAttribute("aria-invalid", "true");
      $(`#${el.id}-err`).hidden = !bad;
      return bad;
    };
    need.forEach(el => el.addEventListener("input", () => el.value.trim() && mark(el)));
    form.addEventListener("submit", async e => {
      e.preventDefault();
      const bad = need.filter(mark);
      if (bad.length) { status.textContent = ""; bad[0].focus(); return; }
      const text = compose(), how = e.submitter?.value || "email";
      if (how === "copy") {
        try { await navigator.clipboard.writeText(text); status.textContent = "Copied. Paste it into any message to Holly."; }
        catch { status.textContent = "Your browser blocked copying. Use the email or text button instead."; }
        return;
      }
      status.textContent = `Opening your ${how === "text" ? "text" : "email"} app. Press send there to finish. If nothing opened, use Copy message.`;
      location.href = how === "text"
        ? "sms:+12538610187?&body=" + encodeURIComponent(text)
        : `mailto:hollyrobinsonwarealtor@gmail.com?subject=${encodeURIComponent((selling ? "Home value request from " : "Real estate inquiry from ") + val("name"))}&body=${encodeURIComponent(text)}`;
    });
  }
}
