let ejerciciosPredeterminados = [
  { nombre: "Press banca", musculo: "Pecho", descripcion: "Ejercicio básico de empuje horizontal. Ideal para desarrollar fuerza y masa en el pectoral mayor.", imagenes: ["ejercicios_predeterminados/press_banca.jpeg"] },
  { nombre: "Banca inclinada", musculo: "Pecho alto", descripcion: "Variante del press banca con banco inclinado. Enfoca el trabajo en la parte alta del pectoral y el deltoides anterior.", imagenes: ["ejercicios_predeterminados/banca_inclinada.webp"]},
  { nombre: "Press militar", musculo: "Hombros", descripcion: "Elevación de barra por encima de la cabeza de pie o sentado. Clave para la fuerza del hombro y el desarrollo del deltoides.", imagenes: ["ejercicios_predeterminados/press_militar.webp"] },
  { nombre: "Fondos lastrados", musculo: "Tríceps", descripcion: "Fondos en paralelas con peso extra. Excelente para tríceps y parte inferior del pecho.", imagenes: ["ejercicios_predeterminados/fondos_lastrados.jpg"]},
  { nombre: "Tríceps en polea", musculo: "Tríceps", descripcion: "Empuje de barra o cuerda en polea alta hacia abajo. Aísla el tríceps de forma segura y efectiva.", imagenes: ["ejercicios_predeterminados/triceps_polea.webp"] },
  { nombre: "Pájaros en polea alta", musculo: "Pecho", descripcion: "Aperturas con poleas desde posición alta. Trabaja el pectoral en su ángulo más completo, similar a la banca plana.", imagenes: ["ejercicios_predeterminados/pajaros_altos.webp"] },
  { nombre: "Pájaros en polea baja", musculo: "Pecho", descripcion: "Apertura con poleas desde posición baja. Activa sobre todo la parte superior del pectoral.", imagenes: ["ejercicios_predeterminados/pajaros_bajos.webp"]},
  { nombre: "Dominadas lastradas", musculo: "Espalda", descripcion: "Dominadas con peso añadido. Trabaja dorsales y fuerza de agarre.", imagenes: ["ejercicios_predeterminados/dominadas_lastradas.jpg"] },
  { nombre: "Jalón al pecho", musculo: "Espalda", descripcion: "Tirón de polea alta hacia el pecho. Ideal para trabajar los músculos dorsales.", imagenes: ["ejercicios_predeterminados/jalon_al_pecho.jpeg"]},
  { nombre: "Remo con barra", musculo: "Espalda alta", descripcion: "Tracción horizontal con barra hacia el abdomen. Ideal para desarrollar trapecios, romboides y dorsales.", imagenes: ["ejercicios_predeterminados/remon_con_barra.png"] },
  { nombre: "Remo sentado", musculo: "Espalda media", descripcion: "Tracción con polea baja y agarre en V. Trabaja la parte media de la espalda y los dorsales inferiores.", imagenes: ["ejercicios_predeterminados/Seated+Cable+Row1.webp","ejercicios_predeterminados/seated-cable-row2.jpg"] },
  { nombre: "Face pull", musculo: "Espalda alta", descripcion: "Tirón facial con polea alta. Perfecto para deltoides posterior, trapecio y mejorar la postura.", imagenes: ["ejercicios_predeterminados/face_pull.webp"]},
  { nombre: "Curl de bíceps banco inclinado", musculo: "Bíceps", descripcion: "Curl de bíceps acostado boca arriba en banco inclinado. Alarga el bíceps y evita trampas con el torso.", imagenes: ["ejercicios_predeterminados/dumbbell-incline-biceps-curl.webp"] },
  { nombre: "Curl de bíceps en polea", musculo: "Bíceps", descripcion: "Curl con polea baja y barra recta o cuerda. Mantiene tensión constante durante todo el movimiento.", imagenes: ["ejercicios_predeterminados/biceps_polea.webp"] },
  { nombre: "Elevaciones laterales en polea", musculo: "Hombros", descripcion: "Elevación lateral con polea baja de pie. Aísla el deltoides medio de forma continua.", imagenes: ["ejercicios_predeterminados/elevaciones_laterales.webp"] },
  { nombre: "Sentadillas con barra", musculo: "Piernas", descripcion: "Ejercicio rey del tren inferior. Trabaja cuádriceps, glúteos y estabilizadores de forma global.", imagenes: ["ejercicios_predeterminados/sentadillas.jpg"] },
  { nombre: "Prensa de piernas", musculo: "Cuádriceps", descripcion: "Empuje en máquina de prensa horizontal o inclinada. Aísla bien el cuádriceps sin carga en la espalda.", imagenes: ["ejercicios_predeterminados/prensa_piernas.jpeg"] },
  { nombre: "Peso muerto rumano", musculo: "Femorales", descripcion: "Peso muerto con piernas semirrígidas. Enfoque máximo en isquiotibiales y glúteo.", imagenes: ["ejercicios_predeterminados/peso_muerto_rumano.webp"] },
  { nombre: "Hiptrust", musculo: "Glúteo", descripcion: "Empuje de cadera con barra apoyada en la pelvis. El mejor ejercicio para activar y desarrollar el glúteo.", imagenes: ["ejercicios_predeterminados/hipthrust.jpeg"] },
  { nombre: "Elevaciones de gemelo", musculo: "Gemelos", descripcion: "Subida de talones de pie o sentado. Ideal para desarrollar sóleo y gemelos en toda su amplitud.", imagenes: ["ejercicios_predeterminados/gemelos.webp"] },
  { nombre: "Machine Chest Fly", musculo: "Pecho", descripcion: "Apertura de brazos en máquina de poleas o palanca. Aísla el pectoral en su fase de contracción máxima, ideal para definir y dar forma al pecho sin comprometer la estabilidad.", imagenes: ["ejercicios_predeterminados/Machine-Fly-resized.webp"] }

];

let ejerciciosDB = [];
let EjerciciosTotales = [];
let multimediaURLsTemporales = [];

async function cargarEjercicios() {
    
     ejerciciosDB = await obtenerEjercicios();
     EjerciciosTotales = [

        ...ejerciciosPredeterminados,
        ...ejerciciosDB
     ]

}

function pintarEjercicios(lista = EjerciciosTotales){

let div_ejercicios = document.getElementById('lista-ejercicios');

  multimediaURLsTemporales.forEach(url => URL.revokeObjectURL(url));
  multimediaURLsTemporales = [];
  div_ejercicios.innerHTML = "";

lista.forEach(dato => {

    let htmlImagenes = "";

    // SI EL EJERCICIO CONTIENE MULTIMEDIA, SE CREA SU ETIQUETA PARA EL CARROUSEL
    if (dato.imagenes && dato.imagenes.length > 0) {

        dato.imagenes.forEach(multimedia => {
            const esArchivo = multimedia instanceof Blob;
            const url = esArchivo ? URL.createObjectURL(multimedia) : multimedia;
            const esVideo = esArchivo && multimedia.type.startsWith('video/');

            if (esArchivo) {
                multimediaURLsTemporales.push(url);
            }

            htmlImagenes += esVideo
                ? `<video src="${url}" class="carrusel-media carrusel-video" controls preload="metadata"></video>`
                : `<img src="${url}" class="carrusel-media carrusel-imagen" alt="Imagen de ejercicio">`;
        });

    }

    // SI EL EJERCICIO SOBRE EL QUE SE ESTÉ EN ESE MOMENTO TIENE EL ATRIBUTO ID, O SEA, HA SIDO AÑADIDO POR EL USUARIO, SE LE MUESTRA EL BOTÓN DE BORRAR, SI NO, NO.
    const botonBorrar = dato.id
    ? `<button type="button" class="borrar-ejercicio" data-id="${dato.id}">✕</button>`
    : "";

    div_ejercicios.innerHTML +=
    `<div class="ejercicio">
        ${botonBorrar}
        <button class="ejercicio-nombre">${dato.nombre} — ${dato.musculo}</button>
        <div class="ejercicio-contenido oculto">
            <br>

            <p>${dato.descripcion}</p>

            <div class="carrusel">

                <button type="button" class="carrusel-btn carrusel-prev">&#8592;</button>

                <div class="carrusel-imagenes">
                    ${htmlImagenes}
                </div>

                <button type="button" class="carrusel-btn carrusel-next">&#8594;</button>

            </div>
        </div>
        
    </div>`;
});

// LÓGICA DEL CARROUSEL
document.querySelectorAll('.carrusel').forEach(carrusel => {
    const multimedia = carrusel.querySelectorAll('.carrusel-media');
    const botonAnterior = carrusel.querySelector('.carrusel-prev');
    const botonSiguiente = carrusel.querySelector('.carrusel-next');
    if (multimedia.length === 0) {
        botonAnterior.hidden = true;
        botonSiguiente.hidden = true;
        return;
    }

    if (multimedia.length === 1) {
        botonAnterior.hidden = true;
        botonSiguiente.hidden = true;
    }

    let indice = 0;

    multimedia.forEach((elemento, i) => {
        elemento.style.display = i === 0 ? 'block' : 'none';
    });

    botonAnterior.addEventListener('click', () => {
        multimedia[indice].style.display = 'none';
        if (multimedia[indice] instanceof HTMLVideoElement) {
            multimedia[indice].pause();
        }
        indice = (indice - 1 + multimedia.length) % multimedia.length;
        multimedia[indice].style.display = 'block';
    });

    botonSiguiente.addEventListener('click', () => {
        multimedia[indice].style.display = 'none';
        if (multimedia[indice] instanceof HTMLVideoElement) {
            multimedia[indice].pause();
        }
        indice = (indice + 1) % multimedia.length;
        multimedia[indice].style.display = 'block';
    });
});



const todosLosBotonesDeEjercicio = document.querySelectorAll('.ejercicio-nombre');

todosLosBotonesDeEjercicio.forEach(botonDeEjercicio => {

  botonDeEjercicio.addEventListener('click', () => {

    const contenidoDelEjercicio = botonDeEjercicio.nextElementSibling;

    contenidoDelEjercicio.classList.toggle('oculto');

  });

});


document.querySelectorAll('.borrar-ejercicio').forEach(boton_borrar_ejercicio => {
    boton_borrar_ejercicio.addEventListener('click', async () => {

        // OBTENGO EL ID DEL BOTÓN DE BORRAR EJERCICIO
        const id = Number(boton_borrar_ejercicio.dataset.id);

        const confirmar = confirm('¿Eliminar este ejercicio?');

        if (confirmar){
            await eliminarEjercicio(id);
            await cargarEjercicios();
            pintarEjercicios();
        };

        
    });
});

}

window.onload = async function () {

await inicializarBaseDeDatos();

await cargarEjercicios();

pintarEjercicios();

// OBTENGO LOS DATOS DEL INPUT
const buscador = document.getElementById('buscador_ejercicios');

// CREO UN EVENTO EN EL BUSCADOR
buscador.addEventListener('input', () => {
    const texto = buscador.value.toLowerCase();

    // SI ALGÚN ELEMENTO DEL ARRAY EJERCICIOS INCLUYE EL CONTENIDO DEL TEXTO, ÉSTE ELEMENTO ES EL ÚNICO QUE SE PINTA
    const resultado = EjerciciosTotales.filter(dato => 
        dato.nombre.toLowerCase().includes(texto) || dato.musculo.toLowerCase().includes(texto)
    );
    pintarEjercicios(resultado);
});



const botonAgregarEjercicio = document.querySelector('.agregar-ejercicio');

let div_add_ejercicio = botonAgregarEjercicio.nextElementSibling;

botonAgregarEjercicio.addEventListener('click',()=>{

div_add_ejercicio.classList.toggle('oculto');

});

const formulario_ejercicio = document.getElementById('formulario-ejercicio');
const input_multimedia = document.getElementById('multimedia_ejercicio');

function validarMultimedia(files) {
    const archivos = Array.from(files);

    if (archivos.length === 0) {
        return '';
    }

    const sonFotos = archivos.every(archivo => archivo.type.startsWith('image/'));
    const esUnVideo = archivos.length === 1 && archivos[0].type.startsWith('video/');

    if ((sonFotos && archivos.length <= 3) || esUnVideo) {
        return '';
    }

    return 'Selecciona hasta 3 fotos o un único vídeo. No se pueden mezclar.';
}

input_multimedia.addEventListener('change', () => {
    input_multimedia.setCustomValidity(validarMultimedia(input_multimedia.files));
    if (!input_multimedia.validity.valid) {
        input_multimedia.reportValidity();
    }
});

document.getElementById('nombre_ejercicio').addEventListener('input', (event) => {
    event.target.setCustomValidity('');
});
document.getElementById('musculo_ejercicio').addEventListener('input', (event) => {
    event.target.setCustomValidity('');
});

formulario_ejercicio.addEventListener('submit', async (event) => {
    event.preventDefault();

    const campo_nombre = document.getElementById('nombre_ejercicio');
    const campo_musculo = document.getElementById('musculo_ejercicio');
    const campo_descripcion = document.getElementById('descripción_ejercicio');
    const input_multimedia_nueva = input_multimedia;

    campo_nombre.setCustomValidity(
        campo_nombre.value.trim() ? '' : 'El nombre del ejercicio no puede estar vacío.'
    );
    campo_musculo.setCustomValidity(
        campo_musculo.value.trim() ? '' : 'El músculo no puede estar vacío.'
    );
    input_multimedia_nueva.setCustomValidity(
        validarMultimedia(input_multimedia_nueva.files)
    );

    if (!formulario_ejercicio.checkValidity()) {
        formulario_ejercicio.reportValidity();
        return;
    }

    const archivos = Array.from(input_multimedia_nueva.files);

    const input_nombre_nuevo = campo_nombre.value.trim();
    const input_musculo_nuevo = campo_musculo.value.trim();
    const input_descripcion_nueva = campo_descripcion.value.trim();

let este_ejercicio = {
    id: Date.now(),
    nombre: input_nombre_nuevo,
    musculo: input_musculo_nuevo,
    descripcion: input_descripcion_nueva,
    imagenes: archivos
};

    await guardarEjercicio(este_ejercicio);
    await cargarEjercicios();
    pintarEjercicios();

    campo_nombre.value = '';
    campo_musculo.value = '';
    campo_descripcion.value = '';
    input_multimedia_nueva.value = '';
    campo_nombre.setCustomValidity('');
    campo_musculo.setCustomValidity('');

    alert('¡Ejercicio añadido!');

});

}