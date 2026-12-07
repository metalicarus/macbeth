import { describe, expect, it } from 'vitest';
import { stepZoom, validZoom, wheelZoom, ZOOM_MAX, ZOOM_MIN } from './zoom';

describe('stepZoom', () => {
  it('anda de 10 em 10%, sem erro de arredondamento', () => {
    expect(stepZoom(1, 1)).toBe(1.1);
    expect(stepZoom(0.7, -1)).toBe(0.6);
    let zoom = 1;
    for (let i = 0; i < 3; i++) zoom = stepZoom(zoom, 1);
    expect(zoom).toBe(1.3);
  });

  it('fica entre 50% e 200%', () => {
    expect(stepZoom(ZOOM_MAX, 1)).toBe(ZOOM_MAX);
    expect(stepZoom(ZOOM_MIN, -1)).toBe(ZOOM_MIN);
  });
});

describe('validZoom', () => {
  it('aceita só números dentro dos limites', () => {
    expect(validZoom(1.4)).toBe(1.4);
    expect(validZoom(5)).toBe(1);
    expect(validZoom('1.2')).toBe(1);
    expect(validZoom(undefined)).toBe(1);
  });
});

describe('wheelZoom', () => {
  const wheel = (deltaY: number, ctrlKey = true) => ({ deltaY, ctrlKey, metaKey: false, preventDefault() {} }) as WheelEvent;

  it('sem Ctrl, deixa a rolagem em paz', () => {
    const steps: number[] = [];
    wheelZoom((d) => steps.push(d))(wheel(-100, false));
    expect(steps).toEqual([]);
  });

  it('rodinha para cima aumenta; a pinça acumula até dar um passo', () => {
    const steps: number[] = [];
    const onWheel = wheelZoom((d) => steps.push(d));
    onWheel(wheel(-100));
    expect(steps).toEqual([1, 1]);
    onWheel(wheel(20));
    onWheel(wheel(20));
    expect(steps).toEqual([1, 1]);
    onWheel(wheel(20));
    expect(steps).toEqual([1, 1, -1]);
  });
});
