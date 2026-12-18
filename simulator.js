(function () {
  const root = document.getElementById("gps-demo");
  if (root.dataset.ready) return;
  root.dataset.ready = "1";
  const content = root.querySelector("#gp-content"),
    title = root.querySelector("#gp-title"),
    notice = root.querySelector("#gp-notice");
  const pages = ["NAVIGATE", "POSITION", "COMPASS", "WAYPOINTS", "SAVE POINT"];
  let page = 0,
    selection = 0,
    heading = 0,
    lat = 0.25,
    lon = -0.25,
    travel = 0;
  let points = [
    { name: "TRUCK", lat: 0.2528, lon: -0.2459 },
    { name: "BASE CAMP", lat: 0.2578, lon: -0.2569 },
    { name: "TRAILHEAD", lat: 0.2458, lon: -0.2529 },
  ];
  let target = 0;
  const rad = Math.PI / 180;
  function coordinate(value, positive, negative) {
    return (
      Math.abs(value).toFixed(5) + "° " + (value >= 0 ? positive : negative)
    );
  }
  function dist(a, b, c, d) {
    let x = (c - a) * rad,
      y = (d - b) * rad;
    let h =
      Math.sin(x / 2) ** 2 +
      Math.cos(a * rad) * Math.cos(c * rad) * Math.sin(y / 2) ** 2;
    return 6371000 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
  }
  function bearing(a, b, c, d) {
    let dl = (d - b) * rad,
      y = Math.sin(dl) * Math.cos(c * rad),
      x =
        Math.cos(a * rad) * Math.sin(c * rad) -
        Math.sin(a * rad) * Math.cos(c * rad) * Math.cos(dl);
    return (Math.atan2(y, x) / rad + 360) % 360;
  }
  function fmt(m) {
    return m >= 1000 ? (m / 1000).toFixed(2) + " km" : Math.round(m) + " m";
  }
  function alertText(s) {
    notice.textContent = s;
  }
  function render() {
    title.textContent = pages[page];
    let t = points[target],
      d = dist(lat, lon, t.lat, t.lon),
      b = bearing(lat, lon, t.lat, t.lon),
      turn = (b - heading + 360) % 360;
    if (page === 0)
      content.innerHTML = `<div class="small" style="margin-top:6px">GO TO: ${t.name}</div><div class="compass"><div class="needle" style="transform:rotate(${turn}deg)"></div><span style="position:absolute;top:3px;font-size:10px">▲</span></div><div class="line"><div><div class="small">DISTANCE</div><div class="big">${fmt(d)}</div></div><div style="text-align:right"><div class="small">BEARING</div><div class="big">${Math.round(b)}°</div></div></div><div class="small" style="text-align:center">Arrow points toward destination</div>`;
    if (page === 1)
      content.innerHTML = `<div class="small" style="margin-top:10px">LATITUDE</div><div class="big">${lat.toFixed(5)}°</div><div class="small">LONGITUDE</div><div class="big">${lon.toFixed(5)}°</div><div class="field line" style="margin-top:10px"><div><div class="small">HEADING</div><b>${heading}°</b></div><div><div class="small">TRAVELED</div><b>${fmt(travel)}</b></div></div>`;
    if (page === 2)
      content.innerHTML = `<div class="small" style="margin-top:8px;text-align:center">MAGNETIC HEADING (SIMULATED)</div><div class="compass" style="margin-top:7px"><div class="needle" style="transform:rotate(${-heading}deg)"></div><span style="position:absolute;top:3px;font-size:10px">N</span></div><div class="big" style="text-align:center">${heading}°</div><div class="small" style="text-align:center">Press OK to rotate 45°</div>`;
    if (page === 3)
      content.innerHTML = `<div class="small" style="margin-top:6px">SELECT DESTINATION</div>${points.map((p, i) => `<div class="menurow ${i === selection ? "selected" : ""}">${i === selection ? "▶ " : ""}${p.name} <span style="float:right">${fmt(dist(lat, lon, p.lat, p.lon))}</span></div>`).join("")}<div class="small" style="margin-top:auto">▲▼ Select &nbsp; OK Navigate</div>`;
    if (page === 4)
      content.innerHTML = `<div class="small" style="margin-top:12px">CURRENT GPS POSITION</div><div class="field"><b>${coordinate(lat, "N", "S")}</b><div>${coordinate(lon, "E", "W")}</div></div><div style="text-align:center;margin:auto"><div class="big">SAVE WAYPOINT</div><div class="small">Press OK to save your location</div></div><div class="small">New name: POINT ${String(points.length + 1).padStart(3, "0")}</div>`;
  }
  function key(k) {
    if (k === "left" || k === "right") {
      page = (page + (k === "right" ? 1 : pages.length - 1)) % pages.length;
      selection = 0;
    } else if (page === 3 && (k === "up" || k === "down"))
      selection =
        (selection + (k === "down" ? 1 : points.length - 1)) % points.length;
    else if (k === "ok") {
      if (page === 3) {
        target = selection;
        page = 0;
        alertText("Navigating to " + points[target].name);
      } else if (page === 4) {
        points.push({
          name: "POINT " + String(points.length + 1).padStart(3, "0"),
          lat,
          lon,
        });
        alertText("Waypoint saved!");
        page = 3;
        selection = points.length - 1;
      } else if (page === 2) {
        heading = (heading + 45) % 360;
        alertText("Heading changed");
      } else if (page === 0) {
        page = 3;
        selection = target;
      }
    }
    render();
  }
  root
    .querySelectorAll("[data-key]")
    .forEach((el) => el.addEventListener("click", () => key(el.dataset.key)));
  root.querySelector("#gp-move").addEventListener("click", () => {
    lat += (50 * Math.cos(heading * rad)) / 111320;
    lon += (50 * Math.sin(heading * rad)) / (111320 * Math.cos(lat * rad));
    travel += 50;
    render();
    alertText("Simulated 50-meter movement");
  });
  root.querySelector("#gp-turn").addEventListener("click", () => {
    heading = (heading + 45) % 360;
    render();
    alertText("Turned 45° clockwise");
  });
  root.querySelector("#gp-reset").addEventListener("click", () => {
    lat = 0.25;
    lon = -0.25;
    heading = 0;
    travel = 0;
    page = 0;
    target = 0;
    selection = 0;
    points = [
      { name: "TRUCK", lat: 0.2528, lon: -0.2459 },
      { name: "BASE CAMP", lat: 0.2578, lon: -0.2569 },
      { name: "TRAILHEAD", lat: 0.2458, lon: -0.2529 },
    ];
    render();
    alertText("Demo reset");
  });
  render();
})();
