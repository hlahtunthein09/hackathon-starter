import {test} from 'node:test';
import assert from 'node:assert/strict';
import sharp from 'sharp';
import {validateImage} from '../features/campusfix/image-validation.ts';
test('actual image decoding rejects spoofed content and oversize files',async()=>{
 await assert.rejects(()=>validateImage(Buffer.from('<script>bad</script>'),'image/png'));
 await assert.rejects(()=>validateImage(Buffer.alloc(5*1024*1024+1),'image/jpeg'));
 const png=await sharp({create:{width:40,height:30,channels:3,background:'red'}}).png().toBuffer();
 await assert.rejects(()=>validateImage(png,'image/jpeg'));
 const result=await validateImage(png,'image/png');
 assert.equal(result.width,40);assert.equal(result.height,30);assert.equal((await sharp(result.bytes).metadata()).format,'webp');
});
