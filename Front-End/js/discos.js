const API_URL = "https://inventario-gym-api.onrender.com/api/v1";
const BASE_URL = "https://inventario-gym-api.onrender.com";
// URL local: http://127.0.0.1:5000/api/v1
// http://127.0.0.1:5000

function getHeaders() {
    const token = "TokenPrueba";
    return token ? { "Authorization": "Bearer " + token } : {};
}

//CRUD de Discos
function cargarDiscos(idFiltro = "") {
    let url = `${API_URL}/Discos/`;
    if (idFiltro) url += `discos_buscar/${encodeURIComponent(idFiltro)}`;

    $.ajax({
        url: url,
        method: "GET",
        headers: getHeaders(),
        success: function(data) {
            let lista = Array.isArray(data) ? data : (data.discos || data.data || [data]);
            // Filtrar nulos si la búsqueda por ID no devolvió nada
            lista = lista.filter(item => item && (item._id || item.id || item.peso));

            const tbody = $("#tabla-discos tbody");
            tbody.empty();

            if (lista.length === 0) {
                tbody.append(`<tr><td colspan="6" class="text-center text-secondary py-4">No se encontraron discos.</td></tr>`);
                return;
            }

            lista.forEach(disco => {
                const id = disco._id?.$oid || disco._id || disco.id;
                const peso = disco.peso || "Sin nombre";
                const cantidad = disco.cantidad || 0;

                tbody.append(`
                    <tr>
                        <td class="font-monospace text-secondary small">${id}</td>
                        <td class="fw-semibold">${peso}</td>
                        <td>${cantidad}</td>
                        <td class="text-end">
                            <button class="btn btn-sm btn-outline-info me-1" onclick='abrirModalEditar(${JSON.stringify(disco)})'>Editar</button>
                            <button class="btn btn-sm btn-outline-danger" onclick="eliminarDisco('${id}')">Eliminar</button>
                        </td>
                    </tr>
                `);
            });
        },
        error: function(err) {
            $("#tabla-discos tbody").html(`<tr><td colspan="6" class="text-center text-danger py-4">Error al cargar datos (${err.status}). Verifica tu token o servidor.</td></tr>`);
        }
    });
}

//Función para obtener la cantidad total de discos que tiene el gimnasio, cuenta los valores en cantidad y los suma
function cantidadDiscos() {
    $.ajax({
        url: `${API_URL}/Discos/discos_cantidad`,
        method: "GET",
        headers: getHeaders(),
        success: function(data) {
            let cant = Array.isArray(data) ? data : (data.discos || data.data || [data]);
            console.log("Cantidad de discos:", cant);
            
            const dbody = $("#div-cdiscos dbody");
            dbody.empty();
            
            if (cant.length === 0) {
                dbody.append(`<h5 class="text-center text-secondary py-4">Sin discos.</h5>`);
                return;
            }

          
            const disco = cant; // Suponiendo que la respuesta es un objeto con la cantidad

            dbody.append(`
                <div class="card-body">
                    <h1 class="card-title">${disco}</h1>
                    <p class="card-text">Esta es la cantidad de Discos que posee el gimnasio</p>
                </div>
            `);
        
    },
        error: function(err) {
            console.error("Error al cargar la cantidad de discos:", err);
        }
    });
}

function guardarDisco(e) {
    e.preventDefault();
    const id = $("#disco-id").val();
    const metodo = id ? "PUT" : "POST";
    const url = id ? `${API_URL}/discos/${id}` : `${API_URL}/Discos/discos_agregar`;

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
            bootstrap.Modal.getInstance(document.getElementById("modalDisco")).hide();
            cargarDiscos();
            cantidadDiscos();
        },
        error: function(err) {
            alert("Error al guardar: " + (err.responseJSON?.message || err.statusText));
        }
    });
}

function actualizarDisco(e) {
    e.preventDefault();
    const id = $("#disco-id-E").val();
    const metodo = id ? "PUT" : "POST";
    const url = id ? `${API_URL}/Discos/discos_actualizar/${id}` : `${API_URL}/Discos/discos_actualizar/${id}`;
    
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
            bootstrap.Modal.getInstance(document.getElementById("modalDiscoE")).hide();
            alert("Se editó el disco con exito")
            cargarDiscos();
            cantidadDiscos();
        },
        error: function(err) {
            alert("Error al guardar: " + (err.responseJSON?.message || err.statusText));
        }
    });
}

function eliminarDisco(id) {
    if (!confirm("¿Eliminar este disco de forma permanente?")) return;
    $.ajax({
        url: `${API_URL}/Discos/discos_eliminar/${id}`,
        method: "DELETE",
        headers: getHeaders(),
        success: function() {
            cargarDiscos();
            cantidadDiscos();
        },
        error: function() {
            alert("No se pudo eliminar el disco.");
        }
    });
}
