# Tablero corregido (versión de Wilver con los datos finales)

Es el mismo tablero de Wilver, con el mismo diseño y los mismos gráficos. Cambia esto:

1. **Datos reales en todos los gráficos.** Su `script.js` ya buscaba tres archivos de datos (`datos_mensuales.js`, `datos_horas.js` y `datos_cuello_botella.js`), pero no estaban publicados, así que la página usaba valores de respaldo: la curva de congestión era simulada y los gráficos por centro salían de escalar con factores fijos. Ahora esos archivos existen y tienen los datos del análisis final.
2. **Mismos criterios del trabajo de grado.** Son 860.544 visitas, sin el Edificio 2-B. Los tiempos se calculan solo con las visitas aptas: sin los cinco departamentos con registro diferido y sin la primera ni la última semana. La inasistencia (23,3 %) usa la regla de las citas reemplazadas el mismo día.
3. **Tarjetas corregidas** (`datos_resumen.js`): la espera mediana, el P90 y la inasistencia ya no repiten la mediana del seguro.
4. **Pestaña nueva "Criterio y Hallazgos"** (`complemento.js` y `datos_complemento.js`): los cuellos de botella por centro y tramo, la sensibilidad del criterio, el P90 semanal frente a la cerca de Tukey, el detalle de los episodios, la espera por localidad, cómo terminaron las visitas, la inasistencia según la anticipación, la inasistencia a la siguiente cita y la correlación de Spearman.

## Cómo publicarlo

Reemplazar en el repositorio `Cuello_Botella` **todos** estos archivos y subirlos:

`index.html`, `styles.css`, `script.js`, `complemento.js`, `datos_resumen.js`, `datos_mensuales.js`, `datos_horas.js`, `datos_cuello_botella.js`, `datos_complemento.js`

Todos los archivos tienen **solo datos agregados**: no hay registros de pacientes, así que se pueden subir a GitHub.

## Cómo verlo en la computadora

En esta carpeta: `python -m http.server 8000` y abrir http://localhost:8000.

Los archivos de datos se generan con `python/15_tablero_wilver_corregido.py` y la página con `python/16_armar_tablero_wilver.py`, del proyecto de Frank. Si se cambia algo del diseño, avisar a Frank para que no se pierda al regenerarlo.
