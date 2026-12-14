import { landmarks } from "./locations.js";

const frame = document.querySelector("#map-frame");
const sketch = document.querySelector("#sketch");
const canvas = document.querySelector("#google-map");
const ink = document.querySelector("#ink");
const mapMode = document.querySelector("#map-mode");
const rectangles = [];
let map;
let projection;
let mode = "sketch";
let onGuess;
const ns = "http://www.w3.org/2000/svg";

export function resetMap() {
  rectangles.forEach(rectangle => rectangle.setMap(null));
  rectangles.length = 0;
  ink.replaceChildren();
}

export function reveal(location, correct) {
  const color = correct ? "#18714f" : "#ab354c";
  if (mode === "google") {
    rectangles.push(new google.maps.Rectangle({
      map, bounds: location.bounds, clickable: false,
      strokeColor: color, strokeOpacity: 1, strokeWeight: 3, fillColor: color, fillOpacity: 0.42
    }));
  } else {
    const [left, top, right, bottom] = location.sketch;
    const box = document.createElementNS(ns, "rect");
    const attributes = {
      x: left, y: top, width: right - left, height: bottom - top,
      fill: color, "fill-opacity": 0.4, stroke: color, "stroke-width": 3,
      "vector-effect": "non-scaling-stroke", class: "reveal"
    };
    for (const [key, value] of Object.entries(attributes)) box.setAttribute(key, value);
    ink.append(box);
  }
}

export function contains(location, point) {
  if (mode === "google") {
    const { south, north, west, east } = location.bounds;
    return point.lat >= south && point.lat <= north && point.lng >= west && point.lng <= east;
  }
  const [left, top, right, bottom] = location.sketch;
  return point.x >= left && point.x <= right && point.y >= top && point.y <= bottom;
}

function guessAt(x, y) {
  if (mode === "google") {
    const position = projection?.getProjection()?.fromContainerPixelToLatLng(new google.maps.Point(x, y));
    if (position) onGuess(position.toJSON());
  } else {
    onGuess({ x: x * 800 / sketch.clientWidth, y: y * 560 / sketch.clientHeight });
  }
}

function localPoint(event, element) {
  const box = element.getBoundingClientRect();
  return { x: event.clientX - box.left, y: event.clientY - box.top };
}

function enableInput() {
  sketch.addEventListener("dblclick", event => {
    const { x, y } = localPoint(event, sketch);
    guessAt(x, y);
  });

  // Some touch browsers reserve the native double-tap. Accept two nearby taps explicitly.
  let tap;
  frame.addEventListener("pointerup", event => {
    if (event.pointerType !== "touch" || !event.isPrimary) return;
    const { x, y } = localPoint(event, mode === "google" ? canvas : sketch);
    const now = performance.now();
    if (tap && now - tap.time < 380 && Math.hypot(x - tap.x, y - tap.y) < 22) {
      tap = null;
      guessAt(x, y);
    } else {
      tap = { x, y, time: now };
    }
  }, true);

  // Arrow keys move a quiz cursor while Google's own map keyboard shortcuts stay off.
  const cursor = document.createElement("span");
  cursor.id = "map-cursor";
  cursor.hidden = true;
  frame.append(cursor);
  let x = 0.5, y = 0.5;
  frame.tabIndex = 0;
  frame.setAttribute("role", "group");
  frame.setAttribute("aria-label", "Quiz map. Use arrow keys to aim and Enter to guess.");
  frame.addEventListener("keydown", event => {
    if (!document.body.classList.contains("playing") || event.target !== frame) return;
    const arrows = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };
    if (Object.hasOwn(arrows, event.key)) {
      const [dx, dy] = arrows[event.key];
      const step = event.shiftKey ? 0.006 : 0.025;
      x = Math.max(.005, Math.min(.995, x + dx * step));
      y = Math.max(.005, Math.min(.995, y + dy * step));
    } else if (event.key === "Enter" || event.key === " ") {
      guessAt(x * canvasWidth(), y * frame.clientHeight);
    } else {
      return;
    }
    event.preventDefault();
    cursor.style.left = (x * 100) + "%";
    cursor.style.top = (y * 100) + "%";
    cursor.hidden = !document.body.classList.contains("playing");
  });
  frame.addEventListener("blur", () => { cursor.hidden = true; });
}

function canvasWidth() {
  return mode === "google" ? canvas.clientWidth : sketch.clientWidth;
}

export function loadMap(handleGuess, ready) {
  onGuess = handleGuess;
  enableInput();
  const key = window.CSUN_MAPS_KEY;
  if (!key) {
    ready("sketch");
    return;
  }
  mapMode.textContent = "Loading Google Maps…";
  let stopped = false;
  let timeout;
  let resizer;
  function useSketch() {
    if (stopped) return;
    stopped = true;
    clearTimeout(timeout);
    resizer?.disconnect();
    resetMap();
    mode = "sketch";
    canvas.hidden = true;
    sketch.hidden = false;
    mapMode.textContent = "Google Maps unavailable · practice sketch";
    ready("sketch");
  }

  window.gm_authFailure = useSketch;
  window.initCampusMap = () => {
    if (stopped) return;
    try {
      canvas.hidden = false;
      sketch.hidden = true;
      map = new google.maps.Map(canvas, {
        center: { lat: 34.24, lng: -118.5295 }, zoom: 16,
        renderingType: "RASTER", gestureHandling: "none", disableDefaultUI: true,
        keyboardShortcuts: false, disableDoubleClickZoom: true, scrollwheel: false,
        zoomControl: false, clickableIcons: false, tilt: 0,
        draggableCursor: "crosshair",
        styles: [
          { featureType: "poi", elementType: "labels", stylers: [{ visibility: "off" }] },
          { featureType: "transit", elementType: "labels", stylers: [{ visibility: "off" }] }
        ]
      });
      projection = new google.maps.OverlayView();
      projection.onAdd = projection.draw = projection.onRemove = () => {};
      projection.setMap(map);
      const area = new google.maps.LatLngBounds();
      for (const { bounds } of landmarks) {
        area.extend(new google.maps.LatLng(bounds.north, bounds.west));
        area.extend(new google.maps.LatLng(bounds.south, bounds.east));
      }
      const fit = () => map.fitBounds(area, Math.min(24, Math.round(canvas.clientWidth * .02)));
      fit();
      resizer = new ResizeObserver(fit);
      resizer.observe(canvas);
      map.addListener("dblclick", event => {
        if (mode === "google" && event.latLng) onGuess(event.latLng.toJSON());
      });
      google.maps.event.addListenerOnce(map, "tilesloaded", () => {
        if (stopped) return;
        clearTimeout(timeout);
        mode = "google";
        mapMode.textContent = "Google Maps";
        ready("google");
      });
    } catch {
      useSketch();
    }
  };
  const script = document.createElement("script");
  const query = new URLSearchParams({ key, callback: "initCampusMap", loading: "async", v: "quarterly" });
  script.src = "https://maps.googleapis.com/maps/api/js?" + query;
  script.async = true;
  script.onerror = useSketch;
  timeout = setTimeout(useSketch, 15000);
  document.head.append(script);
}
