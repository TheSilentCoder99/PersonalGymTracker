async function guardarNota(idPlantilla, nota) {
    let plantilla_actual = await ObtenerPlantilla(idPlantilla);
    plantilla_actual.nota = nota;
    await guardarPlantilla(plantilla_actual);
}

async function pintarPlantillas() {

    let htmlPlantillas = "";


    let All_plantillas = await obtenerPlantillas();


    All_plantillas.forEach(esta_plantilla => {


        let htmlEjercicios = "";

        esta_plantilla.ejercicios.forEach((ejercicio, indiceEjercicio) => {


            let htmlSeries = "";

            ejercicio.series.forEach((serie, indiceSerie) => {
                htmlSeries += `
        <li>
                <input type="number" min="0" step="0.5" value="${serie.kg}" required class="kg-plantilla"
                data-ejercicio="${indiceEjercicio}" data-serie="${indiceSerie}"> kg -

                <input type="number" min="1" max="100" step="1" value="${serie.reps}" required class="repes-plantilla"
                data-ejercicio="${indiceEjercicio}" data-serie="${indiceSerie}"> reps
        </li>
    `;
            });

            htmlEjercicios += `
    <li>
        ${ejercicio.nombre}
        <ol>${htmlSeries}</ol>
    </li>`;

        });


        htmlPlantillas += `
            <div class="plantilla" data-id="${esta_plantilla.id}">

                <button type="button" class="borrar-plantilla" data-id="${esta_plantilla.id}">
                x
                </button>

                <h3>
                    <button type="button" class="mostrar_ocultar_plantilla"
                        aria-expanded="false">${esta_plantilla.nombre}</button>
                </h3>

                <div class="contenido_plantilla oculto">
                    <ul>${htmlEjercicios}</ul>

                    <button type="button" class="guardar-cambios-plantilla" data-id="${esta_plantilla.id}">
                    Guardar cambios
                </button>

                    <button type="button" class="boton_ver_notas">
             Ver notas
             </button>

                        <div class="nota_ejercicio oculto">

                        <textArea class="nota_entreno" maxlength="1000"></textArea>

                        <div>
                        <p class="nota_ejercicio">${esta_plantilla.nota || ""}</p>
                        </div>

                        <button type="button" class="add_notas" data-id="${esta_plantilla.id}">Añadir nota</button>

                        </div>


                </div>



            </div>
        `;
    });


    const contenedor_plantillas = document.getElementById('All-plantillas');
    contenedor_plantillas.innerHTML = htmlPlantillas;



    const botones_mostrar_plantilla = document.querySelectorAll('.mostrar_ocultar_plantilla');
    botones_mostrar_plantilla.forEach(boton_mostrar => {
        boton_mostrar.addEventListener('click', () => {
            const contenedor_a_ocultar = boton_mostrar.closest('h3').nextElementSibling;
            const estaOculto = contenedor_a_ocultar.classList.toggle('oculto');
            boton_mostrar.setAttribute('aria-expanded', String(!estaOculto));
        });
    });


    const botones_borrar = document.querySelectorAll('.borrar-plantilla');
    botones_borrar.forEach(boton_borrar => {
        boton_borrar.addEventListener('click', async () => {

            const idDePlantilla = Number(boton_borrar.dataset.id);

            let resultado_borrado = confirm('¿Quieres borrar esta plantilla?');

            if (resultado_borrado) {
                await eliminarPlantilla(idDePlantilla);
                boton_borrar.closest('.plantilla').remove();
            }
        });
    });


    const botones_guardar_cambios = document.querySelectorAll('.guardar-cambios-plantilla');
    botones_guardar_cambios.forEach(boton_guardar => {
        boton_guardar.addEventListener('click', async () => {

            const idDePlantilla = Number(boton_guardar.dataset.id);


            const plantilla = All_plantillas.find(p => p.id === idDePlantilla);


            const contenedor_plantilla = boton_guardar.closest('.plantilla');
            const inputs_kg = contenedor_plantilla.querySelectorAll('.kg-plantilla');
            const inputs_repes = contenedor_plantilla.querySelectorAll('.repes-plantilla');

            const campoInvalido = [...inputs_kg, ...inputs_repes].find(input => !input.checkValidity());
            if (campoInvalido) {
                campoInvalido.reportValidity();
                return;
            }

            inputs_kg.forEach(input => {
                const indiceEjercicio = Number(input.dataset.ejercicio);
                const indiceSerie = Number(input.dataset.serie);

                plantilla.ejercicios[indiceEjercicio].series[indiceSerie].kg = Number(input.value);
            });


            inputs_repes.forEach(input => {
                const indiceEjercicio = Number(input.dataset.ejercicio);
                const indiceSerie = Number(input.dataset.serie);

                plantilla.ejercicios[indiceEjercicio].series[indiceSerie].reps = Number(input.value);
            });


            await guardarPlantilla(plantilla);

            alert('¡Cambios guardados!');
        });
    });

        const botones_add_notas = document.querySelectorAll('.add_notas');
        botones_add_notas.forEach(boton_nota => {
        boton_nota.addEventListener('click', () => {

            const campoNota = boton_nota.closest('.nota_ejercicio').querySelector('.nota_entreno');
            if (!campoNota.checkValidity()) {
                campoNota.reportValidity();
                return;
            }

            let nota = campoNota.value;

            let contenedor = boton_nota.closest('.nota_ejercicio');

            let id = Number(boton_nota.dataset.id);

            guardarNota(id, nota);

            contenedor.querySelector('p').textContent = nota;

        })
    });



    let botones_ver_notas = document.querySelectorAll('.boton_ver_notas');
    botones_ver_notas.forEach(ver_notas => {
        ver_notas.addEventListener('click', () => {
            let contenedor_notas = ver_notas.nextElementSibling;
            contenedor_notas.classList.toggle('oculto');

        });
    });

}

window.onload = async function () {

    await inicializarBaseDeDatos();
    await pintarPlantillas();

}