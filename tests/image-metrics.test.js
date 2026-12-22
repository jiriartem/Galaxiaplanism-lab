import test from 'node:test';
import assert from 'node:assert/strict';
import {compare} from '../lib/comparison.js';
import {displayPeak, distance, features, normalize} from '../lib/image-metrics.js';
import {paintChannels,render} from '../lib/filters.js';

test('RMSE symmetric, identical zero, same implementation for feature distances', () => {
  assert.equal(compare([1, 2], [1, 2]), 0);
  assert.equal(compare([1, 2], [3, 4]), 2);
  assert.equal(distance([3, 4], [1, 2]), 2);
  assert.equal(compare([0], [1200]), 1200);
});

test('RMSE rejects empty, unequal, nonfinite and overflowing arrays', () => {
  for (const [a,b] of [[[],[]],[[1,2],[1]],[[NaN],[1]],[[1],[Infinity]],[[1e308],[-1e308]]])
    assert.throws(() => compare(a,b));
});

test('image metric shape checks and zero intensity are deterministic', () => {
  assert.deepEqual(features([0,0],2,1),[0,0,0,0,0,0,0]);
  assert.throws(() => features([0],2,1));
  assert.throws(() => features([NaN],1,1));
  assert.throws(() => features([0],0,1));
});

test('normalization preserves original fields, including intensities > 1', () => {
  const values = new Float32Array([0,600,1200]);
  assert.deepEqual(normalize(values),new Float32Array([0,.5,1]));
  assert.deepEqual(values,new Float32Array([0,600,1200]));
  assert.deepEqual(normalize([0,0]),[0,0]);
  assert.throws(() => normalize([Infinity]));
});

test('two-channel peak handles long vectors without spread arguments', () => {
  const a = new Float32Array(200000), b = new Float32Array(200000);
  b[b.length - 1] = 1200;
  assert.equal(displayPeak(a,b),1200);
  assert.equal(displayPeak([.2],[.5]),1);
  assert.throws(() => displayPeak([0],[1,2]));
});

function image(width,height){return {width,height,data:new Uint8ClampedArray(width*height*4)}}

test('two-channel painting clips only the displayed values', () => {
  const im=image(2,1),a=[2,.5],b=[-1,.5];
  paintChannels(im,a,b);
  assert.deepEqual([...im.data],[255,0,0,255,128,90,128,255]);
  assert.deepEqual(a,[2,.5]);
  assert.deepEqual(b,[-1,.5]);
  paintChannels(im,a,b,.5,true);
  assert.deepEqual([...im.data],[255,255,255,255,64,64,64,255]);
  paintChannels(im,[0,1200],[1200,0],1,false,1200);
  assert.deepEqual([...im.data],[0,180,255,255,255,0,0,255]);
  assert.throws(() => paintChannels(im,[1],b));
  assert.throws(() => paintChannels(im,a,b,1,false,0));
});

test('single-channel canvas rendering preserves gray and false color', () => {
  let last;
  const canvas={width:3,height:1,getContext:()=>({createImageData:image,putImageData:im=>last=im})};
  render(canvas,[-1,.5,2]);
  assert.deepEqual([...last.data],[0,0,0,255,128,128,128,255,255,255,255,255]);
  render(canvas,[-1,.5,2],'false');
  assert.deepEqual([...last.data],[0,0,0,255,64,45,180,255,255,89,255,255]);
  assert.throws(() => render(canvas,[0,1,2],'gray',NaN));
  assert.throws(() => render(canvas,[0,1]));
});
