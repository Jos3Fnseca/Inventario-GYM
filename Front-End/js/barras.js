const API_URL = "https://inventario-gym-api.onrender.com/api/v1";
const BASE_URL = "https://inventario-gym-api.onrender.com";
// URL local: http://127.0.0.1:5000/api/v1
// http://127.0.0.1:5000

function getHeaders() {
    const token = "TokenPrueba";
    return token ? { "Authorization": "Bearer " + token } : {};
}

// CRUD de Barras
function cargarBarras(idFiltro = "") {
    let url = `${API_URL}/Barras/`;
    if (idFiltro) url += `barras_buscar/${encodeURIComponent(idFiltro)}`;

    $.ajax({
        url: url,
        method: "GET",
        headers: getHeaders(),
        success: function(data) {
            let lista = Array.isArray(data) ? data : (data.barras || data.data || [data]);
            // Filtrar nulos si la búsqueda por ID no devolvió nada
            lista = lista.filter(item => item && (item._id || item.id || item.nombre));

            const tbody = $("#tabla-barras tbody");
            tbody.empty();

            if (lista.length === 0) {
                tbody.append(`<tr><td colspan="6" class="text-center text-secondary py-4">No se encontraron barras.</td></tr>`);
                return;
            }

            lista.forEach(barra => {
                const id = barra._id?.$oid || barra._id || barra.id;
                const nombre = barra.tipo || "Sin nombre";
                const peso = barra.peso || 0;

                tbody.append(`
                    <tr>
                        <td class="font-monospace text-secondary small">${id}</td>
                        <td class="fw-semibold">${nombre}</td>
                        <td>${peso}</td>
                        <td class="text-end">
                            <button class="btn btn-sm btn-outline-info me-1" onclick='abrirModalEditar(${JSON.stringify(barra)})'>Editar</button>
                            <button class="btn btn-sm btn-outline-danger" onclick="eliminarBarra('${id}')">Eliminar</button>
                        </td>
                    </tr>
                `);
            });
        },
        error: function(err) {
            $("#tabla-barras tbody").html(`<tr><td colspan="6" class="text-center text-danger py-4">Error al cargar datos (${err.status}). Verifica tu token o servidor.</td></tr>`);
        }
    });
}

//Función para obtener la cantidad total de barras que tiene el gimnasio, diferente a los otros, esta funcion cuenta la cantidad de registros de la tabla
function cantidadBarras() {
    $.ajax({
        url: `${API_URL}/Barras/barras_cantidad`,
        method: "GET",
        headers: getHeaders(),
        success: function(data) {
            let cant = Array.isArray(data) ? data : (data.barras || data.data || [data]);
            console.log("Cantidad de barras:", cant);
            
            const dbody = $("#div-cbarras dbody");
            dbody.empty();
            
            if (cant.length === 0) {
                dbody.append(`<h5 class="text-center text-secondary py-4">Sin barras.</h5>`);
                return;
            }

          
            const barra = cant; // Suponiendo que la respuesta es un objeto con la cantidad

            dbody.append(`
                <div class="card-body">
                    <h1 class="card-title">${barra}</h1>
                    <p class="card-text">Esta es la cantidad de Barras que posee el gimnasio</p>
                </div>
            `);
        
    },
        error: function(err) {
            console.error("Error al cargar la cantidad de barras:", err);
        }
    });
}

function guardarBarra(e) {
    e.preventDefault();
    const id = $("#barra-id").val();
    const metodo = id ? "PUT" : "POST";
    const url = id ? `${API_URL}/barras/${id}` : `${API_URL}/Barras/barras_agregar`;

    const payload = {
        tipo: $("#nombre").val(),
        peso: $("#peso").val()
    };

    $.ajax({
        url: url,
        method: metodo,
        headers: getHeaders(),
        contentType: "application/json",
        data: JSON.stringify(payload),
        success: function() {
            bootstrap.Modal.getInstance(document.getElementById("modalBarra")).hide();
            cargarBarras();
            cantidadBarras();
        },
        error: function(err) {
            alert("Error al guardar: " + (err.responseJSON?.message || err.statusText));
        }
    });
}

function actualizarBarra(e) {
    e.preventDefault();
    const id = $("#barra-id-E").val();
    const metodo = id ? "PUT" : "POST";
    const url = id ? `${API_URL}/Barras/barras_actualizar/${id}` : `${API_URL}/Barras/barras_actualizar/${id}`;
    
    const payload = {
        tipo: $("#nombreE").val(),
        peso: $("#pesoE").val()
    };

    $.ajax({
        url: url,
        method: metodo,
        headers: getHeaders(),
        contentType: "application/json",
        data: JSON.stringify(payload),
        success: function() {
            bootstrap.Modal.getInstance(document.getElementById("modalBarraE")).hide();
            alert("Se editó la barra con exito")
            cargarBarras();
            cantidadBarras();
        },
        error: function(err) {
            alert("Error al guardar: " + (err.responseJSON?.message || err.statusText));
        }
    });
}

function eliminarBarra(id) {
    if (!confirm("¿Eliminar esta barra de forma permanente?")) return;
    $.ajax({
        url: `${API_URL}/Barras/barras_eliminar/${id}`,
        method: "DELETE",
        headers: getHeaders(),
        success: function() {
            cargarBarras();
            cantidadBarras();
        },
        error: function() {
            alert("No se pudo eliminar la barra.");
        }
    });
}
