  if(process.argv.includes('--julie')){
    console.log(artifacts);
    const src='([interrupt[iCancel: iRecover . C]]: ([accept[iEvent: iHandle . C]]: ([catch["PaymentError": iRefund . C]]: iCheck . iPay . C)))';
    assert.equal(await generate(src,'smart',{options:{regionConditions:{iCancel:'orderExpired'}}}),null);
    const base=await exportData('original');
    const ordinary=base.edges.find(e=>e.handler?.kind==='accept');
    await evaluate(id=>{document.querySelector('[data-event-edge="'+id+'"]').value='iUpdated'},ordinary.id);
    await click(scope+'[data-cmd=apply-handlers]');
    const edited=await exportData('edited');
    const check=doc=>{
      const e=doc.edges.find(x=>x.id===ordinary.id);
      assert.equal(e.handler.event,'iUpdated');
      assert.equal(e.kind,'control');
      assert.deepEqual(e.handler.protectedNodes,ordinary.handler.protectedNodes);
      assert.deepEqual(doc.edges.map(x=>[x.id,x.from,x.to,x.kind]),base.edges.map(x=>[x.id,x.from,x.to,x.kind]));
      assert.equal(doc.edges.filter(x=>x.kind==='interrupt').length,1);
    };
    check(edited);
    await undo();assert.deepEqual((await exportData('undo')).activityHandlers,base.activityHandlers);
    await redo();check(await exportData('redo'));
    await require('./julie-handler-helper.cjs').verifyProject({command,evaluate,attach,artifacts,tab,scope,state,waitFor,exportData,click},edited,'handler',check);
    assert.deepEqual(runtimeErrors,[]);
    console.log('PASS handler');
    return;
  }
