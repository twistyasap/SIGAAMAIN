document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("login-form");
  const usernameInput = document.getElementById("username");
  const passwordInput = document.getElementById("password");
  const messageEl = document.getElementById("login-message");

  const STORAGE_USER_KEY = "sigaa_login_user";

  // Si hay un usuario guardado, lo rellenamos
  const savedUser = localStorage.getItem(STORAGE_USER_KEY);
  if (savedUser) {
    usernameInput.value = savedUser;
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    clearErrors();
    setMessage("", "");

    const username = usernameInput.value.trim();
    const password = passwordInput.value.trim();
    let isValid = true;

    if (!username) {
      setFieldError("username", "El usuario es obligatorio.");
      isValid = false;
    }

    if (!password) {
      setFieldError("password", "La contraseña es obligatoria.");
      isValid = false;
    } else if (password.length < 6) {
      setFieldError("password", "La contraseña debe tener al menos 6 caracteres.");
      isValid = false;
    }

    if (!isValid) return;

    // Simulación de autenticación
    const loginOk = simulateLogin(username, password);

    if (loginOk) {
      // Guardamos el usuario en "BD" (localStorage)
      try {
        localStorage.setItem(STORAGE_USER_KEY, username);
      } catch (e) {
        console.error("No se pudo guardar el usuario en localStorage", e);
      }

      setMessage("Login correcto. Redirigiendo al panel de SIGAA…", "ok");

      // Redirigir a la gestión de estudiantes
      setTimeout(() => {
        window.location.href = "estudiantes.html";
      }, 800);
    } else {
      setMessage("Usuario o contraseña incorrectos (simulado).", "error");
    }
  });

  function setFieldError(fieldName, message) {
    const errorEl = document.querySelector(
      `.auth__error[data-error-for="${fieldName}"]`
    );
    if (errorEl) {
      errorEl.textContent = message;
    }
  }

  function clearErrors() {
    document.querySelectorAll(".auth__error").forEach((el) => {
      el.textContent = "";
    });
  }

  function setMessage(text, type) {
    messageEl.textContent = text;
    messageEl.classList.remove("auth__message--ok", "auth__message--error");

    if (type === "ok") {
      messageEl.classList.add("auth__message--ok");
    } else if (type === "error") {
      messageEl.classList.add("auth__message--error");
    }
  }

  function simulateLogin(user, pass) {
    const demoUser = "admin@crecermas.cl";
    const demoPass = "123456";
    return user === demoUser && pass === demoPass;
  }
});
