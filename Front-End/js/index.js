
// Lógica de Reportes
function cargarReportes() {
    // 1. Health Check
    $.ajax({
        url: `${BASE_URL}/health`,
        method: "GET",
        success: function(res) {
            $("#status-badge").removeClass("bg-secondary bg-danger").addClass("bg-success").text("API Online");
            $("#raw-health").text(JSON.stringify(res, null, 2));
        },
        error: function() {
            $("#status-badge").removeClass("bg-secondary bg-success").addClass("bg-danger").text("API Offline");
            $("#raw-health").text("Sin respuesta del servidor.");
        }
    });

    // 2. Top 3 Ventas
    $.ajax({
        url: `${API_URL}/reportesVentas/top3`,
        method: "GET",
        headers: getHeaders(),
        success: function(res) {
            $("#raw-top3").text(JSON.stringify(res, null, 2));
        },
        error: function() {
            $("#raw-top3").text("Error al obtener Top 3.");
        }
    });

    // 3. Libros en Stock
    $.ajax({
        url: `${API_URL}/reportesVentas/libros-stock`,
        method: "GET",
        headers: getHeaders(),
        success: function(res) {
            $("#raw-stock").text(JSON.stringify(res, null, 2));
        },
        error: function() {
            $("#raw-stock").text("Error al obtener reporte de stock.");
        }
    });
}


// Variables globales para almacenar las instancias de los gráficos y destruirlas al actualizar
let chartTop3 = null;
let chartStock = null;

// Lógica de Reportes con Gráficos
function cargarReportes() {
    // 1. Health Check
    $.ajax({
        url: `${BASE_URL}/health`,
        method: "GET",
        success: function(res) {
            $("#status-badge").removeClass("bg-secondary bg-danger").addClass("bg-success").text("API Online");
            $("#raw-health").text(JSON.stringify(res, null, 2));
        },
        error: function() {
            $("#status-badge").removeClass("bg-secondary bg-success").addClass("bg-danger").text("API Offline");
            $("#raw-health").text("Sin respuesta del servidor.");
        }
    });

    // 2. Top 3 Ventas
    $.ajax({
        url: `${API_URL}/reportesVentas/top3`,
        method: "GET",
        headers: getHeaders(),
        success: function(res) {
            console.log("Respuesta Top 3 recibida:", res); 
            let data = [];
            if (Array.isArray(res)) data = res;
            else if (res.data && Array.isArray(res.data)) data = res.data;
            else if (res.top3 && Array.isArray(res.top3)) data = res.top3;
            
            renderizarGraficoTop3(data);
        },
        error: function(err) {
            console.error("Error Top 3:", err);
            $("#chart-top3-container").html('<p class="text-danger text-center py-4">Error al conectar con la API de Top 3.</p>');
        }
    });

    // 3. Libros en Stock
    $.ajax({
        url: `${API_URL}/reportesVentas/libros-stock`,
        method: "GET",
        headers: getHeaders(),
        success: function(res) {
            console.log("Respuesta Stock recibida:", res);  
            let data = [];
            if (Array.isArray(res)) data = res;
            else if (res.data && Array.isArray(res.data)) data = res.data;
            else if (res.libros && Array.isArray(res.libros)) data = res.libros;

            renderizarGraficoStock(data);
        },
        error: function(err) {
            console.error("Error Stock:", err);
            $("#chart-stock-container").html('<p class="text-danger text-center py-4">Error al conectar con la API de Stock.</p>');
        }
    });
}

function renderizarGraficoTop3(data) {
    const ctx = document.getElementById('canvasTop3').getContext('2d');
    
    if (!data || data.length === 0) {
        data = [
            { _id: "Sin datos", total_vendido: 0 }
        ];
    }

    const labels = data.map(item => item._id || item.titulo || 'Sin título');
    const valores = data.map(item => item.total_vendido || item.ventas || 0);

    if (chartTop3) chartTop3.destroy();

    const gradient = ctx.createLinearGradient(0, 0, 0, 300);
    gradient.addColorStop(0, 'rgba(13, 110, 253, 0.9)');
    gradient.addColorStop(1, 'rgba(13, 110, 253, 0.2)');

    chartTop3 = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Unidades Vendidas',
                data: valores,
                backgroundColor: gradient,
                borderColor: '#0d6efd',
                borderWidth: 2,
                borderRadius: 8,
                barThickness: 40
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false }
            },
            scales: {
                y: { 
                    beginAtZero: true,
                    grid: { color: 'rgba(255, 255, 255, 0.08)' },
                    ticks: { color: '#ced4da', stepSize: 1 }
                },
                x: { 
                    grid: { display: false },
                    ticks: { color: '#ced4da' }
                }
            }
        }
    });
}

function renderizarGraficoStock(data) {
    const ctx = document.getElementById('canvasStock').getContext('2d');

    if (!data || data.length === 0) {
        data = [
            { titulo: "Sin datos", stock_restante: 0 }
        ];
    }

    const labels = data.map(item => item.titulo || item.nombre || 'Libro');
    const stock = data.map(item => item.stock_restante ?? item.cantidad_stock ?? 0);

    if (chartStock) chartStock.destroy();

    chartStock = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: labels,
            datasets: [{
                data: stock,
                backgroundColor: [
                    'rgba(25, 135, 84, 0.8)',
                    'rgba(13, 202, 240, 0.8)',
                    'rgba(255, 193, 7, 0.8)',
                    'rgba(220, 53, 69, 0.8)',
                    'rgba(111, 66, 193, 0.8)'
                ],
                borderColor: '#212529',
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: { color: '#ced4da', boxWidth: 12, font: { size: 11 } }
                }
            }
        }
    });
}