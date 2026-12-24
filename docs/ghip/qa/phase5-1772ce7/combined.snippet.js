  if(process.argv.includes('--julie')){
    const params=JSON.parse(readFileSync(join(process.cwd(),'docs/ghip/qa/phase5-1772ce7/mixed/before.json'),'utf8')).meta.source.context;
    const src='([interrupt[iCancel: iRecover . C]]: ([accept[iEvent: iHandle . C]]: iReview . C))';
    const options={regionConditions:{iCancel:'orderExpired'}};
    assert.equal(await generate('iReview . C','smart',params),null);
    assert.equal(await generate(src,'smart',{options}),null);
    console.log('controls OK',artifacts);
    const rejected=[];
    for(const layout of ['smart','structured']){
      const msg=await generate(src,layout,{...params,options:{...params.options,...options}});
      console.log(layout,msg,await state().then(s=>s.projectionPath));
      if(msg){rejected.push(layout);await evaluate(()=>document.querySelector('#pa-dialog').close());}
      else await exportData('combined-'+layout);
    }
    assert.deepEqual(rejected, [], 'Combined options rejected');
    return;
  }
