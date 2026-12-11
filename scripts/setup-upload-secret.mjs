// Authorized operator setup. Secret never enters source, arguments, logs or returned evidence.
import {execFileSync} from 'node:child_process';
import {readFile,writeFile} from 'node:fs/promises';
const cli='C:/Users/User/scoop/shims/supabase.exe';
const run=args=>{try{return execFileSync(cli,args,{encoding:'utf8',stdio:['ignore','pipe','pipe']});}catch{throw new Error('Upload secret setup CLI operation failed');}};
if(!process.argv.includes('--authorized'))throw new Error('Operator authorization required');
if(JSON.parse(run(['whoami'])).email!=='hlahtuntheinbatman12@gmail.com')throw new Error('Wrong account');
const projects=JSON.parse(run(['projects','list','--output','json']));
if(!projects.some(p=>p.ref==='hzjxeltklxfbgdlkspqz'&&p.name==='hackathon'&&p.linked))throw new Error('Wrong target');
const query=JSON.parse(run(['db','query','--remote','--read-only','select secret from campusfix.upload_secrets where id;']));
const secret=query.rows?.[0]?.secret;
if(!/^[a-f0-9]{64}$/.test(secret??''))throw new Error('Expected validation secret unavailable');
const current=await readFile('.env.local','utf8');
await writeFile('.env.local',current.split(/\r?\n/).filter(line=>!line.startsWith('CAMPUSFIX_UPLOAD_SECRET=')).join('\n').trimEnd()+`\nCAMPUSFIX_UPLOAD_SECRET=${secret}\n`,{mode:0o600});
console.log('PASS: server-only validation secret installed in ignored .env.local; no value printed.');
