# NEON DRIVE — Neon Horizon (v3.0)

Videojuego web de conducción cyberpunk. HTML, JavaScript y WebGL; modo 2D de compatibilidad. Sin instalación ni dependencias externas.

## Jugar

URL prevista: https://baztp.github.io/NEON-DRIVE/ (requiere GitHub Pages activo). También puedes abrir `index.html` directamente.

## Modos

- Exploración libre: 50 créditos cada 500 metros recorridos.
- Contrarreloj: ocho checkpoints, récord local y recompensas.
- Street Rivals: tres oponentes autónomos con rutas de checkpoints, ranking y recompensas de 180–700 créditos según posición.
- Interdistrital: nueve checkpoints en el mapa ampliado, 600 créditos por completar.
- Persecución: dos patrullas autónomas, tres niveles de alerta; mantén distancia durante 12 segundos para escapar y conseguir 500 créditos.

## Garaje

Empieza con 250 créditos y VOLT GT. PHANTOM R cuesta 600 y APEX X 1400. Motor y nitro tienen tres niveles de mejora por modelo. Pintura, neón y llantas personalizables. El progreso se almacena localmente en el navegador, no en una cuenta online.

## Conducción, daños y contratos

- Inercia lateral, pérdida de agarre con lluvia y multiplicador de derrape.
- Daños por impacto y reducción de velocidad máxima. Cinco talleres verdes: detente cerca y pulsa E o el botón de reparación. Coste: 1,5 créditos por punto de integridad perdido, redondeado hacia arriba.
- Siete contratos de una sola recompensa y niveles de reputación persistentes.

## Ciudad y gráficos

64 manzanas, cinco distritos, tráfico, estructuras cubiertas transitables, lluvia, tres cámaras 3D, noche/amanecer, iluminación proyectada de faros, sombras de contacto aproximadas y selector de calidad, materiales procedurales de asfalto y fachadas, quioscos iluminados y partículas de derrape/nitro/daño. Los efectos no son reflejos físicos ni sombras dinámicas de motor AAA.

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

## Publicación y pruebas

Settings → Pages → Deploy from a branch → main → / (root) → Save. Archivo `.nojekyll` incluido.

Se comprobó la sintaxis JavaScript y se simularon las API Canvas/WebGL para comprobar aceleración, compras, guardado, checkpoints, finalización de carreras, inercia lateral, daños, reparación, captura/escape y recompensas únicas de contratos. Las pruebas de eventos usaron estados controlados, no partidas completas conducidas manualmente. La compilación real de shaders, visualización y rendimiento requieren pruebas en navegadores/dispositivos compatibles.
