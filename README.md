# NEXUS ROOM

Tres escape rooms por equipos. Elige un recorrido desde la portada.

| Aventura              | Recorrido                                                                                                                                                              |
| --------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **La instalación**    | Tres salas para descifrar las señales de acceso, activar el núcleo y escapar.                                                                                          |
| **El último junior**  | Cuatro salas de oficina para conservar tu puesto frente a la IA y salir con el contrato firmado.                                                                       |
| **El caso Meridiano** | Cuatro pasos para investigar el asesinato de la directora de un teatro: reconstruir la cronología, rastrear una llave, contrastar coartadas e identificar al culpable. |

## Jugar con la API de AWS

Desde la raíz del repositorio inicia un servidor que publique únicamente el frontend.

```sh
python -m http.server 8000 --bind 127.0.0.1 --directory frontend
```

Abre [NEXUS ROOM](http://127.0.0.1:8000/) y elige una aventura. La conexión requiere acceso a Internet y la API de AWS Academy operativa. El navegador usa el origen HTTP local autorizado por CORS.

## Partidas y clasificación

Elige un nombre de equipo para iniciar el cronómetro. Cada pista añade 60 segundos una sola vez. Puedes volver a consultar la pista tras recargar la página. El tiempo sigue corriendo mientras estés fuera de la partida.

El navegador guarda una referencia por aventura. Usa el mismo navegador y la misma dirección para continuar. La API recupera el progreso de DynamoDB, comprueba cada respuesta y devuelve el tiempo final. El ranking muestra los diez mejores resultados por aventura.

## Estructura

- `frontend/index.html` y `frontend/css/styles.css` definen la interfaz.
- `frontend/js/adventures.js` contiene las historias y los enunciados.
- `frontend/js/api.js` gestiona las peticiones HTTP y las referencias de sesión.
- `frontend/js/app.js`, `game.js` y `timer.js` gestionan las pantallas, la interacción y el cronómetro.
- [Backend](backend/README.md) describe la configuración de API Gateway, Lambda y DynamoDB.

## Verificación de la fase 4

Se completaron las once pruebas en Edge desde el frontend servido por HTTP. Se comprobaron respuestas incorrectas, pistas repetidas, recuperación tras recarga, tiempos de victoria y resultados del ranking contra los registros de DynamoDB. Los equipos temporales se retiraron al terminar.
