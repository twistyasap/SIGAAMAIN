document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("form-postulacion");
  const btnPostular = document.getElementById("btn-postular");
  const mensaje = document.getElementById("postulacion-message");

  const tablaBody = document.querySelector("#tabla-postulaciones tbody");
  const textoTablaVacia = document.getElementById("tabla-postulaciones-vacia");

  const rutInput = document.getElementById("post-rut");
  const nombreInput = document.getElementById("post-nombre");
  const emailInput = document.getElementById("post-email");
  const telefonoInput = document.getElementById("post-telefono");
  const carreraInput = document.getElementById("post-carrera");
  const jornadaInput = document.getElementById("post-jornada");
  const comentariosInput = document.getElementById("post-comentarios");

  const STORAGE_KEY = "sigaa_postulaciones";

  let postulaciones = cargarPostulaciones();
  let idEditando = null;

  // ----------- SUBMIT DEL FORMULARIO -----------
  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const rut = rutInput.value.trim();
    const nombre = nombreInput.value.trim();
    const email = emailInput.value.trim();
    const telefono = telefonoInput.value.trim();
    const carrera = carreraInput.value;
    const jornada = jornadaInput.value;
    const comentarios = comentariosInput.value.trim();

    // Validaciones simples de prototipo
    if (!rut || !nombre || !email || !telefono || !carrera || !jornada) {
      setMensaje("Todos los campos obligatorios deben estar completos.", "error");
      return;
    }

    if (!email.includes("@")) {
      setMensaje("El correo electrónico no parece válido.", "error");
      return;
    }

    const fechaPostulacion = new Date().toLocaleDateString("es-CL");

    if (idEditando === null) {
      // Crear nueva postulación
      const nuevaPostulacion = {
        id: Date.now(),
        rut,
        nombre,
        email,
        telefono,
        carrera,
        jornada,
        comentarios,
        fecha: fechaPostulacion,
      };

      postulaciones.push(nuevaPostulacion);
      setMensaje("Postulación enviada correctamente.", "ok");
    } else {
      // Editar postulación existente
      postulaciones = postulaciones.map((p) =>
        p.id === idEditando
          ? {
              ...p,
              rut,
              nombre,
              email,
              telefono,
              carrera,
              jornada,
              comentarios,
            }
          : p
      );
      setMensaje("Postulación actualizada correctamente.", "ok");
      idEditando = null;
      btnPostular.textContent = "Enviar postulación";
    }

    guardarPostulaciones();
    form.reset();
    renderTabla();
  });

  // ----------- LOCALSTORAGE -----------
  function cargarPostulaciones() {
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) return [];
    try {
      return JSON.parse(data);
    } catch (e) {
      console.error("Error al leer postulaciones desde localStorage", e);
      return [];
    }
  }

  function guardarPostulaciones() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(postulaciones));
    } catch (e) {
      console.error("Error al guardar postulaciones en localStorage", e);
    }
  }

  // ----------- RENDER DE TABLA -----------
  function renderTabla() {
    tablaBody.innerHTML = "";

    if (!postulaciones || postulaciones.length === 0) {
      if (textoTablaVacia) textoTablaVacia.style.display = "block";
      return;
    }

    if (textoTablaVacia) textoTablaVacia.style.display = "none";

    postulaciones.forEach((p) => {
      const tr = document.createElement("tr");

      tr.innerHTML = `
        <td>${p.rut}</td>
        <td>${p.nombre}</td>
        <td>${p.email}</td>
        <td>${p.telefono}</td>
        <td>${p.carrera}</td>
        <td>${p.jornada}</td>
        <td>${p.fecha}</td>
        <td>
          <button class="btn btn--edit" data-id="${p.id}">Editar</button>
          <button class="btn btn--delete" data-id="${p.id}">Eliminar</button>
        </td>
      `;

      tablaBody.appendChild(tr);
    });

    // Botones Editar
    tablaBody.querySelectorAll(".btn--edit").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = Number(btn.dataset.id);
        const p = postulaciones.find((x) => x.id === id);
        if (!p) return;

        rutInput.value = p.rut;
        nombreInput.value = p.nombre;
        emailInput.value = p.email;
        telefonoInput.value = p.telefono;
        carreraInput.value = p.carrera;
        jornadaInput.value = p.jornada;
        comentariosInput.value = p.comentarios || "";

        idEditando = p.id;
        btnPostular.textContent = "Actualizar postulación";
        setMensaje("Editando postulación...", "");
      });
    });

    // Botones Eliminar
    tablaBody.querySelectorAll(".btn--delete").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = Number(btn.dataset.id);
        postulaciones = postulaciones.filter((x) => x.id !== id);
        guardarPostulaciones();
        renderTabla();
        setMensaje("Postulación eliminada.", "ok");
      });
    });
  }

  // ----------- MENSAJES -----------
  function setMensaje(texto, tipo) {
    if (!mensaje) return;
    mensaje.textContent = texto;
    mensaje.classList.remove("auth__message--ok", "auth__message--error");

    if (tipo === "ok") {
      mensaje.classList.add("auth__message--ok");
    } else if (tipo === "error") {
      mensaje.classList.add("auth__message--error");
    }
  }

  // Render inicial
  renderTabla();
});
