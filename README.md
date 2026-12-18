# Astra · NEON DRIVE y Konoha

[Elegir juego](https://baztp.github.io/NEON-DRIVE/) · [Conducir en NEON DRIVE](https://baztp.github.io/NEON-DRIVE/aurora.html) · [Explorar Konoha](https://baztp.github.io/NEON-DRIVE/Ciudad%20de%20Naruto.html) · [Vídeos y descargas](https://github.com/BAZTP/NEON-DRIVE/releases)

Astra reúne dos experiencias 3D independientes en HTML, JavaScript y WebGL. Abre la portada para elegir un juego o usa los enlaces directos. Ambos ofrecen controles táctiles y guardan el progreso en el navegador si permite el almacenamiento local.

## Ejecución local

Desde la raíz del repositorio, ejecuta `python3 -m http.server 3000` y abre [localhost:3000](http://localhost:3000/) en un navegador con WebGL. La portada está en `index.html`.

- **NEON DRIVE** usa `aurora.html`, los archivos JS, CSS y WebP de la raíz y las texturas de `assets/`. Para jugar sin servidor, ejecuta `python3 package_game.py` y abre `NEON-DRIVE.html`.
- **Konoha** incluye todo en `Ciudad de Naruto.html`. Para regenerarlo después de editar los archivos de `aldea/`, ejecuta `python3 aldea/build.py`.

## Konoha

Sobrevuela la aldea o recorre sus diez destinos a pie. Hay 25 vecinos con quienes conversar, cinco interiores y cinco recuerdos que puedes coleccionar. Prueba a pedirle a Noa que te guíe hasta Ichiraku.

| Control | Acción |
| --- | --- |
| WASD o flechas | Moverte, con Mayús para correr |
| Arrastrar o Q / E | Mirar alrededor |
| V | Alternar entre vuelo y paseo |
| M | Abrir el mapa, pedir una ruta o viajar |
| T | Hablar con un vecino cercano |
| F | Entrar en un edificio o recoger un recuerdo |
| Esc | Cerrar una conversación o salir del edificio |
| L | Alternar entre día y atardecer |

En móvil, usa la palanca izquierda y desliza con la otra mano para mirar.

## NEON DRIVE

Conduce de noche por la ciudad, personaliza tu coche en el garaje o compite en el Circuito Aurora. El juego incluye un modo 2D de compatibilidad.

## Bahía Aurora y GPS

Desde **Mundo abierto**, pulsa **M** o toca el minimapa. El mapa detiene la conducción y el reloj. Elige **Bahía Aurora**, **Taller cercano** o un cruce de calles y pulsa **Volver** para seguir la línea amarilla. El GPS recalcula si te desvías. **Borrar ruta** cancela el destino. Durante una carrera, el mapa conserva los puntos de control del evento.

Al norte de Skyline, tres puentes iluminados conectan ocho manzanas nuevas con la ciudad. La ampliación suma 2.294 metros de calles y puentes. La red de 99 cruces tiene 12,95 km de vías en total. En la bahía encontrarás una noria, hoteles, grúas y un taller.

## Modos

- **Eventos → Circuito Aurora** recorre los tres puentes en 1.626 metros con nueve puntos de control. El premio base es de 750 CR por finalización. El contrato de la primera llegada a meta añade 300 CR y 150 RP.
- Exploración libre: 50 créditos cada 500 metros recorridos.
- Contrarreloj: ocho checkpoints, récord local y recompensas.
- Street Rivals: tres oponentes autónomos con rutas de checkpoints, ranking y recompensas de 180–700 créditos según posición.
- Interdistrital: nueve checkpoints en el mapa ampliado, 600 créditos por completar.
- Persecución: dos patrullas autónomas, tres niveles de alerta; mantén distancia durante 12 segundos para escapar y conseguir 500 créditos.
- Sprint nocturno: cinco checkpoints, 400 créditos al terminar (más bonificación de derrape).
- Desafío de derrape: consigue 900 puntos en 60 segundos para ganar 450 créditos.

## Garaje

Empieza con 250 créditos y VOLT GT. PHANTOM R cuesta 600, APEX X 1400, RAVEN SX 2200 y ZENITH R 3200. Motor y nitro tienen tres niveles de mejora por modelo. Pintura, neón y llantas personalizables. El progreso se almacena localmente en el navegador, no en una cuenta online.

## Conducción, daños y contratos

- Inercia lateral, pérdida de agarre con lluvia y multiplicador de derrape.
- Daños por impacto y reducción de velocidad máxima. Hay seis talleres verdes. Para reparar, detente cerca y pulsa E o el botón de reparación. Coste: 1,5 créditos por punto de integridad perdido, redondeado hacia arriba.
- Diez contratos de una sola recompensa y niveles de reputación persistentes.

## Ciudad y gráficos

El garaje utiliza imágenes de presentación. Al conducir, WebGL dibuja una carrocería paramétrica con piezas y proporciones según el modelo, ruedas animadas, pintura, cristales, luces de freno y escapes. El acabado de la pintura aproxima los reflejos de la ciudad con texturas de entorno. Los reflejos de la carretera mojada se calculan con una segunda vista de la escena.

Las 72 manzanas tienen escaparates, torres, pasos elevados, semáforos y letreros. Los cuatro atlas de texturas y las cinco imágenes del garaje se generaron para el juego. Las texturas se cargan desde el propio proyecto. El juego no requiere recursos de terceros en tiempo de ejecución.

Para ver todos los efectos, abre el botón de ajustes junto a pausa y selecciona **Calidad alta**, **Lluvia ON**, **Noche** y **Cine ON**. El modo automático puede reducir la resolución de los reflejos y desactivar el resplandor y el desenfoque periférico si cae la velocidad de renderizado. En calidad baja se omite el pase de reflejos.

| Tecla | Acción |
| --- | --- |
| W / ↑ | Acelerar |
| S / ↓ | Frenar y retroceder |
| A / D o flechas | Girar |
| Shift | Nitro |
| Espacio | Freno de mano |
| C | Alternar vista de persecución, elevada, baja y trasera en diagonal |
| M | Abrir o cerrar el mapa y el GPS |
| H | Ocultar o mostrar la interfaz de conducción |
| E | Reparar en un taller |
| R | Reiniciar |
| Esc | Pausa |

Controles táctiles incluidos; se recomienda orientación horizontal.

## Edición 4.0

- Ruedas animadas, detalles de carrocería y luces de frenado.
- Paneles publicitarios animados, mobiliario y accesorios urbanos.
- Audio procedural: motor, vibración, ruido de carretera y lluvia, sirenas. Actívalo con el botón SONIDO.
- Calidad automática (reduce la resolución y la distancia de renderizado de tráfico si el rendimiento cae), alta y baja.
- Interfaz renovada, corrección de color cinematográfica, viñeta y campo de visión dependiente de la velocidad. El botón CINE permite desactivar el efecto.
- Conservación del garaje y del progreso de las versiones anteriores mediante migración del guardado local.

## Edición Neon Noir (4.1–4.3)

- Reflejos planares en asfalto mojado de edificios, luces y vehículos, con variaciones procedurales de superficie.
- Iluminación direccional basada en normales de superficie, pintura con reflejos especulares aproximados y cámara baja de persecución.
- Fachadas y escaparates más detallados, letreros geométricos de neón y semáforos.
- Velocímetro dinámico y minimapa circular, HUD más discreto.
- Resplandor de pantalla (bloom) calculado mediante posprocesamiento; calidad alta y lluvia activan los reflejos, calidad alta y modo CINE activan el bloom. Los efectos costosos se omiten en calidad baja.
- Conservación de los modos de juego y el progreso local.

## Historial

- 1.0: juego base.
- 1.1: Midnight Rain.
- 1.2: Neon Reflections.
- 1.3: Underground Garage.
- 1.4: Street Rivals.
- 1.5: Expanded City.
- 2.0: Neon Afterdark.
- 2.1: Drift Dynamics.
- 2.2: Night Pursuit.
- 2.3: Damage Control.
- 2.4: Night Contracts.
- 3.0: Neon Horizon.
- 3.1: Velocity Works.
- 3.2: Digital District.
- 3.3: Midnight Audio.
- 3.4: Street Legends.
- 3.5: Mobile Boost.
- 4.0: Night City Ultimate.
- 4.1: Neon Noir — reflejos planares, cámara e iluminación.
- 4.2: Neon Noir — ciudad e interfaz renovadas.
- 4.3: Neon Noir — bloom y optimización gráfica.

## Validaciones

Ejecuta estas comprobaciones desde la carpeta del proyecto.

- `node --test tests/world.test.js` requiere Node.js 18 o superior. Comprueba las rutas de carrera, las conexiones entre los 99 cruces, los límites del agua, los seis talleres y la recuperación de datos del garaje.
- `python3 tests/drive.py` requiere Playwright para Python y Chromium en el PATH. El piloto automático usa la física del juego con el modo 2D. Completa el circuito dos veces y comprueba las recompensas, la recarga del progreso, los controles táctiles, los datos dañados y el inicio de los ocho modos.
- `python3 tests/webgl.py` usa los mismos requisitos para comprobar en Chromium el renderizado WebGL por software y la apertura del mapa. La prueba carga la versión web desde los archivos locales.
- `node aldea/paths.cjs` simula 100 rutas en Konoha y comprueba los cinco interiores, las colisiones y la colección de recuerdos.
- `python3 tests/portal.py` usa Playwright y Chromium para entrar en ambos juegos desde la portada y comprobar el mapa y las conversaciones de Konoha en escritorio y con emulación táctil.

## Publicación y pruebas

Settings → Pages → Deploy from a branch → main → / (root) → Save. Archivo `.nojekyll` incluido.

Se comprobó la sintaxis JavaScript y se simularon las API Canvas/WebGL para comprobar aceleración, compras, guardado, checkpoints, finalización de carreras, inercia lateral, daños, reparación, captura/escape y recompensas únicas de contratos. Las pruebas de eventos usaron estados controlados, no partidas completas conducidas manualmente. En 4.0 también se probaron con APIs simuladas la migración del garaje, compras y mejoras de los nuevos vehículos, el sprint, el desafío de derrape, el modo cinematográfico y la calidad automática. En 4.3 se comprobaron con API simuladas los pases de reflejos y posprocesamiento, los cambios de lluvia y cine, y cuatro modos de carrera. Los shaders nuevos de escena (con y sin normales derivadas) y bloom se compilaron y enlazaron en OpenGL ES con Mesa llvmpipe. En la edición Night City se probó la conducción en Chromium con WebGL por software (SwiftShader). El rendimiento en GPU física y móviles reales queda por medir.
