// $1 Unistroke Recognizer — based on Wobbrock, Wilson, and Li

const NUM_POINTS = 64;
const SQUARE_SIZE = 250;
const HALF_DIAGONAL = 0.5 * Math.sqrt(SQUARE_SIZE * SQUARE_SIZE + SQUARE_SIZE * SQUARE_SIZE);
const ANGLE_RANGE = Math.PI * 0.75;
const ANGLE_PRECISION = Math.PI / 90;
const PHI = 0.5 * (-1 + Math.sqrt(5));

class Point {
  constructor(x, y) {
    this.x = x;
    this.y = y;
  }
}

function distance(p1, p2) {
  const dx = p2.x - p1.x;
  const dy = p2.y - p1.y;
  return Math.sqrt(dx * dx + dy * dy);
}

function pathLength(points) {
  let d = 0;
  for (let i = 1; i < points.length; i++) {
    d += distance(points[i - 1], points[i]);
  }
  return d;
}

function centroid(points) {
  let x = 0, y = 0;
  for (const p of points) { x += p.x; y += p.y; }
  return new Point(x / points.length, y / points.length);
}

function resample(points, n) {
  const I = pathLength(points) / (n - 1);
  let D = 0;
  const newPoints = [new Point(points[0].x, points[0].y)];

  for (let i = 1; i < points.length; i++) {
    const d = distance(points[i - 1], points[i]);
    if (D + d >= I) {
      const qx = points[i - 1].x + ((I - D) / d) * (points[i].x - points[i - 1].x);
      const qy = points[i - 1].y + ((I - D) / d) * (points[i].y - points[i - 1].y);
      const q = new Point(qx, qy);
      newPoints.push(q);
      points.splice(i, 0, q);
      D = 0;
    } else {
      D += d;
    }
  }
  if (newPoints.length === n - 1) {
    newPoints.push(new Point(points[points.length - 1].x, points[points.length - 1].y));
  }
  return newPoints;
}

function indicativeAngle(points) {
  const c = centroid(points);
  return Math.atan2(c.y - points[0].y, c.x - points[0].x);
}

function rotateBy(points, radians) {
  const c = centroid(points);
  const cos = Math.cos(radians);
  const sin = Math.sin(radians);
  return points.map(p => {
    const qx = (p.x - c.x) * cos - (p.y - c.y) * sin + c.x;
    const qy = (p.x - c.x) * sin + (p.y - c.y) * cos + c.y;
    return new Point(qx, qy);
  });
}

function boundingBox(points) {
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (const p of points) {
    minX = Math.min(minX, p.x);
    maxX = Math.max(maxX, p.x);
    minY = Math.min(minY, p.y);
    maxY = Math.max(maxY, p.y);
  }
  return { x: minX, y: minY, width: maxX - minX, height: maxY - minY };
}

function scaleTo(points, size) {
  const b = boundingBox(points);
  return points.map(p => new Point(
    p.x * (size / (b.width || 1)),
    p.y * (size / (b.height || 1))
  ));
}

function translateTo(points, pt) {
  const c = centroid(points);
  return points.map(p => new Point(
    p.x + pt.x - c.x,
    p.y + pt.y - c.y
  ));
}

function distanceAtAngle(points, T, radians) {
  const newPoints = rotateBy(points, radians);
  return pathDist(newPoints, T);
}

function pathDist(pts1, pts2) {
  let d = 0;
  for (let i = 0; i < pts1.length; i++) {
    d += distance(pts1[i], pts2[i]);
  }
  return d / pts1.length;
}

function distanceAtBestAngle(points, T, a, b, threshold) {
  let x1 = PHI * a + (1 - PHI) * b;
  let f1 = distanceAtAngle(points, T, x1);
  let x2 = (1 - PHI) * a + PHI * b;
  let f2 = distanceAtAngle(points, T, x2);

  while (Math.abs(b - a) > threshold) {
    if (f1 < f2) {
      b = x2; x2 = x1; f2 = f1;
      x1 = PHI * a + (1 - PHI) * b;
      f1 = distanceAtAngle(points, T, x1);
    } else {
      a = x1; x1 = x2; f1 = f2;
      x2 = (1 - PHI) * a + PHI * b;
      f2 = distanceAtAngle(points, T, x2);
    }
  }
  return Math.min(f1, f2);
}

function normalize(points) {
  points = resample(points, NUM_POINTS);
  const radians = indicativeAngle(points);
  points = rotateBy(points, -radians);
  points = scaleTo(points, SQUARE_SIZE);
  points = translateTo(points, new Point(0, 0));
  return points;
}

function makeCircle() {
  const pts = [];
  for (let i = 0; i <= 32; i++) {
    const angle = (i / 32) * Math.PI * 2;
    pts.push(new Point(Math.cos(angle) * 100, Math.sin(angle) * 100));
  }
  return pts;
}

function makeTriangle() {
  const pts = [];
  const verts = [
    new Point(0, -100), new Point(87, 50),
    new Point(-87, 50), new Point(0, -100),
  ];
  for (let i = 0; i < verts.length - 1; i++) {
    for (let t = 0; t <= 10; t++) {
      pts.push(new Point(
        verts[i].x + (verts[i + 1].x - verts[i].x) * (t / 10),
        verts[i].y + (verts[i + 1].y - verts[i].y) * (t / 10),
      ));
    }
  }
  return pts;
}

function makeZigzag() {
  const pts = [];
  const verts = [
    new Point(-100, -80), new Point(100, -80),
    new Point(-100, 80), new Point(100, 80),
  ];
  for (let i = 0; i < verts.length - 1; i++) {
    for (let t = 0; t <= 10; t++) {
      pts.push(new Point(
        verts[i].x + (verts[i + 1].x - verts[i].x) * (t / 10),
        verts[i].y + (verts[i + 1].y - verts[i].y) * (t / 10),
      ));
    }
  }
  return pts;
}

function makeStar() {
  // One-stroke pentagram: draw a star the way people actually draw it
  // Visit vertices in skip-one order: top → bottom-right → upper-left → upper-right → bottom-left → top
  const R = 100;
  const angles = [];
  for (let i = 0; i < 5; i++) {
    angles.push((i * 2 * Math.PI / 5) - Math.PI / 2);
  }
  // Pentagram order: 0 → 2 → 4 → 1 → 3 → 0
  const order = [0, 2, 4, 1, 3, 0];
  const verts = order.map(i => new Point(Math.cos(angles[i]) * R, Math.sin(angles[i]) * R));

  const pts = [];
  for (let i = 0; i < verts.length - 1; i++) {
    for (let t = 0; t <= 10; t++) {
      pts.push(new Point(
        verts[i].x + (verts[i + 1].x - verts[i].x) * (t / 10),
        verts[i].y + (verts[i + 1].y - verts[i].y) * (t / 10),
      ));
    }
  }
  return pts;
}

function makeLine() {
  const pts = [];
  for (let i = 0; i <= 20; i++) {
    pts.push(new Point(-100 + (200 * i / 20), 0));
  }
  return pts;
}

export class GestureRecognizer {
  constructor() {
    this.templates = [];
  }

  addTemplate(name, points) {
    this.templates.push({ name, points: normalize(points) });
  }

  recognize(points) {
    if (points.length < 10) return null;

    points = points.map(p => new Point(p.x, p.y));
    points = normalize(points);

    let bestDistance = Infinity;
    let bestTemplate = null;

    for (const template of this.templates) {
      const d = distanceAtBestAngle(
        points, template.points,
        -ANGLE_RANGE, ANGLE_RANGE, ANGLE_PRECISION
      );
      if (d < bestDistance) {
        bestDistance = d;
        bestTemplate = template;
      }
    }

    const score = 1 - bestDistance / HALF_DIAGONAL;
    if (score > 0.45 && bestTemplate) {
      return { name: bestTemplate.name, score };
    }
    return null;
  }
}

// Create rotated version of a template starting from a different point
function rotateTemplate(makeFunc, startRatio) {
  const pts = makeFunc();
  const offset = Math.floor(pts.length * startRatio);
  return [...pts.slice(offset), ...pts.slice(0, offset)];
}

// Reverse a template (draw in opposite direction)
function reverseTemplate(makeFunc) {
  return makeFunc().reverse();
}

export function createSpellRecognizer() {
  const recognizer = new GestureRecognizer();

  // Circle — add multiple starting points + both directions
  recognizer.addTemplate('circle', makeCircle());
  recognizer.addTemplate('circle', rotateTemplate(makeCircle, 0.25));
  recognizer.addTemplate('circle', rotateTemplate(makeCircle, 0.5));
  recognizer.addTemplate('circle', rotateTemplate(makeCircle, 0.75));
  recognizer.addTemplate('circle', reverseTemplate(makeCircle));

  // Triangle — multiple starting vertices + reverse
  recognizer.addTemplate('triangle', makeTriangle());
  recognizer.addTemplate('triangle', reverseTemplate(makeTriangle));
  // Triangle starting from different vertices
  const triPts1 = [];
  const triVerts1 = [
    new Point(87, 50), new Point(-87, 50),
    new Point(0, -100), new Point(87, 50),
  ];
  for (let i = 0; i < triVerts1.length - 1; i++) {
    for (let t = 0; t <= 10; t++) {
      triPts1.push(new Point(
        triVerts1[i].x + (triVerts1[i + 1].x - triVerts1[i].x) * (t / 10),
        triVerts1[i].y + (triVerts1[i + 1].y - triVerts1[i].y) * (t / 10),
      ));
    }
  }
  recognizer.addTemplate('triangle', triPts1);

  // Zigzag + reverse
  recognizer.addTemplate('zigzag', makeZigzag());
  recognizer.addTemplate('zigzag', reverseTemplate(makeZigzag));

  // Star (pentagram) — different starting vertices + reverse direction
  recognizer.addTemplate('star', makeStar());
  recognizer.addTemplate('star', reverseTemplate(makeStar));
  // Pentagram starting from different vertices
  const starOrders = [
    [2, 4, 1, 3, 0, 2],  // start from vertex 2
    [4, 1, 3, 0, 2, 4],  // start from vertex 4
    [1, 3, 0, 2, 4, 1],  // start from vertex 1
    [3, 0, 2, 4, 1, 3],  // start from vertex 3
  ];
  const R = 100;
  const starAngles = [];
  for (let si = 0; si < 5; si++) {
    starAngles.push((si * 2 * Math.PI / 5) - Math.PI / 2);
  }
  for (const order of starOrders) {
    const verts = order.map(i => new Point(Math.cos(starAngles[i]) * R, Math.sin(starAngles[i]) * R));
    const pts = [];
    for (let i = 0; i < verts.length - 1; i++) {
      for (let t = 0; t <= 10; t++) {
        pts.push(new Point(
          verts[i].x + (verts[i + 1].x - verts[i].x) * (t / 10),
          verts[i].y + (verts[i + 1].y - verts[i].y) * (t / 10),
        ));
      }
    }
    recognizer.addTemplate('star', pts);
  }

  // Line — both directions
  recognizer.addTemplate('line', makeLine());
  recognizer.addTemplate('line', reverseTemplate(makeLine));

  return recognizer;
}
