import json

from nacl.public import PrivateKey, SealedBox

from app.features.archive import queries
from app.features.archive.models import ArchiveLog
from app.features.vault.models import UserKey
from tests.conftest import OWNER_ID

CONN = "private-conn"


async def _enable(monkeypatch):
    async def owner(_):
        return OWNER_ID

    monkeypatch.setattr(queries.vault, "owner_of", owner)
    key = PrivateKey.generate()
    await UserKey.create(
        owner_id=OWNER_ID,
        key_id=1,
        public_key=__import__("base64").b64encode(bytes(key.public_key)).decode(),
        wrapped_private="x",
        wrapped_recovery="x",
        created_at=0,
    )
    return SealedBox(key)


async def test_archive_is_sealed_for_the_user_only(database, monkeypatch):
    box = await _enable(monkeypatch)
    snapshot = {"text": "secret", "file_id": "F", "media_name": "a.pdf"}
    log_id = await queries.log_archive_event(
        CONN, 1, 2, "edited", "secret", "new secret", 0,
        media_type="document", media_data=b"bytes", old_snapshot=snapshot,
    )  # fmt: skip
    row = await ArchiveLog.get(log_id=log_id)
    assert row.old_text is None and row.new_text is None
    assert row.media_size == 5 and row.seal_key_id == 1
    secret = json.loads(box.decrypt(bytes(row.sealed)))
    assert secret["old_text"] == "secret" and secret["old_snapshot"] == snapshot

    assert (await queries.get_log_media(CONN, log_id))["media_data"] is None
    raw = await queries.get_log_media(CONN, log_id, sealed=True)
    assert box.decrypt(bytes(raw["media_data"])) == b"bytes"
    assert raw["old_snapshot"] == {"file_id": "F"}  # только ссылка на файл
    assert await queries.get_edit_history(CONN, 1, 2) == []


async def test_disabled_mode_writes_as_before(database, monkeypatch):
    await _enable(monkeypatch)
    await UserKey.filter(owner_id=OWNER_ID).update(enabled=False)
    await queries.log_archive_event(CONN, 1, 2, "edited", "a", "b", 0)
    [entry] = await queries.get_edit_history(CONN, 1, 2)
    assert entry["new_text"] == "b"
    assert await ArchiveLog.filter(sealed__isnull=False).count() == 0
