const rovers = [
    { id: "R-01", zone: "Library", status: "offline", battery: 100, temperature: 32, sonar: 120, speed: 1.2, distance: 2.0 },
    { id: "R-02", zone: "Admin Block", status: "offline", battery: 50, temperature: 22, sonar: 100, speed: 2.2, distance: 5.0 },
    { id: "R-03", zone: "R&D Block", status: "offline", battery: 30, temperature: 42, sonar: 110, speed: 3.2, distance: 0.4 },
    { id: "R-04", zone: "Hostel Gate", status: "online", battery: 40, temperature: 32, sonar: 135, speed: 1.8, distance: 0.9 },
    { id: "R-05", zone: "Food Court", status: "online", battery: 20, temperature: 36, sonar: 128, speed: 1.6, distance: 8.8 },
    { id: "R-06", zone: "Sports Arena", status: "online", battery: 88, temperature: 40, sonar: 150, speed: 1.4, distance: 1.4 }
];

let selectedRover = rovers[0];
let historyData = [];

function formatBattery(value) {
    return `${Math.round(value)}%`;
}

function setText(id, text) {
    const el = document.getElementById(id);
    if (el) {
        el.textContent = text;
    }
}

function renderFleet() {
    const body = document.getElementById("fleet-body");
    const searchEl = document.getElementById("rover-search");

    if (!body) return;

    const search = searchEl ? searchEl.value.trim().toLowerCase() : "";

    body.innerHTML = "";

    rovers.filter(rover =>
        rover.id.toLowerCase().includes(search) ||
        rover.zone.toLowerCase().includes(search)
    ).forEach(rover => {

        const row = document.createElement("tr");

        if (rover.id === selectedRover.id) {
            row.classList.add("selected-row");
        }

        row.innerHTML = `
            <td>${rover.id}</td>
            <td>${rover.zone}</td>
            <td class="status-${rover.status}">${rover.status}</td>
            <td>${formatBattery(rover.battery)}</td>
            <td>${rover.temperature.toFixed(1)}°C</td>
            <td>${rover.sonar.toFixed(0)} cm</td>
            <td>${rover.distance.toFixed(1)} km</td>
            <td>${rover.speed.toFixed(1)} m/s</td>
        `;

        row.addEventListener("click", () => {
            selectedRover = rover;

            renderTelemetry();

            historyData = [];
            seedHistory();

            renderFleet();
        });

        body.appendChild(row);
    });
}

function renderTelemetry() {
    setText("selected-rover-label", selectedRover.id);
    setText("battery-value", formatBattery(selectedRover.battery));
    setText("temperature-value", `${selectedRover.temperature.toFixed(1)}°C`);
    setText("sonar-value", `${selectedRover.sonar.toFixed(0)} cm`);
    setText("speed-value", `${selectedRover.speed.toFixed(1)} m/s`);
}

function updateDashboard() {
    const online = rovers.filter(rover => rover.status === "online").length;

    const avgBattery = rovers.reduce(
        (sum, rover) => sum + rover.battery, 0
    ) / rovers.length;

    const totalDistance = rovers.reduce(
        (sum, rover) => sum + rover.distance, 0
    );

    const openAlerts = rovers.filter(rover =>
        rover.status === "offline" || rover.battery < 30
    ).length;

    setText("online-count", `${online}/${rovers.length}`);
    setText("average-battery", formatBattery(avgBattery));
    setText("open-alerts", String(openAlerts));
    setText("distance-total", totalDistance.toFixed(1) + " km");
}

function saveHistory() {
    historyData.push({
        timestamp: new Date().toISOString(),
        roverId: selectedRover.id,
        battery: selectedRover.battery,
        temperature: selectedRover.temperature,
        sonar: selectedRover.sonar,
        speed: selectedRover.speed
    });

    if (historyData.length > 30) {
        historyData.shift();
    }
}

function seedHistory() {
    historyData = [];

    for (let i = 29; i >= 0; i--) {
        historyData.push({
            timestamp: new Date(Date.now() - i * 60000).toISOString(),
            roverId: selectedRover.id,
            battery: selectedRover.battery,
            temperature: selectedRover.temperature,
            sonar: selectedRover.sonar,
            speed: selectedRover.speed
        });
    }
}

function updateClock() {
    setText("clock", new Date().toLocaleTimeString());
}

function drawChart() {
    const canvas = document.getElementById("telemetry-chart");
    const metricSelect = document.getElementById("metric-selector");
    if (!canvas || !metricSelect) return;

    const metric = metricSelect.value;
    const values = historyData.map(entry => entry[metric]);
    if (!values.length) return;

    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);

    const context = canvas.getContext("2d");
    context.scale(dpr, dpr);
    context.clearRect(0, 0, rect.width, rect.height);

    const padding = 28;
    const chartWidth = rect.width - padding * 2;
    const chartHeight = rect.height - padding * 2;
    const minimum = Math.min(...values);
    const maximum = Math.max(...values);
    const range = maximum - minimum || 1;

    context.strokeStyle = "#2a4262";
    context.lineWidth = 1;
    context.beginPath();
    context.moveTo(padding, rect.height - padding);
    context.lineTo(rect.width - padding, rect.height - padding);
    context.stroke();

    context.strokeStyle = "#54a5ff";
    context.lineWidth = 2;
    context.beginPath();
    values.forEach((value, index) => {
        const x = padding + (index / (values.length - 1)) * chartWidth;
        const y = rect.height - padding - ((value - minimum) / range) * chartHeight;
        if (index === 0) context.moveTo(x, y);
        else context.lineTo(x, y);
    });
    context.stroke();
}

function simulateTelemetry() {
    rovers.forEach(rover => {
        if (rover.status === "online") {
            rover.battery = Math.max(0, rover.battery - Math.random() * 0.2);
            rover.temperature = Math.max(10, Math.min(55, rover.temperature + (Math.random() - 0.5) * 0.6));
            rover.sonar = Math.max(20, Math.min(300, rover.sonar + (Math.random() - 0.5) * 4));
            rover.speed = Math.max(0, Math.min(5, rover.speed + (Math.random() - 0.5) * 0.2));
            rover.distance = Math.round((rover.distance + rover.speed * 0.0005) * 100) / 100;
        }
    });

    saveHistory();
    renderFleet();
    renderTelemetry();
    updateDashboard();
    drawChart();
}

function startNETRA() {
    renderFleet();
    renderTelemetry();
    updateDashboard();
    seedHistory();
    updateClock();
    drawChart();
}

document.addEventListener("DOMContentLoaded", () => {

    const searchInput = document.getElementById("rover-search");

    if (searchInput) {
        searchInput.addEventListener("input", renderFleet);
    }

    const dispatchBtn = document.getElementById("dispatch-open");

    if (dispatchBtn) {
        dispatchBtn.addEventListener("click", () => {
            alert(`Dispatching mission to ${selectedRover.id}`);
        });
    }

    const metricSelect = document.getElementById("metric-selector");
    if (metricSelect) {
        metricSelect.addEventListener("change", drawChart);
    }

    window.addEventListener("resize", drawChart);

    startNETRA();

    setInterval(updateClock, 1000);
    setInterval(simulateTelemetry, 3000);
});