const operationLibrary=require('../../examples/group-c-libraries/LibraryExample.json');
module.exports={name:'Station',source:'i1 . i2 . iCall . C',context:{operationLibrary,interactions:{
  i1:{kind:'operationCall',librarySiteId:'S1',arguments:['channel']},
  i2:{kind:'operationCall',librarySiteId:'S2',arguments:['other']},
  iCall:{kind:'call',reference:'Pack'}
}}};
