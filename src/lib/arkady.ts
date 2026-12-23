// Coordinates are in the mascot's 360 × 280 drawing space, with the origin between the feet.
const { sin, PI, min, max } = Math;
const stepTime = 0.32;
const pause = 4.2;

function ease(t: number, start: number, end: number) {
  const x = max(0, min(1, (t - start) / (end - start)));
  return x * x * (3 - 2 * x);
}

function gesture(t: number, start: number, hold: number, release: number, end: number) {
  return ease(t, start, hold) - ease(t, release, end);
}

function pose(time: number, distance: number) {
  // Break long crossings into short walks. On a phone one walk can span the whole track.
  const sections = max(1, Math.ceil(distance / 900));
  const length = distance / sections;
  const steps = max(2, Math.round(length / 52) + 1);
  const duration = steps * stepTime;
  const segment = Math.floor(time / (duration + pause));
  const t = time - segment * (duration + pause);
  const dir = segment % (2 * sections) < sections ? -1 : 1;
  const start = dir < 0 ? distance : 0;
  const stride = length / (steps - 1);

  // The supporting foot stays planted. First and last steps are half a stride.
  const phase = min(steps, t / stepTime);
  const index = min(steps - 1, Math.floor(phase));
  const fraction = phase - index;
  const swing = index % 2 ? -dir : dir;
  const center = phase < 1 ? phase ** 2 / 2
    : phase > steps - 1 ? steps - 1 - (steps - phase) ** 2 / 2 : phase - 0.5;
  const foot = (side: number) => {
    const from = max(0, index - 1);
    const to = min(steps - 1, index + 1);
    const position = swing === side ? from + (to - from) * ease(fraction, 0, 1) : index;
    return {
      x: side * 102 + dir * (position - center) * stride,
      lift: swing === side ? 24 * sin(PI * fraction) ** 2 : 0,
    };
  };

  const rest = t - duration;
  const walking = gesture(t, 0, .22, duration - .22, duration);
  const tilt = -dir * walking * sin(PI * phase);
  // The body settles just after contact, then rises as the next foot swings.
  const bounce = walking * sin(PI * (phase - .1)) ** 2;
  const breath = sin(2 * PI * time / 3.6);
  // Eyes lead, then the glasses and moustache follow the turn.
  const glance = (u: number) => dir * (gesture(u, .3, .7, 1.24, 1.64) - gesture(u, 1.82, 2.22, 3.3, 3.86));
  const turn = dir * walking + glance(rest);
  const gaze = dir * gesture(t, 0, .13, duration - .19, duration) + glance(rest + .14);
  const blink = gesture(rest, .04, .12, .14, .24) + gesture(rest, 3.65, 3.73, 3.75, 3.86);
  return {
    x: start + dir * (segment % sections * length + center * stride),
    left: foot(-1), right: foot(1),
    height: 235 + 11 * bounce - 5 * walking + 3 * breath,
    lean: 6 * turn + 5 * tilt,
    roll: 3 * tilt + 2.8 * turn,
    turn,
    eyesX: 16 * gaze - 3 * turn,
    eyesY: 7 * gesture(rest, .7, 1, 1.24, 1.6) - 8 * gesture(rest, 2, 2.35, 2.85, 3.25),
    blink,
    lag: 2 * walking * sin(2 * PI * (phase - .12)) + breath,
  };
}

type Pose = ReturnType<typeof pose>;

export type Reaction =
  | { kind: 'curious'; time: number; direction: number }
  | { kind: 'reply'; time: number; words: number };

function react(a: Pose, reaction: Reaction) {
  const t = reaction.time;
  // Layer a glance and a head tilt over the current stride, leaving both feet alone.
  const look = gesture(t, 0, .1, .48, .8);
  a.turn *= 1 - look;
  a.eyesX *= 1 - look;
  a.eyesY *= 1 - look;
  a.blink *= 1 - look;
  if (reaction.kind === 'curious') {
    const side = reaction.direction;
    const tilt = gesture(t, .05, .24, .38, .78);
    a.eyesX += 12 * side * look;
    a.eyesY -= 11 * look;
    a.blink += gesture(t, 0, .05, .07, .14);
    a.height += 24 * gesture(t, .06, .2, .28, .63) - 14 * gesture(t, 0, .06, .07, .14);
    a.lean += 22 * side * tilt;
    a.roll += 13 * side * tilt;
    a.lag -= 6 * tilt;
    return gesture(t, .09, .18, .24, .4);
  }

  // Recoil, lift off and land. The moustache follows each spoken word.
  const recoil = gesture(t, 0, .06, .07, .15);
  const flight = min(1, max(0, (t - .08) / .24));
  const hop = 4 * flight * (1 - flight);
  const landing = gesture(t, .29, .36, .37, .53);
  a.height -= 34 * recoil + 26 * landing;
  a.blink += recoil + .5 * landing;
  a.left.lift += 26 * hop;
  a.right.lift += 26 * hop;
  a.height += 26 * hop;
  const shake = sin(t * 34) * Math.exp(-4 * t);
  a.lean += 30 * shake;
  a.roll += 16 * shake;
  const beat = t - .1;
  const mouth = beat > 0 && beat < reaction.words * .15 ? sin(PI * beat / .15) ** 2 : 0;
  a.lag -= 10 * mouth;
  return mouth;
}

function drawArch(g: CanvasRenderingContext2D, a: Pose) {
  const { left, right, lean, height } = a;
  const middle = (left.x + right.x) / 2;
  const span = (right.x - left.x) / 2;
  const peak = -40 - .5 * (left.lift + right.lift);
  // Each sole has a single point of contact. The two curves there share a
  // horizontal tangent so the foot can roll smoothly into the inner arch.
  const foot = ({ x, lift }: Pose['left'], side: number) => {
    const radius = 52 - (span - 102) * .5 - lift * .2;
    return {
      edge: x + side * radius,
      sideY: -62 - lift * .75,
      soleY: -lift,
      round: radius * .68,
    };
  };
  const l = foot(left, -1);
  const r = foot(right, 1);
  const crown = span * .44;
  const arch = new Path2D();
  arch.moveTo(lean, -height);
  arch.bezierCurveTo(lean + 87, -height + a.roll, r.edge, 79 - height, r.edge, r.sideY);
  arch.bezierCurveTo(r.edge, r.soleY - 23, right.x + r.round, r.soleY, right.x, r.soleY);
  arch.bezierCurveTo(right.x - r.round, r.soleY, middle + crown, peak, middle, peak);
  arch.bezierCurveTo(middle - crown, peak, left.x + l.round, l.soleY, left.x, l.soleY);
  arch.bezierCurveTo(left.x - l.round, l.soleY, l.edge, l.soleY - 23, l.edge, l.sideY);
  arch.bezierCurveTo(l.edge, 79 - height, lean - 87, -height - a.roll, lean, -height);
  arch.closePath();

  const orange = g.createRadialGradient(-64, -height, 0, -64, -height, 264);
  orange.addColorStop(0, '#fff0c9');
  orange.addColorStop(.28, '#ffd487');
  orange.addColorStop(.68, '#ffb444');
  orange.addColorStop(1, '#ff9226');
  g.fillStyle = orange;
  g.fill(arch);
}

function drawFace(g: CanvasRenderingContext2D, a: Pose, mouth: number) {
  g.translate(a.lean + 30 * a.turn, 103 - a.height);
  g.rotate(a.roll * PI / 180);
  g.scale(1 - .065 * a.turn ** 2, 1);
  g.strokeStyle = '#281b1e';
  g.lineWidth = 8;
  g.beginPath();
  g.moveTo(-9, 0);
  g.quadraticCurveTo(0, -8, 9, 0);
  g.stroke();

  for (const side of [-1, 1]) {
    const x = 46 * side;
    g.beginPath();
    g.arc(x, 0, 37, 0, 2 * PI);
    g.fillStyle = '#fff1c647';
    g.fill();
    g.stroke();
    g.beginPath();
    const w = 6 + 4 * a.blink;
    const h = 12.5 - 10.4 * a.blink;
    g.roundRect(x + a.eyesX - w - side * 2, a.eyesY - h, 2 * w, 2 * h, min(w, h));
    g.fillStyle = '#24191c';
    g.fill();
  }

  if (mouth) {
    g.beginPath();
    g.ellipse(0, 59, 12, 16 * mouth, 0, 0, 2 * PI);
    g.fillStyle = '#532126';
    g.fill();
  }
  g.translate(0, 38 + a.lag);
  const cream = g.createLinearGradient(0, -5, 0, 41);
  cream.addColorStop(0, '#fff');
  cream.addColorStop(1, '#ffe4b9');
  g.fillStyle = cream;
  g.shadowColor = '#ad3c005e';
  g.shadowBlur = 6;
  g.shadowOffsetY = 5;
  g.fill(new Path2D('M0 0C-13 -13 -26 -3 -39 8Q-53 21 -70 14C-78 10 -75 19 -69 25C-50 46 -12 41 0 18C12 41 50 46 69 25C75 19 78 10 70 14Q53 21 39 8C26 -3 13 -13 0 0Z'));
}

export function drawArkady(g: CanvasRenderingContext2D, time: number, distance: number, compression = 0, reaction?: Reaction) {
  const state = pose(time, distance);
  const mouth = reaction ? react(state, reaction) : 0;
  g.clearRect(0, 0, g.canvas.width, g.canvas.height);
  g.save();
  g.translate(g.canvas.width / 2, g.canvas.height);
  // Deform only the arch. The glasses stay round and the feet stay on the floor.
  g.save();
  g.scale(1 + compression * 0.4, 1 - compression);
  drawArch(g, state);
  g.restore();
  g.translate(0, state.height * compression * 0.75);
  drawFace(g, state, mouth);
  g.restore();
  return state.x;
}
