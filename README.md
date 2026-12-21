# NEXUS ROOM

Escape room por equipos en una instalación de tres salas. Cada equipo debe resolver las pruebas en orden y llegar a la salida en el menor tiempo posible.

## Fase 1 · Interfaz de demostración

El frontend utiliza HTML, CSS y JavaScript sin dependencias de ejecución. La sesión de ejemplo se conserva en el navegador. El ranking y los resultados de esta fase son de demostración.

### Abrir el proyecto

Abre `frontend/index.html` en un navegador moderno o sirve la carpeta desde la raíz del repositorio:

```sh
python -m http.server 8000 --directory frontend
```

Visita <http://localhost:8000>. La interfaz está en español y no requiere credenciales ni recursos de AWS.

## Recorrer la demo

1. Desde **Iniciar partida**, registra un equipo para arrancar el cronómetro.
2. En cada sala, inspecciona el registro e introduce una respuesta. El selector **Resultado simulado** permite probar tanto el rechazo como la aceptación. Ninguna solución se distribuye con el frontend.
3. Solicita una pista para ver el texto de ayuda y los 60 segundos de penalización de ejemplo. Volver a consultarla mantiene la misma penalización.
4. Recarga la página o vuelve al inicio para comprobar la recuperación de la sesión. Al aceptar la tercera prueba aparece el desglose de tiempos y se cierra la partida.
5. Consulta el **Ranking** para ver los diez mejores resultados del navegador, incluidos los equipos de muestra. Puedes iniciar otra partida con un identificador nuevo.

## Archivos de esta fase

| Archivo                   | Responsabilidad                                                    |
| ------------------------- | ------------------------------------------------------------------ |
| `frontend/index.html`     | Estructura de la página, cabecera, navegación y pie.               |
| `frontend/css/styles.css` | Identidad visual, diseño responsive, foco y transiciones.          |
| `frontend/js/app.js`      | Navegación, portada, protocolo y ranking.                          |
| `frontend/js/game.js`     | Registro de equipo, interacción con las salas, pistas y victoria.  |
| `frontend/js/api.js`      | Catálogo de pruebas, ranking ficticio y adaptador de sesión local. |
| `frontend/js/timer.js`    | Presentación del tiempo en minutos y segundos.                     |

Los tiempos y penalizaciones de esta fase sirven para probar la interfaz. En fases posteriores, Lambda validará las respuestas y calculará los resultados oficiales, API Gateway expondrá las rutas y DynamoDB conservará las partidas. La interfaz se podrá alojar en S3.
