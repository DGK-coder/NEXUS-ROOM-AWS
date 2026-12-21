"""Reglas de las pruebas. El fichero privado solo se distribuye con Lambda."""

import json
import re
import unicodedata
from pathlib import Path


HINTS = {
    "nexus": [
        "Compara la diferencia entre dos pulsos seguidos. Observa cómo cambia.",
        "Revisa cada canal de izquierda a derecha y busca dos pulsos iguales consecutivos.",
        "Busca una posición intermedia sin contar los dos extremos.",
    ],
    "junior": [
        "Lee los números de pase de dos turnos consecutivos.",
        "Filtra por el impacto antes de comparar las horas.",
        "Marca las dos reuniones en una sola línea de tiempo y busca un hueco continuo.",
        "Coteja cada cláusula con la oferta aprobada antes de escoger la copia.",
    ],
    "meridiano": [
        "Localiza la última señal de vida y la primera constancia del hallazgo.",
        "El material y el número de muescas deben coincidir en la misma ficha.",
        "Para descartar a alguien, su testigo debe cubrir los seis minutos enteros.",
        "Relaciona el alias registrado en el archivo con la declaración de su titular.",
    ],
}


def normalize(text):
    folded = unicodedata.normalize("NFD", text.casefold())
    plain = "".join(char for char in folded if not unicodedata.combining(char))
    compact = re.sub(r"\s+", "", plain.strip(" ."))
    # Un guion puede separar el prefijo de un código o dos horas completas.
    compact = re.sub(r"(?<=[a-z])[–—-](?=\d)", "", compact)
    compact = re.sub(r"(?<=\d\d:\d\d)[–—-](?=\d\d:\d\d)", "-", compact)
    return re.sub(r"(?<=\d):(?=\d)", "", compact)


def is_correct(adventure, index, answer):
    rules = ANSWERS[adventure][index]
    value = normalize(answer)
    if isinstance(rules, list):
        return any(value == normalize(expected) for expected in rules)

    # La acusación final requiere identificar a la persona y citar una evidencia.
    answer = unicodedata.normalize("NFC", answer)
    words = {normalize(word) for word in re.findall(r"\w+(?:\s*:\s*\d+)?", answer)}
    if any(normalize(word) in words for word in rules["excluded"]):
        return False
    return all(
        any(normalize(option) in words for option in group)
        for group in rules["required"]
    )


ANSWERS = json.loads(Path(__file__).with_name("answers.json").read_text(encoding="utf-8"))
for adventure, hints in HINTS.items():
    if len(ANSWERS[adventure]) != len(hints):
        raise ValueError(f"Faltan reglas para {adventure}")
