<script setup lang="ts">
// TourDemo loops a tour over a small app: the spotlight moves from target to
// target, the popover follows, the matching line of the steps array lights up
// and each move lands in the events$ log. On the "create" step the tour waits
// for a click (nextOn: 'click'), so a cursor comes in and clicks the button.
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

type Rect = [left: number, top: number, width: number, height: number]
interface Step {
  line: string
  title: string
  text: string
  spot: Rect
  pop: [left: number, top: number]
  click?: boolean
}

const steps: Step[] = [
  { line: `{ anchorId: 'search', title: 'Search' },`, title: 'Search', text: 'Find any report or customer from here.', spot: [19.8, 3.8, 56.4, 13.4], pop: [21, 21] },
  { line: `{ anchorId: 'create', nextOn: 'click' },`, title: 'Create a report', text: 'Go on, click it. The tour waits for you.', spot: [76.8, 3.8, 21.4, 13.4], pop: [55, 21], click: true },
  { line: `{ anchorId: 'users', pulse: true },`, title: 'Active users', text: 'Everyone who signed in this week.', spot: [45.8, 19.8, 26.4, 24.4], pop: [39, 47] },
  { line: `{ anchorId: 'chart', placement: 'top' },`, title: 'Revenue', text: 'Hover a bar for the daily numbers.', spot: [19.8, 46.8, 78.4, 48.4], pop: [37, 14] },
]

const index = ref(0)
const running = ref(true)
const cursor = ref<'off' | 'in' | 'press'>('off')
const pressed = ref(false)
const log = ref<{ id: number; type: string; text: string }[]>([])
const bars = [42, 58, 50, 72, 64, 82, 70, 94, 78, 98]

const step = computed(() => steps[index.value])
const spotStyle = computed(() => {
  const [l, t, w, h] = step.value.spot
  return { left: `${l}%`, top: `${t}%`, width: `${w}%`, height: `${h}%`, opacity: running.value ? 1 : 0 }
})
const popStyle = computed(() => ({
  left: `${step.value.pop[0]}%`,
  top: `${step.value.pop[1]}%`,
  opacity: running.value ? 1 : 0,
}))

let seq = 0
function event(type: string, text: string) {
  log.value.unshift({ id: seq++, type, text })
  if (log.value.length > 5) log.value.pop()
}

let timers: number[] = []
let alive = true
let visible = false
let looping = false
const wait = (ms: number) => new Promise<void>((r) => timers.push(window.setTimeout(r, ms)))

async function loop() {
  if (looping) return
  looping = true
  while (alive && visible) {
    running.value = true
    event('start', `${steps.length} steps`)
    for (let i = 0; i < steps.length && alive; i++) {
      index.value = i
      event('show', `step ${i + 1}`)
      if (steps[i].click) {
        await wait(1300)
        cursor.value = 'in'
        await wait(900)
        cursor.value = 'press'
        pressed.value = true
        await wait(220)
        cursor.value = 'in'
        pressed.value = false
        await wait(300)
        cursor.value = 'off'
      } else {
        await wait(2400)
      }
      event('hide', `step ${i + 1}`)
    }
    running.value = false
    event('end', 'completed')
    await wait(1600)
    index.value = 0
  }
  looping = false
}

const root = ref<HTMLElement>()
let io: IntersectionObserver | undefined
onMounted(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    index.value = 2
    event('show', 'step 3')
    return
  }
  io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting
    if (visible) loop()
  })
  io.observe(root.value!)
})
onBeforeUnmount(() => {
  alive = false
  io?.disconnect()
  timers.forEach(clearTimeout)
})
</script>

<template>
  <div ref="root" class="tour-demo" aria-hidden="true">
    <div class="col">
      <div class="win">
        <div class="bar"><i /><i /><i /><span>app.ts</span></div>
        <pre class="code"><span class="ln"><span class="k">this</span>.tour.<span class="f">start</span>([</span><span
          v-for="(s, i) in steps" :key="i" class="ln step" :class="{ on: running && i === index }">  {{ s.line }}</span><span class="ln">]);</span></pre>
      </div>
      <div class="win">
        <div class="bar"><i /><i /><i /><span>tour.events$</span></div>
        <TransitionGroup tag="div" name="row" class="log">
          <div v-for="r in log" :key="r.id" class="row">
            <span class="tag" :data-type="r.type">{{ r.type }}</span>{{ r.text }}
          </div>
        </TransitionGroup>
      </div>
    </div>

    <div class="win app-win">
      <div class="bar"><i /><i /><i /><span>localhost:4200/dashboard</span></div>
      <div class="app">
        <div class="side"><b /><i class="on" /><i /><i /><i /></div>
        <div class="search">Search reports, customers…</div>
        <div class="btn" :class="{ pressed }">+ New report</div>
        <div class="stat" style="left: 21%"><small>Revenue</small><strong>$48.2k</strong></div>
        <div class="stat" style="left: 47%"><small>Active users</small><strong>3,914</strong></div>
        <div class="stat" style="left: 73%"><small>Conversion</small><strong>4.6%</strong></div>
        <div class="chart"><span v-for="(b, i) in bars" :key="i" :style="{ height: b + '%' }" /></div>

        <div class="spot" :style="spotStyle" />
        <div class="pop" :style="popStyle">
          <div class="progress" :style="{ transform: `scaleX(${(index + 1) / steps.length})` }" />
          <Transition name="swap" mode="out-in">
            <div :key="index">
              <b>{{ step.title }}</b>
              <p>{{ step.text }}</p>
            </div>
          </Transition>
          <div class="foot">
            <span>{{ index + 1 }} of {{ steps.length }}</span>
            <em v-if="index > 0">Back</em>
            <u :class="{ wait: step.click }">{{ step.click ? 'Waiting…' : index === steps.length - 1 ? 'Done' : 'Next' }}</u>
          </div>
        </div>
        <svg class="cursor" :class="cursor" viewBox="0 0 24 24"><path d="M5 3l14 8-6.2 1.6L10 19z" /></svg>
      </div>
    </div>
  </div>
</template>

<style scoped>
.tour-demo {
  display: grid;
  grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.1fr);
  gap: 16px;
  max-width: 1040px;
  margin: 0 auto;
  --ease: cubic-bezier(0.65, 0, 0.35, 1);
}
@media (max-width: 860px) {
  .tour-demo { grid-template-columns: 1fr; }
}
.col {
  display: grid;
  gap: 16px;
  grid-template-rows: auto 1fr;
}
.win {
  overflow: hidden;
  border-radius: 12px;
  background: #12170a;
  color: #dfe6d2;
  box-shadow: 0 24px 60px -30px rgb(49 74 0 / 0.55), 0 0 0 1px rgb(255 255 255 / 0.04);
}
.bar {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 10px 14px;
  background: #0c1006;
  font: 12px var(--vp-font-family-mono);
  color: #7d8a69;
}
.bar i {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: #2a3519;
}
.bar i:first-child { background: #84bd00; }
.bar span { margin-left: 8px; }
.code {
  margin: 0;
  padding: 14px 0;
  font: 13px/1.75 var(--vp-font-family-mono);
  white-space: pre;
  overflow: hidden;
}
.ln {
  display: block;
  padding: 0 18px;
  transition: background 0.35s, color 0.35s;
}
.step { color: #a7b394; }
.step.on {
  background: rgb(132 189 0 / 0.16);
  color: #e3f99c;
  box-shadow: inset 3px 0 0 #84bd00;
}
.k { color: #c792ea; }
.f { color: #82aaff; }
.log {
  display: grid;
  gap: 6px;
  padding: 14px 18px;
  min-height: 150px;
  align-content: start;
  font: 12.5px var(--vp-font-family-mono);
  color: #a7b394;
}
.row { display: flex; gap: 10px; align-items: center; }
.tag {
  min-width: 48px;
  padding: 1px 8px;
  border-radius: 6px;
  text-align: center;
  background: #1f2812;
  color: #b9c6a4;
}
.tag[data-type='show'] { background: rgb(132 189 0 / 0.18); color: #c6ec6a; }
.tag[data-type='end'] { background: #84bd00; color: #142000; }
.row-enter-active { transition: all 0.35s var(--ease); }
.row-enter-from { opacity: 0; transform: translateX(-8px); }
.row-leave-active { display: none; }

/* -------------------------------------------------------------- the app */
.app-win { display: flex; flex-direction: column; }
.app {
  position: relative;
  flex: 1;
  min-height: 360px;
  background: #fff;
  color: #1b1f27;
  font-size: 12.5px;
}
.app > * { position: absolute; }
.side {
  inset: 0 auto 0 0;
  width: 17%;
  display: grid;
  align-content: start;
  gap: 10px;
  padding: 16px 12px;
  border-right: 1px solid #eef0e8;
}
.side b { width: 22px; height: 22px; border-radius: 6px; background: #84bd00; margin-bottom: 6px; }
.side i { height: 8px; border-radius: 4px; background: #eceee6; }
.side i.on { background: #d6e9a6; }
.search, .btn {
  top: 5%;
  height: 11%;
  display: flex;
  align-items: center;
  padding: 0 12px;
  border-radius: 8px;
}
.search { left: 21%; width: 54%; border: 1px solid #e6e8df; color: #9aa09a; }
.btn {
  left: 78%;
  width: 19%;
  justify-content: center;
  background: #628200;
  color: #fff;
  font-weight: 600;
  transition: transform 0.15s;
}
.btn.pressed { transform: scale(0.94); }
.stat {
  top: 21%;
  width: 24%;
  height: 22%;
  display: grid;
  align-content: center;
  padding: 0 12px;
  border: 1px solid #e6e8df;
  border-radius: 9px;
}
.stat small { color: #7b8178; }
.stat strong { font-size: 18px; }
.chart {
  left: 21%;
  top: 48%;
  width: 76%;
  height: 46%;
  display: flex;
  align-items: flex-end;
  gap: 6px;
  padding: 12px;
  border: 1px solid #e6e8df;
  border-radius: 9px;
}
.chart span { flex: 1; border-radius: 3px 3px 1px 1px; background: linear-gradient(#84bd00, #628200); }

.spot {
  z-index: 2;
  border-radius: 10px;
  box-shadow: 0 0 0 3px #84bd00, 0 0 0 9999px rgb(15 26 0 / 0.5);
  transition: all 0.6s var(--ease);
  pointer-events: none;
}
.app { overflow: hidden; }
.pop {
  z-index: 3;
  width: 40%;
  padding: 14px;
  overflow: hidden;
  border-radius: 11px;
  background: #fff;
  box-shadow: 0 20px 50px -12px rgb(0 0 0 / 0.5);
  transition: left 0.6s var(--ease), top 0.6s var(--ease), opacity 0.4s;
}
.progress {
  position: absolute;
  inset: 0 0 auto;
  height: 3px;
  background: #628200;
  transform-origin: left;
  transition: transform 0.6s var(--ease);
}
.pop b { font-size: 13.5px; }
.pop p { margin: 4px 0 10px; color: #5d6675; font-size: 12px; line-height: 1.45; }
.foot { display: flex; align-items: center; gap: 6px; font-size: 11.5px; }
.foot span { flex: 1; color: #7b8178; }
.foot em { font-style: normal; padding: 4px 9px; border-radius: 6px; border: 1px solid #e6e8df; }
.foot u { text-decoration: none; padding: 4px 11px; border-radius: 6px; background: #628200; color: #fff; font-weight: 600; transition: background 0.3s; }
.foot u.wait { background: #e6e8df; color: #7b8178; }
.swap-enter-active, .swap-leave-active { transition: opacity 0.2s, transform 0.2s; }
.swap-enter-from { opacity: 0; transform: translateY(4px); }
.swap-leave-to { opacity: 0; }

.cursor {
  z-index: 4;
  width: 22px;
  left: 92%;
  top: 110%;
  fill: #fff;
  stroke: #1b1f27;
  stroke-width: 1.4;
  stroke-linejoin: round;
  filter: drop-shadow(0 1px 2px rgb(0 0 0 / 0.4));
  transition: left 0.9s var(--ease), top 0.9s var(--ease), transform 0.12s, opacity 0.3s;
  opacity: 0;
}
.cursor.in, .cursor.press { left: 88%; top: 12%; opacity: 1; }
.cursor.press { transform: scale(0.8); }

@media (prefers-reduced-motion: reduce) {
  .spot, .pop, .cursor, .progress, .ln { transition: none; }
}
</style>
