# Tarea: estadísticas por ejercicio en Body Forge

## Contexto
PWA de registro de gimnasio en JavaScript vanilla, con IndexedDB y Service
Worker, sin backend y en español. Lee el código actual antes de proponer nada.

## Objetivo
En la sección de estadísticas, al elegir un ejercicio en un desplegable,
mostrar sus estadísticas detalladas y su evolución semana a semana.

## Qué mostrar del ejercicio seleccionado
1. **Récord personal:** mayor peso levantado en una serie, con su fecha.
2. **Volumen semanal:** suma de kg × repeticiones de todas sus series.
3. **Series por semana:** número total de series.
4. **Peso medio semanal:** ponderado por repeticiones
   (volumen ÷ repeticiones totales).

## Reglas
- Semanas de lunes a domingo.
- Las semanas sin entrenar ese ejercicio aparecen con 0 en volumen y series,
  y sin dato en peso medio.
- Si no hay registros, mostrar un mensaje en lugar de valores a 0.
- Gráficas sin librerías externas y funcionando sin conexión.

## Antes de programar
- Comprueba de dónde salen hoy las estadísticas (plantillas o entrenamientos)
  y si esos datos tienen fecha. Sin historial fechado no hay evolución
  semanal: si es así, para y pregúntame.
- Revisa si los cálculos actuales de volumen y peso acumulado tienen en
  cuenta las repeticiones, y avísame si no.

## Forma de trabajar
- Cambios pequeños e incrementales, sin reescribir archivos enteros.
- Explica cada cambio antes de escribirlo y espera mi confirmación.
- Si añades archivos o cambias los cacheados, actualiza el Service Worker.

## Fuera de alcance
Backend, cuentas de usuario y cambios en otras secciones.
