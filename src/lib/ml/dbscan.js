import { distance } from "../geo.js";

// Density clustering. It needs no preset number of clusters and leaves isolated points out as noise.
export function dbscan(points, radius, minPoints) {
  const label = new Array(points.length).fill(undefined);
  const near = (i) => points.flatMap((p, j) => (distance(points[i], p) <= radius ? [j] : []));
  let cluster = -1;
  for (let i = 0; i < points.length; i++) {
    if (label[i] !== undefined) continue;
    const seeds = near(i);
    if (seeds.length < minPoints) { label[i] = -1; continue; }
    label[i] = ++cluster;
    for (let k = 0; k < seeds.length; k++) {
      const j = seeds[k];
      if (label[j] === -1) label[j] = cluster;
      if (label[j] !== undefined) continue;
      label[j] = cluster;
      const more = near(j);
      if (more.length >= minPoints) seeds.push(...more);
    }
  }
  return label;
}
