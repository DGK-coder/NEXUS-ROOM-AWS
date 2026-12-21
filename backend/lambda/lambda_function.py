"""NEXUS ROOM · Lambda para eventos de HTTP API en formato 2.0."""

import base64
import binascii
import json
import logging
import os
import time
import uuid

import boto3
from boto3.dynamodb.conditions import Attr, Key
from botocore.exceptions import BotoCoreError, ClientError

from puzzles import HINTS, is_correct


TABLE = boto3.resource("dynamodb").Table(os.environ["TABLE_NAME"])
LOGGER = logging.getLogger(__name__)


class GameError(Exception):
    def __init__(self, status, message):
        super().__init__(message)
        self.status = status


def response(status, data):
    return {
        "statusCode": status,
        "headers": {"content-type": "application/json; charset=utf-8"},
        "body": json.dumps(data, ensure_ascii=False, default=int),
    }


def body(event):
    raw = event.get("body")
    if not isinstance(raw, str) or len(raw) > 8192:
        raise GameError(400, "Se requiere un cuerpo JSON válido.")
    try:
        if event.get("isBase64Encoded"):
            raw = base64.b64decode(raw, validate=True).decode("utf-8")
        data = json.loads(raw)
    except (ValueError, binascii.Error, RecursionError):
        raise GameError(400, "El cuerpo JSON no es válido.") from None
    if not isinstance(data, dict):
        raise GameError(400, "Se esperaba un objeto JSON.")
    return data


def field(data, key, limit):
    value = data.get(key)
    if not isinstance(value, str) or not 1 <= len(value.strip()) <= limit:
        raise GameError(400, f"Campo inválido: {key}.")
    value = value.strip()
    if not value.isprintable():
        raise GameError(400, f"Campo inválido: {key}.")
    return value


def adventure_id(data):
    adventure = data.get("adventureId", "nexus")
    if not isinstance(adventure, str) or adventure not in HINTS:
        raise GameError(400, "Aventura desconocida.")
    return adventure


def create_team(data):
    team = {
        "teamId": str(uuid.uuid4()),
        "adventureId": adventure_id(data),
        "name": field(data, "name", 32),
        "startedAt": int(time.time()),
        "solvedPuzzles": [],
        "hintedPuzzles": [],
        "penaltySeconds": 0,
        "completed": False,
        "completedAt": None,
        "revision": 0,
    }
    TABLE.put_item(Item=team, ConditionExpression=Attr("teamId").not_exists())
    return public_state(team)


def load_team(team_id):
    team = TABLE.get_item(Key={"teamId": team_id}, ConsistentRead=True).get("Item")
    if not team:
        raise GameError(404, "Equipo desconocido.")
    return team


def public_state(team):
    state = {key: value for key, value in team.items() if key != "revision"}
    state["serverTime"] = int(time.time())
    if not team["completed"]:
        state["currentPuzzleId"] = f'{len(team["solvedPuzzles"]) + 1:02d}'
    return state


def solve(team, puzzle_id):
    team["solvedPuzzles"].append(puzzle_id)
    if len(team["solvedPuzzles"]) == len(HINTS[team["adventureId"]]):
        team["completed"] = True
        team["completedAt"] = max(int(time.time()), team["startedAt"])
        elapsed = team["completedAt"] - team["startedAt"]
        # Solo los equipos que terminan tienen la clave de ordenación del índice.
        team["totalSeconds"] = elapsed + team["penaltySeconds"]
    return {"correct": True, **public_state(team)}


def play(team_id, data, requesting_hint):
    puzzle_id = field(data, "puzzleId", 2)
    if not requesting_hint:
        answer = field(data, "answer", 120)

    # La revisión evita que una pista simultánea se pierda o se cobre dos veces.
    for _ in range(3):
        team = load_team(team_id)
        if team["completed"]:
            raise GameError(409, "La partida ya terminó.")
        index = len(team["solvedPuzzles"])
        if puzzle_id != f"{index + 1:02d}":
            raise GameError(409, "La prueba no corresponde al progreso actual.")

        adventure = team["adventureId"]
        if requesting_hint:
            result = {
                "hint": HINTS[adventure][index],
                "penaltySeconds": team["penaltySeconds"],
                "newPenalty": False,
            }
            if puzzle_id in team["hintedPuzzles"]:
                return result
            team["hintedPuzzles"].append(puzzle_id)
            team["penaltySeconds"] += 60
            result.update(newPenalty=True, penaltySeconds=team["penaltySeconds"])
        else:
            if not is_correct(adventure, index, answer):
                return {"correct": False}
            result = solve(team, puzzle_id)

        revision = team["revision"]
        team["revision"] += 1
        try:
            TABLE.put_item(Item=team, ConditionExpression=Attr("revision").eq(revision))
            return result
        except TABLE.meta.client.exceptions.ConditionalCheckFailedException:
            continue
    raise GameError(409, "La partida ha cambiado. Consulta el progreso e inténtalo de nuevo.")


def ranking(params):
    rows = TABLE.query(
        IndexName="RankingPorAventura",
        KeyConditionExpression=Key("adventureId").eq(adventure_id(params)),
        ScanIndexForward=True,
        Limit=10,
    )["Items"]
    fields = ("name", "totalSeconds", "penaltySeconds")
    return {"ranking": [{field: row[field] for field in fields} for row in rows]}


def dispatch(event):
    route = event.get("routeKey")
    if route == "POST /equipos":
        return response(201, create_team(body(event)))
    if route == "GET /ranking":
        return response(200, ranking(event.get("queryStringParameters") or {}))
    if route not in (
        "GET /equipos/{teamId}",
        "POST /equipos/{teamId}/respuestas",
        "POST /equipos/{teamId}/pistas",
    ):
        raise GameError(404, "Ruta desconocida.")
    team_id = field(event.get("pathParameters") or {}, "teamId", 64)
    if route == "GET /equipos/{teamId}":
        return response(200, public_state(load_team(team_id)))
    return response(200, play(team_id, body(event), route.endswith("/pistas")))


def lambda_handler(event, context):
    try:
        return dispatch(event)
    except GameError as error:
        return response(error.status, {"error": str(error)})
    except (ClientError, BotoCoreError) as error:
        LOGGER.error("Fallo al acceder a DynamoDB: %s", type(error).__name__)
        return response(503, {"error": "No se pudo acceder a las partidas."})
