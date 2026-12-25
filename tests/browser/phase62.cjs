// GHIP Phase 6.2 local rehearsal. Run activity-phase6.cjs --phase62.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {expression} = require('../activity/guardCases.cjs');
const {measure} = require('./activity-guards.cjs');
module.exports = async (p,{ad,action,capture,saveProject,fresh,clickVisibleEdge,expressions,context,semantics,upload})=>{
  p.setDefaultTimeout(12000);
  const out = process.env.GHIP_CAPTURE_DIR;
  fs.mkdirSync(out,{recursive:true});
  const pub = await p.context().browser().newPage();
  const ui = s=>ad(p).locator(s);
  const click = name=>p.getByText(name,{exact:true}).first().click();
  await click('Activity Diagram');
  await ui('#doc-status[data-projection-path]').waitFor({state:'attached'});
  const generate=async source=>{
    await action(p,'process-algebra');
    await ui('#pa-source').fill(source);
    await ui('#pa-context').fill(JSON.stringify(context(source)));
    await ui('input[name=pa-layout][value=structured]').check();
    await ui('#pa-load').click();
    assert.equal(await ui('#pa-error').textContent(),'');
    return capture(p);
  };
  async function drag(el,dx,dy) {
    const b=await el.boundingBox(), x=b.x+b.width/2,y=b.y+b.height/2;
    await p.mouse.move(x,y);
    await p.mouse.down();
    await p.mouse.move(x+dx,y+dy,{steps:12});
    await p.mouse.up();
  }
  async function check(doc,name) {
    await action(p,'fit');
    const svg=await capture(p,'export-svg');
    fs.writeFileSync(path.join(out,name+'.svg'),svg);
    fs.writeFileSync(path.join(out,name+'.json'),JSON.stringify(doc));
    assert.doesNotMatch(svg,/NaN|Infinity|seg-handle|lane-resize|node-hit|\uFFFD/);
    await pub.setContent('<style>body{margin:0}</style>'+svg);
    await pub.evaluate(()=>document.fonts.ready);
    const edges=doc.edges.filter(e=>e.label?.startsWith('['));
    for(const root of [ui('#canvas .drawing'),pub.locator('svg')]){
      const {guards,pairs,clipped,hits,annotations}=await root.evaluate(measure,{edges});
      assert.deepEqual([pairs,clipped,hits,annotations],[0,0,0,0],name);
      assert.deepEqual(guards.map(g=>g.label).sort(),edges.map(e=>e.label).sort());
    }
    const crossings=await p.evaluate(data=>{
      const m=window.ActivityModel, d=m.prepare(data).doc, bad=[];
      for(const e of d.edges){
        const pts=m.edgePoints(d,e);
        for(const n of d.nodes.filter(n=>n.id===e.from||n.id===e.to)){
          for(let i=1;i<pts.length;i++){
            const a=pts[i-1],b=pts[i],steps=Math.ceil(Math.hypot(b.x-a.x,b.y-a.y));
            for(let t=1;t<steps;t++){
              const x=a.x+(b.x-a.x)*t/steps,y=a.y+(b.y-a.y)*t/steps;
              if(x>n.x+0.5&&x<n.x+n.width-0.5&&y>n.y+0.5&&y<n.y+n.height-0.5){bad.push([e.id,n.id]);break}
            }
          }
        }
      }
      return bad;
    },doc);
    assert.deepEqual(crossings,[],name);
    console.log('PASS',name,edges.length,'guards');
  }
  const initial=await generate(expression(5));
  await ui('#fresh-layout').selectOption('structured');
  const built=await fresh(p);
  const e=built.edges.find(e=>e.label==='[yes]');
  await clickVisibleEdge(p,e.id);
  const h=ui('.seg-handle[data-id="'+e.id+'"]').first();
  const horizontal=await h.evaluate(el=>el.classList.contains('h'));
  await drag(h,horizontal?0:30,horizontal?30:0);
  const routed=await capture(p);
  assert.ok(routed.edges.find(x=>x.id===e.id).manual);
  assert.deepEqual(routed.activityBranches,initial.activityBranches);
  await check(routed,'fresh-manual');
  const word='[訂單🧭確認𠀀客戶資料處理完成後請繼續驗證交易狀態]';
  const field=ui('input[data-field=label]');
  await field.fill(word);
  await field.press('Tab');
  const long=await capture(p);
  assert.equal(long.edges.find(x=>x.id===e.id).label,word);
  await check(long,'unicode');
  const nativeBranches=await generate(expression(5));
  await action(p,'add-lane');
  const rejected=await capture(p);
  assert.deepEqual(rejected.activityBranches,nativeBranches.activityBranches);
  assert.deepEqual(rejected.lanes,nativeBranches.lanes);
  console.log('PASS native branch lane exclusion preserved');
  // Explicit lanes are a layout feature. Exercise the same topology in the
  // graphical editor, without claiming native PA supports lane assignment.
  async function graphical(doc) {
    const {lanes,nodes,edges,regions}=doc;
    const input={lanes,nodes,edges,regions};
    await ui('#file-input').setInputFiles({name:'layout.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(input))});
    await ui('#doc-status[data-projection-path=none]').waitFor({state:'attached'});
    const imported=await capture(p);
    assert.deepEqual(semantics(imported),semantics(doc));
    return imported;
  }
  await graphical(nativeBranches);
  await action(p,'add-lane');
  await action(p,'add-lane');
  await action(p,'fit');
  const lanes=await capture(p);
  const branch=lanes.edges.find(e=>e.label==='[fifth]');
  const target=lanes.nodes.find(n=>n.id===branch.to);
  const zoom=await ui('#vp').evaluate(el=>el.getScreenCTM().a);
  const x=lanes.lanes[0].width+lanes.lanes[1].width/2;
  await drag(ui('.node-hit[data-id="'+target.id+'"]'),(x-target.x-target.width/2)*zoom,0);
  const moved=await capture(p);
  assert.equal(moved.nodes.find(n=>n.id===target.id).lane,lanes.lanes[1].id);
  assert.deepEqual(semantics(moved),semantics(lanes));
  assert.equal(moved.edges.filter(e=>e.label).length,5);
  await check(moved,'cross-lane');
  const expansion=await generate(expressions[7]);
  await action(p,'add-lane');
  await action(p,'fit');
  const before=await capture(p);
  await drag(ui('.lane-resize').first(),40,0);
  const after=await capture(p);
  assert.notEqual(after.lanes[0].width,before.lanes[0].width);
  assert.deepEqual(semantics(after),semantics(expansion));
  assert.ok(after.regions.some(r=>r.kind==='expansion'));
  await check(after,'expansion-resize');
  const interrupt=await generate(expressions[8]);
  await action(p,'auto-layout');
  const auto=await capture(p);
  assert.deepEqual(semantics(auto),semantics(interrupt));
  assert.ok(auto.regions.some(r=>r.kind==='interruptible'));
  assert.ok(auto.edges.some(e=>e.kind==='interrupt'&&!e.manual));
  await check(auto,'interrupt-auto');
  await click('Shared Libraries');
  await click('Preview Station example');
  await click('Commit import');
  const first=JSON.parse(await saveProject(p));
  assert.ok(first.sharedLibraries.exchange);
  const second=structuredClone(first);
  second.projectId='phase62-latest';
  second.sharedLibraries.exchange.libraryId='new-library';
  const open=async (d,name)=>upload(p,{name,mimeType:'application/json',buffer:Buffer.from(JSON.stringify(d))});
  let release;
  const held=new Promise(r=>release=r);
  await p.route('**/activity-lib/editor.js',async r=>{await held;await r.continue()});
  await p.reload({waitUntil:'domcontentloaded'});
  let confirms=0;
  p.on('dialog',()=>{confirms++});
  await open(first,'older.project.json');
  await p.locator('.app-notice').filter({hasText:'older.project.json'}).waitFor();
  await open(second,'latest.project.json');
  await p.locator('.app-notice').filter({hasText:'latest.project.json'}).waitFor();
  assert.equal(confirms,0);
  release();
  await p.getByText(/Opened project "latest.project.json"/).waitFor();
  await p.unroute('**/activity-lib/editor.js');
  assert.equal(confirms,1);
  const saved=JSON.parse(await saveProject(p));
  assert.equal(saved.projectId,second.projectId);
  assert.deepEqual(saved.sharedLibraries.exchange,second.sharedLibraries.exchange);
  assert.deepEqual(semantics(await capture(p)),semantics(auto));
  console.log('PASS deferred Shared Project, newest only, one confirm');
  const large=await generate(Array(10).fill('('+expression(8)+')').join(' >> '));
  assert.ok(large.nodes.length>=100);
  const largeProject=JSON.parse(await saveProject(p));
  await click('Sequence Diagram');
  await click('Activity Diagram');
  await open(largeProject,'large.project.json');
  await p.getByText(/Opened project "large.project.json"/).waitFor();
  const restored=await capture(p);
  assert.deepEqual(semantics(restored),semantics(large));
  assert.deepEqual(restored.activityBranches,large.activityBranches);
  assert.deepEqual(restored.edges,large.edges);
  console.log('PASS large project',large.nodes.length,large.edges.length);
  await pub.close();
};
