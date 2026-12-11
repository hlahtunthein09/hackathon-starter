import {test} from 'node:test';
import assert from 'node:assert/strict';
import {issueInput,announcementInput} from '../features/campusfix/contracts.ts';
import {discoveryInput,editInput,filterHref} from '../features/campusfix/discovery.ts';
const issue={category:'dorm-electrical',location:'demo-dorm-a',title:'Synthetic fan',body:'Fictional shared fan problem.',anonymous:true,confidential:false};
test('issue priority defaults only when omitted and rejects invalid explicit values',()=>{
 assert.equal(issueInput.parse(issue).priority,'medium');
 for(const priority of ['low','medium','high'])assert.equal(issueInput.parse({...issue,priority}).priority,priority);
 for(const priority of [null,'',1,'urgent'])assert.equal(issueInput.safeParse({...issue,priority}).success,false);
 const announcement={category:'academic',audience:'student',title:'Synthetic notice',body:'Fictional class announcement.'};
 assert.equal(announcementInput.safeParse(announcement).success,true);
 assert.equal(announcementInput.safeParse({...announcement,priority:'high'}).success,false);
});
test('priority discovery and owner edits retain strict values and URL state',()=>{
 const filters=discoveryInput.parse({priority:'high',sort:'priority'});
 const url=new URL(filterHref('/',filters,12),'http://localhost');
 assert.equal(url.searchParams.get('priority'),'high');assert.equal(url.searchParams.get('sort'),'priority');assert.equal(url.searchParams.get('offset'),'12');
 assert.equal(discoveryInput.safeParse({priority:'urgent'}).success,false);
 const edit={id:'11111111-1111-4111-8111-111111111111',version:1,title:issue.title,body:issue.body};
 assert.equal(editInput.parse({...edit,priority:'low'}).priority,'low');
 assert.equal(editInput.safeParse({...edit,priority:null}).success,false);
});
