import { test } from 'node:test';
import assert from 'node:assert/strict';
import { assertNoDuplicateJsonKeys, parseDepinJson } from '../src/json.js';
test('rejects duplicate keys including equal values and escaped names', () => {
  for (const text of ['{"a":1,"a":1}', '{"a":1,"a":2}', '{"a":1,"\\u0061":1}', '{"x":[{"a":1,"a":1}]}'])
    assert.throws(() => assertNoDuplicateJsonKeys(text), SyntaxError);
  for (const text of ['{"a":1,"b":{"a":1}}', '[{"a":1},{"a":1}]', '{"a":"\\\"{}[]:,,","b":2}'])
    assert.doesNotThrow(() => assertNoDuplicateJsonKeys(text));
  assert.throws(() => assertNoDuplicateJsonKeys('['.repeat(129) + '0' + ']'.repeat(129)), /nesting/);
});

test('authenticated response cursors preserve every integer bit', () => {
  const result = parseDepinJson('{"cursor":18446744073709551615,"count":2,"ratio":0.5}');
  assert.deepEqual(result, { cursor: 18446744073709551615n, count: 2, ratio: 0.5 });
  assert.throws(() => parseDepinJson('{"cursor":1,"cursor":1}'), /Duplicate JSON key/);
});
