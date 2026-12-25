let conexion;

const CANAL_HISTORIAL = 'gymtracker-historial';

function fechaLocalISO() {
    const hoy = new Date();
    const year = hoy.getFullYear();
    const month = String(hoy.getMonth() + 1).padStart(2, '0');
    const day = String(hoy.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

function agruparEjerciciosPorNombre(ejercicios = []) {
    const grupos = new Map();

    ejercicios.forEach(ejercicio => {
        const nombre = typeof ejercicio.nombre === 'string' ? ejercicio.nombre.trim() : '';
        if (!nombre) {
            return;
        }

        const series = Array.isArray(ejercicio.series)
            ? ejercicio.series.map(serie => ({
                kg: Number(serie.kg),
                reps: Number(serie.reps)
            }))
            : [];
        grupos.set(nombre, [...(grupos.get(nombre) || []), ...series]);
    });

    return grupos;
}

function crearRegistroHistorial(idRutina, nombreEjercicio, fecha, series) {
    return {
        id: JSON.stringify([idRutina, nombreEjercicio, fecha]),
        idRutina,
        nombreEjercicio,
        fecha,
        series: series.map(serie => ({ kg: serie.kg, reps: serie.reps }))
    };
}

function inicializarBaseDeDatos() {
    return new Promise((resolve, reject) => {

        const request = indexedDB.open("gymtracker", 11);

        request.onupgradeneeded = (e) => {
            const db = e.target.result;
            const transaccion = e.target.transaction;

            if (!db.objectStoreNames.contains("entrenamientos")) {
                db.createObjectStore("entrenamientos", { keyPath: "id" });
            }

            if (!db.objectStoreNames.contains("ejercicios")) {
                db.createObjectStore("ejercicios", { keyPath: "id" });
            }

            if (!db.objectStoreNames.contains("plantillas")) {
                db.createObjectStore("plantillas", { keyPath: "id" });
            }

            const crearHistorial = !db.objectStoreNames.contains("historial");
            const historial = crearHistorial
                ? db.createObjectStore("historial", { keyPath: "id" })
                : transaccion.objectStore("historial");

            if (e.oldVersion < 11) {
                historial.clear();
                const solicitudPlantillas = transaccion
                    .objectStore("plantillas")
                    .getAll();

                solicitudPlantillas.onsuccess = () => {
                    const fechaMigracion = fechaLocalISO();
                    solicitudPlantillas.result.forEach(plantilla => {
                        agruparEjerciciosPorNombre(plantilla.ejercicios)
                            .forEach((series, nombreEjercicio) => {
                                historial.put(crearRegistroHistorial(
                                    plantilla.id,
                                    nombreEjercicio,
                                    fechaMigracion,
                                    series
                                ));
                            });
                    });
                };
            }
        };

        request.onsuccess = (e) => {
            conexion = e.target.result;
            conexion.onversionchange = () => conexion.close();
            resolve(conexion);
        };

        request.onerror = (e) => reject(e.target.error);
    });
}


function guardarEntrenamiento(entrenamiento) {
    return new Promise((resolve, reject) => {
        const transaccion = conexion.transaction("entrenamientos", "readwrite");
        const solicitud = transaccion.objectStore("entrenamientos").put(entrenamiento);

        solicitud.onsuccess = () => resolve();
        solicitud.onerror = evento => reject(evento.target.error);
    });
}


function obtenerEntrenamientos() {
    return new Promise((resolve, reject) => {


        const tx = conexion.transaction("entrenamientos", "readonly");


        const store = tx.objectStore("entrenamientos");


        const request = store.getAll();

        request.onsuccess = () => resolve(request.result);
        request.onerror = (e) => reject(e.target.error);
    });
}

function obtenerHistorial() {
    return new Promise((resolve, reject) => {
        const transaccion = conexion.transaction("historial", "readonly");
        const solicitud = transaccion.objectStore("historial").getAll();

        solicitud.onsuccess = () => resolve(solicitud.result);
        solicitud.onerror = (evento) => reject(evento.target.error);
    });
}

function eliminarEntreno (idEntreno) {
  return new Promise((promesaCumplida, promesaFallida) => {


    const transaccion = conexion.transaction("entrenamientos", "readwrite");


    const tabla_entrenamientos = transaccion.objectStore("entrenamientos");


    const peticionEliminar = tabla_entrenamientos.delete(idEntreno);


    peticionEliminar.onsuccess = () => promesaCumplida();


    peticionEliminar.onerror   = (evento) => promesaFallida(evento.target.error);

  });
}

function ObtenerEntreno (idEntreno) {
  return new Promise((promesaCumplida, promesaFallida) => {


    const transaccion = conexion.transaction("entrenamientos", "readonly");


    const tabla_entrenamientos = transaccion.objectStore("entrenamientos");


    const peticionObtener = tabla_entrenamientos.get(idEntreno);


    peticionObtener.onsuccess = () => promesaCumplida(peticionObtener.result);


    peticionObtener.onerror   = (evento) => promesaFallida(evento.target.error);

  });
}

function guardarEjercicio(ejercicio) {
    return new Promise((resolve, reject) => {
        const tx = conexion.transaction("ejercicios", "readwrite");
        const store = tx.objectStore("ejercicios");
        const request = store.put(ejercicio);
        request.onsuccess = () => resolve();
        request.onerror = (e) => reject(e.target.error);
    });
}

function obtenerEjercicios() {
    return new Promise((resolve, reject) => {
        const tx = conexion.transaction("ejercicios", "readonly");
        const store = tx.objectStore("ejercicios");
        const request = store.getAll();
        request.onsuccess = () => resolve(request.result);
        request.onerror = (e) => reject(e.target.error);
    });
}

function eliminarEjercicio (idEjercicio) {
  return new Promise((promesaCumplida, promesaFallida) => {


    const transaccion = conexion.transaction("ejercicios", "readwrite");


    const tabla_ejercicios = transaccion.objectStore("ejercicios");


    const peticionEliminar = tabla_ejercicios.delete(idEjercicio);


    peticionEliminar.onsuccess = () => promesaCumplida();


    peticionEliminar.onerror   = (evento) => promesaFallida(evento.target.error);

  });
}


function guardarPlantilla(plantilla) {
    return new Promise((resolve, reject) => {
        const transaccion = conexion.transaction(["plantillas", "historial"], "readwrite");
        const tablaPlantillas = transaccion.objectStore("plantillas");
        const tablaHistorial = transaccion.objectStore("historial");
        const solicitudAnterior = tablaPlantillas.get(plantilla.id);
        let registrosNuevos = 0;

        solicitudAnterior.onsuccess = () => {
            const anterior = solicitudAnterior.result;
            const seriesAnteriores = agruparEjerciciosPorNombre(anterior?.ejercicios);
            const seriesActuales = agruparEjerciciosPorNombre(plantilla.ejercicios);
            const fecha = fechaLocalISO();

            seriesActuales.forEach((series, nombreEjercicio) => {
                const previas = seriesAnteriores.get(nombreEjercicio);
                const cambiaron = !previas ||
                    previas.length !== series.length ||
                    series.some((serie, indice) =>
                        serie.kg !== previas[indice].kg ||
                        serie.reps !== previas[indice].reps
                    );

                if (!cambiaron) {
                    return;
                }

                tablaHistorial.put(crearRegistroHistorial(
                    plantilla.id,
                    nombreEjercicio,
                    fecha,
                    series
                ));
                registrosNuevos += 1;
            });

            tablaPlantillas.put(plantilla);
        };

        transaccion.oncomplete = () => {
            resolve();
            if (registrosNuevos > 0 && typeof BroadcastChannel !== 'undefined') {
                const canal = new BroadcastChannel(CANAL_HISTORIAL);
                canal.postMessage({ tipo: 'historial-actualizado' });
                canal.close();
            }
        };
        transaccion.onerror = () => reject(
            transaccion.error || new Error('No se pudo guardar la rutina y su historial.')
        );
        transaccion.onabort = () => reject(
            transaccion.error || new Error('Se canceló el guardado de la rutina y su historial.')
        );
    });
}

function obtenerPlantillas() {
    return new Promise((resolve, reject) => {
        const tx = conexion.transaction("plantillas", "readonly");
        const store = tx.objectStore("plantillas");
        const request = store.getAll();
        request.onsuccess = () => resolve(request.result);
        request.onerror = (e) => reject(e.target.error);
    });
}

function eliminarPlantilla (idPlantilla) {
  return new Promise((promesaCumplida, promesaFallida) => {


    const transaccion = conexion.transaction("plantillas", "readwrite");


    const tabla_plantillas = transaccion.objectStore("plantillas");


    const peticionEliminar = tabla_plantillas.delete(idPlantilla);


    peticionEliminar.onsuccess = () => promesaCumplida();


    peticionEliminar.onerror   = (evento) => promesaFallida(evento.target.error);

  });
}

function ObtenerPlantilla(idPlantilla) {
  return new Promise((promesaCumplida, promesaFallida) => {


    const transaccion = conexion.transaction("plantillas", "readonly");


    const tabla_plantillas = transaccion.objectStore("plantillas");


    const peticionObtener = tabla_plantillas.get(idPlantilla);


    peticionObtener.onsuccess = () => promesaCumplida(peticionObtener.result);


    peticionObtener.onerror   = (evento) => promesaFallida(evento.target.error);

  });
}