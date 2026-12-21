# NEXUS ROOM · Fase 2

La tabla `NexusRoomEquipos` guarda una partida por `teamId`. El índice `RankingPorAventura` ordena las partidas terminadas por `totalSeconds`. Solo se escribe ese atributo al completar la última sala. El índice puede tardar unos instantes en reflejar un resultado nuevo.

## Configuración de la función

En AWS Academy se desplegó la función en `us-east-1` con el rol preexistente `LabRole`, 256 MB de memoria y un tiempo máximo de ejecución de 15 segundos. Los permisos indicados en la tabla describen los que necesita la aplicación. El laboratorio administra los permisos efectivos del rol compartido.

| Parámetro | Valor |
| --- | --- |
| Nombre | `NexusRoomAPI` |
| Runtime | Python 3.12 |
| Controlador | `lambda_function.lambda_handler` |
| Variable `TABLE_NAME` | `NexusRoomEquipos` |
| Acceso a datos | `dynamodb:GetItem` y `dynamodb:PutItem` sobre la tabla, `dynamodb:Query` sobre su índice |
| Registros | Escritura de logs de Lambda en CloudWatch |

El esquema para `aws dynamodb create-table --cli-input-json file://backend/dynamodb/table.json` está en [table.json](dynamodb/table.json). Ejecuta las operaciones de creación desde la raíz del proyecto con el perfil y la región del laboratorio activos.

El ZIP de la función contiene en su raíz `lambda_function.py`, `puzzles.py` y el fichero privado `answers.json`. Boto3 se obtiene del entorno de Lambda. Para ejecutar el código localmente, instala [requirements.txt](lambda/requirements.txt).

Las soluciones reales se excluyen del repositorio. Para probar una copia pública, guarda en `backend/lambda/answers.json` un diccionario con las claves `nexus`, `junior` y `meridiano`. Cada valor es una lista ordenada de pruebas. Cada prueba contiene las variantes aceptadas o grupos de términos obligatorios y exclusiones. Este ejemplo usa respuestas ficticias.

```json
{
  "nexus": [["a"], ["b"], ["d"]],
  "junior": [["uno"], ["dos"], ["tres"], ["cuatro"]],
  "meridiano": [["uno"], ["dos"], ["tres"], {"required": [["persona"], ["dato", "registro"]], "excluded": ["otra"]}]
}
```

## Invocaciones directas de prueba

Lambda procesa eventos en formato HTTP API 2.0. El primer evento crea una partida y devuelve su identificador.

```json
{
  "routeKey": "POST /equipos",
  "body": "{\"name\":\"Equipo de prueba\",\"adventureId\":\"junior\"}"
}
```

| `routeKey` | Datos del evento |
| --- | --- |
| `POST /equipos` | `body` con `name` y `adventureId`. El valor predeterminado es `nexus`. |
| `GET /equipos/{teamId}` | `pathParameters.teamId` para recuperar el progreso. |
| `POST /equipos/{teamId}/pistas` | `pathParameters.teamId` y `body` con `puzzleId`, por ejemplo `"01"`. |
| `POST /equipos/{teamId}/respuestas` | Los mismos datos de la pista y el campo `answer` en el cuerpo. |
| `GET /ranking` | `queryStringParameters.adventureId` para seleccionar la aventura. |

Cada petición de escritura comprueba la revisión guardada. Si dos peticiones solicitan la misma pista a la vez, solo una añade la penalización. La partida finalizada queda cerrada. Los tiempos se expresan en segundos y las fechas en segundos Unix.

## Verificación en AWS Academy

Mediante invocaciones directas de Lambda se completaron las once pruebas de las tres aventuras. Se contrastaron los tiempos y el progreso con lecturas de DynamoDB. Dos peticiones simultáneas de la misma pista sumaron 60 segundos en total por partida. También se verificaron el rechazo de respuestas incorrectas, el bloqueo de pruebas fuera de orden y la protección de las partidas terminadas.

Los equipos temporales aparecieron en sus clasificaciones y se eliminaron al finalizar. Se comprobó su retirada de la tabla y del índice.
