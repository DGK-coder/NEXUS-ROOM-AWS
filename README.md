# NEXUS ROOM

**[Jugar a NEXUS ROOM en Amazon S3](https://nexus-room-qg7iqayvm0.s3.us-east-1.amazonaws.com/index.html)**

Usa siempre el mismo enlace y navegador para retomar la partida. El frontend se sirve desde S3 y la disponibilidad de la API depende del laboratorio de AWS Academy.

Tres escape rooms por equipos. Elige un recorrido desde la portada.

| Aventura              | Recorrido                                                                                                                                                              |
| --------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **La instalación**    | Tres salas para descifrar las señales de acceso, activar el núcleo y escapar.                                                                                          |
| **El último junior**  | Cuatro salas de oficina para conservar tu puesto frente a la IA y salir con el contrato firmado.                                                                       |
| **El caso Meridiano** | Cuatro pasos para investigar el asesinato de la directora de un teatro: reconstruir la cronología, rastrear una llave, contrastar coartadas e identificar al culpable. |

## Ejecución local con la API de AWS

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

## Fase 5 · Pruebas funcionales

| Aventura | Ancho en Edge | Resultado tras las correcciones |
| --- | ---: | --- |
| La instalación | 1440 px | 3 de 3 salas completadas |
| El último junior | 320 px | 4 de 4 salas completadas |
| El caso Meridiano | 768 px | 4 de 4 salas completadas |

En cada recorrido se interrumpió la conexión durante el envío de una respuesta y durante la recuperación de la partida. Se comprobó que el equipo podía reintentar, volver desde la portada, recuperar una pista y terminar con una única penalización de 60 segundos.

Las pruebas HTTPS adicionales verificaron la petición simultánea de pistas, el rechazo de saltos de sala y el bloqueo de partidas terminadas. Se contrastaron los resultados con DynamoDB y se retiraron los datos de prueba. El límite de diez puestos se comprobó localmente con DynamoDB simulado.

Lambda distingue los guiones de códigos e intervalos de los signos de resta. El navegador valida las referencias de sesión guardadas y calcula el tiempo visible a partir de la hora del servidor. Lambda fija el resultado oficial.

## Fase 6 · Publicación en S3

El bucket `nexus-room-qg7iqayvm0` en `us-east-1` sirve [el sitio estático](http://nexus-room-qg7iqayvm0.s3-website-us-east-1.amazonaws.com/) con `index.html` como documento inicial. El enlace principal utiliza la dirección HTTPS del objeto de entrada. La política concede lectura pública únicamente a los 37 archivos HTML, CSS, JavaScript y JPEG publicados. Al añadir archivos hay que actualizar la lista de objetos permitidos.

En Edge se completaron las once pruebas desde cada una de las dos direcciones públicas de S3. Se verificaron las imágenes, el rechazo de respuestas incorrectas, la recuperación tras recargar, las pistas, el tiempo final y la clasificación de las tres aventuras.
