const API_URL = "https://inventario-gym-api.onrender.com/api/v1";
const BASE_URL = "https://inventario-gym-api.onrender.com";
// URL local: http://127.0.0.1:5000/api/v1
// http://127.0.0.1:5000
function getHeaders() {
    const token = "TokenPrueba";
    return token ? { "Authorization": "Bearer " + token } : {};
}

//CRUD de Máquinas
function cargarMaquinas(idFiltro = "") {
    let url = `${API_URL}/Maquinas/`;
    if (idFiltro) url += `maquinas_buscar/${encodeURIComponent(idFiltro)}`;

    $.ajax({
        url: url,
        method: "GET",
        headers: getHeaders(),
        success: function(data) {
            let lista = Array.isArray(data) ? data : (data.maquinas || data.data || [data]);
            // Filtrar nulos si la búsqueda por ID no devolvió nada
            lista = lista.filter(item => item && (item._id || item.id || item.nombre));

            const tbody = $("#tabla-maquinas tbody");
            tbody.empty();

            if (lista.length === 0) {
                tbody.append(`<tr><td colspan="6" class="text-center text-secondary py-4">No se encontraron máquinas.</td></tr>`);
                return;
            }

            lista.forEach(maquina => {
                const id = maquina._id?.$oid || maquina._id || maquina.id;
                const nombre = maquina.nombre || "Sin nombre";
                const cantidad = maquina.cantidad || 0;

                tbody.append(`
                    <tr>
                        <td class="font-monospace text-secondary small">${id}</td>
                        <td class="fw-semibold">${nombre}</td>
                        <td>${cantidad}</td>
                        <td class="text-end">
                            <button class="btn btn-sm btn-outline-info me-1" onclick='abrirModalEditar(${JSON.stringify(maquina)})'>Editar</button>
                            <button class="btn btn-sm btn-outline-danger" onclick="eliminarMaquina('${id}')">Eliminar</button>
                        </td>
                    </tr>
                `);
            });
        },
        error: function(err) {
            $("#tabla-maquinas tbody").html(`<tr><td colspan="6" class="text-center text-danger py-4">Error al cargar datos (${err.status}). Verifica tu token o servidor.</td></tr>`);
        }
    });
}

//Función para obtener la cantidad total de máquinas que tiene el gimnasio, cuenta los valores en cantidad y los suma
function cantidadMaquinas() {
    $.ajax({
        url: `${API_URL}/Maquinas/maquinas_cantidad`,
        method: "GET",
        headers: getHeaders(),
        success: function(data) {
            let cant = Array.isArray(data) ? data : (data.maquinas || data.data || [data]);
            console.log("Cantidad de máquinas:", cant);
            
            const dbody = $("#div-cmaquinas dbody");
            dbody.empty();
            
            if (cant.length === 0) {
                dbody.append(`<h5 class="text-center text-secondary py-4">Sin máquinas.</h5>`);
                return;
            }

          
            const maquina = cant; // Suponiendo que la respuesta es un objeto con la cantidad

            dbody.append(`
                <div class="card-body">
                    <h1 class="card-title">${maquina}</h1>
                    <p class="card-text">Esta es la cantidad de Máquinas que posee el gimnasio</p>
                </div>
            `);
        
    },
        error: function(err) {
            console.error("Error al cargar la cantidad de máquinas:", err);
        }
    });
}

function guardarMaquina(e) {
    e.preventDefault();
    const id = $("#maquina-id").val();
    const metodo = id ? "PUT" : "POST";
    const url = id ? `${API_URL}/maquinas/${id}` : `${API_URL}/Maquinas/maquinas_agregar`;

    const payload = {
        nombre: $("#nombre").val(),
        cantidad: $("#cantidad").val()
    };

    $.ajax({
        url: url,
        method: metodo,
        headers: getHeaders(),
        contentType: "application/json",
        data: JSON.stringify(payload),
        success: function() {
            bootstrap.Modal.getInstance(document.getElementById("modalMaquina")).hide();
            cargarMaquinas();
            cantidadMaquinas();
        },
        error: function(err) {
            alert("Error al guardar: " + (err.responseJSON?.message || err.statusText));
        }
    });
}

function actualizarMaquina(e) {
    e.preventDefault();
    const id = $("#maquina-id-E").val();
    const metodo = id ? "PUT" : "POST";
    const url = id ? `${API_URL}/Maquinas/maquinas_actualizar/${id}` : `${API_URL}/Maquinas/maquinas_actualizar/${id}`;

    const payload = {
        nombre: $("#nombreE").val(),
        cantidad: $("#cantidadE").val()
    };

    $.ajax({
        url: url,
        method: metodo,
        headers: getHeaders(),
        contentType: "application/json",
        data: JSON.stringify(payload),
        success: function() {
            bootstrap.Modal.getInstance(document.getElementById("modalMaquinaE")).hide();
            alert("Se editó la máquina con exito")
            cargarMaquinas();
            cantidadMaquinas();
        },
        error: function(err) {
            alert("Error al guardar: " + (err.responseJSON?.message || err.statusText));
        }
    });
}

function eliminarMaquina(id) {
    if (!confirm("¿Eliminar esta máquina de forma permanente?")) return;
    $.ajax({
        url: `${API_URL}/Maquinas/maquinas_eliminar/${id}`,
        method: "DELETE",
        headers: getHeaders(),
        success: function() {
            cargarMaquinas();
            cantidadMaquinas();
        },
        error: function() {
            alert("No se pudo eliminar la máquina.");
        }
    });
}
