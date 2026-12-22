import {assetPath,picture,type Site} from '@/lib/studio/schema'

export default function ResponsivePhoto({site,slot,className}:{site:Site;slot:'hero'|'design';className:string}){
 const opening=slot==='hero',id=site.images[slot]
 const props={src:picture(site,slot),width:1536,height:1024,className,alt:opening?site.first.alt:site.second.alt,'data-photo':opening?'opening':'design'}
 if(!id){
  // Only the original stills have build-time copies. A Studio replacement
  // must always use its own private or published asset URLs below.
  const base = props.src.replace('/opening/', '/opening/mobile/').replace(/\.webp$/, '')
  const srcSet = [1128, 1536].map(width => base + '-' + width + '.webp ' + width + 'w').join(', ')
  const sizes = opening ? '(orientation: portrait) 150vw, 95vw' : '(max-width: 600px) 136vw, 78vw'
  const mobile = '(max-width: 1024px)'
  return <>
    {opening && <>
      <link rel="preload" as="image" media={mobile} type="image/webp"
            imageSrcSet={srcSet} imageSizes={sizes} fetchPriority="high" />
      <link rel="preload" as="image" media="(min-width: 1025px)" href={props.src} fetchPriority="high" />
    </>}
    <picture>
      <source media={mobile} type="image/webp" srcSet={srcSet} sizes={sizes} />
      <img {...props} loading="eager" decoding="async" fetchPriority={opening?'high':'auto'} />
    </picture>
  </>
 }
 return <img {...props} loading="eager" decoding="async" fetchPriority={opening?'high':'auto'}
  srcSet={[720,1024,1536].map(v=>assetPath(id,(v===1536?'full':v)+'.webp')+' '+v+'w').join(', ')}
  sizes={opening?'(orientation: portrait) 150vw, max(95vw, 153vh)':'(max-width: 900px) 136vw, 78vw'}/>
}
