async function addEjercicio_Entreno(idEntrenamiento, ejercicio, nota) {

    let entreno_actual = await ObtenerEntreno(idEntrenamiento);

    entreno_actual.nota = nota;

    entreno_actual.ejercicios.push(ejercicio);

    await guardarEntrenamiento(entreno_actual);
}

async function guardarNota(idEntrenamiento, nota) {
    let entreno_actual = await ObtenerEntreno(idEntrenamiento);
    entreno_actual.nota = nota;
    await guardarEntrenamiento(entreno_actual);
}

function escaparTextoHtml(texto) {
    return String(texto ?? '').replace(/[&<>"']/g, caracter => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    })[caracter]);
}

async function pintarEntrenamientos() {

    let htmlEntrenos = "";

    // GUARDO TODOS LOS ENTRENAMIENTOS
    let All_entrenamientos = await obtenerEntrenamientos();
    const nombresCatalogo = [...new Set(
        EjerciciosTotales
            .map(ejercicio => ejercicio.nombre)
            .filter(nombre => typeof nombre === 'string' && nombre.trim())
    )];

    // DE CADA ENTRENAMIENTO, PINTO SU HTML EN EL DIV QUE LOS CONTIENE
    All_entrenamientos.forEach(este_entreno => {

        // CONSTRUYO LA LISTA DE EJERCICIOS DE ESTE ENTRENO
        let htmlEjercicios = "";

        // ACCEDO AL ARRAY DE EJERCICIOS DEL ENTRENAMIENTO QUE SE ESTÉ RECORRIENDO EN ESE MOMENTO
        este_entreno.ejercicios.forEach(ejercicio => {
            // ACCEDO AL ARRAY DE SERIES DEL EJERCICIO QUE SE ESTÉ RECORRIENDO EN ESE MOMENTO
            let htmlSeries = "";
            ejercicio.series.forEach(serie => {
                htmlSeries += `
        <li>${serie.kg}kg - ${serie.reps} reps</li>
    `;
            });
            const nombresDisponibles = nombresCatalogo.includes(ejercicio.nombre)
                ? nombresCatalogo
                : [ejercicio.nombre, ...nombresCatalogo];
            const opcionesNombre = nombresDisponibles.map(nombre => `
                <option value="${escaparTextoHtml(nombre)}"${nombre === ejercicio.nombre ? ' selected' : ''}>
                    ${escaparTextoHtml(nombre)}
                </option>
            `).join('');

            // CONSTRUYO EL HTML QUE SE MOSTRARÁ FINALMENTE AL USUARIO ACCEDIENDO AL NOMBRE DEL EJERCICIO (PRIMER FOR-EACH HIJO) Y AÑADIENDO EL HTML CONSTRUIDO DE SERIES(EN EL FOR-EACH NIETO)
            htmlEjercicios += `
    <li>
        <button class="borrar-ejercicio" data-id="${ejercicio.id}" data-entreno="${este_entreno.id}">x</button>
        <select class="nombre-ejercicio" aria-label="Nombre del ejercicio"
            data-id="${ejercicio.id}" data-entreno="${este_entreno.id}" required>
            ${opcionesNombre}
        </select>
        <ol>${htmlSeries}</ol>
    </li>`;

        });

        // CONSTRUYO UI FINAL
        htmlEntrenos += `
            <div class="entrenamiento">

            <button class="borrar-entrenamiento" data-id="${este_entreno.id}">
                x
            </button>

            <h3 class="encabezado-entrenamiento">
                <input type="text" class="titulo-entrenamiento" aria-label="Título del entrenamiento"
                    data-id="${este_entreno.id}" value="${escaparTextoHtml(este_entreno.nombre)}"
                    maxlength="80" required>
                <button type="button" class="mostrar_ocultar_entrenamiento"
                    aria-expanded="false" aria-label="Mostrar entrenamiento"></button>
            </h3>

            <div class="contenido-entrenamiento oculto">
            <button type="button" class="guardar-como-plantilla" data-id="${este_entreno.id}">
                Guardar como rutina de entrenamiento.
                </button>

            <button type="button" class="duplicar-entrenamiento" data-id="${este_entreno.id}">
            Duplicar
            </button>

                <p>${este_entreno.fecha}</p>

                <button class="add-ejercicio" data-id="${este_entreno.id}">
                Seleccionar ejercicios
                </button>

                <div class="formulario_ejercicios oculto">
                </div>

                <div class="mostrar_ejercicios">
                    <ul>${htmlEjercicios}</ul>
                    </div>
                    
                     <button type="button" class="boton_ver_notas">
             Ver notas
             </button>

                        <div class="nota_ejercicio oculto">
                        
                        <textArea class="nota_entreno" maxlength="1000"></textArea>

                        <div>
                        <p class="nota_ejercicio">${este_entreno.nota || ""}</p>
                        </div>

                        <button type="button" class="add_notas" data-id="${este_entreno.id}">Añadir nota</button>

                        </div>
                        <br>
                        <a href="seccion_ejercicios.html" style="color:lightgreen" target="_blank">Añadir nuevo ejercicio...</a>
            </div>
            </div>

        `;
    });

    // PINTO LOS ENTRENAMIENTOS EN EL HTML
    const contenedor_entrenos = document.getElementById('All-entrenos');
    contenedor_entrenos.innerHTML = htmlEntrenos;

    const camposTitulo = contenedor_entrenos.querySelectorAll('.titulo-entrenamiento');
    camposTitulo.forEach(campo => {
        campo.addEventListener('input', () => campo.setCustomValidity(''));
        campo.addEventListener('change', async () => {
            const nombre = campo.value.trim();
            campo.setCustomValidity(nombre ? '' : 'El título no puede estar vacío.');
            if (!campo.checkValidity()) {
                campo.reportValidity();
                return;
            }

            const entrenamiento = await ObtenerEntreno(Number(campo.dataset.id));
            entrenamiento.nombre = nombre;
            await guardarEntrenamiento(entrenamiento);
            campo.value = nombre;
        });
    });

    const camposNombreEjercicio = contenedor_entrenos.querySelectorAll('.nombre-ejercicio');
    camposNombreEjercicio.forEach(campo => {
        campo.addEventListener('change', async () => {
            const nombre = campo.value;
            if (!nombre) {
                return;
            }

            const entrenamiento = await ObtenerEntreno(Number(campo.dataset.entreno));
            const ejercicio = entrenamiento.ejercicios.find(
                item => item.id === Number(campo.dataset.id)
            );
            if (!ejercicio) {
                return;
            }

            ejercicio.nombre = nombre;
            await guardarEntrenamiento(entrenamiento);
        });
    });

    const botones_duplicar = contenedor_entrenos.querySelectorAll('.duplicar-entrenamiento');
    botones_duplicar.forEach(boton_duplicar => {
        boton_duplicar.addEventListener('click', async () => {
            const entrenamientoOriginal = await ObtenerEntreno(Number(boton_duplicar.dataset.id));
            const tarjeta = boton_duplicar.closest('.entrenamiento');
            const nombreVisible = tarjeta.querySelector('.titulo-entrenamiento').value.trim();
            if (nombreVisible) {
                entrenamientoOriginal.nombre = nombreVisible;
            }
            entrenamientoOriginal.nota = tarjeta.querySelector('.nota_ejercicio p').textContent;

            tarjeta.querySelectorAll('.nombre-ejercicio').forEach(campo => {
                const nombre = campo.value.trim();
                const ejercicio = entrenamientoOriginal.ejercicios.find(
                    item => item.id === Number(campo.dataset.id)
                );
                if (ejercicio && nombre) {
                    ejercicio.nombre = nombre;
                }
            });

            const entrenamientos = await obtenerEntrenamientos();
            const idsEntrenamientos = new Set(entrenamientos.map(entrenamiento => entrenamiento.id));
            const idsEjercicios = new Set(
                entrenamientos.flatMap(entrenamiento =>
                    entrenamiento.ejercicios.map(ejercicio => ejercicio.id)
                )
            );

            let idCopia = Date.now();
            while (idsEntrenamientos.has(idCopia)) {
                idCopia += 1;
            }

            let siguienteIdEjercicio = idCopia + 1;
            const copia = {
                ...entrenamientoOriginal,
                id: idCopia,
                nombre: `${entrenamientoOriginal.nombre} (copia)`,
                ejercicios: entrenamientoOriginal.ejercicios.map(ejercicio => {
                    while (idsEjercicios.has(siguienteIdEjercicio)) {
                        siguienteIdEjercicio += 1;
                    }

                    const ejercicioCopia = {
                        ...ejercicio,
                        id: siguienteIdEjercicio,
                        series: ejercicio.series.map(serie => ({ ...serie }))
                    };
                    idsEjercicios.add(siguienteIdEjercicio);
                    siguienteIdEjercicio += 1;
                    return ejercicioCopia;
                })
            };

            await guardarEntrenamiento(copia);
            await pintarEntrenamientos();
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

    // ATRAPO TODOS LOS BOTONES DE BORRADO QUE SE GENERAN EN EL INNER HTML
    const botones_borrar = document.querySelectorAll('.borrar-entrenamiento');

    // A CADA BOTÓN LE ASIGNO UN EVENTO PARA QUE BORREN A SU CONTENEDOR ASÍ EL BORRADO SE VE EN TIEMPO REAL
    botones_borrar.forEach(boton_borrar => {
        boton_borrar.addEventListener('click', async () => {

            const idDelEntreno = Number(boton_borrar.dataset.id);

            // PARA QUE EL BORRADO NO SEA BRUSCO, SE PIDE CONFIRMACIÓN AL USUARIO
            let resultado_borrado = confirm('¿Quieres borrar este entrenamiento?');

            if (resultado_borrado) {
                await eliminarEntreno(idDelEntreno);
                boton_borrar.parentElement.remove();
            }
        });
    });

    // ATRAPO TODOS LOS BOTONES DE AÑADIR EJERCICIO QUE SE GENERAN EN EL INNER HTML
const botones_add_ejercicio = document.querySelectorAll('.add-ejercicio');

botones_add_ejercicio.forEach(boton_add_ejercicio => {
    boton_add_ejercicio.addEventListener('click', async () => {

        let acordeon_ejercicios = "";

        await cargarEjercicios();

        let contenedor_formulario_a_rellenar = boton_add_ejercicio.nextElementSibling;


        // SOLO RELLENA EL FORMULARIO LA PRIMERA VEZ
        if (contenedor_formulario_a_rellenar.innerHTML.trim() === '') {


            EjerciciosTotales.forEach(dato => {
                acordeon_ejercicios += `<option value="${dato.nombre}">${dato.nombre}</option>`;
            });


            contenedor_formulario_a_rellenar.innerHTML = `
                <form action="">
                    <label for="nombre_ejercicio">Nombre</label>
                    <br>
                   
                    <select name="nombre_ejercicio" id="nombre_ejercicio">
                        ${acordeon_ejercicios}
                    </select>

                    <br>

                    <label for="num_series">Nº de series</label>
                    <br>

                    <select name="series" id="num_series">
                        <option value="1">1</option>
                        <option value="2">2</option>
                        <option value="3">3</option>
                        <option value="4">4</option>
                        <option value="5">5</option>
                        <option value="6">6</option>
                        <option value="7">7</option>
                        <option value="8">8</option>
                    </select>

                    <div class="presets-series" role="group" aria-label="Configuraciones rápidas de series">
                        <button type="button" class="preset-series" data-series="3" data-reps="10"
                            aria-label="3 series de 10 repeticiones">3x10</button>
                        <button type="button" class="preset-series" data-series="3" data-reps="8"
                            aria-label="3 series de 8 repeticiones">3x8</button>
                        <button type="button" class="preset-series" data-series="2" data-reps="10"
                            aria-label="2 series de 10 repeticiones">2x10</button>
                    </div>

                    <br>
                    <br>

                    <div class="contenedor_series">

                    </div>

                    <br>

                    <button type="button" class="guardar-ejercicio_definitivo" data-id="${boton_add_ejercicio.dataset.id}">
                        Guardar ejercicio ✅
                    </button>

                </form>
            `;

            const selector_series = contenedor_formulario_a_rellenar.querySelector('[name="series"]');
            const contenedor_series = contenedor_formulario_a_rellenar.querySelector('.contenedor_series');

            const actualizarSeries = (repeticionesPreset = null) => {
                const valoresAnteriores = Array.from(
                    contenedor_series.querySelectorAll('.serie-item'),
                    serie => ({
                        kg: serie.querySelector('.kg').value,
                        reps: serie.querySelector('.repes').value
                    })
                );
                const cantidadSeries = Number(selector_series.value);

                contenedor_series.innerHTML = Array.from({ length: cantidadSeries }, (_, indice) => {
                    const valores = valoresAnteriores[indice] || { kg: '1', reps: '1' };
                    const repeticiones = repeticionesPreset ?? valores.reps;

                    return `
                        <div class="serie-item">
                            Serie ${indice + 1}:
                            <br>
                            kg: <input type="number" min="0" step="0.5" value="${valores.kg}" required class="kg">
                            <br>
                            reps: <input type="number" min="1" max="100" step="1" value="${repeticiones}" required class="repes">
                        </div>
                    `;
                }).join('');
            };

            selector_series.addEventListener('change', () => actualizarSeries());
            contenedor_formulario_a_rellenar.querySelectorAll('.preset-series').forEach(boton => {
                boton.addEventListener('click', () => {
                    selector_series.value = boton.dataset.series;
                    actualizarSeries(boton.dataset.reps);
                });
            });
            actualizarSeries();

            let boton_guardar_definitivo = contenedor_formulario_a_rellenar.querySelector('.guardar-ejercicio_definitivo');


            boton_guardar_definitivo.addEventListener('click', async (event) => {

                event.preventDefault();


                let nombre = contenedor_formulario_a_rellenar.querySelector('[name="nombre_ejercicio"]').value;


                const inputPeso = contenedor_formulario_a_rellenar.querySelectorAll('.kg');

                const inputRepes = contenedor_formulario_a_rellenar.querySelectorAll('.repes');
                const seriesSeleccionadas = Number(
                    contenedor_formulario_a_rellenar.querySelector('[name="series"]').value
                );

                if (
                    inputPeso.length === 0 ||
                    inputPeso.length !== inputRepes.length ||
                    inputPeso.length !== seriesSeleccionadas
                ) {
                    alert('Revisa el número de series seleccionado.');
                    return;
                }

                const campoInvalido = [...inputPeso, ...inputRepes].find(input => !input.checkValidity());
                if (campoInvalido) {
                    campoInvalido.reportValidity();
                    return;
                }

                let series = [];


                inputPeso.forEach((input, i) => {

                    series.push({

                        kg: Number(input.value),

                        reps: Number(inputRepes[i].value)

                    });

                });

                let ejercicio = {

                    id: Date.now(),

                    nombre,

                    series

                };

                await addEjercicio_Entreno(Number(boton_guardar_definitivo.dataset.id), ejercicio);

                await pintarEntrenamientos();

            });

        }


        contenedor_formulario_a_rellenar.classList.toggle('oculto');

    });
});

    // BOTÓN PARA MOSTRAR U OCULTAR LAS NOTAS
    let botones_ver_notas = document.querySelectorAll('.boton_ver_notas');
    botones_ver_notas.forEach(ver_notas => {
        ver_notas.addEventListener('click', () => {
            let contenedor_notas = ver_notas.nextElementSibling;
            contenedor_notas.classList.toggle('oculto');

        });
    });

    // Desplegable del entrenamiento, con el mismo comportamiento que las rutinas
    const botones_mostrar_entrenamiento = document.querySelectorAll('.mostrar_ocultar_entrenamiento');
    botones_mostrar_entrenamiento.forEach(boton_mostrar => {
        boton_mostrar.addEventListener('click', () => {
            const contenido = boton_mostrar.closest('.entrenamiento')
                .querySelector(':scope > .contenido-entrenamiento');
            const estaOculto = contenido.classList.toggle('oculto');
            boton_mostrar.setAttribute('aria-expanded', String(!estaOculto));
            boton_mostrar.setAttribute(
                'aria-label',
                estaOculto ? 'Mostrar entrenamiento' : 'Ocultar entrenamiento'
            );
        });
    });


    const botones_borrar_ejercicio = document.querySelectorAll('.borrar-ejercicio');
    botones_borrar_ejercicio.forEach(boton => {
        boton.addEventListener('click', async () => {

            const idEjercicio = Number(boton.dataset.id);
            const idEntrenamiento = Number(boton.dataset.entreno);

            let resultado_borrado = confirm('¿Quieres borrar este ejercicio?');

            if (resultado_borrado) {
                let entreno = await ObtenerEntreno(idEntrenamiento);
                let indice = entreno.ejercicios.findIndex(e => e.id === idEjercicio);

                entreno.ejercicios.splice(indice, 1);

                await guardarEntrenamiento(entreno);
                await pintarEntrenamientos();
            }
        });
    });

    // BOTÓN PARA GUARDAR UN ENTRENAMIENTO COMO PLANTILLA
    const botones_guardar_plantilla = document.querySelectorAll('.guardar-como-plantilla');
    botones_guardar_plantilla.forEach(boton_plantilla => {
        boton_plantilla.addEventListener('click', async () => {
 
            const idEntrenamiento = Number(boton_plantilla.dataset.id);
 
            // OBTENGO EL ENTRENAMIENTO COMPLETO Y ACTUALIZADO DE LA BD
            const entreno = await ObtenerEntreno(idEntrenamiento);

            if(entreno.ejercicios < 1){
                alert('Esta plantilla está vacía. Debes definir los ejercicios para poder guardarla.');
                return;
            }
 
            // CONSTRUYO LA PLANTILLA A PARTIR DE LOS EJERCICIOS DEL ENTRENAMIENTO (NOMBRE + SERIES CON KG Y REPS)
            const plantilla = {
                id: Date.now(),
                nombre: entreno.nombre,
                ejercicios: entreno.ejercicios.map(ejercicio => ({
                    nombre: ejercicio.nombre,
                    series: ejercicio.series
                }))
            };
 
            await guardarPlantilla(plantilla);
 
            alert('¡Plantilla guardada!');
        });
    });

}




window.onload = async function () {

    await inicializarBaseDeDatos();
    await cargarEjercicios();
    await pintarEntrenamientos();

}