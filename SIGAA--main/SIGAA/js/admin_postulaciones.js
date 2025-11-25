document.addEventListener("DOMContentLoaded", () => {
    // ... (Tus variables de tabla anteriores siguen igual) ...
    const tablaBody = document.getElementById("tbody-revision");
    const mensajeVacio = document.getElementById("mensaje-vacio");
    const contadorBadge = document.getElementById("contador-solicitudes");

    // Elementos del Modal
    const modal = document.getElementById("modal-confirmacion");
    const modalMensaje = document.getElementById("modal-mensaje");
    const modalIconContainer = document.getElementById("modal-icon-container"); // EL CÍRCULO
    const btnConfirmar = document.getElementById("btn-confirmar-modal");
    const btnCancelar = document.getElementById("btn-cancelar-modal");

    let idSeleccionado = null;
    let accionSeleccionada = null;
    const KEY_POSTULACIONES = "sigaa_postulaciones";
    const KEY_ESTUDIANTES = "sigaa_db";

    let postulaciones = JSON.parse(localStorage.getItem(KEY_POSTULACIONES)) || [];

    renderizarTabla();

    // --- ABRIR MODAL CON ESTILO ---
    function abrirModal(id, accion) {
        idSeleccionado = id;
        accionSeleccionada = accion;
        const postulante = postulaciones.find(p => p.id === id);
        const nombre = postulante ? postulante.nombre : "este alumno";

        modal.classList.add("active");

        if (accion === 'aceptar') {
            // Estilo VERDE (Check)
            modalMensaje.innerHTML = `¿Deseas matricular a <strong>${nombre}</strong>?`;
            modalIconContainer.innerHTML = "✔"; 
            modalIconContainer.style.borderColor = "#10b981"; // Borde Verde
            modalIconContainer.style.color = "#10b981";       // Icono Verde
            modalIconContainer.style.backgroundColor = "#dcfce7"; // Fondo Verde suave
            
            btnConfirmar.textContent = "¡Sí, aceptar!";
            btnConfirmar.style.backgroundColor = "#10b981";
            btnConfirmar.style.color = "white";
        } else {
            // Estilo ROJO (Warning/X)
            modalMensaje.innerHTML = `Esta acción eliminará la postulación de <strong>${nombre}</strong>.`;
            modalIconContainer.innerHTML = "!"; 
            modalIconContainer.style.borderColor = "#ef4444"; // Borde Rojo
            modalIconContainer.style.color = "#ef4444";       // Icono Rojo
            modalIconContainer.style.backgroundColor = "#fee2e2"; // Fondo Rojo suave
            
            btnConfirmar.textContent = "Sí, rechazar";
            btnConfirmar.style.backgroundColor = "#ef4444";
            btnConfirmar.style.color = "white";
        }
    }

    function cerrarModal() {
        modal.classList.remove("active");
        setTimeout(() => {
            idSeleccionado = null;
            accionSeleccionada = null;
        }, 300); // Esperar animación
    }

    btnCancelar.addEventListener("click", cerrarModal);
    
    btnConfirmar.addEventListener("click", () => {
        if (idSeleccionado !== null) {
            if (accionSeleccionada === 'aceptar') ejecutarAceptar(idSeleccionado);
            else ejecutarRechazar(idSeleccionado);
        }
        cerrarModal();
    });

    // ... (El resto de tus funciones renderizarTabla, ejecutarAceptar, etc. van aquí igual que antes) ...
    // Asegúrate de copiar las funciones renderizarTabla, ejecutarAceptar, ejecutarRechazar y eliminarPostulacion del código anterior.
    
    // --- RENDERIZADO (Copia esto tal cual) ---
    function renderizarTabla() {
        tablaBody.innerHTML = "";
        postulaciones.sort((a, b) => b.id - a.id);
        if (contadorBadge) contadorBadge.textContent = postulaciones.length;

        if (postulaciones.length === 0) {
            if(mensajeVacio) mensajeVacio.style.display = "block";
        } else {
            if(mensajeVacio) mensajeVacio.style.display = "none";
        }

        postulaciones.forEach((p) => {
            const tr = document.createElement("tr");
            tr.innerHTML = `
                <td>${p.fecha || "-"}</td>
                <td><strong>${p.rut}</strong></td>
                <td>${p.nombre}</td>
                <td><span style="color:#1e40af;font-weight:600;">${p.carrera}</span><br><small>${p.jornada}</small></td>
                <td>${p.email}<br><small>${p.telefono}</small></td>
                <td>
                    <div class="action-buttons">
                        <button class="btn-icon btn-accept btn-aceptar" data-id="${p.id}">✔</button>
                        <button class="btn-icon btn-reject btn-rechazar" data-id="${p.id}">✖</button>
                    </div>
                </td>
            `;
            tablaBody.appendChild(tr);
        });

        document.querySelectorAll(".btn-aceptar").forEach(btn => btn.addEventListener("click", () => abrirModal(Number(btn.dataset.id), 'aceptar')));
        document.querySelectorAll(".btn-rechazar").forEach(btn => btn.addEventListener("click", () => abrirModal(Number(btn.dataset.id), 'rechazar')));
    }

    function ejecutarAceptar(id) {
        const p = postulaciones.find(x => x.id === id);
        if(!p) return;
        let db = JSON.parse(localStorage.getItem(KEY_ESTUDIANTES)) || [];
        db.push({ id: Date.now(), rut: p.rut, nombre: p.nombre, carrera: p.carrera, estado: "Regular", promedio: 0, asistencia: "100%", notas: [] });
        localStorage.setItem(KEY_ESTUDIANTES, JSON.stringify(db));
        eliminarPostulacion(id);
    }

    function ejecutarRechazar(id) { eliminarPostulacion(id); }
    function eliminarPostulacion(id) {
        postulaciones = postulaciones.filter(p => p.id !== id);
        localStorage.setItem(KEY_POSTULACIONES, JSON.stringify(postulaciones));
        renderizarTabla();
    }
});