document.addEventListener("DOMContentLoaded", function () {
  const sendBtn = document.getElementById("sendBtn");
  const input = document.getElementById("messagesInput");
  const messages = document.getElementById("messages");

  // sonido para respuestas
  const sonido = new Audio("./assets/sonido/Telegram.mp3");

  // diccionario simplificado: clave = propiedad CSS, valor = desc + ejemplo
  const propiedadesCSS = {
    color: "La propiedad 'color' cambia el color del texto.\nEjemplo:\np {\n  color: red;\n}",
    margin: "La propiedad 'margin' agrega espacio alrededor de un elemento.\nEjemplo:\ndiv {\n  margin: 20px;\n}",
    padding: "La propiedad 'padding' agrega espacio dentro de un elemento.\nEjemplo:\ndiv {\n  padding: 20px;\n}",
    background: "La propiedad 'background' define el fondo de un elemento.\nEjemplo:\ndiv {\n  background: yellow;\n}",
    border: "La propiedad 'border' dibuja un borde alrededor de un elemento.\nEjemplo:\ndiv {\n  border: 2px solid black;\n}",
    width: "La propiedad 'width' define el ancho de un elemento.\nEjemplo:\ndiv {\n  width: 300px;\n}",
    height: "La propiedad 'height' define la altura de un elemento.\nEjemplo:\ndiv {\n  height: 150px;\n}",
    display: "La propiedad 'display' controla cómo se muestra un elemento.\nEjemplo:\nspan {\n  display: block;\n}",
    position: "La propiedad 'position' define el método de posicionamiento.\nEjemplo:\ndiv {\n  position: relative;\n}",
    top: "La propiedad 'top' ajusta la posición vertical cuando el elemento está posicionado.\nEjemplo:\ndiv {\n  position: relative;\n  top: 20px;\n}",
    left: "La propiedad 'left' ajusta la posición horizontal cuando el elemento está posicionado.\nEjemplo:\ndiv {\n  position: relative;\n  left: 20px;\n}",
    "text-align": "La propiedad 'text-align' alinea el texto dentro de su contenedor.\nEjemplo:\np {\n  text-align: center;\n}",
    "font-size": "La propiedad 'font-size' define el tamaño del texto.\nEjemplo:\np {\n  font-size: 24px;\n}",
    "font-weight": "La propiedad 'font-weight' define el grosor del texto.\nEjemplo:\np {\n  font-weight: bold;\n}",
    "line-height": "La propiedad 'line-height' define la altura de cada línea de texto.\nEjemplo:\np {\n  line-height: 2;\n}",
    "list-style": "La propiedad 'list-style' cambia la apariencia de las listas.\nEjemplo:\nul {\n  list-style: square;\n}",
    "text-decoration": "La propiedad 'text-decoration' añade decoraciones al texto.\nEjemplo:\np {\n  text-decoration: underline;\n}",
    "background-color": "La propiedad 'background-color' define el color de fondo.\nEjemplo:\ndiv {\n  background-color: pink;\n}",
    overflow: "La propiedad 'overflow' controla el contenido que se sale del contenedor.\nEjemplo:\ndiv {\n  width: 100px;\n  height: 30px;\n  overflow: auto;\n}",
    cursor: "La propiedad 'cursor' cambia el tipo de cursor al pasar sobre un elemento.\nEjemplo:\nbutton {\n  cursor: pointer;\n}",
    hola: "Que palabra quieres buscar"
  };

  //funcion que permite agregar el mensaje del usuario al chat
  function agregarMensaje(texto, clase) {
    const msg = document.createElement("div"); //crear un nuevo elemento
    msg.classList.add("message", clase); //asignar clases
    msg.textContent = texto; // asiganr el texto al div
    messages.appendChild(msg); // agregar el mensaje al area del chat
    messages.scrollTop = messages.scrollHeight; // mandar al final del chat
  }


  //funcion que analiza lo que escribio el usuario y genera una respuesta
  function analizarMensaje(texto) {
    const textoRecibido = texto.toLowerCase();//convertir todo a minuscula

    //buscar si el mensaje tiene una propiedad css del diccionario
    for (const propiedad in propiedadesCSS) {
      if (textoRecibido.includes(propiedad)) {
        return propiedadesCSS[propiedad]; // devolever la respuesta encontrada
      }
    }

    //si no encuentra nada
    return "La propiedad no se encuentra eb el diccionario CSS"
  }

  // función para enviar mensaje
  function enviarMensaje() {
    const texto = input.value.trim(); //obtener el texto sin espacios
    if (texto === "") return;

    agregarMensaje(texto, "user");  //mostrar el mensaje del usuario
    input.value = "";
    input.focus();

    //Esperar 0.5s antes de mostrar la respuesta del bot
    setTimeout(function () {
      const respuesta = analizarMensaje(texto);
      agregarMensaje(respuesta, "bot");
      // sonido.currentTime = 10;
      sonido.play();
    }, 500);
  }

  //capturar eventos
  sendBtn.addEventListener("click", enviarMensaje);
  input.addEventListener("keypress", function (e) {
    if (e.key === "Enter") enviarMensaje();
  });
});