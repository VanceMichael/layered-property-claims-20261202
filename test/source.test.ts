import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const read = (file: string) => readFileSync(new URL('../samples/' + file, import.meta.url), 'utf8').trim();
const policies = JSON.parse(read('policies.json'));
const losses = read('loss.ndjson').split('\n').map(line => JSON.parse(line));

test('重复出现的设备对应各自可定位的时间、用途和损失凭据', () => {
  const layers = policies.layers;
  assert.equal(new Set(losses.map(row => row.lossKey)).size, losses.length);
  assert(losses.every(loss => policies.incidents.some(incident => (
    incident.areas.includes(loss.area) && incident.starts <= loss.occurredAt && loss.occurredAt < incident.ends
  ))));
  assert(layers.every(layer => Math.abs(Object.values<number>(layer.payors).reduce((a, b) => a + b, 0) - 1) < 1e-9));
});

test('实付、银行受理及旧件估价能分别定位原收款对象', () => {
  const rows = read('disbursement.csv').split('\n').slice(1).map(line => line.split(','));
  assert(rows.every(([, layer, proof]) => policies.layers.some(item => item.id === layer) && losses.some(loss => loss.proof === proof)));
  assert(new Set(rows.map(row => row[4])).size > 1);
  const recovery = JSON.parse(read('recovery.json'));
  assert(recovery.disposals.every(item => losses.some(loss => loss.proof === item.proof && loss.subject === item.asset)));
});

test('修复授权、工作交付和恢复营业使用不同证据', () => {
  const { orders, milestones, resumption } = JSON.parse(read('repair-orders.json'));
  assert(orders.every(order => order.proofs.every(proof => losses.some(row => row.proof === proof))));
  for (const event of milestones) {
    const order = orders.find(item => item.reference === event.repair);
    assert(order && event.workItems.every(item => order.workItems.includes(item)));
    assert(event.knownAt >= event.readyAt && event.certificate);
  }
  assert(resumption.every(item => losses.some(loss => loss.subject === item.asset && loss.holder === item.tenant)));
});
