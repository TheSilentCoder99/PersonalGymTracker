

const selector_entrenamiento = document.getElementById('selector-entrenamiento');
const contenedor_prompt = document.getElementById('contenedor-prompt');
const texto_prompt = document.getElementById('texto-prompt');
const boton_copiar = document.getElementById('copiar-prompt');
const mensaje_copiado = document.getElementById('mensaje-copiado');


async function cargarSelectorEntrenamientos() {

    const plantillas = await obtenerPlantillas();

    plantillas.forEach(plantilla => {
        const opcion = document.createElement('option');
        opcion.value = plantilla.id;
        opcion.textContent = `${plantilla.nombre}`;
        selector_entrenamiento.appendChild(opcion);
    });
}


function generarPrompt(plantilla) {

    let detalleEjercicios = "";

    plantilla.ejercicios.forEach(ejercicio => {
        detalleEjercicios += `\n- ${ejercicio.nombre}:`;
        ejercicio.series.forEach((serie, i) => {
            detalleEjercicios += `\n   Serie ${i + 1}: ${serie.kg}kg x ${serie.reps} reps`;
        });
    });

    let prompt = `Dame retroalimentación sobre mi entrenamiento en base al peso, número de repeticiones y aspectos de mejora en base a mi objetivo.\n\n`;
    prompt += `Entrenamiento: ${plantilla.nombre}\n`;







    prompt += `Ejercicios:${detalleEjercicios}`;

    return prompt;
}


selector_entrenamiento.addEventListener('change', async () => {

    const idSeleccionado = selector_entrenamiento.value;


    if (idSeleccionado === '') {
        contenedor_prompt.classList.add('oculto');
        return;
    }

    const plantilla = await ObtenerPlantilla(Number(idSeleccionado));

    texto_prompt.textContent = generarPrompt(plantilla);

    contenedor_prompt.classList.remove('oculto');
    mensaje_copiado.classList.add('oculto');
});


boton_copiar.addEventListener('click', async () => {

    await navigator.clipboard.writeText(texto_prompt.textContent);

    mensaje_copiado.classList.remove('oculto');

    setTimeout(() => {
        mensaje_copiado.classList.add('oculto');
    }, 2000);
});

window.onload = async function () {

    await inicializarBaseDeDatos();
    await cargarSelectorEntrenamientos();

}