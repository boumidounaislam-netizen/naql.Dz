// Driver Map and logic
let map, driverMarker, tripRoutingLine, clientMarker, destinationMarker;
let driverLat = 36.75, driverLng = 3.04; // Driver start pos
let clientLat = 36.755, clientLng = 3.03; // Mock client pickup
let destLat = 36.71, destLng = 3.12; // Mock client dropoff

let totalEarnings = 0;
let adminDebt = 0;

document.addEventListener('DOMContentLoaded', () => {
    initDriverMap();
});

function initDriverMap() {
    map = L.map('map').setView([driverLat, driverLng], 13);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors'
    }).addTo(map);

    // Driver Marker
    const driverIcon = L.divIcon({
        className: 'marker-driver',
        html: '<div class="w-10 h-10 rounded-full bg-orange border-4 border-white shadow-lg flex items-center justify-center"><i class="fa-solid fa-truck text-white text-lg"></i></div>',
        iconSize: [40, 40],
        iconAnchor: [20, 20]
    });
    driverMarker = L.marker([driverLat, driverLng], { icon: driverIcon }).addTo(map);

    // Add Client Pickup Location Marker to show incoming request on map
    const pickupIcon = L.divIcon({
        className: 'marker-pickup',
        html: '<div class="w-8 h-8 rounded-full bg-blue-500 border-4 border-white shadow-lg flex items-center justify-center animate-pulse"><i class="fa-solid fa-user text-white text-xs"></i></div>',
        iconSize: [32, 32],
        iconAnchor: [16, 16]
    });
    clientMarker = L.marker([clientLat, clientLng], { icon: pickupIcon }).addTo(map);
}

function acceptRequest() {
    // Hide Request Card
    document.getElementById('request-card').classList.add('hidden');
    document.getElementById('request-badge').classList.add('hidden');

    // Show active trip banner
    const banner = document.getElementById('active-trip-banner');
    banner.classList.remove('hidden');
    banner.classList.add('flex');

    // Draw route from driver to client then to destination
    const dropoffIcon = L.divIcon({
        className: 'marker-dropoff',
        html: '<div class="w-8 h-8 rounded-full bg-green-500 border-4 border-white shadow-lg flex items-center justify-center"><i class="fa-solid fa-flag-checkered text-white text-xs"></i></div>',
        iconSize: [32, 32],
        iconAnchor: [16, 32]
    });
    destinationMarker = L.marker([destLat, destLng], { icon: dropoffIcon }).addTo(map);

    tripRoutingLine = L.polyline([
        [driverLat, driverLng],
        [clientLat, clientLng],
        [destLat, destLng]
    ], { color: '#1a2e4c', weight: 5, dashArray: '5, 10' }).addTo(map);

    map.fitBounds(tripRoutingLine.getBounds(), { padding: [50, 50] });
}

function rejectRequest() {
    document.getElementById('request-card').classList.add('hidden');
    document.getElementById('request-badge').classList.add('hidden');
    document.getElementById('no-requests').classList.remove('hidden');
    document.getElementById('no-requests').classList.add('block');

    if (clientMarker) map.removeLayer(clientMarker);
}

function finishTrip() {
    const tripPrice = 1500;

    // Calculate Commission (10%)
    const commission = tripPrice * 0.10;

    // Update Totals
    totalEarnings += tripPrice;
    adminDebt += commission;

    // Update DOM
    document.getElementById('total-earnings').innerText = `${totalEarnings.toLocaleString()} DA`;
    document.getElementById('admin-commission').innerText = `${adminDebt.toLocaleString()} DA`;

    // Reset UI
    document.getElementById('active-trip-banner').classList.add('hidden');
    document.getElementById('active-trip-banner').classList.remove('flex');
    document.getElementById('no-requests').classList.remove('hidden');
    document.getElementById('no-requests').classList.add('block');

    // Clean Map
    if (tripRoutingLine) map.removeLayer(tripRoutingLine);
    if (clientMarker) map.removeLayer(clientMarker);
    if (destinationMarker) map.removeLayer(destinationMarker);

    // Move driver to destination mock
    driverLat = destLat;
    driverLng = destLng;
    driverMarker.setLatLng([driverLat, driverLng]);
    map.setView([driverLat, driverLng], 14);
}
