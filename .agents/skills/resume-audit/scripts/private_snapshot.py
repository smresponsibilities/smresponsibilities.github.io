"""Bound exact private delivery input bytes; not a filesystem sandbox."""
import os
import stat

MAX_SNAPSHOT_BYTES = 1_000_000


def snapshot(path):
    flags = os.O_RDONLY | getattr(os, 'O_NONBLOCK', 0) | getattr(os, 'O_BINARY', 0)
    fd = os.open(path, flags)
    try:
        info = os.fstat(fd)
        if not stat.S_ISREG(info.st_mode):
            raise ValueError('Invalid input file')
        if info.st_size > MAX_SNAPSHOT_BYTES:
            raise ValueError('Input too large')
        chunks = bytearray()
        while True:
            chunk = os.read(fd, min(65_536, MAX_SNAPSHOT_BYTES + 1 - len(chunks)))
            if not chunk:
                return bytes(chunks)
            chunks.extend(chunk)
            if len(chunks) > MAX_SNAPSHOT_BYTES:
                raise ValueError('Input too large')
    finally:
        os.close(fd)
