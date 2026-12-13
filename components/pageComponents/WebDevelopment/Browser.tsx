import { useState } from 'react';
import { Advance, Code, Flow, Lab, Mountain, Panel, Pick, Slider } from './Kit';
import s from './lab.module.css';

export function Request() {
  const [error, setError] = useState(0);
  const [step, setStep] = useState(0);
  const page = error === 1 ? 'hike' : 'hikes';
  const max = error === 1 ? 2 : 4;
  const states = [
    'The browser separates the address into a scheme, a host and a path. The path tells the server which page to find.',
    'The browser sends GET /' + page + ' to example.org. No response has arrived yet.',
    error === 1 ? '404 means the server could not find /hike. Change the page path and try again.' :
      '200 means the server returned HTML. The browser builds a tree of elements and discovers a stylesheet.',
    error === 2 ? 'The CSS request returned 404. The page itself succeeded, so its words can still appear.' :
      'The browser matches the downloaded CSS rules to the elements in the page.',
    error === 2 ? 'The browser paints the HTML using default styles. Inspect the stylesheet path in Network.' :
      'Layout assigns positions and sizes. Paint draws the styled heading and the trail markers.',
  ];
  return <Lab question="If the stylesheet goes missing, will the page still load? Follow the requests to find out."
    controls={<><Pick label="Simulate" options={['All files', 'Missing page', 'Missing CSS']} index={error}
      onPick={i => { setStep(0); setError(i); }} /><Advance step={step} max={max} move={setStep} next={['Send Request', 'Read Response', 'Load CSS', 'Paint Page'][step]} /></>}
    steps={['Read the URL. HTTPS sets the connection protocol, example.org names the host and the rest is the path.',
      'Open Developer Tools → Network and reload a page. Look for the document, then the files it requested.',
      'Inspect a response status and its body. One broken file can change the page even when the document succeeds.']}
    result={states[step]} further={['Practice HTTP status codes', '/skills/apis?concept=status']}>
    <div className={s.url}><span>https://<small>Scheme</small></span><span>example.org<small>Host</small></span><span>/{page}<small>Path</small></span></div>
    <Flow active={step} labels={['Address','Request','HTML','CSS','Paint'].slice(0,max + 1)} />
    <div className={s.pair}>
      <Panel title="Network · simulation">
        <div className={s.network}>GET /{page}<b>{step === 0 ? 'Ready' : step === 1 ? 'Pending' : error === 1 ? '404' : '200'}</b></div>
        {step >= 2 && error !== 1 && <div className={s.network}>GET /style.css<b>{step === 2 ? 'Pending' : error === 2 ? '404' : '200'}</b></div>}
        <Code>{step < 2 ? 'Waiting for HTML…' : error === 1 ? '404 Not Found' :
          '<h1>Trails</h1>\n<p>Ridge · Lake · Pine</p>'}</Code>
      </Panel>
      <Panel title="Browser preview">
        {step < max ? <p className={s.blank}>Waiting for the page…</p> : error === 1 ? <b>404 · Page missing</b> :
          error === 2 ? <div style={{fontFamily:'serif'}}><strong style={{fontSize:'2em'}}>Trails</strong><p>Ridge · Lake · Pine</p></div> :
          <><Mountain /><div className={s.trails}><strong>Trails</strong> Ridge · Lake · Pine</div></>}
      </Panel>
    </div>
  </Lab>;
}

export function Markup() {
  const [kind, change] = useState(0);
  const [level, nest] = useState(0);
  const tag = level ? 'h4' : 'h2';
  const html = kind ? '<div>Guides</div>\n<div>Home · Maps</div>\n<div>Walks</div>\n<div>Ridge · Lake</div>' :
    `<header><h1>Guides</h1></header>
<nav><a href="/">Home</a>
  <a href="/maps">Maps</a></nav>
<main>
  <${tag}>Walks</${tag}>
  <ul><li>Ridge</li><li>Lake</li></ul>
</main>`;
  return <Lab question="Can two similar pages give someone using a screen reader different ways to navigate?"
    controls={<><Pick label="Structure" options={['Semantic HTML','Plain divs']} index={kind} onPick={change} />
      {!kind && <Pick label="Section heading" options={['h2','h4']} index={level} onPick={nest} />}</>}
    result={kind ? 'The text is visible, but there are no headings, links or list items to jump to. A div alone supplies no such meaning.' :
      level ? 'The outline jumps from level 1 to 4. Use h2 for a direct section of this page and adjust the appearance with CSS.' :
      'A reader can jump to the main content, find Walks beneath Guides and hear a list of two items.'}
    steps={['Use a header for introductory content, nav for navigation and main for the primary content.',
      'Nest headings according to their meaning. Heading levels give people an outline of the page.',
      'Use real links for destinations and list items for related choices. Review the accessibility tree in developer tools.']}>
    <div className={s.pair}><Code>{html}</Code>
    <Panel title="Simplified accessibility tree">
      {kind ? <div>Guides<br/>Home · Maps<br/>Walks<br/>Ridge · Lake</div> :
      <div className={s.tree}><b>Banner</b><div>H1 · Guides</div><b>Navigation</b><div>Link · Home<br/>Link · Maps</div>
        <b>Main</b><div><strong>{tag.toUpperCase()} · Walks</strong><br/>List · 2 items<div>Ridge<br/>Lake</div></div></div>}
    </Panel></div>
  </Lab>;
}

export function Paths() {
  const [i, select] = useState(0);
  const [root, move] = useState(0);
  const paths = ['images/peak.svg','../images/peak.svg','/images/peak.svg','../Images/peak.svg'];
  const folder = root ? '/' : '/guide/';
  const source = folder + 'pages/walks.html';
  const path = new URL(paths[i], 'https://example.org' + source).pathname;
  const ok = path === folder + 'images/peak.svg';
  return <Lab question="Which path will still find the picture when you move the whole site into a subfolder?"
    controls={<><Pick label="Site location" options={['/guide/','/']} index={root} onPick={move} />
      <Pick label="Image path" options={paths} index={i} onPick={select} /></>}
    result={ok ? '200 · The resolved address matches the file. Try moving the site and check again.' :
      '404 · ' + (i === 0 ? 'The browser looked for images inside pages. Go up one folder with ../ first.' :
        i === 3 ? 'This server distinguishes Images from images. Match the capitalization exactly.' :
        'A leading slash starts at the domain root. It skipped the guide folder.')}
    steps={['Start in the folder containing the current HTML file. Both href on links and src on images resolve relative URLs.',
      'Each ../ moves up one folder. A leading slash instead starts at the root of the host.',
      'Compare the resolved path, file extension and capitalization with the published files.']}>
    <div className={s.pair}><Panel title="Published files"><div className={s.tree}><strong>{folder}</strong>
      <div>pages/<div><b>walks.html</b> · you are here</div></div><div>images/<div><b>peak.svg</b> · target</div></div></div>
    </Panel><Panel title="What the browser requests"><Code>{`<img src="${paths[i]}"\n     alt="Snowy peak">`}</Code>
    {ok ? <Mountain alt="Snowy peak"/> : <p className={s.blank}>Missing image · Snowy peak</p>}
    <code>{path}</code></Panel></div>
  </Lab>;
}

export function BoxModel() {
  const [padding, pad] = useState(16);
  const [margin, space] = useState(12);
  const [border, line] = useState(4);
  const [mode, set] = useState(0);
  const content = 144 - (mode ? 2 * (padding + border) : 0);
  const box = content + 2 * (padding + border);
  return <Lab question="The CSS width is 144px. Will the outside edge of the border still fit in 160px?"
    controls={<><Pick label="box-sizing" options={['content-box','border-box']} index={mode} onPick={set}/>
      <Slider label="Padding" value={padding} max={28} set={pad}/><Slider label="Border" value={border} max={8} set={line}/>
      <Slider label="Margin" value={margin} max={20} set={space}/></>}
    result={`${box <= 160 ? 'Fits' : 'Too wide'} · ${content} + 2 × (${padding} + ${border}) = ${box}px across the border. Including both margins, reserve ${box+2*margin}px.`}
    steps={['The content holds your text. Padding makes space inside the border. Margin separates neighboring boxes.',
      'With content-box, padding and borders add to the declared width. Count both sides.',
      'With border-box, padding and borders take space out of the declared width. Margins still sit outside.']}>
    <div className={s.pair}>
      <div className={s.center}><div className={s.margin} style={{padding:margin}}>
        <div className={s.padding} style={{padding,borderWidth:border,boxSizing:mode ? 'border-box' : 'content-box',width:144}}>
          <div className={s.content}>{content}px</div></div></div>
        <div className={s.measure}>{box}px border box</div></div>
      <div className={s.legend}>{['Content','Padding','Border','Margin'].map((t,i)=>
        <div key={t}><i/>{t}<b>{[content,padding,border,margin][i]}px</b></div>)}</div>
    </div>
  </Lab>;
}

export function Cascade() {
  const [pick, set] = useState(1);
  const [reverse, swap] = useState(0);
  const rules = [
    ['article','16px','Inherited'], ['p','20px','0,0,1'], ['.intro','26px','0,1,0'], ['.lead','32px','0,1,0'], ['#title','36px','1,0,0']
  ];
  const order = (reverse ? [0,1,3,2,4] : [0,1,2,3,4]).filter(n => n <= pick);
  const winner = order[order.length-1];
  return <Lab question="Will moving a rule to the bottom make it win? Try two classes, then add an ID."
    controls={<><Pick label="Matching rules" options={['Parent only','+ Tag','+ Class','+ Second class','+ ID']} index={pick} onPick={set}/>
      <Pick label="Class order" options={['Intro first','Lead first']} index={reverse} onPick={swap}/></>}
    result={`${rules[winner][0]} supplies ${rules[winner][1]}. ` + [
      'The paragraph inherits the size from its parent.', 'A direct declaration replaces the inherited value.',
      'A class outweighs a tag.', 'The classes tie, so the later rule wins.', 'An ID outweighs either class, regardless of their order.'
    ][pick]}
    steps={['These examples are ordinary author rules in the same layer. First find the selectors that match the element.',
      'Compare IDs, then classes, then element names. Resolve a tie by reading the matching rules in source order.',
      'If no rule supplies the font size, the paragraph inherits it. Check the winning declaration in the Styles panel.']}>
    <div className={s.pair}><Panel title="Styles · selector weight">
      {order.map(n => <div key={n} className={s.rule} data-win={n===winner}>
        <code>{rules[n][0]} {'{'} font-size: {rules[n][1]} {'}'}</code>
        <small>{rules[n][2]} {n === winner && '✓ Applied'}</small></div>)}</Panel>
      <Panel title="Rendered text"><Code>{'<article>\n  <p id="title" class="intro lead">\n    Trail map\n  </p>\n</article>'}</Code>
        <p style={{fontSize:rules[winner][1], marginTop:12}}>Trail map</p></Panel></div>
  </Lab>;
}

export function Responsive() {
  const [width, resize] = useState(620);
  const [type, set] = useState(0);
  const [query, enable] = useState(1);
  const count = query && width >= 800 ? 3 : query && width >= 500 ? 2 : 1;
  const flex = type === 1;
  const basis = `calc((100% - ${(count-1)*12}px) / ${count})`;
  const rule = (n:number) => flex ? `.tile { flex: 1 0 calc((100% - ${(n-1)*12}px) / ${n}); }` : `.grid { grid-template-columns: repeat(${n}, 1fr); }`;
  return <Lab question="Where will the fifth tile go? Resize the preview, then switch between a grid and wrapping rows."
    controls={<><Pick label="Layout" options={['Grid','Flexbox']} index={type} onPick={set}/>
      <Pick label="Media queries" options={['Off','On']} index={query} onPick={enable}/>
      <Slider label="Viewport" value={width} min={320} max={1000} step={10} set={resize}/></>}
    result={`${width}px · ${count} ${count===1?'column':'columns'} per full row. ` +
      (count === 1 ? (query ? 'The mobile layout stays in effect below 500px.' : 'Without the media rules, the one-column base applies at every width.') :
      flex ? 'Items in the last row grow to share its remaining space.' : 'Every row follows the same tracks, so empty cells stay empty.')}
    steps={['Write a one-column layout first. Test it at the narrowest size you expect.',
      'At 500px, allow two columns. At 800px, the later matching rule sets three. The preview scales the whole viewport to fit.',
      'Flexbox distributes space one line at a time. Grid aligns tracks across rows. Look at the bottom row to see the difference.']}>
    <svg viewBox="0 0 1020 294" className={s.device} role="img" aria-label={`${width}px viewport with five tiles across ${Math.ceil(5/count)} rows`}>
      <rect x={(1020-width)/2} y="4" width={width} height="284" rx="14" fill="var(--paper-raised)" stroke="var(--line-strong)" strokeWidth="3"/>
      <foreignObject x={(1020-width)/2+14} y="17" width={width-28} height="258">
        <div className={s.demoLayout} style={{display:flex?'flex':'grid',gridTemplateColumns:`repeat(${count},1fr)`}}>
          {[1,2,3,4,5].map(n=><div key={n} style={{flex:`1 0 ${basis}`}}>{n}</div>)}
        </div>
      </foreignObject>
    </svg>
    <Code>{(flex ? '.grid { display: flex; flex-wrap: wrap; gap: 12px; }' : '.grid { display: grid; gap: 12px; }') + '\n' + rule(1) +
      (query ? `\n@media (min-width: 500px) { ${rule(2)} }\n@media (min-width: 800px) { ${rule(3)} }` : '')}</Code>
  </Lab>;
}

export function DocumentPreview() {
  const [part, choose] = useState(0);
  const [fields, setFields] = useState(['Field notes', 'A walk at sunrise', 'The path follows the ridge.']);
  const tags = ['title','h1','p'];
  const lines = fields.map((text,i) => {
    // Always show a literal text node, even if the learner types markup.
    const safe = text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
    return <span key={i} className={part===i ? s.highlight : undefined}>{`  <${tags[i]}>${safe}</${tags[i]}>`}</span>;
  });
  return <Lab question="Which words belong in the browser tab, and which appear on the page? Pick a tag and edit its text."
    controls={<><Pick label="HTML tag" options={tags} index={part} onPick={choose}/>
      <label className={s.editor}>Text inside &lt;{tags[part]}&gt;
        <input maxLength={50} value={fields[part]} onChange={e=>setFields(fields.map((t,i)=>i===part?e.target.value:t))}/>
      </label></>}
    result={fields[part].trim() ? ['The title is metadata in the head. It changes the tab label while the visible heading stays the same.',
      'The h1 introduces the page in the body. It can differ from the title in the tab.',
      'The paragraph is body content. It follows the heading in the same order as the source.'][part] :
      'The selected element has no text. Add a short description so people can tell what it means.'}
    steps={['Create an index.html file in a folder. The doctype selects standards mode and lang identifies the document language.',
      'Put metadata in head. The viewport setting lets mobile browsers use the device width for layout.',
      'Put visible content in body. Save the file, open it in a browser and refresh after each edit.']}>
    <div className={s.pair}>
      <Code>{'<!doctype html>\n<html lang="en">\n<head>\n  <meta charset="utf-8">\n  <meta name="viewport"\n    content="width=device-width, initial-scale=1">\n'}{lines[0]}{'\n</head>\n<body>\n  <img src="peak.svg" alt="">\n'}{lines[1]}{'\n'}{lines[2]}{'\n</body>\n</html>'}</Code>
      <div className={s.panel}>
        <div className={s.tabs}><span data-selected={part===0}>{fields[0] || 'index.html'}</span></div>
        <div className={s.inside}>
          <Mountain />
          <div data-selected={part===1} className={s.sampleHeading}>{fields[1]}</div>
          <p data-selected={part===2}>{fields[2]}</p>
        </div>
      </div>
    </div>
  </Lab>;
}
