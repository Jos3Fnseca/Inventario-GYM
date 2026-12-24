const API_URL = "https://inventario-gym-api.onrender.com/api/v1";
const BASE_URL = "https://inventario-gym-api.onrender.com";
// URL local: http://127.0.0.1:5000/api/v1
// http://127.0.0.1:5000

function getHeaders() {
    const token = "TokenPrueba";
    return token ? { "Authorization": "Bearer " + token } : {};
}

// Lógica CRUD de Mancuernas
function cargarMancuernas(idFiltro = "") {
    let url = `${API_URL}/Mancuernas/`;
    if (idFiltro) url += `mancuernas_buscar/${encodeURIComponent(idFiltro)}`;

    $.ajax({
        url: url,
        method: "GET",
        headers: getHeaders(),
        success: function(data) {
            let lista = Array.isArray(data) ? data : (data.mancuernas || data.data || [data]);
            // Filtrar nulos si la búsqueda por ID no devolvió nada
            lista = lista.filter(item => item && (item._id || item.id || item.peso));

            const tbody = $("#tabla-mancuernas tbody");
            tbody.empty();

            if (lista.length === 0) {
                tbody.append(`<tr><td colspan="6" class="text-center text-secondary py-4">No se encontraron mancuernas.</td></tr>`);
                return;
            }

            lista.forEach(mancuerna => {
                const id = mancuerna._id?.$oid || mancuerna._id || mancuerna.id;
                const peso = mancuerna.peso || "Sin nombre";
                const cantidad = mancuerna.cantidad || 0;

                tbody.append(`
                    <tr>
                        <td class="font-monospace text-secondary small">${id}</td>
                        <td class="fw-semibold">${peso}</td>
                        <td>${cantidad}</td>
                        <td class="text-end">
                            <button class="btn btn-sm btn-outline-info me-1" onclick='abrirModalEditar(${JSON.stringify(mancuerna)})'>Editar</button>
                            <button class="btn btn-sm btn-outline-danger" onclick="eliminarMancuerna('${id}')">Eliminar</button>
                        </td>
                    </tr>
                `);
            });
        },
        error: function(err) {
            $("#tabla-mancuernas tbody").html(`<tr><td colspan="6" class="text-center text-danger py-4">Error al cargar datos (${err.status}). Verifica tu token o servidor.</td></tr>`);
        }
    });
}

//Función para obtener la cantidad total de mancuernas que tiene el gimnasio, cuenta los valores en cantidad y los suma
function cantidadMancuernas() {
    $.ajax({
        url: `${API_URL}/Mancuernas/mancuernas_cantidad`,
        method: "GET",
        headers: getHeaders(),
        success: function(data) {
            let cant = Array.isArray(data) ? data : (data.mancuernas || data.data || [data]);
            console.log("Cantidad de mancuernas:", cant);

            const dbody = $("#div-cmancuernas dbody");
            dbody.empty();
            
            if (cant.length === 0) {
                dbody.append(`<h5 class="text-center text-secondary py-4">Sin mancuernas.</h5>`);
                return;
            }

          
            const mancuerna = cant; // Suponiendo que la respuesta es un objeto con la cantidad

            dbody.append(`
                <div class="card-body ">
                    <h1 class="card-title">${mancuerna}</h1>
                    <p class="card-text">Esta es la cantidad de Mancuernas que posee el gimnasio</p>
                </div>
            `);
        
    },
        error: function(err) {
            console.error("Error al cargar la cantidad de mancuernas:", err);
        }
    });
}

function guardarMancuerna(e) {
    e.preventDefault();
    const id = $("#mancuerna-id").val();
    const metodo = id ? "PUT" : "POST";
    const url = id ? `${API_URL}/mancuernas/${id}` : `${API_URL}/Mancuernas/mancuernas_agregar`;

    const payload = {
        peso: $("#peso").val(),
        cantidad: $("#cantidad").val()
    };

    $.ajax({
        url: url,
        method: metodo,
        headers: getHeaders(),
        contentType: "application/json",
        data: JSON.stringify(payload),
        success: function() {
            bootstrap.Modal.getInstance(document.getElementById("modalMancuerna")).hide();
            cargarMancuernas();
            cantidadMancuernas();
            cargarReportes();
        },
        error: function(err) {
            alert("Error al guardar: " + (err.responseJSON?.message || err.statusText));
        }
    });
}

function actualizarMancuerna(e) {
    e.preventDefault();
    const id = $("#mancuerna-id-E").val();
    const metodo = id ? "PUT" : "POST";
    const url = id ? `${API_URL}/Mancuernas/mancuernas_actualizar/${id}` : `${API_URL}/Mancuernas/mancuernas_actualizar/${id}`;

    const payload = {
        peso: $("#pesoE").val(),
        cantidad: $("#cantidadE").val()
    };

    $.ajax({
        url: url,
        method: metodo,
        headers: getHeaders(),
        contentType: "application/json",
        data: JSON.stringify(payload),
        success: function() {
            bootstrap.Modal.getInstance(document.getElementById("modalMancuernaE")).hide();
            alert("Se editó la mancuerna con exito")
            cargarMancuernas();
            cantidadMancuernas();
            cargarReportes();
        },
        error: function(err) {
            alert("Error al guardar: " + (err.responseJSON?.message || err.statusText));
        }
    });
}

function eliminarMancuerna(id) {
    if (!confirm("¿Eliminar esta mancuerna de forma permanente?")) return;
    $.ajax({
        url: `${API_URL}/Mancuernas/mancuernas_eliminar/${id}`,
        method: "DELETE",
        headers: getHeaders(),
        success: function() {
            cargarMancuernas();
            cantidadMancuernas();
            cargarReportes();
        },
        error: function() {
            alert("No se pudo eliminar la mancuerna.");
        }
    });
}

//Gráfico par mostrar las 5 mancuernas que tienen más cantidad.
function cargarReportes() {
    // 1. Health Check
    $.ajax({
        url: `${API_URL}/Mancuernas/mancuernas_top5`,
        method: "GET",
        headers: getHeaders(),
        success: function(res) {
            $("#status-badge").removeClass("bg-secondary bg-danger").addClass("bg-success").text("API Online");
            $("#raw-health").text(JSON.stringify(res, null, 2));
        },
        error: function() {
            $("#status-badge").removeClass("bg-secondary bg-success").addClass("bg-danger").text("API Offline");
            $("#raw-health").text("Sin respuesta del servidor.");
        }
    });
}

    // Top 5 Mancuernas con masyor cantidad
    $.ajax({
        url: `${API_URL}/Mancuernas/mancuernas_top5`,
        method: "GET",
        headers: getHeaders(),
        success: function(res) {
            $("#raw-top5").text(JSON.stringify(res, null, 2));
        },
        error: function() {
            $("#raw-top5").text("Error al obtener Top 5.");
        }
    });



// Gráfico
function cargarReportes() {
    // 1. Health Check
    $.ajax({
        url: `${API_URL}/Mancuernas/mancuernas_top5`,
        method: "GET",
        headers: getHeaders(),
        success: function(res) {
            $("#status-badge").removeClass("bg-secondary bg-danger").addClass("bg-success").text("API Online");
            $("#raw-health").text(JSON.stringify(res, null, 2));
        },
        error: function() {
            $("#status-badge").removeClass("bg-secondary bg-success").addClass("bg-danger").text("API Offline");
            $("#raw-health").text("Sin respuesta del servidor.");
        }
    });

    // Top 5 Mancuernas con mayor cantidad
    $.ajax({
        url: `${API_URL}/Mancuernas/mancuernas_top5`,
        method: "GET",
        headers: getHeaders(),
        success: function(res) {
            console.log("Respuesta Top 5 recibida:", res); 
            let data = [];
            if (Array.isArray(res)) data = res;
            else if (res.data && Array.isArray(res.data)) data = res.data;
            else if (res.top5 && Array.isArray(res.top5)) data = res.top5;
            
            renderizarGraficoTop5(data);
        },
        error: function(err) {
            console.error("Error Top 5:", err);
            $("#chart-top5-container").html('<p class="text-danger text-center py-4">Error al conectar con la API de Top 5.</p>');
        }
    });
}

let chartTop5 = null;
//Renderizar gráfico Top 5
function renderizarGraficoTop5(data) {
    const ctx = document.getElementById('canvasTop5').getContext('2d');
    
    if (!data || data.length === 0) {
        data = [
            { _id: "Sin datos", Mancuernas_Gimnasio: 0 }
        ];
    }

    const labels = data.map(item => item._id || item.peso || 'Sin peso');
    const valores = data.map(item => item.cantidadTotal || item.cantidad || 0);

    if (chartTop5) chartTop5.destroy();

    const gradient = ctx.createLinearGradient(0, 0, 0, 300);
    gradient.addColorStop(0, 'rgba(13, 110, 253, 0.9)');
    gradient.addColorStop(1, 'rgba(13, 110, 253, 0.2)');

    chartTop5 = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Top 5 mancuernas',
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