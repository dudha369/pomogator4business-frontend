"""Приватный режим: архив запечатывается публичным ключом пользователя. Без aiogram."""

import base64
import json

from nacl.public import PublicKey, SealedBox

from app.features.admin import gate
from app.features.vault.models import UserKey

# остаётся серверу: без этих ссылок не скачать медиа (под обычным шифрованием)
REF_KEYS = ("kind", "file_id", "file_unique_id", "file_size", "media_mime", "bot_id")


def public_key(value: str) -> PublicKey:
    """ValueError, если это не 32 байта в base64."""
    raw = base64.b64decode(value, validate=True)
    if len(raw) != PublicKey.SIZE:
        raise ValueError("public key must be 32 bytes")
    return PublicKey(raw)


def _refs(snapshot):
    if not isinstance(snapshot, dict):
        return None
    return {key: snapshot[key] for key in REF_KEYS if key in snapshot}


async def seal(owner_id: int | None, content: dict) -> tuple[dict, dict]:
    """(что писать в колонки содержимого, дополнительные колонки). Режим выключен —
    содержимое без изменений."""
    key = await UserKey.filter(owner_id=owner_id, enabled=True).first()
    if key is None or await gate.feature_block("private_mode", owner_id):
        return content, {}
    box = SealedBox(public_key(key.public_key))
    media = content.get("media_data")
    secret = {k: v for k, v in content.items() if k != "media_data" and v is not None}
    stored = dict.fromkeys(content)
    stored["old_snapshot"] = _refs(content.get("old_snapshot"))
    stored["new_snapshot"] = _refs(content.get("new_snapshot"))
    stored["media_data"] = None if media is None else box.encrypt(bytes(media))
    sealed = box.encrypt(json.dumps(secret, ensure_ascii=False).encode())
    return stored, {"sealed": sealed, "seal_key_id": key.key_id}
