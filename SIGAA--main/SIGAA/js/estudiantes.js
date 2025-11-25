document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("form-estudiante");
  const btnGuardar = document.getElementById("btn-guardar");
  const mensaje = document.getElementById("crud-message");
  const tablaBody = document.querySelector("#tabla-estudiantes tbody");
  const textoTablaVacia = document.getElementById("tabla-vacia");

  const rutInput = document.getElementById("rut");
  const nombreInput = document.getElementById("nombre");
  const carreraInput = document.getElementById("carrera");
  const estadoInput = document.getElementById("estado");

  const STORAGE_KEY = "sigaa_estudiantes";

  let estudiantes = cargarEstudiantes();
  let idEditando = null;

  // ------------ FORM SUBMIT ------------
  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const rut = rutInput.value.trim();
    const nombre = nombreInput.value.trim();
    const carrera = carreraInput.value.trim();
    const estado = estadoInput.value;

    if (!rut || !nombre || !carrera || !estado) {
      setMensaje("Todos los campos son obligatorios.", "error");
      return;
    }

    if (idEditando === null) {
      // Crear nuevo estudiante
      const nuevo = {
        id: Date.now(),
        rut,
        nombre,
        carrera,
        estado,
        asistencia: Math.floor(Math.random() * 100), // simulación
        nota: (Math.random() * 6 + 1).toFixed(2)     // simulación 1 a 7
      };

      estudiantes.push(nuevo);
      setMensaje("Estudiante agregado correctamente.", "ok");
    } else {
      // Editar estudiante existente
      estudiantes = estudiantes.map((est) =>
        est.id === idEditando
          ? { ...est, rut, nombre, carrera, estado }
          : est
      );
      setMensaje("Estudiante actualizado correctamente.", "ok");
      idEditando = null;
      btnGuardar.textContent = "Agregar estudiante";
    }

    guardarEstudiantes();
    form.reset();
    estadoInput.value = "Regular";
    renderTabla();
  });

  // ------------ FUNCIONES LOCALSTORAGE ------------
  function cargarEstudiantes() {
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) return [];
    try {
      return JSON.parse(data);
    } catch (e) {
      console.error("Error al leer estudiantes desde localStorage", e);
      return [];
    }
  }

  function guardarEstudiantes() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(estudiantes));
    } catch (e) {
      console.error("Error al guardar estudiantes en localStorage", e);
    }
  }

  // ------------ RENDER TABLA ------------
  function renderTabla() {
    tablaBody.innerHTML = "";

    if (!estudiantes || estudiantes.length === 0) {
      if (textoTablaVacia) {
        textoTablaVacia.style.display = "block";
      }
      return;
    }

    if (textoTablaVacia) {
      textoTablaVacia.style.display = "none";
    }

    estudiantes.forEach((est) => {
      const tr = document.createElement("tr");

      tr.innerHTML = `
        <td>${est.rut}</td>
        <td>${est.nombre}</td>
        <td>${est.carrera}</td>
        <td>${est.estado}</td>
        <td>${est.asistencia}%</td>
        <td>${est.nota}</td>
        <td>
          <button class="btn btn--edit" data-id="${est.id}">Editar</button>
          <button class="btn btn--delete" data-id="${est.id}">Eliminar</button>
        </td>
      `;

      tablaBody.appendChild(tr);
    });

    // Eventos botones editar/eliminar
    tablaBody.querySelectorAll(".btn--edit").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = Number(btn.dataset.id);
        const est = estudiantes.find((e) => e.id === id);
        if (!est) return;

        rutInput.value = est.rut;
        nombreInput.value = est.nombre;
        carreraInput.value = est.carrera;
        estadoInput.value = est.estado;

        idEditando = est.id;
        btnGuardar.textContent = "Actualizar estudiante";
        setMensaje("Editando estudiante...", "");
      });
    });

    tablaBody.querySelectorAll(".btn--delete").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = Number(btn.dataset.id);
        estudiantes = estudiantes.filter((e) => e.id !== id);
        guardarEstudiantes();
        renderTabla();
        setMensaje("Estudiante eliminado.", "ok");
      });
    });
  }

  // ------------ MENSAJES ------------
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

  // Render inicial (carga lo que haya en "BD")
  renderTabla();
});
