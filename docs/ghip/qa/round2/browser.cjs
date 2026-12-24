const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const assert=require('node:assert/strict'), fs=require('node:fs'), path=require('node:path');
if(process.argv.length<3) throw Error('Specify draft, tab, invalid, pins, legacy, cycle or conflict');
const out=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'ghip-qa2-'));
const file=name=>path.join(out,name);
console.log(out);
const results={};
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME_PATH,headless:true});
 for(const name of process.argv.slice(2)){
  const p=await b.newPage({viewport:{width:1280,height:850}});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('dialog',d=>d.accept());
  p.setDefaultTimeout(4500);
  const text=t=>p.getByText(t,{exact:true}).first().click();
  const ad=p.locator('.activity-workspace');
  const click=s=>ad.locator(s).first().click();
  const tool=s=>click('[data-action="'+s+'"]');
  const pa=()=>tool('process-algebra');
  const manager=()=>text('Shared Libraries');
  const draft=p.getByLabel('Record JSON');
  const shot=id=>p.screenshot({path:file(id+'.png')});
  const save=async(id,project=true)=>{
   const [d]=await Promise.all([p.waitForEvent('download'),project?text('Save Project'):tool('export-json')]);
   await d.saveAs(file(id+'.json'));
   return JSON.parse(fs.readFileSync(file(id+'.json'),'utf8'));
  };
  const open=async id=>p.locator('input[aria-label="Open File (Smart)"]').setInputFiles(file(id+'.json'));
  const add=async row=>{
   await text('New record'); await draft.fill(JSON.stringify(row)); await text('Save record');
   await p.getByLabel('Library records').getByText(row.name,{exact:true}).waitFor();
  };
  const ship={id:'P3',name:'Ship',expression:'iShip . C',references:[]};
  const read=async()=>{
   await pa(); await ad.locator('#ad-library').selectOption('P1');
   await click('#ad-read'); await click('#pa-load');
   await click('#canvas .node-hit[data-id=n1]');
  };
  try{
   await p.goto(process.env.GHIP_ACTIVITY_URL);
   await text('Activity Diagram');
   await manager();await text('Preview Station example');await text('Commit import');
   await p.getByLabel('Library records').getByText('Main',{exact:true}).waitFor();
   if(name==='invalid'){
    await add(ship);await manager();
    const good=await save('good'),bad=structuredClone(good);
    bad.sharedLibraries.exchange.processes[2].id='P1';
    fs.writeFileSync(file('bad.json'),JSON.stringify(bad));
    await open('bad');
    const msg=await p.locator('.app-notice.is-error').first().textContent();
    assert.match(msg,/Duplicate library ID: P1/);
    const next=await save('after-invalid');
    assert.deepEqual(next.sharedLibraries.exchange,good.sharedLibraries.exchange);
    assert.deepEqual(next.diagrams.activity,good.diagrams.activity);
    results.invalid={duplicateRejected:true,unchanged:true};
   }else if(name==='pins'){
    await manager();await p.setViewportSize({width:1080,height:800});
    const sample=structuredClone(require('../../../../tests/activity/phase3Cases.cjs').calls);
    sample.context.interactions.iOp.arguments=['boxWithLongUnbrokenArgumentNameForNarrowInspector'];
    await pa();
    await ad.locator('#pa-source').fill(sample.source);
    await ad.locator('#pa-context').fill(JSON.stringify(sample.context));
    await click('#pa-load'); await click('#canvas .node-hit[data-id=n2]');
    const arg=ad.locator('[data-argument-pin]');
    await arg.selectOption({index:1});await ad.locator('[data-result-pin]').selectOption({index:1});
    await arg.scrollIntoViewIfNeeded();
    const overflow=await arg.evaluate(x=>{
     const box=x.closest('#props').getBoundingClientRect();
     return [...x.closest('fieldset').querySelectorAll('input, select')].filter(n=>n.getBoundingClientRect().right>box.right+1).length;
    });
    await shot('pins');await click('[data-cmd=map-values]');
    const op=d=>d.nodes.find(n=>n.id==='n2').invocation;
    const expected=op(await save('mapped',false));
    assert.ok(expected.resultPin&&expected.argumentPins[0]);
    await tool('undo');assert.ok(!op(await save('undo',false)).resultPin);
    await tool('redo');assert.deepEqual(op(await save('redo',false)),expected);
    await save('pins',true);await p.reload();await text('Activity Diagram');await ad.locator('#canvas .node-hit').first().waitFor();await open('pins');
    console.log('reopen',await p.locator('.app-notice').first().textContent());
    await ad.locator('#canvas .node-hit[data-id=n2]').waitFor();
    for(const layout of ['smart','structured']){
     await ad.locator('#fresh-layout').selectOption(layout);await tool('fresh-projection');
     await ad.locator('#toast').filter({hasText:layout}).waitFor({state:'attached'});
     assert.deepEqual(op(await save(layout,false)),expected);
    }
    results.pins={overflow,expected};assert.equal(overflow,0);
   }else if(name==='legacy'){
    await manager();
    const bytes=require('node:child_process').execFileSync('git',['show','1ee164d:docs/ghip/qa/phase5-1772ce7/mixed/behavioral-diagrams.project.json']);
    const old=JSON.parse(bytes);assert.ok(!old.sharedLibraries?.exchange);
    fs.writeFileSync(file('old.json'),bytes);await open('old');
    await ad.locator('#canvas .node-hit[data-id=source]').waitFor();
    const current=await save('roundtrip');
    assert.ok(!current.sharedLibraries?.exchange);
    const doc=await save('legacy',false);
    assert.equal(doc.edges.find(e=>e.id==='read').weight,'batchSize');
    results.legacy={noExchange:true,weight:'batchSize'};
   }else if(name==='tab'){
    await add(ship);
    await draft.fill(JSON.stringify({...ship,name:'UnsavedEdit'}));await shot('tab-before');
    const dialogs=[];p.on('dialog',d=>dialogs.push(d.type()));
    await text('Sequence Diagram');await text('Activity Diagram');
    if(!await p.getByText('New record',{exact:true}).isVisible())await manager();
    const value=await draft.count()?JSON.parse(await draft.inputValue()).name:null;
    results.tab={afterReturn:value,dialogs};
    await shot('tab');
    assert.ok(value==='UnsavedEdit'||dialogs.length>0,'Draft discarded without warning');
   }else if(name==='draft'){
    await add(ship); await manager();await save('B');
    await manager(); await draft.fill(JSON.stringify({...ship,name:'OldDraft'}));
    await text('Save record');await manager();
    await open('B');await manager();
    await p.getByLabel('Library records').getByText('Ship',{exact:true}).waitFor();
    const stale=await draft.count()?JSON.parse(await draft.inputValue()).name:null;
    await shot('draft');
    if(stale==='OldDraft') await text('Save record');
    await manager();
    const next=(await save('after')).sharedLibraries.exchange.processes.find(x=>x.id==='P3');
    results.draft={loaded:'Ship',inspector:stale,afterSave:next.name};
    assert.equal(next.name,'Ship');
   }else if(name==='cycle'){
    await add({id:'P3',name:'Relay',expression:'ref Main',references:[{id:'PR3',token:'Main',start:4,end:8,targetProcessId:'P1'}]});
    await manager();await read();
    await ad.locator('[data-field=processRef]').selectOption('Relay');
    await pa(); await click('#ad-write');
    await shot('cycle');
    const message=await ad.locator('#pa-error').textContent();
    await p.keyboard.press('Escape');
    const after=(await save('cycle')).sharedLibraries.exchange.processes.find(x=>x.id==='P1');
    results.cycle={expression:after.expression,message};
    assert.match(message,/Recursive/);assert.equal(after.expression,'ref Acquire');
   }else if(name==='conflict'){
    await add(ship);await manager();await read();
    await ad.locator('[data-field=processRef]').selectOption('Ship');
    await manager();await p.getByLabel('Library records').getByText('Ship',{exact:true}).click();
    await text('Delete record');await manager();await pa();
    assert.ok(await ad.locator('#ad-write').isDisabled());
    await shot('conflict');await p.keyboard.press('Escape');
    const lib=(await save('conflict')).sharedLibraries.exchange;
    assert.ok(!lib.processes.some(x=>x.id==='P3'));
    assert.equal(lib.processes.find(x=>x.id==='P1').expression,'ref Acquire');
    results.conflict={deleted:true,writeBlocked:true};
   }else throw Error(name);
   assert.deepEqual(errors,[]);
   console.log('PASS',name);
  }catch(e){console.log('FAIL',name,e.message.slice(0,240),errors);await shot(name+'-end');process.exitCode=1;}
  finally{await p.close();}
 }
 await b.close();fs.writeFileSync(file('results.json'),JSON.stringify(results,null,2));console.log(results);
})();
