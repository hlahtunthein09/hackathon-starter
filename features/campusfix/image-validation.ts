import sharp from 'sharp';
const allowed:Record<string,string>={'image/jpeg':'jpeg','image/png':'png','image/webp':'webp'};
export async function validateImage(input:Buffer,mime:string) {
 if(!allowed[mime]||input.length===0||input.length>3*1024*1024)throw new Error('Choose one JPEG, PNG or WebP image up to 3 MB.');
 try {
 const decoder=sharp(input,{failOn:'warning',limitInputPixels:25_000_000});
 const meta=await decoder.metadata();
 if(meta.format!==allowed[mime]||!meta.width||!meta.height||meta.width>8192||meta.height>8192||(meta.pages??1)>1)throw new Error('Invalid image');
 const {data,info}=await decoder.rotate().webp({quality:82}).toBuffer({resolveWithObject:true});
 if(data.length>3*1024*1024)throw new Error('Image too large');
 return {bytes:data,width:info.width,height:info.height};
 }catch {throw new Error('This file could not be decoded as a safe still image. Choose another JPEG, PNG or WebP.');}
}
