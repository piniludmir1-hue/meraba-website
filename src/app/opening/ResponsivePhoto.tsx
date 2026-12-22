import Image from 'next/image'
import {assetPath,picture,type Site} from '@/lib/studio/schema'
// The supplied artwork is served in a pixel-identical lossless encoding.
// Only new artwork uses the derived variants, accounting for the crop.
export default function ResponsivePhoto({site,slot,className}:{site:Site;slot:'hero'|'design';className:string}){
 const opening=slot==='hero',id=site.images[slot]
 const props={src:picture(site,slot),width:1536,height:1024,className,alt:opening?site.first.alt:site.second.alt,'data-photo':opening?'opening':'design'}
 if(!id)return opening?<Image {...props} unoptimized fetchPriority="high" preload/>:<Image {...props} unoptimized loading="eager"/>
 return <img {...props} loading="eager" decoding="async" fetchPriority={opening?'high':'auto'}
  srcSet={[720,1024,1536].map(v=>assetPath(id,(v===1536?'full':v)+'.webp')+' '+v+'w').join(', ')}
  sizes={opening?'(orientation: portrait) 150vw, max(95vw, 153vh)':'(max-width: 900px) 136vw, 78vw'}/>
}
