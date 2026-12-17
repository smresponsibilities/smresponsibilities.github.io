import assert from 'node:assert/strict';
export function assertSocialJpeg(bytes, name) {
  assert.ok(bytes.length > 10000 && bytes.length < 250000, name + ' must be 10,000–249,999 bytes');
  assert.equal(bytes.readUInt16BE(0), 0xffd8, name + ' must be JPEG');
  for (let p = 2; p < bytes.length - 9;) {
    assert.equal(bytes[p], 0xff);
    const tag = bytes[p + 1];
    if ([0xc0, 0xc1, 0xc2].includes(tag)) {
      assert.deepEqual([bytes.readUInt16BE(p + 7), bytes.readUInt16BE(p + 5)], [1200,630], name + ' dimensions');
      return;
    }
    const size = bytes.readUInt16BE(p + 2);
    assert.ok(size >= 2);
    p += size + 2;
  }
  assert.fail(name + ' has no JPEG frame');
}
