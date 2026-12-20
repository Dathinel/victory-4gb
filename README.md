# VIctory 4 GB

**Dathi · 20 de diciembre de 2026** · Windows x64 · Direct3D 12 · Rust · RTX 3050 Laptop 4 GB

[Prepublicación K](https://github.com/Dathinel/victory-4gb/releases/tag/4gb-2026-12-20-queue-preview) · [Panel y datos ZIP](https://github.com/Dathinel/victory-4gb/releases/download/4gb-2026-12-20-queue-preview/VIctory-4GB-Dathi-20dic-Cola.zip) · [Código de 4 GB](https://github.com/Dathinel/victory-4gb/tree/codex/dathi-4gb-queue20) · [Versión estable](https://github.com/Dathinel/victory-4gb/releases/tag/4gb-2026-11-30) · [Créditos](#credits-and-license)

> [!WARNING]
> **Experimental.** Con las vistas diferidas el recorrido pasó de **10,01 a 13,67 FPS** en la misma compilación G. Persisten defectos de imagen. Entre la serie publicada con K y los cuatro recorridos posteriores se midieron **56.634 cuadros en 810 intervalos**. Ningún intervalo promedió 20 FPS. El mejor promedió 17,29 FPS.

VIctory ejecuta en Windows un título de Xbox Series con archivos que aporta cada usuario. Este proyecto independiente estudia cómo aprovechar una GPU de 4 GB. No tiene relación oficial con el desarrollador ni con el editor del juego. Esta portada pertenece a `main`. Para reproducir los ensayos de 4 GB, usa la [rama Dathi](https://github.com/Dathinel/victory-4gb/tree/codex/dathi-4gb-queue20).

**English summary** · Deferred page views reduced long stalls on the moving route in two reversed pairs on build G. The boat held near 16 FPS. Water, foliage and some characters still render incorrectly. The K source preview leaves its options off by default. Since K, three mesh shaders recovered their original interpolation and passed validation. Leave redundant mask elimination off on this laptop. Both gameplay pairs ran slower with it enabled. Supply your own game files. For the 4 GB tests use the [Dathi branch](https://github.com/Dathinel/victory-4gb/tree/codex/dathi-4gb-queue20). The [main build](#running-main) follows a separate development line. [Build instructions](#build-and-run-the-4-gb-version) · [Live monitor](#live-measurements) · [GPU findings](https://github.com/Dathinel/victory-4gb/blob/codex/dathi-4gb-queue20/docs/dathi-4gb-2026-12-20-indirect.md) · [Measurements](https://github.com/Dathinel/victory-4gb/blob/4gb-2026-12-20-queue-preview/docs/dathi-4gb-2026-12-20-queue.md)

[Resultados en este PC](#resultados-en-este-pc) · [Tiempo de GPU](#tiempo-de-gpu) · [Shaders](#optimización-de-shaders) · [Prueba de máscaras](#máscaras-durante-el-juego) · [Calidad visual](#calidad-visual) · [Pruebas descartadas](#pruebas-descartadas) · [Repetir las pruebas](#repetir-las-pruebas) · [Historial](#historial-de-mediciones)

## Resultados en este PC

El cambio con mejor evidencia en movimiento fue **crear las vistas de memoria de las copias solo cuando hacen falta**. Ayudó a evitar pausas durante la carga de recursos. Cuando la escena ya avanzaba sin tirones, el ritmo apenas cambió.

**Qué usar en este equipo.** Tomar el perfil `dathi` como referencia, conservar 16 lectores y 8 hilos de mapeo en esta comparación y probar primero `VICTORY_SOFT_VIEWS=copies` por separado. La [configuración completa de G](https://github.com/Dathinel/victory-4gb/blob/4gb-2026-12-20-queue-preview/docs/dathi-4gb-2026-12-20-queue.md#reproduce-the-comparisons) incluye otros ajustes comunes al control y al candidato. Las vistas diferidas, la reparación de texturas de K, la recuperación de la interpolación de mallas y la simplificación de máscaras siguen desactivadas por defecto.

**Última decisión.** Mantener apagada la simplificación de máscaras. Los shaders generados contienen menos instrucciones. En las dos comparaciones del juego bajaron los FPS. La corrección de mallas recuperó tres shaders para el validador de DirectX. Su efecto en la imagen sigue pendiente de verificación.

| Equipo y perfil | Configuración de los ensayos |
| --- | --- |
| PC de referencia | Ryzen 7 7435HS · 24 GB de RAM · Windows 11 Pro |
| Tarjeta | GeForce RTX 3050 Laptop · 4 GB de VRAM · Direct3D 12 |
| Imagen | Series S · calidad media de Dathi · salida 1280 × 720 · renderizado interno 640 × 360 · sin generación de cuadros |
| Memoria | Texturas a escala 0,25 por eje · presupuesto de admisión de 600 MiB · búferes de tarjeta desde 1 MiB, con límite de 640 MiB |
| Comparación G | Mismo ejecutable, 16 lectores y 8 hilos de mapeo. Dos pasadas por opción en orden nativas, diferidas, diferidas, nativas. |

| Indicador en movimiento | Vistas nativas | Vistas diferidas |
| --- | ---: | ---: |
| Cuadros y duración acumulados | 3.227 en 322,46 s | 4.268 en 312,20 s |
| FPS por tiempo total | 10,01 | **13,67** |
| Tiempo medio por cuadro | 99,93 ms | **73,15 ms** |
| Hueco de la cola directa por cuadro | 33,54 ms | **6,53 ms** |
| Intervalos con algún cuadro de más de 250 ms | 42 de 60 | **7 de 60** |
| Cuadros dentro del objetivo de 50 ms | 175 de 3.227 (5,42 %) | 69 de 4.268 (1,62 %) |
| Uso medio de GPU | 68,3 % | 92,0 % |
| Potencia y temperatura medias | 40,0 W · 70 °C | 47,4 W · 76 °C |

### Por qué ayudó

- **Menos trabajo de Windows.** Con `VICTORY_SOFT_VIEWS=copies` el motor puede leer una copia desde su página de origen. En las dos pasadas con la opción activa se retiraron 119.825 copias antes de necesitar una vista nativa. La espera sin entradas que coincidía con mapeos bajó de 21,21 a 0,57 ms por cuadro.
- **La GPU recibió trabajo con más regularidad.** La VRAM se mantuvo cerca de 3.430 MiB. El uso y el consumo de la tarjeta subieron. La RAM disponible bajó de 1.805 a 1.582 MiB. Falta comprobar sesiones largas.
- **La ganancia del 36,6 % se midió contra el control G.** La lancha quieta pasó de 15,98 a 15,97 FPS. Al seleccionar solo los intervalos sin cuadros de más de 250 ms, el recorrido dio 13,93 y 13,96 FPS en grupos de distinto tamaño. La mejora se concentra en las pausas largas. La proporción de cuadros de 50 ms o menos incluso bajó.

**De dónde salían los 47 ms.** Los 47,73 ms históricos eran la media de 141 intervalos con tirones entre 240. En los otros 99 fueron 8,14 ms. El contador nuevo comprueba mediante una señal de Direct3D 12 cuándo termina el trabajo de la cola directa y mide el tiempo hasta el siguiente envío de señal. Otras colas pueden seguir trabajando. La espera de mapeo ya está incluida en el hueco de la cola.

**Qué falta para 20 FPS.** La media de 73,15 ms aún supera en 23,15 ms el presupuesto por cuadro. Incluso si se recuperara todo el hueco medido de 6,53 ms, quedaría trabajo por reducir. Para evaluar la estabilidad también hay que comprobar cuántos cuadros llegan a tiempo.

### Otras mejoras y sus límites

| Cambio | Resultado medido | Qué explica |
| --- | --- | --- |
| Rellenos en GPU, 14 de diciembre | 9,93 → 11,91 FPS en el recorrido de esa compilación | La tarjeta se encarga de rellenar la memoria. El intervalo más lento pasó de 3,07 a 6,93 FPS. Una pasada por opción. |
| Búferes desde 1 MiB | Se conserva en Dathi junto al límite de 640 MiB | El umbral probado por Claude permite mantener búferes más pequeños en la tarjeta. Estuvo activo en ambos lados de G, por lo que no explica su diferencia. |
| Recuperación de texturas en K con `VICTORY_STREAM_REPAIR=1` | En movimiento, 13,28 → 13,47 FPS. En la lancha, 15,84 → 15,59 FPS | Al completarse un nivel de textura con una página de ceros, la huella podía seguir igual. Se corrigió la detección. Una pareja no permite concluir que sea más rápido. |

[Orden, opciones y evaluación visual de G y K](https://github.com/Dathinel/victory-4gb/blob/4gb-2026-12-20-queue-preview/docs/dathi-4gb-2026-12-20-queue.md) · [630 intervalos en JSON](https://github.com/Dathinel/victory-4gb/blob/4gb-2026-12-20-queue-preview/docs/dathi-4gb-2026-12-20-queue.json)

## Tiempo de GPU

A 20 FPS cada cuadro dispone de **50 ms**. Una pasada de diagnóstico independiente registró 3.143 cuadros en 45 intervalos. El cómputo directo e indirecto sumó **34,44 ms en movimiento**, el **59,25 %** del tiempo anotado. Ninguna orden indirecta quedó sin clasificar.

| Trabajo medido en la GPU, ms por cuadro | En movimiento | Lancha quieta |
| --- | ---: | ---: |
| Cómputo directo | 21,84 | 19,79 |
| Cómputo indirecto | 12,60 | 13,61 |
| Gráficos indirectos | 16,12 | 13,92 |
| Preparación y límites de argumentos | 1,43 | 1,37 |
| Otras operaciones anotadas | 6,13 | 4,50 |
| **Total anotado** | **58,13** | **53,19** |

La preparación representó el 2,46 % en movimiento. Se mantuvieron las barreras y la comprobación de límites. Las marcas incluyen esperas entre operaciones y tienen coste propio. Los tiempos de GPU se solapan con parte del trabajo de CPU. Las cifras están redondeadas por separado.

**Prioridad actual.** Medir los programas de cómputo `22f4971293b8fdcc` en movimiento y `87df99711607dd60` en la lancha. El primero apareció entre las órdenes más costosas en los 30 intervalos del recorrido con 1,31 ms por cuadro. El segundo apareció en los 15 de la lancha con 2,62 ms.

### Optimización de shaders

La opción `VICTORY_REDUNDANT_MASKS=1` elimina una máscara de bits si la instrucción anterior ya garantiza el resultado. En una muestra de 125 shaders de las órdenes más costosas, 101 redujeron su código y 24 quedaron idénticos. Los 125 pasaron el validador de DirectX en las dos configuraciones. El recuento bajó de 765.991 a 764.243 instrucciones estáticas. Una instrucción del programa puede ejecutarse muchas veces o ninguna durante un cuadro.

**Prueba completa sin iniciar el juego.** Se procesaron los mismos 2.287 programas en cada perfil, con y sin la optimización. Se compararon los identificadores y las instrucciones de los que pasaron el validador en ambos casos. Los 125 de la muestra anterior forman parte de estos 2.287.

| Opciones del traductor | Traducidos | Validados | Con menos instrucciones | Idénticos byte a byte | Con más instrucciones |
| --- | ---: | ---: | ---: | ---: | ---: |
| Wave32 de referencia | 2.286 | 2.281 | 1.541 | 740 | 0 |
| Wave32 con los ajustes de shaders de Dathi | 2.287 | 2.282 | 1.541 | 741 | 0 |
| Dathi y corrección de interpolación de mallas | 2.287 | **2.285** | 1.544 | 741 | 0 |

**Por qué ahora pasan cuatro programas más.** El soporte de calcomanías de v17 recuperó un programa de cómputo que fallaba en Wave32. En otros tres, el traductor mezclaba dos modos de interpolación dentro de la misma fila. Con `VICTORY_MESH_FLAT_ROWS=1` se recupera la interpolación constante cuando el original la declara para toda la fila. Solo cambiaron esas tres mallas. Las otras 2.284 salidas quedaron idénticas byte a byte.

En los 2.282 programas válidos de Dathi las máscaras ahorraron 28.657 instrucciones. Con las tres mallas recuperadas, el total pasó de **9.010.655 a 8.981.986** (−28.669, un 0,32 %). En cada perfil, las máscaras mantuvieron el resultado de validación de cada programa.

**Dos mallas pendientes.** Cada una declara 33.792 bytes de salida para un límite de 32.768. El controlador de la RTX 3050 aceptó ambas en varios recorridos. El material observado deja dos atributos sin leer, pero otros materiales podrían necesitarlos. Se conservaron todos los atributos y vértices.

### Máscaras durante el juego

Usamos el [mismo ejecutable](https://github.com/Dathinel/victory-4gb/commit/4666263c77167c90eaaa317554d9a16d07ca1a4c) en cuatro pasadas con las vistas diferidas y la corrección de mallas activadas. La primera pareja partió de copias de una caché común. En la segunda invertimos el orden y cada opción reutilizó una copia de su propia caché anterior. Esta serie se compiló con Rust 1.98.1 y los ajustes estándar de CPU.

| Orden | Caché | Máscaras | Hasta empezar a medir | Canalizaciones creadas / cargadas | FPS en movimiento | FPS en lancha |
| ---: | --- | --- | ---: | ---: | ---: | ---: |
| 1 | Común | apagadas | 218,1 s | 50 / 1944 | 13,79 | 16,23 |
| 2 | Común | activadas | 310,9 s | 1319 / 668 | 13,25 | 15,68 |
| 3 | Reutilizada | activadas | 206,3 s | 32 / 1934 | 12,88 | 15,78 |
| 4 | Reutilizada | apagadas | 202,9 s | 62 / 1989 | 13,76 | 16,39 |

**Qué pasó en este PC.** Con la caché común, el cambio de shaders coincidió con 1.319 canalizaciones nuevas frente a 50. La medición empezó 93 segundos más tarde. La caché reutilizada redujo esa diferencia a 3,4 segundos. Con las máscaras activas, el promedio en movimiento bajó un 3,9 % con la caché común y un 6,3 % con las cachés reutilizadas. En la lancha bajó un 3,4 % y un 3,7 %, respectivamente.

**Dónde investigar ahora.** Con las cachés reutilizadas y en movimiento, el hueco de la cola pasó de 6,37 a 11,54 ms por cuadro al activar las máscaras. La espera por falta de entradas que coincidió con el mapeo apenas cambió, de 0,93 a 0,94 ms. Conviene separar la preparación de comandos y las esperas de CPU. La carga de dibujo varió y solo se hizo una pareja por condición de caché.

La RTX 3050 aceptó las tres mallas corregidas en las cuatro pasadas. Se midieron 13.395 cuadros en 180 intervalos. El mejor promedió 16,89 FPS. Hubo demoras en el muestreo de NVIDIA en las pasadas 2 y 3. Los tiempos y cuadros se obtuvieron directamente del motor. Las capturas se mantuvieron apagadas para medir.

[Desglose, pruebas y método del traductor](https://github.com/Dathinel/victory-4gb/blob/codex/dathi-4gb-queue20/docs/dathi-4gb-2026-12-20-indirect.md) · [Datos por intervalo y programa](https://github.com/Dathinel/victory-4gb/blob/codex/dathi-4gb-queue20/docs/dathi-4gb-2026-12-20-indirect.json)

## Calidad visual

Se mantuvieron la resolución, los presupuestos y el perfil gráfico en cada comparación. Cuatro pasadas visuales separadas dieron **21 pares de encuadres**. Dos pasadas mostraron agua blanca. Persisten vegetación demasiado brillante, barba ausente, brazos negros y materiales que llegan tarde. En una comparación la reparación de K ayudó a los brazos y el agua siguió blanca. Las capturas se conservan localmente.

La versión v17 mejoró el patrón repetido del agua y tradujo el programa de reubicación de calcomanías en la ruta Wave32 probada. Siguen pendientes los reflejos de la costa, la iluminación interior y los cambios de material al entrar en otra escena. Para promover una opción se necesitan recorridos comparables, mejores tiempos de cuadro y encuadres equivalentes sin regresiones.

## Pruebas descartadas

Cada fila compara su propio control. Cambiar de compilación, escena o caché puede cambiar los FPS de partida.

| Cambio ensayado | FPS en movimiento, control → cambio | Decisión para este PC |
| --- | ---: | --- |
| Reducir lectores de 16 a 4 | 12,18 → 11,44 | Mantener 16. Los intervalos con tirones pasaron de 26 a 32 entre 60. |
| Reducir hilos de mapeo de 8 a 4 | 11,92 → 8,79 | Mantener 8. Hubo pausas en 24 de 30 intervalos frente a 15. |
| Reutilizar mapeos de páginas | 11,85 → 9,81 | Dejar apagado. Hubo pausas en 23 de 30 intervalos frente a 17. |
| Nueve opciones juntas en la [prepublicación anterior](https://github.com/Dathinel/victory-4gb/releases/tag/4gb-2026-12-20-preview) | 12,44 → 9,41 | Evitar la combinación. La caída del 24,4 % no identifica cuál de las nueve la provocó. |
| Sugerencias de cola para texturas, 14 de diciembre | 12,11 → 11,67 | El resultado mejoró en la lancha quieta y empeoró en movimiento. |

## Repetir las pruebas

1. Elegir la [revisión G](https://github.com/Dathinel/victory-4gb/tree/e5521af7413e53693d7f1a71e8682d3efa19e946) para reproducir el cambio de 10,01 a 13,67 FPS, la [etiqueta K](https://github.com/Dathinel/victory-4gb/tree/4gb-2026-12-20-queue-preview) para la reparación de texturas o la [rama actual de 4 GB](https://github.com/Dathinel/victory-4gb/tree/codex/dathi-4gb-queue20) para el traductor. El código de `main` tiene otro lanzador. El paquete de datos se distribuye sin juego ni ejecutable.
2. Compilar según la [guía de la rama](https://github.com/Dathinel/victory-4gb/tree/codex/dathi-4gb-queue20#build-and-run-the-4-gb-version). Revisar las opciones exactas con `-Show` usando los [ejemplos de G y K](https://github.com/Dathinel/victory-4gb/blob/4gb-2026-12-20-queue-preview/docs/dathi-4gb-2026-12-20-queue.md#reproduce-the-comparisons). Elegir Dathi por sí solo deja apagadas las vistas diferidas y la reparación.
3. Usar una copia de la misma partida, el mismo estado inicial de caché y el mismo perfil, sin competir por la GPU. Alternar el orden de control y candidato. Medir 30 intervalos de movimiento y 15 de lancha quieta. Dividir los cuadros totales por los segundos transcurridos, incluidas las pausas.
4. Para seguir una partida, abrir el [monitor en vivo](#live-measurements). Para revisar los ensayos, extraer el [ZIP](https://github.com/Dathinel/victory-4gb/releases/download/4gb-2026-12-20-queue-preview/VIctory-4GB-Dathi-20dic-Cola.zip) y abrir `Panel.html`. El archivo `Verificar.py` comprueba las sumas y recalcula las cifras de los 14 recorridos, con 43.239 cuadros en total.
5. Tomar las capturas y los tiempos detallados de GPU en pasadas separadas. Revisar los cuadros que superen 50 ms y las pausas de más de 250 ms junto con la imagen. Los [datos posteriores a K](https://github.com/Dathinel/victory-4gb/blob/codex/dathi-4gb-queue20/docs/dathi-4gb-2026-12-20-indirect.md) se publican por separado del ZIP.

## Historial de mediciones

<details>
<summary>20 de diciembre · Nueve opciones, seis recorridos y 270 intervalos</summary>

## Earlier nine-option preview · 20 December

[Earlier preview](https://github.com/Dathinel/victory-4gb/releases/tag/4gb-2026-12-20-preview) (experimental, 24.4% slower on the route with all nine options enabled). This separate comparison used six runs and 270 intervals.

| Test | Configuration | Route | Stationary boat |
| --- | --- | ---: | ---: |
| Two runs each, reversed order | RC01 B control | **12.44 FPS** | **16.28 FPS** |
| Same comparison | Preview with all nine options | 9.41 FPS | 15.99 FPS |
| One run each, same preview executable | All nine options off | **11.55 FPS** | 16.31 FPS |
| Same executable | Only `VICTORY_STREAM_REPAIR=1` | 11.11 FPS | **16.38 FPS** |

Each figure uses total frames divided by elapsed seconds. Six performance runs used the same Dathi settings, 1280 × 720 output and 640 × 360 internal resolution. Four separate diagnostic runs were reserved for visual checks. The fastest interval averaged 17.07 FPS. The boat and the moving route have different workloads.

[Method, settings and visual findings](https://github.com/Dathinel/victory-4gb/blob/4gb-2026-12-20-preview/docs/dathi-4gb-2026-12-20.md) · [All 270 intervals in JSON](https://github.com/Dathinel/victory-4gb/blob/4gb-2026-12-20-preview/docs/dathi-4gb-2026-12-20.json) · [Monitor guide](https://github.com/Dathinel/victory-4gb/blob/codex/fps20-4gb/tools/monitor/README.md)

</details>

<details>
<summary>14 de diciembre · v17, v14, v13, v9 y mediciones anteriores de GPU</summary>

## Results on 14 December

### Dathi Build v17 · release on the RTX 3050 Laptop

Measured [07b3fb6](https://github.com/Dathinel/victory-4gb/commit/07b3fb6f045c0974d809839366454b9e8db6b922) on 14 December 2026. Series S, medium graphics, the Dathi preset above, a copied save and a previously used cache. The regular release executable ran without frame capture or GPU command profiling. The local reader sampled hardware in parallel. The first interval starts after the underwater lighting program has bound and the initial pipeline queue reports zero pending. Startup time is outside both windows.

| Window | Frames | Seconds | FPS | Interval range | Intervals above 14 FPS | Frames ≤50 ms |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Route, first 30 intervals | 1,743 | 159.62 | 10.92 | 5.95–16.13 | 4/30 | 109/1,743 |
| Stationary boat, next 49 | 4,042 | 252.24 | 16.02 | 14.84–16.77 | 49/49 | 86/4,042 |

The boat took 62.4 ms per frame on average. Preparation averaged 49.4 ms, readback 12.3 ms and queue occupancy 95.6%. Several tasks overlap. The averages include pauses. The examples in [Monitor v19](https://github.com/Dathinel/victory-4gb/blob/codex/fps20-4gb/tools/monitor/README.md) let you inspect the actual intervals. The comparison to the earlier v14 run changes multiple factors, so it cannot establish the effect of one switch.

With captures and diagnostics enabled, the same preset produced 1,908 frames in 157.51 s (12.11 FPS) on the route and 774 in 51.78 s (14.95 FPS) over the next ten intervals. In this run the three water programs showed much less visible tiling after loading than in the earlier capture series. The opening water can still look pale, clothing can resolve late and some character shading is intermittent. The captured run and the longer release run used different cache states.

**Checks** · 441 GPU package tests passed and 39 were ignored. The selected profile suite passed 64 checks on WARP and 64 on the RTX. The selected shader suite passed nine checks in each configuration. The launcher options, regular release executable, diagnostic build, monitor reader and saved views were checked separately. Experimental indirect command packing remains outside this release.

### Monitor v16 · 4 GB memory and frame pacing

The examples below are from two development builds with medium graphics, 1280 × 720 output and 640 × 360 internal rendering. The renderer changes are still under evaluation. The monitor includes the measured summaries and synchronized NVIDIA samples for v14. GPU memory assigned to the process and total device memory have separate labels. With older logs, some of the newer counters will remain empty.

| Run | Scene | Frames | Seconds | FPS | Frames within 50 ms |
| --- | --- | ---: | ---: | ---: | ---: |
| v13 with profiling and A/B changes | Route | 1,789 | 158.28 | 11.30 | 71 |
| v13 with profiling and A/B changes | Stationary boat | 3,951 | 253.54 | 15.58 | 19 |
| v14 release without captures | Route | 1,715 | 159.54 | 10.75 | 68 |
| v14 release without captures | Stationary boat | 3,897 | 252.96 | 15.41 | 36 |

The route uses the first 30 intervals. The boat uses the next 49. On v14 the boat averaged 50.9 ms of submission preparation, including 15.7 ms of copies and 4.3 ms of texture work. The queue was busy for 91.8% of the measured time. All 49 intervals exceeded 14 FPS. None reached 20. The two runs differ in instrumentation and settings. Use matched A/B tests to isolate individual changes.

The checks for Monitor v16 included 27 Node tests, PowerShell sensor failure and recovery, offline HTML, PNG export and seven viewport widths from 320 to 1440 pixels.

### Earlier route measurements

**Machine** · RTX 3050 Laptop GPU with 4 GB VRAM, Ryzen 7 7435HS, 24 GB system memory, Windows 11 Pro. Series S, medium, 1280 × 720 output. The December benchmark used Rust 1.100.0, x86-64-v3 and release builds with diagnostics. No frame generation.

| Build and setting | Presented frames | Seconds | Average FPS | Lowest interval | Intervals above 14 FPS |
| --- | ---: | ---: | ---: | ---: | ---: |
| [c4a0f0b](https://github.com/Dathinel/victory-4gb/commit/c4a0f0b1e337c5395af7cb91610e996f4651779e), baseline | 1,605 | 161.65 | 9.93 | 3.07 | 2/30 |
| Same build, GPU fills on | 1,868 | 156.91 | 11.91 | 6.93 | 4/30 |
| [aa03d6a](https://github.com/Dathinel/victory-4gb/commit/aa03d6a6988adaa62828782ed6ba80501ea79fe4), GPU fills on | 1,906 | 157.38 | **12.11** | 5.74 | 8/30 |
| Same build plus texture queue hints | 1,856 | 159.04 | 11.67 | 4.77 | 8/30 |

These runs start at the first report with no pending pipelines after the underwater light shader first binds. Each covers 30 successive reports, roughly five seconds each. FPS equals total presented frames divided by elapsed wall time, including stalls. One pass per setting and changing cache contents limit what can be inferred from the difference between 11.91 and 12.11. A separate local experiment combining texture and decode changes averaged 10.27 FPS and was excluded from the build.

**Stationary boat, next 14 intervals only.** With GPU fills enabled, the new build reached 15.46 FPS over 72.11 s without queue hints and 15.84 FPS over 72.73 s with them. The lowest interval was 14.46 and 14.93 FPS respectively. The combined 44-interval averages were **13.16** and **12.98 FPS**. The higher stationary number does not represent boat travel. The [November measurements](https://github.com/Dathinel/victory-4gb/blob/ed8e707bc8a2deb79486764cab27d293d8fa8967/README.md) used a different setup.

### Dathi Build v9 · live telemetry and A/B results

[2a69da3](https://github.com/Dathinel/victory-4gb/commit/2a69da3bd04e4e352af1a4db9c1e51c753b42127) adds the window readout and the [local dashboard](https://github.com/Dathinel/victory-4gb/tree/codex/fps20-4gb/tools/monitor). The dashboard version identifies the tool. Record the game build separately when comparing captures.

| Window, same medium settings | Frames | Seconds | Average FPS | Lowest interval | Intervals above 14 FPS |
| --- | ---: | ---: | ---: | ---: | ---: |
| Route, first 30 reports | 1,813 | 157.88 | 11.48 | 6.06 | 6/30 |
| Stationary boat, next 30 | 2,357 | 155.20 | 15.19 | 13.78 | 29/30 |
| Both windows | 4,170 | 313.08 | 13.32 | 6.06 | 35/60 |

This run alternated four configurations, using `VICTORY_AB=6,VICTORY_RELAY_EACH,VICTORY_HEAP_SYNC_ON_WAIT`. The stationary stretch is longer than in v8. Compare the first 30 reports separately. **No interval reached 20 FPS.** The slowest route interval had 49% queue occupancy and 62.5 ms per frame with no VIctory work queued. Queue occupancy and total GPU utilization are different counters.

The first switch lets the CPU observe the first ready signal before processing later readbacks. The second can wake the descriptor worker during a read wait. Both default to off. Across six complete stationary cycles, excluding the first second of each phase, the control averaged approximately 15.21 FPS, the first switch 15.23, the second 15.17, and both 15.37. These estimates weight the rounded phase times by frame count. Both switches together beat the control in only three of six cycles. There is no demonstrated sustained speedup.

A separate command timing pass on `aa03d6a` with `VICTORY_GPU_TIMING=batch` and `VICTORY_TIMER_LOG=1` measured 51.03 ms per frame across GPU commands in ten stationary reports. Indirect commands took 27.16 ms and dispatch took 19.01 ms. The instrumentation itself slows the run. These timings describe where GPU work goes, and cannot predict a frame rate if a pass is changed.

**Verification** · 423 GPU crate tests passed, plus one separately selected GPU test. The v9 monitor passed 12 Node tests. The Windows title, NVIDIA reader, offline HTML and PNG export were checked locally. Neither the diagnostic build nor the dashboard is required for the regular title bar.

</details>

## Pick the right branch

You are reading **`main`**. Use [Running main](#running-main) for this branch. The build and monitoring commands below target `codex/dathi-4gb-queue20`. See [the queue preview instructions](https://github.com/Dathinel/victory-4gb/blob/4gb-2026-12-20-queue-preview/docs/dathi-4gb-2026-12-20-queue.md#reproduce-the-comparisons) for the tested builds and options.

| Branch | Purpose |
| --- | --- |
| [`codex/dathi-4gb-queue20`](https://github.com/Dathinel/victory-4gb/tree/codex/dathi-4gb-queue20) | Dathi K plus opt-in mask folding, mesh interpolation repair and GPU timings. Deferred views, texture completion and [630 measured intervals](https://github.com/Dathinel/victory-4gb/blob/4gb-2026-12-20-queue-preview/docs/dathi-4gb-2026-12-20-queue.md). |
| [`codex/dathi-4gb-dec20`](https://github.com/Dathinel/victory-4gb/tree/codex/dathi-4gb-dec20) | Experimental RC01 and 20 December GPU changes, synthetic tests and measured results. |
| [`codex/fps20-4gb`](https://github.com/Dathinel/victory-4gb/tree/codex/fps20-4gb) | Dathi launcher profile, water and decal fixes, window title, performance monitor and timing experiments. The name refers to the performance target. |
| [`codex/watch-ranges-4gb`](https://github.com/Dathinel/victory-4gb/tree/codex/watch-ranges-4gb) | Measured 4 GB build used in the December history above. |
| [`coolfox-4gb`](https://github.com/Dathinel/victory-4gb/tree/coolfox-4gb) | Launcher and renderer baseline. Includes the 4 December memory changes. |
| [`main`](https://github.com/Dathinel/victory-4gb/tree/main) | Separate fxceless-based line. For its build commands see [the main branch section](#running-main). |

The [30 November release](https://github.com/Dathinel/victory-4gb/releases/tag/4gb-2026-11-30) predates the December changes. Build the desired branch from source. The Rust package and executable are still named `victory` and `victory.exe` so existing scripts continue to work.

## Build and run the 4 GB version

Use Windows 11 x64, a CPU with AVX2, Visual Studio C++ build tools, a Windows SDK and Rust via rustup. The repository pins Rust 1.98.1. The G and K measurements used Rust 1.100.0 with locked dependencies. CI, the translator checks and the four mesh runs used Rust 1.98.1. The optional x86-64-v3 setting below matches the test CPU. Omit the RUSTFLAGS line for a generic build or for the four mesh runs. The GPU needs Direct3D 12, Shader Model 6.6 and mesh shaders.

```powershell
git clone --branch codex/dathi-4gb-queue20 https://github.com/Dathinel/victory-4gb.git
Set-Location victory-4gb
$env:RUSTFLAGS = '-C target-cpu=x86-64-v3'  # used on the Ryzen test machine
cargo build --release --locked -p victory
```

Choose **dathi** in `Launch-4GB.cmd` or pass the preset to PowerShell below. Replace the example path with your own. The first command previews the options. The second starts the game. The existing medium preset remains the default.

```powershell
$Game = 'D:\Games\MyDump\game_scarlett_master.exe'
.\scripts\play-4gb.ps1 -Exe $Game -Quality dathi -Show
.\scripts\play-4gb.ps1 -Exe $Game -Quality dathi
```

Dathi uses 1280 × 720 output, 640 × 360 internal rendering, texture scale 0.25 per dimension and medium draw distance. It keeps water transmission lighting, starts card buffers at 1 MiB, limits them to 640 MiB in total and sets the fixed texture admission budget to 600 MiB. Updating live textures can temporarily push usage above that budget. The separate low preset reduces draw distance and effects.

First runs may be slow while shaders and pipelines compile. The launcher normally removes the early pipeline list before launch to avoid sky and lighting artifacts. `-KeepEarly` preserves that list. To reproduce the measurements, keep the shader cache warm, use a separate save copy, and avoid concurrent GPU workloads.

## Live measurements

The title bar shows **VIctory 4 GB** and **Dathi Build v17**. It shows FPS, frame time, submission preparation, GPU wait, readback and draws once per second. The [companion dashboard](https://github.com/Dathinel/victory-4gb/tree/codex/dathi-4gb-queue20/tools/monitor) is a separate local page so it does not draw over the game. It can compare two logs, highlight slow intervals, pin a reference, and export a PNG summary or CSV. Monitor v19 compares Dathi v17 with v14 and keeps a separate v17 route view. Earlier v8, v9 and v13 measurements remain in the preset menu. The chart reports a P90 of interval averages. Where individual frame durations are available, a separate strip shows coverage at 50 ms and the P90 and maximum for the selected interval. Choose a matching scene and graphics profile. A dash means the counter was unavailable.

For ordinary play, the Dathi release build reports one-second pulses and summary timings including local memory and frame pacing. Use two PowerShell 7 windows to see the separate monitor. The optional diagnostics build below adds counters for developers. Set `$Game` as above in the first window and start the reader in the second once the log exists.

```powershell
cargo build --release --locked -p victory --features diagnostics
$env:VICTORY_LOG = 'info'
.\scripts\play-4gb.ps1 -Exe $Game -Quality dathi 2> .\victory-session.log
```

```powershell
.\tools\monitor\Watch-VIctory.ps1 -Log .\victory-session.log
```

Use a fresh log filename for each run. If your shell wraps stderr lines, redirect the PowerShell process from a parent shell or capture native stderr directly. The dashboard reads the game log and optionally samples GPU 0 with `nvidia-smi` every two seconds. Use `-NoGpu` to skip hardware sampling. Press Ctrl+C to stop the reader. The dashboard does not change clocks or launch a server. Diagnostic builds add overhead. Rebuild without `--features diagnostics` for normal play.

## Changes and limitations

- **20 Dec** · [After the K tag](https://github.com/Dathinel/victory-4gb/blob/codex/dathi-4gb-queue20/docs/dathi-4gb-2026-12-20-indirect.md) the 4 GB branch separates compute and graphics timings and adds optional redundant mask elimination and restores explicitly constant mesh outputs on request. The original tag and defaults remain unchanged.

- **20 Dec** · [Queue preview](https://github.com/Dathinel/victory-4gb/releases/tag/4gb-2026-12-20-queue-preview) adds per-phase measurements, on-demand mapping of page copies and an optional mip completion fix. The [report](https://github.com/Dathinel/victory-4gb/blob/4gb-2026-12-20-queue-preview/docs/dathi-4gb-2026-12-20-queue.md) covers both the gains and the remaining visual defects.
- **20 Dec** · [Experimental source](https://github.com/Dathinel/victory-4gb/tree/codex/dathi-4gb-dec20) adds RC01 B controls, opt-in indirect command and texture changes, and tests for both WARP and a physical Direct3D 12 adapter. The [test report](https://github.com/Dathinel/victory-4gb/blob/4gb-2026-12-20-preview/docs/dathi-4gb-2026-12-20.md) includes the regression and remaining visual defects.
- **14 Dec** · Added the Dathi profile with async submission, shared ambient gathering, packed illumination copies, bounded texture cleanup, guarded water initialization and a matching decal relocation scan. Monitor v19 shows measured memory overruns, optional command grouping counters and a separate route example.
- **14 Dec** · Updated the local dashboard with frame pacing, indirect and compute counts, texture pressure, GPU queue timing and synchronized NVIDIA readings. The PNG report includes the selected scene and a 50 ms coverage strip.
- **14 Dec** · Added a local performance monitor and separated intentionally excluded pipelines from those still being compiled. The title and monitor changes live in `codex/fps20-4gb`.
- **14 Dec** · [aa03d6a](https://github.com/Dathinel/victory-4gb/commit/aa03d6a6988adaa62828782ed6ba80501ea79fe4) reuses page coverage, tracks pending texture readbacks and adds `VICTORY_TABLED_BITS=1` to bypass the queue lock on known-empty slots. It remains off by default.
- **14 Dec** · [c4a0f0b](https://github.com/Dathinel/victory-4gb/commit/c4a0f0b1e337c5395af7cb91610e996f4651779e) merges overlapping readbacks in place and indexes larger batches.
- **4 Dec** · [Launcher tuning](https://github.com/Dathinel/victory-4gb/pull/66) enabled the page guard work and reserved 1 GiB for render targets.
- **November** · [Water lighting](https://github.com/Dathinel/victory-4gb/pull/39) and [ray tracing work selection](https://github.com/Dathinel/victory-4gb/pull/37) established the visual baseline.

Faces can still render black, some materials arrive late, and interior lighting is incomplete. The 4 GB profile omits rays that cannot be resolved on this path. Dathi v17 translates the previously failing decal relocation program on the tested Wave32 path. This does not establish complete compatibility with every title shader. Loading and scene changes can cause long stalls. Some distant shoreline reflections have rectangular edges. Character clothing and tattoos can also show the wrong material during a scene change.

## Running main

In a checkout of `main`, use its own launcher. Its `-Scale` argument and its diagnostics build differ from the 4 GB launcher.

```powershell
cargo build --locked --profile diag -p victory --features diagnostics
.\scripts\play-4gb.ps1 -Exe 'D:\Games\MyDump\game_scarlett_master.exe' -Build diag -Scale 0.5
```

## Contributing

Report your commit, GPU and VRAM, driver, output size, scaling, cache state, scene, timing window and visible regressions. Compare matched routes and disclose dropped work. Keep the original authors and source links when porting changes. Share text and numerical results only. Keep game files, captures, dumps, private logs and keys out of issues and commits.

## Credits and license

[Dathinel](https://github.com/Dathinel) coordinated the 4 GB work. Claude Code's buffer experiments informed the 1 MiB threshold. Codex worked on queue timing, deferred view integration, mip recovery, GPU attribution, shader testing and the dashboards. [Tequila's integer optimizations](https://github.com/recompdev/tequila/commit/9880bf872dc9ce81b0e0d2c16bde69d7dc4f5c4f) informed the study of masks. [Vodka's indirect barriers](https://github.com/skuza-oss/vodka/commit/0ed001f0bdfb93e0cdbc9a6dab287d5165de327c) illustrate the need to preserve producer order. [Test details and data](https://github.com/Dathinel/victory-4gb/blob/codex/dathi-4gb-queue20/docs/dathi-4gb-2026-12-20-indirect.md).

The queue preview adapts [deferred views](https://github.com/MahanYTT/VIctory-MA/commit/f12996ca37026dee17ef0e22f59d26ba5ae2cd1f) and [page reads and tests](https://github.com/MahanYTT/VIctory-MA/commit/fb838e82514ec7ee68a90a3ed238455e107bf579) from MahanYTT's VIctory-MA (GPL-3.0). The queue measurements draw on [Vodka's completion tracking](https://github.com/skuza-oss/vodka/commit/7186ecb369250ce22b4d4b337dc7c33974c03a27).

The [20 December report](https://github.com/Dathinel/victory-4gb/blob/4gb-2026-12-20-preview/docs/dathi-4gb-2026-12-20.md#credits) credits the VIctory, Vodka and VIctory-MA work behind this experiment.

[Marvisak and the VIctory contributors](https://github.com/Marvisak/VIctory) built the loader, runtime, Direct3D 12 backend and shader recompiler. The two development lines retain separate histories.

- `main` builds on [fxceless/victory-fork](https://github.com/fxceless/victory-fork) (hyphennn), whose [README](https://github.com/Dathinel/victory-4gb/blob/ed8e707bc8a2deb79486764cab27d293d8fa8967/README.fxceless.md) is archived here. Contributors include Kyle Soderlund (#1081, #798), sedzz (#1002, #592, #156, including a commit by ryotdev), Massive-Adrian (#799), Garu667 (#1261) and LeonardoS11 (#1260). UwUCammie's skin-bake texture uploads (#1264) also reached `coolfox-4gb`.
- codec-d/CGBJ built `cool_fox` and its GPU residency system. `coolfox-4gb` includes [DoubleGhosty's continuation](https://github.com/DoubleGhosty/cool_fox) and miaohaixiang1-netizen's NaN and mip controls. [AvatarManz](https://github.com/avatarmanz/VIctory-7900XTX) contributed threaded recording, renderer ports and scaling, with resolution patches from [ZigZagBoi1](https://github.com/ZigZagBoi1/ScarlettPort). [trustno1-coder](https://github.com/trustno1-coder/VIctory-NVIDIA) identified the ray-tracing passes behind the haze.
- [DexNom](https://github.com/DexNom/VIctory) worked on shaders, ray tracing and sparse textures. [Belobug](https://github.com/Belobug/VIctory-Belobug-AMD) contributed lighting and blending fixes, with pipeline work including romainhedouin. [myokex](https://github.com/myokex/victory-amd), Spexivus, joroyt and tightfall improved page guards. Joshua Odom corrected kernel reads. Geckomacabre and cxy0072019-sketch contributed texture readback. HLVM04, atmacafuat and tippythetaidum provided measurements and corrections. Thanks also to [FQY55kai](https://github.com/FQY55kai/ZJOU-VICTORY).

[Dathinel](https://github.com/Dathinel) integrated and tested the 4 GB profiles with [Claude Code](https://claude.com/claude-code) and [Codex](https://openai.com/codex/). On `codex/watch-ranges-4gb`, [`c4a0f0b`](https://github.com/Dathinel/victory-4gb/commit/c4a0f0b1e337c5395af7cb91610e996f4651779e) merges readback ranges. [`aa03d6a`](https://github.com/Dathinel/victory-4gb/commit/aa03d6a6988adaa62828782ed6ba80501ea79fe4) adapts page lookup ideas from Larp's [eyyun](https://github.com/larpcity/larp/commit/56e8ad001364c9a73f36d90db61b56c558f78ed6) and [talfour](https://github.com/larpcity/larp/commit/7d96eac33d2390e20879d9e961f6e989e25ab0ab) and the optional texture queue check from [ImTaneax](https://github.com/ImTaneax/VIctory-RTX3050-4gb/commit/de30f88687931d1d4b3c9e72d96b26e5312b513e).

The v9 relay option draws on Claude Code’s local m-relay experiment. Codex implemented and tested the instrumentation, opt-in scheduling changes and dashboard for Dathinel.

The v17 decal relocation uses Larp’s [two-pass scan](https://github.com/larpcity/larp/blob/4ec3d53cbb2ec47d6d3f2355ddca75974d89bc05/crates/larp-shader/src/emit/by_hash/defrag_scan.rs). The water changes draw on [gamingwithhomie’s Darner port](https://github.com/larpcity/larp/commit/9a42871533c9a9e5968b8291e183c830f7e07cd5), [vanya890’s idle-lane checks](https://github.com/larpcity/larp/commit/5abfcb0cc0d32b9e10d3b7e0a999194d9fdddccd) and [crbns / victory-tapin](https://github.com/crbns/victory-tapin/commit/56871bcddfb6d8daba96de297109066f18c75312).

The code uses [GPL-3.0-or-later](LICENSE). The [asset policy](https://github.com/Dathinel/victory-4gb/blob/aa03d6a6988adaa62828782ed6ba80501ea79fe4/docs/asset-policy.md) excludes `crates/victory-formats/src/bcpack-tables.bin` from that license. Upstream consulted [ivall's XCL](https://github.com/ivall/xcl) (GPL-2.0-only) for behavior only. No XCL code is included.

Original READMEs with full credits and upstream links are preserved at [`main` · `ed8e707`](https://github.com/Dathinel/victory-4gb/blob/ed8e707bc8a2deb79486764cab27d293d8fa8967/README.md) and [`coolfox-4gb` · `fcf6ab3`](https://github.com/Dathinel/victory-4gb/blob/fcf6ab3074e84152277c7d8b1b8f6be21b0ba47a/README.md).
