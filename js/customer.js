// Map Initialization
let map, myLocationMarker, dropoffMarker, routingLine;
let currentLat = 36.7525, currentLng = 3.04197; // Algiers default
let dropoffLat = null, dropoffLng = null;
let currentDistance = 0; // in km

const rates = { small: 50, medium: 100, large: 150 };

document.addEventListener('DOMContentLoaded', () => {
    initMap();
    initTruckSelectors();
    initOrderButton();
});

function initMap() {
    map = L.map('map').setView([currentLat, currentLng], 13);

    // OpenStreetMap tiles
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors'
    }).addTo(map);

    // My Location Marker
    const myIcon = L.divIcon({
        className: 'marker-my-location',
        html: '<div class="w-8 h-8 rounded-full bg-blue-500 border-4 border-white shadow-lg flex items-center justify-center animate-pulse"><i class="fa-solid fa-user text-white text-xs"></i></div>',
        iconSize: [32, 32],
        iconAnchor: [16, 16]
    });
    myLocationMarker = L.marker([currentLat, currentLng], { icon: myIcon }).addTo(map);

    // Add some random nearby trucks
    addNearbyTrucks();

    // Map Click to Set Destination
    map.on('click', function (e) {
        dropoffLat = e.latlng.lat;
        dropoffLng = e.latlng.lng;

        if (dropoffMarker) {
            map.removeLayer(dropoffMarker);
        }

        const dropIcon = L.divIcon({
            className: 'marker-dropoff-location',
            html: '<div class="w-8 h-8 rounded-full bg-orange border-4 border-white shadow-lg flex items-center justify-center"><i class="fa-solid fa-flag-checkered text-white text-xs"></i></div>',
            iconSize: [32, 32],
            iconAnchor: [16, 32]
        });

        dropoffMarker = L.marker([dropoffLat, dropoffLng], { icon: dropIcon }).addTo(map);

        // Draw Line
        if (routingLine) map.removeLayer(routingLine);
        routingLine = L.polyline([
            [currentLat, currentLng],
            [dropoffLat, dropoffLng]
        ], { color: '#f28b00', weight: 4, dashArray: '10, 10' }).addTo(map);

        // Calculate Distance
        currentDistance = map.distance([currentLat, currentLng], [dropoffLat, dropoffLng]) / 1000;

        updateEstimates();

        document.getElementById('dropoff-input').value = `موقع محدد (${currentDistance.toFixed(1)} كم)`;

        const btnOrder = document.getElementById('btn-order');
        btnOrder.disabled = false;
        btnOrder.classList.remove('opacity-50', 'cursor-not-allowed');
    });
}

function addNearbyTrucks() {
    const truckIcon = L.divIcon({
        className: 'marker-nearby-truck',
        html: '<div class="w-6 h-6 rounded-full bg-orange border-2 border-white shadow flex items-center justify-center"><i class="fa-solid fa-truck text-white" style="font-size: 8px;"></i></div>',
        iconSize: [24, 24],
        iconAnchor: [12, 12]
    });

    // Generate 3-5 random trucks nearby
    const count = 3 + Math.floor(Math.random() * 3);
    for (let i = 0; i < count; i++) {
        const lat = currentLat + (Math.random() - 0.5) * 0.05;
        const lng = currentLng + (Math.random() - 0.5) * 0.05;
        L.marker([lat, lng], { icon: truckIcon }).addTo(map);
    }
}

function initTruckSelectors() {
    const radios = document.querySelectorAll('input[name="truck-size"]');
    radios.forEach(radio => {
        radio.addEventListener('change', updateEstimates);
    });
}

function updateEstimates() {
    if (!dropoffLat) return;

    const estimateBox = document.getElementById('estimate-box');
    estimateBox.classList.remove('hidden');

    const selectedTruck = document.querySelector('input[name="truck-size"]:checked').value;
    const rate = rates[selectedTruck];
    const price = Math.max(200, Math.ceil(currentDistance * rate)); // minimum 200 DA

    const eta = Math.max(5, Math.ceil(currentDistance * 2)); // rough ETA logic (2 mins per km)

    document.getElementById('distance-val').innerText = `${currentDistance.toFixed(1)} km`;
    document.getElementById('eta-val').innerText = `~${eta} min`;
    document.getElementById('price-val').innerText = `${price} DA`;
}

function initOrderButton() {
    const btnOrder = document.getElementById('btn-order');
    btnOrder.addEventListener('click', () => {
        if (btnOrder.disabled) return;

        // Show searching modal
        document.getElementById('searching-modal').classList.remove('hidden');
        document.getElementById('searching-modal').classList.add('flex');

        // Simulate waiting for driver
        setTimeout(() => {
            document.getElementById('searching-modal').classList.add('hidden');
            document.getElementById('searching-modal').classList.remove('flex');
            showDriverFound();
        }, 3500);
    });
}

function showDriverFound() {
    const selectedTruck = document.querySelector('input[name="truck-size"]:checked').value;
    const price = document.getElementById('price-val').innerText;

    const txtMap = { small: 'صغيرة', medium: 'متوسطة', large: 'كبيرة' };
    document.getElementById('modal-truck-type').innerText = txtMap[selectedTruck];
    document.getElementById('modal-price').innerText = price;

    document.getElementById('driver-found-modal').classList.remove('hidden');
    document.getElementById('driver-found-modal').classList.add('flex');
}

function cancelSearch() {
    document.getElementById('searching-modal').classList.add('hidden');
    document.getElementById('searching-modal').classList.remove('flex');
}
