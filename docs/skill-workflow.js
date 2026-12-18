/* Interactive, illustrative geometry. The browser never executes SKILL. */
(() => {
  const modes = [
    ['watch', 'Watch', 'M5 3l15 9-15 9z'],
    ['labels', 'Labels', 'M4 5h10l7 7-9 9-8-8z M9 10h.01'],
    ['ruler', 'Cross ruler', 'M2 12h20M12 2v20M3 9v6M21 9v6M9 3h6M9 21h6'],
    ['metal', 'Metal layers', 'm2 7 10-5 10 5-10 5z M2 12l10 5 10-5 M2 17l10 5 10-5'],
    ['keys', 'Bindkeys', 'M2 5h20v14H2z M6 9h.1M10 9h.1M14 9h.1M18 9h.1M6 12h.1M10 12h.1M14 12h.1M18 12h.1M8 15h8']
  ];
  const shortcuts = [
    ['label', 'Create instance labels', 'Shift + 8'],
    ['pick', 'Pick a ruler origin', 'V'],
    ['clear', 'Clear measurements', 'Shift + D'],
    ['copy-up', 'Copy up one layer', 'Ctrl + ↑'],
    ['copy-down', 'Copy down one layer', 'Ctrl + ↓'],
    ['move-up', 'Move up one layer', 'Shift + ↑'],
    ['move-down', 'Move down one layer', 'Shift + ↓']
  ];
  const colours = ['', '#63b6ff', '#f4a370', '#d990f7', '#7eddb3', '#e7db7a', '#ee8c9e'];
  const icon = d => '<svg width="19" height="19" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+d+'"/></svg>';
  const key = name => '<kbd>'+shortcuts.find(row => row[0] === name)[2]+'</kbd>';
  const initial = () => ({ mode:'labels', selected:[true,false,false,true], origin:null,
    metal:3, operation:'copy', direction:1, applied:false, metalDone:false, before:false });
  const positions = ['top left','top right','bottom left','bottom right'];

  function crosshair([x,y]) {
    // The example uses 2.4 screen-grid units per layout unit, 50 per arm.
    const marks = Array.from({length:21}, (_, i) => {
      const n = (i-10)*12, h = i%5 === 0 ? 8 : 4;
      return 'M'+n+' '+(-h)+'v'+(2*h)+' M'+(-h)+' '+n+'h'+(2*h);
    }).join(' ');
    return '<g transform="translate('+x+' '+y+')" stroke="#ffe195" fill="none">'+
      '<path d="M-120 0H120M0 -120V120" stroke="#081122" stroke-width="7"/>'+
      '<path d="M-120 0H120M0 -120V120" stroke-width="3"/>'+
      '<path d="'+marks+'" stroke-width="2"/><circle r="7" fill="#0b131d" stroke-width="3"/>'+
      [[-120,-21,'−50'],[120,-21,'+50'],[0,-139,'+50'],[0,139,'−50']].map(([dx,dy,value])=>
        '<g transform="translate('+dx+' '+dy+')"><rect x="-30" y="-16" width="60" height="32" rx="5" fill="#0d1621"/>'+
        '<text text-anchor="middle" y="8" stroke="none" fill="#ffdf92" font-size="23" font-weight="bold">'+value+'</text></g>').join('')+'</g>';
  }

  class SkillWorkflow extends HTMLElement {
    connectedCallback() {
      if (this.childElementCount) return;
      this.innerHTML = `
        <nav class="sw-modes" aria-label="SKILL tools">
          ${modes.map(([id,title,d]) => '<button data-mode="'+id+'">'+icon(d)+title+'</button>').join('')}
        </nav>
        <div class="sw-body">
          <div class="sw-film">
            <video muted playsinline loop controls preload="metadata" poster="gallery/skill-workflow.png" aria-label="Animated walkthrough of four SKILL commands" aria-describedby="sw-description">
              <source src="gallery/skill-workflow.mp4" type="video/mp4">
            </video>
            <a href="gallery/skill-workflow.gif" target="_blank" rel="noopener">Open animated GIF ↗</a>
          </div>
          <div class="sw-drawing">
            <div class="sw-bar">
              <span class="sw-sample">Sample layout</span>
              <button data-action="reset">${icon('M4 4v6h6 M4 10a8 8 0 1 1 1 7')} Reset</button>
            </div>
            <div class="sw-canvas">
              <img src="gallery/skill-layout.svg" width="720" height="432" alt="Four example devices arranged in two rows with a horizontal metal trace between them.">
              <svg class="sw-overlay" viewBox="0 0 720 432" aria-hidden="true"></svg>
              <div class="sw-instances">${positions.map((pos,i)=>'<button data-index="'+i+'" aria-label="Select M'+i+', '+pos+'"><span>M'+i+'</span></button>').join('')}</div>
              <button class="sw-picker" data-action="point" aria-label="Place cross ruler on layout. Enter places it at the centre. Use arrow keys to adjust the origin."></button>
            </div>
            <div class="sw-feedback">
              <span role="status" aria-live="polite" aria-atomic="true"></span>
              <div class="sw-switch" role="group" aria-label="Compare layout">
                <button data-action="before">Before</button><button data-action="after">After</button>
              </div>
            </div>
          </div>
          <div class="sw-side">
            <section data-panel="watch">
              <h3>Four layout shortcuts</h3>
              <p id="sw-description">Watch two instances get labels, place a cross ruler, then compare copying a trace with moving it. Choose a step to try it yourself.</p>
              <div class="sw-keylist">
                <button data-step="labels">Label instances ${key('label')}</button>
                <button data-step="ruler">Place a cross ruler ${key('pick')}</button>
                <button data-step="copy">Copy M3 to M4 ${key('copy-up')}</button>
                <button data-step="move">Move M2 to M3 ${key('move-up')}</button>
              </div>
            </section>
            <section data-panel="labels">
              <h3>Label selected instances</h3>
              <p>Tap a device to change the selection. Each selected instance gets its own name at the centre of its bounding box.</p>
              <div class="sw-choice"><span data-selection></span><button data-action="all">Select all</button></div>
              <button class="sw-run" data-action="label">Create labels ${key('label')}</button>
              <code>CreateLabelsFromInts()</code>
              <p class="sw-check"><strong>Review</strong> Check for overlapping or duplicate labels. The text stays attached to its instance.</p>
            </section>
            <section data-panel="ruler">
              <h3>Measure from one point</h3>
              <p>Tap the layout to set a new origin. Four rulers extend 50 layout units each way along X and Y.</p>
              <button class="sw-run" data-action="centre">Place at centre</button>
              <button class="sw-secondary" data-action="clear">Clear rulers ${key('clear')}</button>
              <code>CrossRule()</code>
              <p class="sw-check"><strong>Review</strong> Press V to clear the previous measurements and pick a new origin. The rulers are guides only.</p>
            </section>
            <section data-panel="metal">
              <h3>Change a metal layer</h3>
              <p>Choose the centre trace’s starting layer. Copy keeps the original trace. Move removes it.</p>
              <div class="sw-layers" role="group" aria-label="Starting metal layer">${colours.slice(1).map((c,i)=>'<button data-layer="'+(i+1)+'" style="--layer:'+c+'">M'+(i+1)+'</button>').join('')}</div>
              <div class="sw-method" role="group" aria-label="Metal operation"><button data-method="copy">Copy</button><button data-method="move">Move</button></div>
              <div class="sw-directions"><button data-action="down"></button><button data-action="up"></button></div>
              <code data-function></code>
              <p class="sw-check"><strong>Review</strong> The XY position stays fixed. Check vias and connectivity in Virtuoso, then run DRC and LVS.</p>
            </section>
            <section data-panel="keys">
              <h3>Layout bindkeys</h3>
              <p>Press a shortcut or tap a row to try it in this example.</p>
              <div class="sw-keylist">${shortcuts.map(([action,label])=>'<button data-shortcut="'+action+'">'+label+key(action)+'</button>').join('')}</div>
            </section>
          </div>
        </div>
        <p class="sw-note">This demo uses sample geometry. It illustrates the shortcuts without running SKILL or verifying a layout.</p>`;
      this.addEventListener('click', e => this.handleClick(e));
      this.reset('watch');
      const video = this.querySelector('video');
      video.addEventListener('error', () => {
        video.hidden = true;
        const gif = document.createElement('img');
        gif.src = 'gallery/skill-workflow.gif';
        gif.alt = 'Animated SKILL walkthrough';
        video.after(gif);
      }, {once:true});
    }

    playPreview() {
      const video = this.querySelector('video');
      if (!video || !this.closest('dialog[open]') || this.state.mode !== 'watch') return;
      video.muted = true;
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches &&
          window.portfolioMotionEnabled !== false && !navigator.connection?.saveData) {
        video.play().catch(() => { /* Native controls remain available. */ });
      }
    }

    reset(mode = 'labels') {
      this.state = initial();
      this.state.mode = mode;
      this.render();
    }

    handleClick(event) {
      const button = event.target.closest('button');
      if (!button || button.disabled) return;
      const { mode, index, method, action, shortcut, layer, step } = button.dataset;
      const s = this.state;
      if (step) {
        const metal = step === 'copy' || step === 'move';
        this.state = {...initial(), mode:metal ? 'metal' : step, metal:step === 'move' ? 2 : 3,
          operation:step === 'move' ? 'move' : 'copy'};
        this.render();
        this.querySelector('[data-mode="'+this.state.mode+'"]').focus({preventScroll:true});
        this.querySelector('.sw-canvas').scrollIntoView({block:'nearest'});
        return;
      } else if (mode) {
        s.mode = mode;
      } else if (shortcut) {
        this.command(shortcut);
        return;
      } else if (index !== undefined) {
        s.selected[index] = !s.selected[index];
        s.applied = false;
      } else if (layer) {
        s.metal = Number(layer);
        s.direction = s.metal === 6 ? -1 : 1;
        s.metalDone = false;
      } else if (method) {
        s.operation = method;
        s.metalDone = false;
      } else if (action === 'all') {
        s.selected.fill(!s.selected.every(Boolean));
        s.applied = false;
      } else if (action === 'reset') {
        this.state = {...initial(), mode:s.mode};
      } else if (action === 'before' || action === 'after') {
        s.before = action === 'before';
        this.render();
        return;
      } else if (action === 'centre' || action === 'point') {
        if (action === 'point' && event.detail) {
          const b = this.querySelector('.sw-canvas img').getBoundingClientRect();
          const fraction = x => Math.min(1,Math.max(0,x));
          s.origin = [720*fraction((event.clientX-b.left)/b.width),432*fraction((event.clientY-b.top)/b.height)];
        } else s.origin = [360,216];
      } else {
        this.command(['down','up'].includes(action) ? s.operation+'-'+action : action);
        return;
      }
      this.state.before = false;
      this.render();
      if (mode === 'watch') this.playPreview();
    }

    command(action) {
      const s = this.state;
      const fromKeys = s.mode === 'keys' || s.mode === 'watch';
      s.before = false;
      if (action === 'label') {
        s.mode = 'labels';
        s.applied = s.selected.some(Boolean);
      } else if (action === 'pick' || action === 'clear') {
        s.mode = 'ruler';
        s.origin = null;
      } else {
        const [method,direction] = action.split('-');
        s.mode = 'metal';
        const step = direction === 'up' ? 1 : -1;
        if (s.metal+step < 1 || s.metal+step > 6) {
          s.metalDone = false;
          this.render();
          this.querySelector('[role=status]').textContent = 'M'+s.metal+' is the limit. Choose another starting layer.';
          return;
        }
        s.operation = method;
        s.direction = step;
        s.metalDone = true;
      }
      this.render();
      if (action === 'pick') this.querySelector('.sw-picker').focus({preventScroll:true});
      else if (fromKeys) this.querySelector('[data-mode="'+s.mode+'"]').focus({preventScroll:true});
      if (fromKeys || action === 'pick') this.querySelector('.sw-canvas').scrollIntoView({block:'nearest'});
    }

    handleKey(event) {
      if (event.altKey || event.metaKey || event.isComposing || event.repeat) return;
      const k = event.key.toLowerCase();
      const s = this.state;
      const arrows = {arrowup:[0,-12],arrowdown:[0,12],arrowleft:[-12,0],arrowright:[12,0]};
      let command;
      if (event.shiftKey && !event.ctrlKey && (event.code === 'Digit8' || (!event.code && (k === '*' || k === '8')))) command = 'label';
      else if (event.shiftKey && !event.ctrlKey && k === 'd') command = 'clear';
      else if (!event.ctrlKey && !event.shiftKey && k === 'v') command = 'pick';
      else if (event.ctrlKey !== event.shiftKey && (k === 'arrowup' || k === 'arrowdown'))
        command = (event.ctrlKey ? 'copy-' : 'move-') + k.slice(5);
      else if (s.mode === 'ruler' && event.target.matches('.sw-picker') && arrows[k] && !event.ctrlKey && !event.shiftKey) {
        event.preventDefault();
        s.origin = (s.origin || [360,216]).map((v,i)=>Math.min(i ? 432 : 720,Math.max(0,v+arrows[k][i])));
        s.before = false;
        this.render();
      }
      if (command) {
        event.preventDefault();
        this.command(command);
      }
    }

    render() {
      const s = this.state, el = selector => this.querySelector(selector);
      const count = s.selected.filter(Boolean).length;
      const active = s.mode === 'keys' ? 'labels' : s.mode;
      const hasResult = active === 'labels' ? s.applied : active === 'metal' ? s.metalDone : !!s.origin;
      const after = hasResult && !s.before;
      const to = s.metal+s.direction;
      this.dataset.tool = s.mode;
      el('.sw-film').hidden = s.mode !== 'watch';
      el('.sw-drawing').hidden = s.mode === 'watch';
      if (s.mode !== 'watch') el('video').pause();
      this.querySelectorAll('[data-panel]').forEach(p => p.hidden = p.dataset.panel !== s.mode);
      this.querySelectorAll('[data-mode],[data-method],[data-layer]').forEach(b => {
        const on = b.dataset.mode === s.mode || b.dataset.method === s.operation || Number(b.dataset.layer) === s.metal;
        b.setAttribute('aria-pressed',String(on));
      });
      el('.sw-switch').hidden = !hasResult || s.mode === 'keys';
      el('[data-action=before]').setAttribute('aria-pressed',String(s.before));
      el('[data-action=after]').setAttribute('aria-pressed',String(!!after));
      el('.sw-instances').hidden = s.mode !== 'labels';
      el('.sw-picker').hidden = s.mode !== 'ruler';
      el('[data-action=label]').disabled = count === 0;
      el('[data-action=clear]').disabled = !s.origin;
      el('[data-selection]').textContent = count+' of 4 selected';
      el('[data-action=all]').textContent = count === 4 ? 'Clear selection' : 'Select all';
      this.querySelectorAll('[data-index]').forEach((b,i) => {
        b.setAttribute('aria-pressed',String(s.selected[i]));
        b.firstElementChild.hidden = !after || !s.selected[i];
      });
      this.querySelectorAll('[data-action=up],[data-action=down]').forEach(b => {
        const up = b.dataset.action === 'up';
        const target = s.metal+(up ? 1 : -1);
        b.disabled = target < 1 || target > 6;
        b.innerHTML = (up ? '↑ ' : '↓ ') + (b.disabled ? (up?'Upper limit':'Lower limit') : 'To M'+target) + key(s.operation+'-'+b.dataset.action);
      });
      el('[data-function]').textContent = (s.operation==='copy'?'Copy':'Cut')+'MetalLayer'+(s.direction>0?'Up':'Down')+'()';
      let overlay = '', status;
      const svg = el('.sw-overlay');
      svg.setAttribute('viewBox','0 0 720 432');
      el('.sw-canvas img').style.transform = '';
      if (s.mode === 'keys') {
        status = 'Shortcuts work only inside this demo.';
      } else if (s.mode === 'labels') {
        status = after ? count+' label'+(count===1?'':'s')+' attached to '+s.selected.flatMap((on,i)=>on?['M'+i]:[]).join(', ')+'.'
          : count ? 'Gold outlines mark your selection.' : 'Select at least one instance.';
      } else if (s.mode === 'ruler') {
        if (after) {
          const [x,y] = s.origin;
          // Fit all four endpoints, including when the picked origin is near an edge.
          const scale = Math.min(1,360/(Math.abs(x-360)+160),216/(Math.abs(y-216)+160));
          const w = 720/scale, h = 432/scale;
          svg.setAttribute('viewBox',[(720-w)/2,(432-h)/2,w,h].join(' '));
          el('.sw-canvas img').style.transform = 'scale('+scale+')';
          overlay = crosshair(s.origin);
        }
        status = after ? '4 rulers · ±50 units on X and Y' : 'Pick a point on the layout.';
      } else {
        const layer = after ? to : s.metal;
        const copied = after && s.operation === 'copy';
        const c = colours[layer];
        overlay = '<rect x="78" y="202" width="564" height="28" fill="#060d17" stroke="'+c+'" stroke-width="2"/>'+
          '<path d="M80 216H640" stroke="'+c+'" stroke-width="20" opacity=".7"/>'+
          (copied?'<path d="M80 216H640" stroke="'+colours[s.metal]+'" stroke-width="7" stroke-dasharray="12 6"/>':'')+
          '<rect x="296" y="193" width="128" height="46" rx="6" fill="#09111e" stroke="'+c+'"/>'+
          '<text x="360" y="224" fill="'+c+'" font-size="25" text-anchor="middle" font-weight="bold">'+(copied?'M'+s.metal+' + ':'')+'M'+layer+'</text>';
        status = after ? (copied?'Copied':'Moved')+' from M'+s.metal+' to M'+to+'.' : 'Selected trace · M'+s.metal;
      }
      svg.innerHTML = overlay;
      el('[role=status]').textContent = status;
    }
  }

  customElements.define('skill-workflow',SkillWorkflow);
})();
