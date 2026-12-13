import { useState } from 'react';
import { Advance, Code, Flow, Lab, Mountain, Panel, Pick } from './Kit';
import s from './lab.module.css';

const defects = [
  { test:'Narrow screen', report:'In the narrow preview, the last word gets cut off. Allow the text to wrap and retest at the same width.',
    before:'white-space: nowrap;', after:'white-space: normal;', reason:'The label can wrap within the available width.' },
  { test:'Keyboard', report:'After the first link, Tab skips Map. Use a real link with an href and repeat the same keyboard test.',
    before:'<span>Map</span>', after:'<a href="map.html">Map</a>', reason:'The browser includes the link in the Tab order.' },
  { test:'Image', report:'With images disabled, the location is lost. Add the location to the text alternative and check again.',
    before:'alt=""', after:'alt="Snowy summit at dawn"', reason:'The description now conveys the scene when the image is unavailable.' }
];

export function Review() {
  const [test, set] = useState(0);
  const [note, pick] = useState(-1);
  const [fixed, fix] = useState(false);
  const [checked, retest] = useState(false);
  const bug = defects[test];
  function change(i:number) { set(i); pick(-1); fix(false); retest(false); }
  return <Lab question="Which review note gives the author enough information to reproduce the problem? Choose one, then verify the fix."
    controls={<Pick label="Test case" options={defects.map(x=>x.test)} index={test} onPick={change}/>}
    result={checked ? 'Retest passed. '+bug.reason : fixed ? 'The edit is in place. Repeat the original test to verify the result.' :
      note<0 ? 'Compare the observed problem with the two comments.' : note===test%2 ?
        'This note names the conditions, the problem and a specific change. Apply it now.' : 'That note leaves the author guessing. Which action exposed the problem?'}
    steps={['Describe one observable issue and the exact conditions that reveal it.',
      'Explain the impact and suggest a small change the author can try.',
      'Repeat the same test after the change. Check the result before marking the issue resolved.']}>
    <div className={s.pair}>
      <Panel title={fixed?'Revised preview':'Original preview'}>
        {test===0 ? <div className={s.clipping} style={{whiteSpace:fixed?'normal':'nowrap'}}>Explore the walking routes around the lake</div> :
         test===1 ? <div className={s.row}><span>1 · Home</span><span>{fixed?'2 · Map':'Map · skipped'}</span><span>{fixed?'3':'2'} · Help</span></div> :
         <div className={s.blank}>{fixed?'Snowy summit at dawn':'Image unavailable · no description'}</div>}
        <Code>{fixed?bug.after:bug.before}</Code>
      </Panel>
      <Panel title="Choose a review note">
        {[0,1].map(i=><button className={s.note} key={i} disabled={fixed} aria-pressed={note===i} onClick={()=>pick(i)}>
          {i===test%2 ? bug.report : 'The design feels off. Can you make it easier to use?'}</button>)}
      </Panel>
    </div>
    <div className={s.actions}><button disabled={fixed || note!==test%2} onClick={()=>fix(true)}>Apply Fix</button>
      <button disabled={!fixed||checked} onClick={()=>retest(true)}>Retest</button></div>
  </Lab>;
}

export function Git() {
  const [step, set] = useState(0);
  const [change, pick] = useState(0);
  const issue = change===1;
  const merged = step===4 && !issue;
  const edit = issue ? 'Map.pdf' : 'map.pdf';
  return <Lab question="At what point does a proposed link change appear on the main branch? Follow the two branches."
    controls={<><Pick label="Proposed link" options={['map.pdf','Map.pdf']} index={change} onPick={i=>{pick(i);set(0);}}/>
      <Advance step={step} max={4} move={set} next={['Create Branch','Commit Edit','Push and Open PR','Review Change'][step]}/></>}
    result={['Both work and review start from a saved version on main. The published file is named map.pdf.',
      'The new branch points to the same commit. Now edit the link in the working copy.',
      'A commit records the staged edit on the branch. The main branch still points to the earlier version.',
      'The pushed branch is available for review. A pull request proposes a change, but main has not moved.',
      issue ? 'Changes requested. Map.pdf does not match map.pdf on this host. Repeat with the corrected spelling.' :
        'Approved and merged in this simulation. The new main commit includes the link. Publishing is a separate step.'][step]}
    steps={['Create a branch to try a change without moving main. Stage the edits you want to commit.',
      'Commit the files locally, push the branch and open a pull request so someone can examine the difference.',
      'Review the change against the actual files. Ask for a correction or approve and merge it.']}>
    <Flow labels={['Start','Branch','Commit','Pull request',issue?'Revise':'Merge']} active={step}/>
    <svg viewBox="0 0 530 135" className={s.branch} role="img" aria-label={`Main has ${merged?'the new link':'the original version'}. ${step>=2?'Edit committed on the link branch.':'No edits committed yet.'}`}>
      <text x="0" y="38">main</text><text x="0" y="112">link</text>
      <path d="M104 32H494" stroke="var(--line-strong)" strokeWidth="4" strokeDasharray="6 6"/>
      <circle cx="104" cy="32" r="10" fill="var(--info)"/>
      {step>=1 && <path d="M104 32C152 32 142 106 195 106H360" stroke="var(--feature)" fill="none" strokeWidth="4"/>}
      {step>=2 && <circle cx="248" cy="106" r="10" fill="var(--feature)"/>}
      {step>=3 && <path d="M360 106C419 106 402 32 470 32" fill="none" stroke={issue&&step===4?'var(--danger)':'var(--feature)'} strokeWidth="4" strokeDasharray={merged?'none':'6 5'}/>}
      {merged && <><path d="M104 32H470" stroke="var(--info)" strokeWidth="4"/><circle cx="470" cy="32" r="10" fill="var(--success)"/></>}
      <text x="125" y="21">{merged?'Original version':'Current version'}</text>
      {step>=2 && <text x="204" y="82">Edit</text>}
      {step>=3 && <text x="345" y="21">{merged?'Merged':step===4?'Revise':'Proposed'}</text>}
    </svg>
    <div className={s.pair}><Code>{`main\n<a href="${merged?edit:'old.pdf'}">Map</a>`}</Code>
      <Code>{step<1?'No branch yet':`link branch\n<a href="${step>=2?edit:'old.pdf'}">Map</a>`}</Code></div>
  </Lab>;
}

export function Publish() {
  const [folder, source] = useState(0);
  const [file, change] = useState(0);
  const [absolute, set] = useState(0);
  const [live, deploy] = useState(false);
  function update(fn:(i:number)=>void) {
    return (i:number)=>{fn(i);deploy(false);};
  }
  const start = file?'home.html':'index.html';
  const path = absolute?'/style.css':'style.css';
  const missing = Boolean(folder || file);
  const status = !live ? 'Ready' : missing ? '404 · No home page' : absolute ? '200 · CSS missing' : '200 · Styled page';
  return <Lab question="The page looks right locally. Will it work at a project URL? Test a simulated GitHub Pages deployment."
    controls={<><Pick label="Source on main" options={['/docs','/ (root)']} index={folder} onPick={update(source)}/>
      <Pick label="Start file" options={['index.html','home.html']} index={file} onPick={update(change)}/>
      <Pick label="Stylesheet" options={['style.css','/style.css']} index={absolute} onPick={update(set)}/>
      <button className={s.primary} disabled={live} onClick={()=>deploy(true)}>Simulate Publish</button></>}
    result={!live ? 'Predict the outcome, then publish the selected files locally in this example. No account or real deployment is involved.' :
      folder ? 'The site files are inside docs, but this source serves the repository root. Choose /docs to serve its contents at the site URL.' :
      file ? 'This static host expects index.html for a directory URL. Rename home.html and try again.' :
      absolute ? 'The leading slash requested /style.css at the domain root. Remove it to load /guide/style.css.' :
      'Both files loaded. Verify the public URL on a second device and test the links, layout and keyboard controls.'}
    steps={['Keep the entry file and its assets together. Commit and push them to the source branch.',
      'For branch-based GitHub Pages publishing, select the branch and the folder containing the entry file.',
      'After the deployment completes, open the project URL. Check each request in Network if a page or style is missing.']}>
    <Flow labels={['Files', 'Source', 'Published preview']} active={live?2:1}/>
    <div className={s.pair}>
      <Panel title="Repository · main"><div className={s.tree}><b>guide/</b><div>docs/<div>{start}<br/>style.css</div></div></div>
        <Code>{`<link rel="stylesheet"\n      href="${path}">`}</Code></Panel>
      <Panel title="example.github.io/guide/"><b>{status}</b>
        {!live ? <div className={s.blank}>Preview appears here</div> : missing ? <div className={s.blank}>File not found</div> :
          <>{!absolute && <Mountain/>}<div className={absolute?'':s.trails}>Trail guide</div>
            <code>{absolute?'/style.css · 404':'/guide/style.css · 200'}</code></>}
      </Panel>
    </div>
  </Lab>;
}
