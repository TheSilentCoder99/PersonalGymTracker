function escaparTextoHtml(texto) {
    return String(texto ?? '').replace(/[&<>"']/g, caracter => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    })[caracter]);
}

function parsearFecha(fecha) {
    if (typeof fecha !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(fecha)) {
        return null;
    }

    const [year, month, day] = fecha.split('-').map(Number);
    const resultado = new Date(year, month - 1, day);

    if (
        resultado.getFullYear() !== year ||
        resultado.getMonth() !== month - 1 ||
        resultado.getDate() !== day
    ) {
        return null;
    }

    return resultado;
}

function obtenerLunes(fecha) {
    const lunes = new Date(fecha.getFullYear(), fecha.getMonth(), fecha.getDate());
    lunes.setDate(lunes.getDate() - ((lunes.getDay() + 6) % 7));
    return lunes;
}

function formatearClaveFecha(fecha) {
    const year = fecha.getFullYear();
    const month = String(fecha.getMonth() + 1).padStart(2, '0');
    const day = String(fecha.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

function fechaDesdeClave(clave) {
    const [year, month, day] = clave.split('-').map(Number);
    return new Date(year, month - 1, day);
}

function formatearFecha(fecha, opciones = { day: '2-digit', month: '2-digit', year: 'numeric' }) {
    return new Intl.DateTimeFormat('es-ES', opciones).format(fecha);
}

function obtenerSerieValida(serie) {
    if (
        serie.kg === '' ||
        serie.kg === null ||
        serie.kg === undefined ||
        serie.reps === '' ||
        serie.reps === null ||
        serie.reps === undefined
    ) {
        return null;
    }

    const kg = Number(serie.kg);
    const reps = Number(serie.reps);

    if (!Number.isFinite(kg) || kg < 0 || !Number.isInteger(reps) || reps <= 0) {
        return null;
    }

    return { kg, reps };
}

function formatearNumero(valor) {
    return new Intl.NumberFormat('es-ES', { maximumFractionDigits: 2 }).format(valor);
}

function crearEtiquetasEjeX(semanas, xInicial, paso, y) {
    const intervalo = Math.max(1, Math.ceil(semanas.length / 8));

    return semanas.map((semana, indice) => {
        if (indice % intervalo !== 0 && indice !== semanas.length - 1) {
            return '';
        }

        const x = xInicial + paso * (indice + 0.5);
        const fecha = fechaDesdeClave(semana.inicio);

        return `<text class="etiqueta-eje" x="${x}" y="${y}" text-anchor="middle">${formatearFecha(
            fecha,
            { day: '2-digit', month: '2-digit' }
        )}</text>`;
    }).join('');
}

function renderizarGraficaBarras(titulo, semanas, valores, unidad) {
    const ancho = 720;
    const alto = 240;
    const izquierda = 54;
    const derecha = 12;
    const arriba = 24;
    const abajo = 190;
    const anchoGrafica = ancho - izquierda - derecha;
    const altoGrafica = abajo - arriba;
    const paso = anchoGrafica / semanas.length;
    const maximo = Math.max(1, ...valores);
    const anchoBarra = Math.max(1, Math.min(36, paso * 0.65));

    const barras = valores.map((valor, indice) => {
        const altura = valor / maximo * altoGrafica;
        const x = izquierda + paso * indice + (paso - anchoBarra) / 2;
        const y = abajo - altura;

        return `
            <rect class="barra-grafica" x="${x}" y="${y}" width="${anchoBarra}" height="${altura}" rx="2">
                <title>${formatearFecha(fechaDesdeClave(semanas[indice].inicio))}: ${formatearNumero(valor)} ${unidad}</title>
            </rect>
        `;
    }).join('');

    return `
        <div class="panel-grafica">
            <h3>${titulo}</h3>
            <svg class="grafica-semanal" viewBox="0 0 ${ancho} ${alto}" role="img" aria-label="${titulo}">
                <line class="linea-eje" x1="${izquierda}" y1="${arriba}" x2="${izquierda}" y2="${abajo}"></line>
                <line class="linea-eje" x1="${izquierda}" y1="${abajo}" x2="${ancho - derecha}" y2="${abajo}"></line>
                <line class="linea-guia" x1="${izquierda}" y1="${arriba}" x2="${ancho - derecha}" y2="${arriba}"></line>
                <text class="etiqueta-eje" x="${izquierda - 8}" y="${arriba + 4}" text-anchor="end">${formatearNumero(maximo)}</text>
                <text class="etiqueta-eje" x="${izquierda - 8}" y="${abajo + 4}" text-anchor="end">0</text>
                ${barras}
                ${crearEtiquetasEjeX(semanas, izquierda, paso, abajo + 22)}
            </svg>
        </div>
    `;
}

function renderizarGraficaLinea(titulo, semanas, valores) {
    const ancho = 720;
    const alto = 240;
    const izquierda = 54;
    const derecha = 12;
    const arriba = 24;
    const abajo = 190;
    const anchoGrafica = ancho - izquierda - derecha;
    const altoGrafica = abajo - arriba;
    const paso = anchoGrafica / semanas.length;
    const valoresValidos = valores.filter(valor => valor !== null);
    const maximo = Math.max(1, ...valoresValidos);
    const segmentos = [];
    let segmentoActual = [];

    valores.forEach((valor, indice) => {
        if (valor === null) {
            if (segmentoActual.length) {
                segmentos.push(segmentoActual);
                segmentoActual = [];
            }
            return;
        }

        segmentoActual.push({
            x: izquierda + paso * (indice + 0.5),
            y: abajo - (valor / maximo) * altoGrafica,
            valor,
            semana: semanas[indice].inicio
        });
    });

    if (segmentoActual.length) {
        segmentos.push(segmentoActual);
    }

    const lineas = segmentos.map(segmento => {
        const puntos = segmento.map(punto => `${punto.x},${punto.y}`).join(' ');
        const linea = segmento.length > 1
            ? `<polyline class="linea-grafica" points="${puntos}"></polyline>`
            : '';
        const marcadores = segmento.map(punto => `
            <circle class="punto-grafica" cx="${punto.x}" cy="${punto.y}" r="4">
                <title>${formatearFecha(fechaDesdeClave(punto.semana))}: ${formatearNumero(punto.valor)} kg</title>
            </circle>
        `).join('');

        return `${linea}${marcadores}`;
    }).join('');

    return `
        <div class="panel-grafica">
            <h3>${titulo}</h3>
            <svg class="grafica-semanal" viewBox="0 0 ${ancho} ${alto}" role="img" aria-label="${titulo}">
                <line class="linea-eje" x1="${izquierda}" y1="${arriba}" x2="${izquierda}" y2="${abajo}"></line>
                <line class="linea-eje" x1="${izquierda}" y1="${abajo}" x2="${ancho - derecha}" y2="${abajo}"></line>
                <line class="linea-guia" x1="${izquierda}" y1="${arriba}" x2="${ancho - derecha}" y2="${arriba}"></line>
                <text class="etiqueta-eje" x="${izquierda - 8}" y="${arriba + 4}" text-anchor="end">${formatearNumero(maximo)}</text>
                <text class="etiqueta-eje" x="${izquierda - 8}" y="${abajo + 4}" text-anchor="end">0</text>
                ${lineas}
                ${crearEtiquetasEjeX(semanas, izquierda, paso, abajo + 22)}
            </svg>
        </div>
    `;
}

function crearRangoSemana(inicio) {
    const fechaInicio = fechaDesdeClave(inicio);
    const fechaFin = new Date(fechaInicio);
    fechaFin.setDate(fechaFin.getDate() + 6);

    return `${formatearFecha(fechaInicio)} – ${formatearFecha(fechaFin)}`;
}

function obtenerSemanasEjercicio(historial, nombreEjercicio) {
    const registros = [];

    historial.forEach(registro => {
        if (registro.nombreEjercicio !== nombreEjercicio) {
            return;
        }

        registro.series.forEach(serie => {
            const serieValida = obtenerSerieValida(serie);
            if (serieValida) {
                registros.push({
                    fecha: registro.fechaDate,
                    kg: serieValida.kg,
                    reps: serieValida.reps
                });
            }
        });
    });

    if (!registros.length) {
        return null;
    }

    registros.sort((a, b) => a.fecha - b.fecha);

    let record = null;
    const agregados = new Map();

    registros.forEach(registro => {
        if (!record || registro.kg > record.kg) {
            record = { kg: registro.kg, fecha: registro.fecha };
        }

        const inicioSemana = obtenerLunes(registro.fecha);
        const claveSemana = formatearClaveFecha(inicioSemana);
        const agregado = agregados.get(claveSemana) || {
            volumen: 0,
            repeticiones: 0,
            series: 0
        };

        agregado.volumen += registro.kg * registro.reps;
        agregado.repeticiones += registro.reps;
        agregado.series += 1;
        agregados.set(claveSemana, agregado);
    });

    const primeraSemana = obtenerLunes(registros[0].fecha);
    const ultimaSemanaRegistro = obtenerLunes(registros[registros.length - 1].fecha);
    const semanaActual = obtenerLunes(new Date());
    const ultimaSemana = ultimaSemanaRegistro > semanaActual ? ultimaSemanaRegistro : semanaActual;
    const semanas = [];

    for (let cursor = new Date(primeraSemana); cursor <= ultimaSemana; cursor.setDate(cursor.getDate() + 7)) {
        const inicio = formatearClaveFecha(cursor);
        const agregado = agregados.get(inicio) || {
            volumen: 0,
            repeticiones: 0,
            series: 0
        };

        semanas.push({
            inicio,
            volumen: agregado.volumen,
            series: agregado.series,
            pesoMedio: agregado.repeticiones
                ? agregado.volumen / agregado.repeticiones
                : null
        });
    }

    return { record, semanas };
}

function renderizarEstadisticasEjercicio(historial, nombreEjercicio, contenedor) {
    const resultado = obtenerSemanasEjercicio(historial, nombreEjercicio);

    if (!resultado) {
        contenedor.innerHTML = '<p>No hay registros fechados para este ejercicio.</p>';
        return;
    }

    const { record, semanas } = resultado;
    const tabla = semanas.map(semana => `
        <tr>
            <th scope="row">${crearRangoSemana(semana.inicio)}</th>
            <td>${formatearNumero(semana.volumen)} kg×reps</td>
            <td>${semana.series}</td>
            <td>${semana.pesoMedio === null ? '—' : `${formatearNumero(semana.pesoMedio)} kg`}</td>
        </tr>
    `).join('');

    contenedor.innerHTML = `
        <h2>${escaparTextoHtml(nombreEjercicio)}</h2>
        <div class="resumen-record">
            <strong>Récord personal</strong>
            <span>${formatearNumero(record.kg)} kg</span>
            <span>${formatearFecha(record.fecha)}</span>
        </div>
        ${renderizarGraficaBarras(
            'Volumen semanal (kg × repeticiones)',
            semanas,
            semanas.map(semana => semana.volumen),
            'kg×reps'
        )}
        ${renderizarGraficaBarras(
            'Series por semana',
            semanas,
            semanas.map(semana => semana.series),
            'series'
        )}
        ${renderizarGraficaLinea(
            'Peso medio semanal ponderado (kg)',
            semanas,
            semanas.map(semana => semana.pesoMedio)
        )}
        <div class="tabla-semanal-contenedor">
            <h3>Datos semanales</h3>
            <table class="tabla-semanal">
                <thead>
                    <tr>
                        <th scope="col">Semana</th>
                        <th scope="col">Volumen</th>
                        <th scope="col">Series</th>
                        <th scope="col">Peso medio</th>
                    </tr>
                </thead>
                <tbody>${tabla}</tbody>
            </table>
        </div>
    `;
}

function renderizarResumenGeneral(historial, contenedor) {
    let pesoMaximo = null;
    let volumenAcumulado = 0;
    let totalSeries = 0;

    historial.forEach(registro => {
        registro.series.forEach(serie => {
            const serieValida = obtenerSerieValida(serie);
            if (!serieValida) {
                return;
            }

            pesoMaximo = pesoMaximo === null
                ? serieValida.kg
                : Math.max(pesoMaximo, serieValida.kg);
            volumenAcumulado += serieValida.kg * serieValida.reps;
            totalSeries += 1;
        });
    });

    if (!totalSeries) {
        contenedor.innerHTML = '<p>No hay registros de historial con series para calcular estadísticas.</p>';
        return;
    }

    const rutinasConCambios = new Set(
        historial.map(registro => JSON.stringify([registro.idRutina, registro.fecha]))
    );

    contenedor.innerHTML = `
        <ol>
            <li>Peso máximo registrado: <span class="num">${formatearNumero(pesoMaximo)} kg</span></li>
            <li>Volumen acumulado (kg × repeticiones): <span class="num">${formatearNumero(volumenAcumulado)} kg×reps</span></li>
            <li>Días de rutina con cambios: <span class="num">${rutinasConCambios.size}</span></li>
            <li>Registros de ejercicio: <span class="num">${historial.length}</span></li>
            <li>Series registradas: <span class="num">${totalSeries}</span></li>
        </ol>
    `;
}

window.onload = async function () {
    await inicializarBaseDeDatos();

    const selectorEjercicio = document.getElementById('selector-ejercicio');
    const estadisticasEjercicio = document.getElementById('estadisticas-ejercicio');
    const estadisticasGenerales = document.getElementById('estadisticas-generales');
    let historialFechado = [];

    const actualizarEstadisticasEjercicio = () => {
        if (!selectorEjercicio.value) {
            estadisticasEjercicio.innerHTML = '<p>No hay ejercicios disponibles para consultar.</p>';
            return;
        }

        renderizarEstadisticasEjercicio(
            historialFechado,
            selectorEjercicio.value,
            estadisticasEjercicio
        );
    };

    const recargarEstadisticas = async () => {
        const seleccionActual = selectorEjercicio.value;
        historialFechado = (await obtenerHistorial())
            .map(registro => ({
                ...registro,
                fechaDate: parsearFecha(registro.fecha)
            }))
            .filter(registro => registro.fechaDate)
            .sort((a, b) => a.fechaDate - b.fechaDate);

        const nombresOrdenados = [...new Set(
            historialFechado
                .map(registro => registro.nombreEjercicio)
                .filter(nombre => typeof nombre === 'string' && nombre.trim())
        )].sort((a, b) => a.localeCompare(b, 'es'));

        selectorEjercicio.replaceChildren(
            new Option(
                nombresOrdenados.length
                    ? '-- Selecciona un ejercicio --'
                    : 'No hay ejercicios en el historial',
                ''
            )
        );
        nombresOrdenados.forEach(nombre => {
            selectorEjercicio.add(new Option(nombre, nombre));
        });
        selectorEjercicio.disabled = nombresOrdenados.length === 0;
        selectorEjercicio.value = nombresOrdenados.includes(seleccionActual)
            ? seleccionActual
            : (nombresOrdenados[0] || '');

        actualizarEstadisticasEjercicio();
        renderizarResumenGeneral(historialFechado, estadisticasGenerales);
    };

    selectorEjercicio.addEventListener('change', actualizarEstadisticasEjercicio);
    if (typeof BroadcastChannel !== 'undefined') {
        const canalHistorial = new BroadcastChannel('gymtracker-historial');
        canalHistorial.addEventListener('message', evento => {
            if (evento.data?.tipo === 'historial-actualizado') {
                recargarEstadisticas();
            }
        });
    }

    await recargarEstadisticas();
};
