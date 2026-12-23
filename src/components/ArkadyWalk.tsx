import { useEffect, useRef, useState } from 'react';
import { Button } from '../ds';
import { drawArkady, type Reaction } from '../lib/arkady';

const gravity = 1600; // CSS pixels per second squared
const reboundPeriod = 0.32;
const replies = ['Усы помнёшь!', 'Ой, щекотно!', 'Очки съехали…', 'Я тут думаю…'];

// Same timing and 360 × 280 drawing space as the survey HomeBanner.
export function ArkadyWalk({ hint }: { hint?: { text: string; attempt: number } }) {
  const character = useRef<HTMLDivElement>(null);
  const avatar = useRef<HTMLCanvasElement>(null);
  const nextReply = useRef(0);
  const reaction = useRef<Reaction | undefined>(undefined);
  const [reply, setReply] = useState('');
  const line = hint?.text ?? reply;

  function notice(direction: number) {
    if (line || reaction.current?.kind === 'curious') return;
    reaction.current = { kind: 'curious', time: 0, direction };
  }

  function respond() {
    if (hint) return;
    const actor = character.current!;
    const track = actor.parentElement!.getBoundingClientRect();
    const box = actor.getBoundingClientRect();
    const left = box.left - track.left;
    const right = track.right - box.right;
    // Reserve room for the line and a few more steps before it fades out.
    actor.classList.toggle('speak-right', right > left);
    actor.classList.toggle('speak-above', Math.max(left, right) < 198);
    const line = replies[nextReply.current];
    nextReply.current = (nextReply.current + 1) % replies.length;
    reaction.current = { kind: 'reply', time: 0, words: line.split(' ').length };
    setReply(line);
  }

  useEffect(() => {
    if (!hint) return;
    setReply('');
    reaction.current = { kind: 'reply', time: 0, words: hint.text.split(' ').length };
  }, [hint]);

  useEffect(() => {
    if (!reply) return;
    const timer = window.setTimeout(() => setReply(''), 1600);
    return () => window.clearTimeout(timer);
  }, [reply]);

  useEffect(() => {
    const canvas = avatar.current;
    const actor = character.current;
    const track = actor?.parentElement;
    const field = canvas?.closest('form')?.querySelector('.prompt-field');
    // Keep this small, continuously redrawn surface off the GPU command queue.
    const context = canvas?.getContext('2d', { willReadFrequently: true });
    if (!canvas || !actor || !track || !field || !context) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let visible = false;
    let frame = 0;
    let elapsed = 0;
    let previous = 0;
    let distance = 0;
    let restingX = 0;
    let scale = 1;
    let fieldHeight: number | undefined;
    let lift = 0;
    let speed = 0;
    let compression = 0;
    let impulse = 0;

    function moveFloor(delta: number) {
      // Follow subpixel changes in flight, but don't jump again as the floor settles.
      if (lift === 0 && delta > 0 && delta < 1) return;
      lift += delta;
      if (lift <= 0) {
        // Each upward step adds pressure without restarting the rebound.
        impulse = Math.min(0.32, impulse + speed / 1150 - lift / 65);
        lift = speed = 0;
      }
    }

    function paint() {
      const position = drawArkady(context!, reduced.matches ? 0 : elapsed, distance,
        compression, reduced.matches ? undefined : reaction.current);
      actor!.style.transform = `translate(${reduced.matches ? restingX : position * scale}px, ${-lift}px)`;
    }

    function tick(now: number) {
      const dt = previous ? Math.min(now - previous, 80) / 1000 : 0;
      previous = now;
      if (reaction.current) {
        reaction.current.time += dt;
        if (reaction.current.time >= (reaction.current.kind === 'curious' ? .85 : 1.6)) reaction.current = undefined;
      }
      // Advance the damped rebound by elapsed time, independent of frame rate.
      const angle = 2 * Math.PI * dt / reboundPeriod;
      const decay = Math.exp(-3.5 * dt / reboundPeriod);
      const cos = decay * Math.cos(angle);
      const sin = decay * Math.sin(angle);
      const next = compression * cos + impulse * sin;
      impulse = impulse * cos - compression * sin;
      compression = Math.min(0.18, next);
      if (lift > 0) {
        lift -= speed * dt + gravity * dt * dt / 2;
        speed += gravity * dt;
        if (lift <= 0) {
          impulse = Math.min(0.32, speed / 1150);
          lift = speed = 0;
        }
      } else {
        elapsed += dt;
      }
      paint();
      frame = requestAnimationFrame(tick);
    }

    function sync() {
      cancelAnimationFrame(frame);
      reaction.current = undefined;
      previous = lift = speed = compression = impulse = 0;
      if (!visible) return;
      frame = requestAnimationFrame(reduced.matches ? paint : tick);
    }

    const layout = new ResizeObserver(entries => {
      const next = entries.find(entry => entry.target === field)?.contentRect;
      if (next) {
        const delta = fieldHeight === undefined ? 0 : next.height - fieldHeight;
        // A responsive reflow is instantaneous and shouldn't launch the mascot.
        if (delta && visible && !reduced.matches && field.getAnimations().length) moveFloor(delta);
        fieldHeight = next.height;
      }
      if (!canvas.clientWidth) return;
      scale = canvas.clientWidth / canvas.width;
      distance = Math.max(0, track.clientWidth - canvas.clientWidth) / scale;
      // Centre the still pose in the form, within the space between the two controls.
      const offset = field.getBoundingClientRect().left - track.getBoundingClientRect().left;
      restingX = Math.max(0, offset + (field.clientWidth - canvas.clientWidth) / 2);
      // The running animation will use the new geometry on its next frame.
      // Only a still pose needs an explicit redraw after resizing.
      if (visible && reduced.matches) {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(paint);
      }
    });
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    layout.observe(field);
    layout.observe(track);
    layout.observe(canvas);
    visibility.observe(track);
    reduced.addEventListener('change', sync);
    return () => {
      cancelAnimationFrame(frame);
      layout.disconnect();
      visibility.disconnect();
      reduced.removeEventListener('change', sync);
    };
  }, []);

  return (
    <div className="arkady-walk">
      <div className={hint ? 'arkady-character speak-above' : 'arkady-character'} ref={character}>
        <Button type="ghost" htmlType="button" aria-label="Аркадий"
          className="w-full h-auto p-0 border-0 hover:bg-transparent active:bg-transparent"
          onPointerEnter={event => {
            if (event.pointerType === 'touch') return;
            const box = event.currentTarget.getBoundingClientRect();
            notice(event.clientX < box.left + box.width / 2 ? -1 : 1);
          }}
          onFocus={event => { if (event.currentTarget.matches(':focus-visible')) notice(-1); }}
          onMouseDown={event => event.preventDefault()}
          onClick={respond}>
          <canvas ref={avatar} width={360} height={280} aria-hidden="true" />
        </Button>
        <span role="status" className="arkady-speech">
          {line && (
            <span key={hint?.attempt ?? reply} className={hint ? 'arkady-line arkady-hint' : 'arkady-line'}>
              {line.split(' ').map((word, i) => (
                <span key={i} style={{ animationDelay: `${100 + i * 150}ms` }}>{i > 0 && ' '}{word}</span>
              ))}
            </span>
          )}
        </span>
      </div>
    </div>
  );
}
