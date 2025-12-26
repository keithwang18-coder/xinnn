import * as THREE from 'three';

export const randomRange = (min: number, max: number) => Math.random() * (max - min) + min;

export const getConePoint = (height: number, radiusBase: number) => {
  const y = Math.random() * height;
  const r = (radiusBase * (height - y)) / height;
  const theta = Math.random() * Math.PI * 2;
  const radius = Math.sqrt(Math.random()) * r;
  return new THREE.Vector3(
    radius * Math.cos(theta),
    y - height / 2,
    radius * Math.sin(theta)
  );
};

export const getSpherePoint = (radius: number) => {
  const u = Math.random();
  const v = Math.random();
  const theta = 2 * Math.PI * u;
  const phi = Math.acos(2 * v - 1);
  const r = Math.cbrt(Math.random()) * radius;
  const sinPhi = Math.sin(phi);
  return new THREE.Vector3(
    r * sinPhi * Math.cos(theta),
    r * sinPhi * Math.sin(theta),
    r * Math.cos(phi)
  );
};

export const getSpiralPoint = (t: number, height: number, radiusBase: number, turns: number) => {
  const y = t * height - height / 2;
  const r = (radiusBase * (1 - t)) + 0.5;
  const theta = t * Math.PI * 2 * turns;
  return new THREE.Vector3(
    r * Math.cos(theta),
    y,
    r * Math.sin(theta)
  );
};
