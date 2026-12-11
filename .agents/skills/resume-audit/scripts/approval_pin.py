"""Check exact approved bytes against separately retained fingerprints, not identity."""
import hashlib
import json
import re


def _unique_object(pairs):
    result = {}
    for key, value in pairs:
        if key in result:
            raise ValueError('Duplicate key')
        result[key] = value
    return result


def check_pin(source, ledger, raw_pin):
    if raw_pin is None:
        return 'approval-pin-missing'
    if not isinstance(raw_pin, bytes) or len(raw_pin) > 4096:
        return 'invalid-approval-pin'
    try:
        pin = json.loads(raw_pin.decode('utf-8'), object_pairs_hook=_unique_object)
    except (ValueError, RecursionError):
        return 'invalid-approval-pin'
    if (not isinstance(pin, dict) or set(pin) != {'schema', 'source_sha256', 'ledger_sha256'}
            or type(pin['schema']) is not int or pin['schema'] != 1
            or any(not isinstance(pin[k], str) or re.fullmatch(r'[0-9a-f]{64}', pin[k]) is None
                   for k in ('source_sha256', 'ledger_sha256'))):
        return 'invalid-approval-pin'
    if hashlib.sha256(source).hexdigest() != pin['source_sha256']:
        return 'source-pin-mismatch'
    if hashlib.sha256(ledger).hexdigest() != pin['ledger_sha256']:
        return 'ledger-pin-mismatch'
    return 'PASS'
