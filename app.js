const screens = Array.from(document.querySelectorAll(".screen"));
const tabButtons = Array.from(document.querySelectorAll(".tab"));
const bottomNav = document.getElementById("bottomNav");
const toast = document.getElementById("toast");

const fallbackRoutes = [
  {
    route_number: "C-42",
    operator: "BEST",
    city: "Mumbai",
    start_stop: "Thane Station",
    end_stop: "Sion Bus Depot",
    stops: [
      { name: "Thane Station", lat: 19.1862, lng: 72.9758, arrival_time: "08:05 AM" },
      { name: "Teen Hath Naka", lat: 19.1961, lng: 72.9679, arrival_time: "08:11 AM" },
      { name: "Mulund Check Naka", lat: 19.1803, lng: 72.9614, arrival_time: "08:18 AM" },
      { name: "Mulund Station", lat: 19.1727, lng: 72.9572, arrival_time: "08:23 AM" },
      { name: "Nahur Station", lat: 19.1578, lng: 72.9419, arrival_time: "08:29 AM" },
      { name: "Bhandup Station", lat: 19.1454, lng: 72.9377, arrival_time: "08:35 AM" },
      { name: "Kanjurmarg Station", lat: 19.1307, lng: 72.9281, arrival_time: "08:41 AM" },
      { name: "Vikhroli Station", lat: 19.1125, lng: 72.9286, arrival_time: "08:48 AM" },
      { name: "Ghatkopar Bus Depot", lat: 19.0847, lng: 72.9094, arrival_time: "08:56 AM" },
      { name: "Sion Circle", lat: 19.0471, lng: 72.8642, arrival_time: "09:05 AM" },
      { name: "Sion Bus Depot", lat: 19.0498, lng: 72.8649, arrival_time: "09:12 AM" },
    ],
    live_data: {
      current_stop: "Bhandup Station",
      crowd_level: "Medium",
      passengers: 36,
      seats_available: 9,
    },
  },
];

const state = {
  isLoggedIn: false,
  isLoggingIn: false,
  currentScreen: "login",
  role: "commuter",
  journeyActive: true,
  fare: 22,
  routeCatalog: [],
  currentRouteId: "C-42",
  currentStopName: "Teen Hath Naka",
  walletBalance: 120,
};

const fareModelStops = [
  { name: "Thane Station", kmFromStart: 0, minFromStart: 0 },
  { name: "Teen Hath Naka", kmFromStart: 2, minFromStart: 5 },
  { name: "Mulund Check Naka", kmFromStart: 4, minFromStart: 10 },
  { name: "Mulund Station", kmFromStart: 5, minFromStart: 13 },
  { name: "Nahur Station", kmFromStart: 7, minFromStart: 18 },
  { name: "Bhandup Station", kmFromStart: 8, minFromStart: 21 },
  { name: "Kanjurmarg Station", kmFromStart: 10, minFromStart: 25 },
  { name: "Vikhroli Station", kmFromStart: 11, minFromStart: 27 },
  { name: "Ghatkopar Bus Depot", kmFromStart: 14, minFromStart: 32 },
  { name: "Sion Circle", kmFromStart: 18, minFromStart: 41 },
  { name: "Sion Bus Depot", kmFromStart: 19, minFromStart: 44 },
];

const mapState = {
  map: null,
  containerId: null,
  stopMarkers: [],
  routeLine: null,
  busMarker: null,
  busTimer: null,
  travelPath: [],
  pathIndex: 0,
};

const elements = {
  loginBtn: document.getElementById("loginBtn"),
  otpBtn: document.getElementById("otpBtn"),
  signupLink: document.getElementById("signupLink"),
  quickTapBtn: document.getElementById("quickTapBtn"),
  tapActionBtn: document.getElementById("tapActionBtn"),
  tapStatusText: document.getElementById("tapStatusText"),
  journeyState: document.getElementById("journeyState"),
  fareText: document.getElementById("fareText"),
  roleCommuterBtn: document.getElementById("roleCommuterBtn"),
  roleConductorBtn: document.getElementById("roleConductorBtn"),
  backToCommuterBtn: document.getElementById("backToCommuterBtn"),
  routeSelect: document.getElementById("routeSelect"),
  routeScreenSubtitle: document.getElementById("routeScreenSubtitle"),
  routeLocationText: document.getElementById("routeLocationText"),
  routeLiveMeta: document.getElementById("routeLiveMeta"),
  routeStopsList: document.getElementById("routeStopsList"),
  routePolyline: document.getElementById("routePolyline"),
  openRouteMapBtn: document.getElementById("openRouteMapBtn"),
  backToRouteBtn: document.getElementById("backToRouteBtn"),
  routeMapSubtitle: document.getElementById("routeMapSubtitle"),
  routeMapLiveText: document.getElementById("routeMapLiveText"),
  loginIntroOverlay: document.getElementById("loginIntroOverlay"),
  fareStartStop: document.getElementById("fareStartStop"),
  fareEndStop: document.getElementById("fareEndStop"),
  fareRoutePreview: document.getElementById("fareRoutePreview"),
  fareDistance: document.getElementById("fareDistance"),
  fareAmount: document.getElementById("fareAmount"),
  fareTravelTime: document.getElementById("fareTravelTime"),
  openHistoryBtn: document.getElementById("openHistoryBtn"),
  backToProfileBtn: document.getElementById("historyBackToProfileBtn"),
  currentStopSelect: document.getElementById("currentStopSelect"),
  currentStopDisplay: document.getElementById("currentStopDisplay"),
  nearbyCurrentStopSummary: document.getElementById("nearbyCurrentStopSummary"),
  stopCountdownThane: document.getElementById("stopCountdownThane"),
  stopCountdownTeenHath: document.getElementById("stopCountdownTeenHath"),
  stopCountdownMulund: document.getElementById("stopCountdownMulund"),
  recommendedBusMeta: document.getElementById("recommendedBusMeta"),
  walletBalanceText: document.getElementById("walletBalanceText"),
  walletBalanceInline: document.getElementById("walletBalanceInline"),
  walletRechargeBtn: document.getElementById("walletRechargeBtn"),
  walletRechargeOptions: document.getElementById("walletRechargeOptions"),
};

function toNumber(value) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function getFareStopByName(stopName) {
  return fareModelStops.find((stop) => stop.name === stopName) || null;
}

function calculateFareEstimate(startStopName, endStopName) {
  const start = getFareStopByName(startStopName);
  const end = getFareStopByName(endStopName);
  if (!start || !end) return null;

  const distanceKm = Math.abs(end.kmFromStart - start.kmFromStart);
  const travelTimeMins = Math.abs(end.minFromStart - start.minFromStart);
  const estimatedFare = distanceKm === 0 ? 10 : Math.round(10 + distanceKm * 1.08);

  return {
    distanceKm,
    travelTimeMins,
    estimatedFare,
  };
}

function syncFareEstimatorWithCurrentStop() {
  if (!elements.fareStartStop) return;
  const current = state.currentStopName || "Teen Hath Naka";
  elements.fareStartStop.value = current;
  updateFareEstimate();
}

function updateFareEstimate() {
  if (
    !elements.fareStartStop ||
    !elements.fareEndStop ||
    !elements.fareDistance ||
    !elements.fareAmount ||
    !elements.fareTravelTime ||
    !elements.fareRoutePreview
  ) {
    return;
  }

  const start = elements.fareStartStop.value;
  const destination = elements.fareEndStop.value;
  const estimate = calculateFareEstimate(start, destination);
  if (!estimate) return;

  elements.fareRoutePreview.textContent = `${start} → ${destination}`;
  elements.fareDistance.textContent = `${estimate.distanceKm} km`;
  elements.fareAmount.textContent = `₹${estimate.estimatedFare}`;
  elements.fareTravelTime.textContent = `${estimate.travelTimeMins} mins`;
}

function initFareEstimator() {
  if (!elements.fareStartStop || !elements.fareEndStop) return;

  const optionsMarkup = fareModelStops
    .map((stop) => `<option value="${stop.name}">${stop.name}</option>`)
    .join("");

  elements.fareStartStop.innerHTML = optionsMarkup;
  elements.fareEndStop.innerHTML = optionsMarkup;
  elements.fareStartStop.value = state.currentStopName || "Teen Hath Naka";
  elements.fareEndStop.value = "Ghatkopar Bus Depot";

  elements.fareStartStop.addEventListener("change", updateFareEstimate);
  elements.fareEndStop.addEventListener("change", updateFareEstimate);
  updateFareEstimate();
}

function updateNearbyStopsForCurrentStop() {
  const current = state.currentStopName || "Teen Hath Naka";

  if (elements.nearbyCurrentStopSummary) {
    elements.nearbyCurrentStopSummary.textContent = `Boarding from ${current} • Bus arriving in 4 min`;
  }

  if (elements.stopCountdownThane) {
    const isHere = current === "Thane Station";
    elements.stopCountdownThane.textContent = isHere
      ? "You are here • Bus in 2 min"
      : "Bus arriving in 2 min";
  }

  if (elements.stopCountdownTeenHath) {
    const isHere = current === "Teen Hath Naka";
    elements.stopCountdownTeenHath.textContent = isHere
      ? "You are here • Bus in 3 min"
      : "Bus arriving in 3 min";
  }

  if (elements.stopCountdownMulund) {
    const isHere = current === "Mulund Check Naka";
    elements.stopCountdownMulund.textContent = isHere
      ? "You are here • Bus in 5 min"
      : "Bus arriving in 5 min";
  }
}

function updateRecommendedBusMeta() {
  if (!elements.recommendedBusMeta) return;

  const current = state.currentStopName || "Teen Hath Naka";
  const presets = {
    "Thane Station": { crowd: "Medium crowd", seats: "16 seats", eta: "2 min" },
    "Teen Hath Naka": { crowd: "Low crowd", seats: "18 seats", eta: "4 min" },
    "Mulund Check Naka": { crowd: "Medium crowd", seats: "14 seats", eta: "6 min" },
    "Mulund Station": { crowd: "Medium crowd", seats: "12 seats", eta: "7 min" },
    "Nahur Station": { crowd: "High crowd", seats: "6 seats", eta: "9 min" },
    "Bhandup Station": { crowd: "High crowd", seats: "4 seats", eta: "10 min" },
    "Kanjurmarg Station": { crowd: "Medium crowd", seats: "10 seats", eta: "12 min" },
    "Vikhroli Station": { crowd: "Medium crowd", seats: "11 seats", eta: "14 min" },
    "Ghatkopar Bus Depot": { crowd: "Low crowd", seats: "20 seats", eta: "16 min" },
    "Sion Circle": { crowd: "Medium crowd", seats: "15 seats", eta: "18 min" },
    "Sion Bus Depot": { crowd: "Medium crowd", seats: "12 seats", eta: "20 min" },
  };

  const meta = presets[current] || { crowd: "Medium crowd", seats: "18 seats", eta: "4 min" };
  elements.recommendedBusMeta.textContent = `${meta.crowd} • ${meta.seats} • ${meta.eta}`;
}

function updateCurrentStopUI() {
  const current = state.currentStopName || "Teen Hath Naka";

  if (elements.currentStopDisplay) {
    elements.currentStopDisplay.textContent = current;
  }
  if (elements.currentStopSelect) {
    elements.currentStopSelect.value = current;
  }

  updateNearbyStopsForCurrentStop();
  syncFareEstimatorWithCurrentStop();
  updateRecommendedBusMeta();
}

function initCurrentStopSelector() {
  if (!elements.currentStopSelect) return;

  const optionsMarkup = fareModelStops
    .map((stop) => `<option value="${stop.name}">${stop.name}</option>`)
    .join("");

  elements.currentStopSelect.innerHTML = optionsMarkup;
  elements.currentStopSelect.value = state.currentStopName || "Teen Hath Naka";

  elements.currentStopSelect.addEventListener("change", (event) => {
    state.currentStopName = event.target.value;
    updateCurrentStopUI();
  });

  updateCurrentStopUI();
}

function updateWalletUI() {
  const formatted = `₹${state.walletBalance}`;
  if (elements.walletBalanceText) {
    elements.walletBalanceText.textContent = formatted;
  }
  if (elements.walletBalanceInline) {
    elements.walletBalanceInline.textContent = formatted;
  }
}

function initWallet() {
  updateWalletUI();

  if (elements.walletRechargeBtn && elements.walletRechargeOptions) {
    elements.walletRechargeBtn.addEventListener("click", () => {
      elements.walletRechargeOptions.classList.toggle("visible");
    });
  }

  if (elements.walletRechargeOptions) {
    const amountButtons = Array.from(
      elements.walletRechargeOptions.querySelectorAll(".wallet-amount-option")
    );
    amountButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const raw = btn.dataset.amount;
        const amount = Number(raw);
        if (!Number.isFinite(amount) || amount <= 0) return;
        state.walletBalance += amount;
        updateWalletUI();
        showToast(`Wallet recharged by ₹${amount}`);
      });
    });
  }
}

const LOGIN_INTRO_TOTAL_MS = 3000;
let loginIntroTimer = null;
function showToast(message) {
  toast.textContent = message;
  toast.classList.add("visible");
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => {
    toast.classList.remove("visible");
  }, 1700);
}

function playLoginIntroAnimation() {
  if (!elements.loginIntroOverlay) return Promise.resolve();

  const overlay = elements.loginIntroOverlay;
  window.clearTimeout(loginIntroTimer);

  overlay.classList.remove("active");
  overlay.setAttribute("aria-hidden", "true");
  void overlay.offsetWidth;
  overlay.classList.add("active");
  overlay.setAttribute("aria-hidden", "false");

  return new Promise((resolve) => {
    loginIntroTimer = window.setTimeout(() => {
      overlay.classList.remove("active");
      overlay.setAttribute("aria-hidden", "true");
      resolve();
    }, LOGIN_INTRO_TOTAL_MS);
  });
}

function setScreen(screenName) {
  state.currentScreen = screenName;
  screens.forEach((screen) => {
    screen.classList.toggle("active", screen.id === `screen-${screenName}`);
  });

  const activeTab =
    screenName === "route-map" ? "route" : screenName === "history" ? "profile" : screenName;
  tabButtons.forEach((tab) => {
    tab.classList.toggle("active", tab.dataset.screen === activeTab);
  });

  const hideNav = screenName === "login" || screenName === "conductor";
  bottomNav.style.display = hideNav ? "none" : "grid";

  if (screenName === "route-map") {
    window.setTimeout(() => renderInteractiveMap(state.currentRouteId, "liveRouteMap"), 90);
  } else {
    stopBusSimulation();
  }
}

function updateJourneyUI() {
  if (state.journeyActive) {
    elements.quickTapBtn.textContent = "Tap In / Tap Out";
    elements.tapActionBtn.textContent = "Tap Out (Simulate Scan)";
    elements.tapStatusText.textContent = "Tap In successful • Bus BEST-MH-01-C42";
    elements.journeyState.textContent = "Status: Active";
    elements.fareText.textContent = "";
  } else {
    elements.quickTapBtn.textContent = "Start Journey (Tap In)";
    elements.tapActionBtn.textContent = "Tap In (Simulate Scan)";
    elements.tapStatusText.textContent = "Trip ended • Fare auto calculated";
    elements.journeyState.textContent = "Status: Completed";
    elements.fareText.textContent = `Fare Calculated: ₹${state.fare.toFixed(2)}`;
  }
}

function updateRoleUI() {
  const isCommuter = state.role === "commuter";
  elements.roleCommuterBtn.classList.toggle("active", isCommuter);
  elements.roleConductorBtn.classList.toggle("active", !isCommuter);
}

function routeLabel(route) {
  return `Route ${route.route_number} | ${route.start_stop} → ${route.end_stop}`;
}

function normalizeStop(stop) {
  if (typeof stop === "string") {
    return {
      name: stop,
      lat: null,
      lng: null,
      arrival_time: null,
    };
  }

  return {
    name: stop?.name || stop?.stop_name || "",
    lat: toNumber(stop?.lat),
    lng: toNumber(stop?.lng),
    arrival_time: stop?.arrival_time || stop?.eta || null,
  };
}

function miniPolylineFromStops(stops) {
  const geoStops = stops.filter((stop) => Number.isFinite(stop.lat) && Number.isFinite(stop.lng));
  if (geoStops.length < 2) return null;

  const lats = geoStops.map((stop) => stop.lat);
  const lngs = geoStops.map((stop) => stop.lng);
  const minLat = Math.min(...lats);
  const maxLat = Math.max(...lats);
  const minLng = Math.min(...lngs);
  const maxLng = Math.max(...lngs);
  const latRange = Math.max(maxLat - minLat, 0.0001);
  const lngRange = Math.max(maxLng - minLng, 0.0001);

  return geoStops
    .map((stop) => {
      const x = Math.round(((stop.lng - minLng) / lngRange) * 312);
      const y = Math.round(145 - ((stop.lat - minLat) / latRange) * 120);
      return `${x},${y}`;
    })
    .join(" ");
}

function normalizeRoute(route) {
  const stops = Array.isArray(route.stops) ? route.stops.map(normalizeStop) : [];
  return {
    route_number: String(route.route_number || ""),
    start_stop: route.start_stop || "",
    end_stop: route.end_stop || "",
    stops,
    live_data: route.live_data || {},
    polyline:
      route.polyline || miniPolylineFromStops(stops) || "0,145 55,110 110,118 170,75 235,92 312,26",
  };
}

function getRouteById(routeId) {
  return state.routeCatalog.find((item) => item.route_number === routeId);
}

function routeWithCoordinates(routeId) {
  const selected = getRouteById(routeId);
  const selectedHasCoords = selected?.stops?.some(
    (stop) => Number.isFinite(stop.lat) && Number.isFinite(stop.lng)
  );
  if (selectedHasCoords) return selected;
  return getRouteById("C-42") || selected || null;
}

function populateRouteSelect() {
  if (!elements.routeSelect) return;
  elements.routeSelect.innerHTML = state.routeCatalog
    .map((route) => `<option value="${route.route_number}">${routeLabel(route)}</option>`)
    .join("");
}

function formatStopStatus(route, stop, index, currentIndex) {
  if (currentIndex === -1) {
    if (index === 0) return "Now";
    return stop.arrival_time || `+${index * 3} min`;
  }

  if (index < currentIndex) return "Passed";
  if (index === currentIndex) return "Now";
  return stop.arrival_time || `+${(index - currentIndex) * 3} min`;
}

function renderRoute(routeId) {
  const route = getRouteById(routeId);
  if (!route) return;

  state.currentRouteId = route.route_number;
  if (elements.routeScreenSubtitle) {
    elements.routeScreenSubtitle.textContent = routeLabel(route);
  }
  if (elements.routePolyline) {
    elements.routePolyline.setAttribute("points", route.polyline);
  }

  const live = route.live_data || {};
  const currentStop = live.current_stop || "";
  const crowd = live.crowd_level || "--";
  const passengers = Number.isFinite(live.passengers) ? live.passengers : "--";
  const seats = Number.isFinite(live.seats_available) ? live.seats_available : "--";

  if (elements.routeLocationText) {
    elements.routeLocationText.textContent = currentStop
      ? `Current stop: ${currentStop}`
      : "Current stop: Data unavailable";
  }
  if (elements.routeLiveMeta) {
    elements.routeLiveMeta.textContent = `Crowd: ${crowd} • Passengers: ${passengers} • Seats available: ${seats}`;
  }

  const currentIndex = route.stops.findIndex((stop) => stop.name === currentStop);
  const stopsMarkup = route.stops
    .map((stop, index) => {
      const dotClass =
        (currentIndex !== -1 && index <= currentIndex) || (currentIndex === -1 && index === 0)
          ? "green"
          : "blue";
      const etaText = formatStopStatus(route, stop, index, currentIndex);
      return `<li><span class="dot ${dotClass}"></span><span>${stop.name}</span><span>${etaText}</span></li>`;
    })
    .join("");

  if (elements.routeStopsList) {
    elements.routeStopsList.innerHTML = stopsMarkup;
  }
  if (elements.routeSelect) {
    elements.routeSelect.value = state.currentRouteId;
  }

  // Render inline map on the Route screen
  if (document.getElementById("routeInlineMap")) {
    window.setTimeout(() => renderInteractiveMap(state.currentRouteId, "routeInlineMap"), 60);
  }

  if (state.currentScreen === "route-map") {
    renderInteractiveMap(state.currentRouteId, "liveRouteMap");
  }
}

function isLeafletReady() {
  return typeof window.L !== "undefined";
}

function initRouteMap(containerId) {
  if (!isLeafletReady()) return;

  // Reuse existing map if it's already bound to this container
  if (mapState.map && mapState.containerId === containerId) return;

  // If a map exists on a different container, destroy it first
  if (mapState.map && mapState.containerId !== containerId) {
    mapState.map.remove();
    mapState.map = null;
  }

  const container = document.getElementById(containerId);
  if (!container) return;

  mapState.map = L.map(container, { zoomControl: true }).setView([19.095, 72.93], 11);
  L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", {
    maxZoom: 20,
    subdomains: "abcd",
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
  }).addTo(mapState.map);
  mapState.containerId = containerId;
}

function clearRouteMapOverlays() {
  mapState.stopMarkers.forEach((marker) => marker.remove());
  mapState.stopMarkers = [];

  if (mapState.routeLine) {
    mapState.routeLine.remove();
    mapState.routeLine = null;
  }

  if (mapState.busMarker) {
    mapState.busMarker.remove();
    mapState.busMarker = null;
  }
}

function stopBusSimulation() {
  if (mapState.busTimer) {
    window.clearInterval(mapState.busTimer);
    mapState.busTimer = null;
  }
}

function markerPopupHtml(route, stop) {
  return `
    <div class="map-popup-title">${stop.name}</div>
    <div class="map-popup-meta">Route: ${route.route_number}</div>
    <div class="map-popup-meta">ETA: ${stop.arrival_time || "Approx 3 mins"}</div>
  `;
}

function buildTravelPath(coords, stepsPerSegment = 10) {
  if (coords.length < 2) return coords;
  const path = [];

  for (let i = 0; i < coords.length - 1; i += 1) {
    const [lat1, lng1] = coords[i];
    const [lat2, lng2] = coords[i + 1];
    for (let step = 0; step < stepsPerSegment; step += 1) {
      const t = step / stepsPerSegment;
      path.push([lat1 + (lat2 - lat1) * t, lng1 + (lng2 - lng1) * t]);
    }
  }

  path.push(coords[coords.length - 1]);
  return path;
}

function startBusSimulation(route, routeCoords) {
  stopBusSimulation();
  if (!mapState.map || routeCoords.length === 0) return;

  const busIcon = L.divIcon({
    className: "",
    html: '<div class="bus-live-marker">🚌</div>',
    iconSize: [28, 28],
    iconAnchor: [14, 14],
  });

  mapState.busMarker = L.marker(routeCoords[0], { icon: busIcon, zIndexOffset: 1000 }).addTo(
    mapState.map
  );
  mapState.busMarker.bindPopup(
    `<div class="map-popup-title">Live Bus • Route ${route.route_number}</div><div class="map-popup-meta">Tracking in progress</div>`
  );

  mapState.travelPath = buildTravelPath(routeCoords, 12);
  mapState.pathIndex = 0;

  mapState.busTimer = window.setInterval(() => {
    if (!mapState.busMarker || mapState.travelPath.length === 0) return;
    mapState.pathIndex = (mapState.pathIndex + 1) % mapState.travelPath.length;
    mapState.busMarker.setLatLng(mapState.travelPath[mapState.pathIndex]);
  }, 1200);
}

function renderInteractiveMap(routeId, containerId) {
  if (!isLeafletReady()) {
    if (elements.routeMapLiveText) {
      elements.routeMapLiveText.textContent = "Map library not available";
    }
    return;
  }

  const route = routeWithCoordinates(routeId);
  if (!route) return;

  initRouteMap(containerId);
  if (!mapState.map) return;

  stopBusSimulation();
  clearRouteMapOverlays();

  if (elements.routeMapSubtitle) {
    elements.routeMapSubtitle.textContent = routeLabel(route);
  }

  const geoStops = route.stops.filter((stop) => Number.isFinite(stop.lat) && Number.isFinite(stop.lng));
  if (geoStops.length < 2) {
    mapState.map.setView([19.095, 72.93], 11);
    if (elements.routeMapLiveText) {
      elements.routeMapLiveText.textContent = "Insufficient route coordinates for map rendering";
    }
    return;
  }

  geoStops.forEach((stop) => {
    const marker = L.marker([stop.lat, stop.lng]).addTo(mapState.map);
    marker.bindPopup(markerPopupHtml(route, stop));
    mapState.stopMarkers.push(marker);
  });

  const coords = geoStops.map((stop) => [stop.lat, stop.lng]);
  mapState.routeLine = L.polyline(coords, {
    color: "#3b82f6",
    weight: 5,
    opacity: 0.9,
  }).addTo(mapState.map);
  mapState.map.fitBounds(mapState.routeLine.getBounds(), { padding: [24, 24] });

  const live = route.live_data || {};
  const currentStop = live.current_stop || geoStops[0].name;
  const crowd = live.crowd_level || "--";
  const passengers = Number.isFinite(live.passengers) ? live.passengers : "--";
  const seats = Number.isFinite(live.seats_available) ? live.seats_available : "--";
  if (elements.routeMapLiveText) {
    elements.routeMapLiveText.textContent = `Current stop: ${currentStop} • Crowd: ${crowd} • Passengers: ${passengers} • Seats: ${seats}`;
  }

  startBusSimulation(route, coords);
  window.setTimeout(() => mapState.map.invalidateSize(), 120);
}

async function loadRoutesFromApi() {
  try {
    const response = await fetch("/api/routes");
    if (!response.ok) throw new Error(`Failed to load routes: ${response.status}`);

    const payload = await response.json();
    const apiRoutes = Array.isArray(payload) ? payload : payload.routes || [];

    const mergedByRoute = new Map(
      fallbackRoutes.map((route) => [route.route_number, normalizeRoute(route)])
    );

    apiRoutes.forEach((route) => {
      const normalized = normalizeRoute(route);
      const existing = mergedByRoute.get(normalized.route_number) || {};
      mergedByRoute.set(normalized.route_number, { ...existing, ...normalized });
    });

    state.routeCatalog = Array.from(mergedByRoute.values());
    populateRouteSelect();

    state.currentRouteId = state.routeCatalog.some((route) => route.route_number === "C-42")
      ? "C-42"
      : state.routeCatalog[0]?.route_number || "C-42";

    renderRoute(state.currentRouteId);
    showToast("Route catalog loaded");
  } catch (error) {
    state.routeCatalog = fallbackRoutes.map(normalizeRoute);
    populateRouteSelect();
    state.currentRouteId = "C-42";
    renderRoute(state.currentRouteId);
    showToast("Using local sample routes");
  }
}

elements.loginBtn.addEventListener("click", async () => {
  if (state.isLoggedIn || state.isLoggingIn) return;
  state.isLoggingIn = true;
  elements.loginBtn.disabled = true;
  elements.loginBtn.textContent = "Starting...";

  await playLoginIntroAnimation();

  state.isLoggedIn = true;
  state.isLoggingIn = false;
  elements.loginBtn.disabled = false;
  elements.loginBtn.textContent = "Continue";
  setScreen("home");
  showToast("Logged in to Tap2Go");
});

elements.otpBtn.addEventListener("click", () => {
  showToast("OTP sent to registered mobile number");
});

elements.signupLink.addEventListener("click", (event) => {
  event.preventDefault();
  showToast("Signup flow placeholder");
});

tabButtons.forEach((tab) => {
  tab.addEventListener("click", () => {
    if (!state.isLoggedIn) return;
    setScreen(tab.dataset.screen);
    if (tab.dataset.screen === "route") {
      renderRoute(state.currentRouteId);
    }
  });
});

elements.quickTapBtn.addEventListener("click", () => {
  if (!state.isLoggedIn) return;
  setScreen("tap");
});

elements.tapActionBtn.addEventListener("click", () => {
  state.journeyActive = !state.journeyActive;
  updateJourneyUI();
  showToast(state.journeyActive ? "Tap In successful" : "Tap Out successful • ₹22 charged");
});

elements.roleConductorBtn.addEventListener("click", () => {
  state.role = "conductor";
  updateRoleUI();
  setScreen("conductor");
});

elements.roleCommuterBtn.addEventListener("click", () => {
  state.role = "commuter";
  updateRoleUI();
  setScreen("profile");
});

elements.backToCommuterBtn.addEventListener("click", () => {
  state.role = "commuter";
  updateRoleUI();
  setScreen("profile");
});

elements.routeSelect.addEventListener("change", (event) => {
  renderRoute(event.target.value);
});

if (elements.openRouteMapBtn) {
  elements.openRouteMapBtn.addEventListener("click", () => {
    const preferredRoute = routeWithCoordinates(state.currentRouteId)?.route_number || "C-42";
    renderRoute(preferredRoute);
    setScreen("route-map");
  });
}

if (elements.backToRouteBtn) {
  elements.backToRouteBtn.addEventListener("click", () => {
    setScreen("route");
    renderRoute(state.currentRouteId);
  });
}

if (elements.openHistoryBtn) {
  elements.openHistoryBtn.addEventListener("click", () => {
    if (!state.isLoggedIn) return;
    setScreen("history");
  });
}

if (elements.backToProfileBtn) {
  elements.backToProfileBtn.addEventListener("click", () => {
    if (!state.isLoggedIn) return;
    setScreen("profile");
  });
}

updateJourneyUI();
updateRoleUI();
initCurrentStopSelector();
initWallet();
initFareEstimator();
setScreen("login");
loadRoutesFromApi();
