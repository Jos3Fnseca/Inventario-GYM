// Variables
let libroEditandoId = null;

// Obtener datos del formulario
function obtenerDatosFormulario() {
    return {
        titulo: document.getElementById("titulo").value,
        autor: {
            nombre: document.getElementById("autorNombre").value,
            apellido: document.getElementById("autorApellido").value,
            nacionalidad: document.getElementById("autorNacionalidad").value,
        },
        precio: parseFloat(document.getElementById("precio").value),
        cantidad_stock: parseInt(document.getElementById("stock").value),
    };
}

// Limpiar formulario y estado
function limpiarFormulario() {
    document.getElementById("form-libro").reset();
    libroEditandoId = null;
    document.querySelector('#form-libro button[type="submit"]').textContent = "Agregar libro";
    document.getElementById("cancelar-edicion").style.display = "none";
}

// Guardar libro (crear o actualizar)
function guardarLibro(data, id = null) {
    const url = id
        ? "http://127.0.0.1:5000/libreria/api/v1/libros/" + id
        : "http://127.0.0.1:5000/libreria/api/v1/libros";

    const method = id ? "PUT" : "POST";

    return fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
    }).then((res) => res.json());
}

// Cargar libros
function cargarMaquinas() {
    fetch("http://127.0.0.1:5000/api/v1/Maquinas/maquinas", {
        method: "GET",
    })
        .then((res) => res.json())
        .then((maquinas) => {
           
            const tbody = document.querySelector("#tabla-libros tbody");
            tbody.innerHTML = "";
            maquinas.forEach((maquina) => {
                const tr = document.createElement("tr");
                tr.innerHTML = `
                    <td>${maquina.nombre}</td>
                    <td>${maquina.cantidad}</td>
                    <td>
                        <button onclick="editarMaquina('${maquina._id}')">Editar</button>
                        <button onclick="eliminarMaquina('${maquina._id}')">Eliminar</button>
                    </td>
                `;
                tbody.appendChild(tr);
            });
        });
}

// Editar maquina
function editarMaquina(id) {
    fetch("http://127.0.0.1:5000/api/v1/Maquinas/maquinas/" + id)
        .then((res) => res.json())
        .then((maquina) => {
            document.getElementById("titulo").value = maquina.nombre;
            document.getElementById("autorNombre").value = maquina.autor.nombre;
            document.getElementById("autorApellido").value = maquina.autor.apellido;
            document.getElementById("autorNacionalidad").value = maquina.autor.nacionalidad;
            document.getElementById("precio").value = maquina.precio;
            document.getElementById("stock").value = maquina.cantidad_stock;

            libroEditandoId = maquina._id;
            document.querySelector('#form-libro button[type="submit"]').textContent = "Actualizar libro";
            document.getElementById("cancelar-edicion").style.display = "inline-block";
        });
}

// Eliminar maquina
function eliminarMaquina(id) {
    if (!confirm("¿Seguro que deseas eliminar esta maquina?")) return;

    fetch("http://127.0.0.1:5000/api/v1/Maquinas/maquinas/" + id, {
        method: "DELETE",
    })
        .then((res) => res.json())
        .then((json) => {
            alert(json.mensaje);
            cargarMaquinas();
        });
}

// Cancelar edición
document.getElementById("cancelar-edicion").addEventListener("click", limpiarFormulario);

// Evento submit del formulario
document.getElementById("form-libro").addEventListener("submit", (e) => {
    e.preventDefault();
    const data = obtenerDatosFormulario();
    guardarLibro(data, libroEditandoId).then((json) => {
        alert(json.mensaje);
        limpiarFormulario();
        cargarMaquinas();
    });
});

// Inicial
cargarMaquinas();