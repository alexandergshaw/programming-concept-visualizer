import { useState } from 'react';
import { Code, Lab, Mountain, Panel, Pick, Slider } from './Kit';
import s from './lab.module.css';

// Neutral sRGB samples use one channel value for red, green and blue.
export function onWhite(channel: number) {
  const v = channel / 255;
  const luminance = v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  return 1.05 / (luminance + 0.05);
}

export function Contrast() {
  const [gray, set] = useState(150);
  const [choice, choose] = useState(0);
  const [decorative, toggle] = useState(0);
  const alt = ['photo.svg', 'The sun beside a snowy mountain peak', ''][choice];
  const ratio = onWhite(gray);
  const altGood = decorative ? choice === 2 : choice === 1;
  return <Lab question="Can you make the caption readable and give the image the right description for its purpose?"
    controls={<><Slider label="Text gray" value={gray} set={set} max={255} unit=""/>
      <Pick label="Image purpose" options={['Illustration','Decoration']} index={decorative} onPick={toggle}/>
      <Pick label="Alt text" options={['File name','Description','Empty']} index={choice} onPick={choose}/></>}
    result={<>{ratio >= 4.5 ? 'Contrast passes.' : 'Darken the caption to reach 4.5 to 1.'} {altGood ?
      decorative ? 'Empty alt text allows a screen reader to skip this decoration.' : 'The description conveys the scene without relying on sight.' :
      decorative ? 'This image repeats the nearby text. Try empty alt text.' : 'Use a description so someone who cannot see the image learns what it shows.'}</>}
    steps={['A gray value of 0 is black and 255 is white. Move the slider across 118 and 119 to find the boundary on white.',
      'For normal text, WCAG AA requires at least 4.5 to 1 contrast. Use the calculated value before rounding.',
      'Describe information the surrounding text leaves out. If a picture adds nothing new, use an empty alt attribute.']}>
    <div className={s.pair}>
      <Panel title="Preview · white background"><Mountain alt={alt}/>
        <div aria-hidden="true" style={{textShadow:'none',background:'rgb(100% 100% 100%)',color:`rgb(${gray} ${gray} ${gray})`,padding:12,fontSize:16}}>
          {decorative ? 'The sun beside a snowy mountain peak' : 'View from the trail'}
        </div>
      </Panel>
      <Panel title="Accessibility check">
        <strong className={s.big}>{ratio.toFixed(2)} : 1</strong>
        <div className={s.track}><div style={{width:(ratio-1)*5+'%'}}/><i style={{left:'17.5%'}}/></div>
        <small>Normal text · target 4.5 : 1</small>
        <Code>{`<img src="photo.svg" alt="${alt}">`}</Code>
        <p>Image alternative · {alt || 'Skipped'}</p>
      </Panel>
    </div>
  </Lab>;
}

export function Keyboard() {
  const [mode, set] = useState(0);
  const [open, toggle] = useState(false);
  const [focused, focus] = useState('');
  const [saved, save] = useState(false);
  return <Lab question="Start at the first field and press Tab. Can you reach Details and open it with Enter or Space?"
    controls={<Pick label="Details control" options={['Native button','Plain span']} index={mode}
      onPick={n=>{set(n);toggle(false);focus('');save(false);}}/>}
    result={<>{focused ? `Last focus · ${focused}. ` : ''}{mode ?
      'A plain span has no built-in focus or activation. Tab skips it. Restore the button to operate it from the keyboard.' :
      `The button exposes its name and a state of ${open?'expanded':'collapsed'}. Its visible focus ring follows the keyboard.`}</>}
    steps={['Click the search field, then press Tab or Shift+Tab. Focus follows the order of the controls in HTML.',
      'A native button supports keyboard activation. ARIA describes its state to assistive technology.',
      'Keep aria-expanded in sync with the visible details. Test the same action with a mouse and a keyboard.']}>
    <Panel title="Try the keyboard here">
      <div className={s.row}>
        <label>Find a trail <input placeholder="Start here" onFocus={()=>focus('Search')}/></label>
        {mode ? <span className={s.inert}>Details</span> :
          <button aria-expanded={open} aria-controls="trail-details" onFocus={()=>focus('Details')} onClick={()=>toggle(!open)}>Details</button>}
        <button aria-pressed={saved} onFocus={()=>focus('Save')} onClick={()=>save(!saved)}>{saved?'Saved':'Save'}</button>
      </div>
      <p hidden={!open} id="trail-details">The trail follows the lake for two miles.</p>
    </Panel>
    <div className={s.row}><b>Tab order</b><span>1 · Search</span>{!mode && <span>2 · Details</span>}<span>{mode?2:3} · Save</span></div>
    <Code>{mode ? '<span>Details</span>' : `<button aria-expanded="${open}" aria-controls="trail-details">Details</button>`}</Code>
  </Lab>;
}

export function Gestalt() {
  const [distance, set] = useState(0);
  const [style, match] = useState(0);
  const [weight, emphasize] = useState(0);
  return <Lab question="Which distance belongs to each walk? Change the spacing before you change the type."
    controls={<><Pick label="Proximity" options={['Even gaps','Group pairs']} index={distance} onPick={set}/>
      <Pick label="Similarity" options={['Mixed','Consistent']} index={style} onPick={match}/>
      <Pick label="Hierarchy" options={['Flat','Emphasize titles']} index={weight} onPick={emphasize}/></>}
    result={[distance ? 'Small gaps tie each distance to its trail.' : 'Equal gaps make the middle distance ambiguous.',
      style ? 'Matching shapes signal the same kind of value.' : 'Different shapes suggest unrelated kinds of data.',
      weight ? 'Larger, heavier labels give the eye a starting point.' : 'All text competes for attention.'].join(' ')}
    steps={['Proximity groups nearby elements. Keep a shorter gap within a pair than between pairs.',
      'Similarity links repeated shapes, type treatments and colors. Apply one style to items with the same role.',
      'Hierarchy signals what to read first. Change size and weight, then try scanning the titles alone.']}>
    <div className={s.pair}><Panel title="Trail directory">
      {['Ridge walk','Lake loop'].map((title,i)=><div key={title} style={{marginTop:i ? (distance?30:13) : 0}}>
        <div style={{fontWeight:weight?750:400,fontSize:weight?24:16}}>{title}</div>
        <div className={s.distance} style={{marginTop:distance?2:13}}><i data-round={!!style||!i}/>{i?5:2} miles</div>
      </div>)}
    </Panel><Panel title="Spacing and typography">
      <Code>{`.walk { gap: ${distance?2:13}px; }
.directory { gap: ${distance?30:13}px; }
.title {
  font-size: ${weight?24:16}px;
  font-weight: ${weight?750:400};
}`}</Code>
    </Panel></div>
  </Lab>;
}

export function Encoding() {
  const [value, set] = useState(60);
  const [mode, pick] = useState(0);
  const [labels, show] = useState(1);
  const data = [30, value, 80];
  return <Lab question="Can you spot a five-minute difference without reading the numbers? Hide the values and compare two encodings."
    controls={<><Slider label="Lake" value={value} min={0} max={100} step={5} unit=" min" set={set}/>
      <Pick label="Encode minutes" options={['Length','Shade']} index={mode} onPick={pick}/>
      <Pick label="Values" options={['Hidden','Shown']} index={labels} onPick={show}/></>}
    result={`Lake takes ${value === 80 ? 'the same time as' : Math.abs(value-80)+' minutes '+(value<80?'less':'more')+' than'} Pine. ` +
      (mode ? 'Shade can show a broad pattern, but close values look alike. Restore the numbers.' :
      'A shared zero and equal scale make the endpoints easy to compare.')}
    steps={['Pick one visual property to represent the number. These rows encode the same minutes with bar length or shade.',
      'Keep the scale fixed from 0 to 100. Set Lake to 75 and compare it with Pine.',
      'Give units, labels and exact values so color is never the only way to read the chart.']}
    further={['Explore counts and groups','/skills/data-science?concept=groups']}>
    <Panel title="Walking time · minutes">
      {data.map((v,i)=><div className={s.bar} key={i}>
        <b>{['Ridge','Lake','Pine'][i]}</b>
        <div className={s.track} role="img" aria-label={v+' minutes'}><div style={{width:(mode?100:v)+'%',opacity:mode?v/100:1}}/></div>
        <span>{labels?v:'?'}</span>
      </div>)}
      <div className={s.scale}><span>0</span><span>{mode?'More saturated = longer':'50'}</span><span>100</span></div>
    </Panel>
  </Lab>;
}
