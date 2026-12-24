  if(process.argv.includes('--julie')){
    console.log(artifacts);
    const choose=(field,value)=>evaluate((selector,value)=>{
      const input=document.querySelector(selector);
      input.value=value;
      if(input.value!==value)throw Error(value);
      input.dispatchEvent(new Event('change',{bubbles:true}));
    },prop(field),value);
    await click(scope+'[data-action=process-algebra]');
    await evaluate(()=>{
      const s=document.querySelector('.activity-workspace #pa-example');
      s.value='parameters';s.dispatchEvent(new Event('change',{bubbles:true}));
      document.querySelector('.activity-workspace #pa-load').click();
    });
    await selectNode('source');
    await choose('parameterId','revision');
    await click(prop('parameterStreaming'));
    const before=await exportData('before');
    const flow=before.edges.find(e=>e.from==='source');
    await selectEdge(flow.id);
    await setField(prop('weight'),'batchSize');
    await setField(prop('probability'),'0');
    await choose('rateKind','continuous');
    await setField(prop('rate'),'5');
    await setField(prop('units'),'Hz');
    await undo();
    assert.notEqual((await exportData('undo')).edges.find(e=>e.id===flow.id).units,'Hz');
    await redo();
    const edited=await exportData('edited');
    const check=doc=>{
      const e=doc.edges.find(e=>e.id===flow.id);
      assert.deepEqual([e.from,e.to,e.weight,e.probability,e.rateKind,e.rate,e.units],['source',flow.to,'batchSize',0,'continuous','5','Hz']);
      assert.equal(doc.nodes.find(n=>n.id==='source').parameterId,'revision');
      assert.equal(doc.meta.activity.parameters.find(p=>p.id==='revision').streaming,true);
    };
    check(edited);
    await require('./activity-action-semantics.cjs').verifyProject({command,evaluate,attach,artifacts,tab,scope,state,waitFor,exportData,click},edited,'mixed',check);
    assert.deepEqual(runtimeErrors,[]);
    console.log('PASS mixed');
    return;
  }
