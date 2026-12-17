# NEON DRIVE — Neon Noir (v4.3)

Videojuego web de conducción cyberpunk. HTML, JavaScript y WebGL; modo 2D de compatibilidad. Sin instalación ni dependencias externas.

## Jugar

URL prevista: https://baztp.github.io/NEON-DRIVE/ (requiere GitHub Pages activo). También puedes abrir `index.html` directamente.

## Modos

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
- Daños por impacto y reducción de velocidad máxima. Cinco talleres verdes: detente cerca y pulsa E o el botón de reparación. Coste: 1,5 créditos por punto de integridad perdido, redondeado hacia arriba.
- Nueve contratos de una sola recompensa y niveles de reputación persistentes.

## Ciudad y gráficos

64 manzanas, cinco distritos, tráfico, estructuras cubiertas transitables, lluvia, tres cámaras 3D, noche/amanecer, iluminación proyectada de faros, sombras de contacto aproximadas y selector de calidad, materiales procedurales de asfalto y fachadas, quioscos iluminados y partículas de derrape/nitro/daño. Desde 4.1, los reflejos del pavimento se calculan mediante un renderizado planar adicional de la escena 3D; no equivalen a ray tracing ni a reflejos físicos completos de un motor AAA.

| Tecla | Acción |
| --- | --- |
| W / ↑ | Acelerar |
| S / ↓ | Frenar y retroceder |
| A / D o flechas | Girar |
| Shift | Nitro |
| Espacio | Freno de mano |
| C | Cambiar cámara 3D |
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

## Publicación y pruebas

Settings → Pages → Deploy from a branch → main → / (root) → Save. Archivo `.nojekyll` incluido.

Se comprobó la sintaxis JavaScript y se simularon las API Canvas/WebGL para comprobar aceleración, compras, guardado, checkpoints, finalización de carreras, inercia lateral, daños, reparación, captura/escape y recompensas únicas de contratos. Las pruebas de eventos usaron estados controlados, no partidas completas conducidas manualmente. En 4.0 también se probaron con APIs simuladas la migración del garaje, compras y mejoras de los nuevos vehículos, el sprint, el desafío de derrape, el modo cinematográfico y la calidad automática. En 4.3 se comprobaron con API simuladas los pases de reflejos y posprocesamiento, los cambios de lluvia y cine, y cuatro modos de carrera. Los shaders nuevos de escena (con y sin normales derivadas) y bloom se compilaron y enlazaron en OpenGL ES con Mesa llvmpipe. Chromium de pruebas no habilitó WebGL; todavía se requiere comprobar el renderizado integral, audio y rendimiento en navegadores y dispositivos reales.
