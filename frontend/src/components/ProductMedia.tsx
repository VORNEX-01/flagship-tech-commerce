import { useState } from "react"
import { ImageOff } from "lucide-react"

export default function ProductMedia({src,alt,className="",loading="lazy"}:{src:string;alt:string;className?:string;loading?:"lazy"|"eager"}) {
  const [loaded,setLoaded]=useState(false)
  const [failed,setFailed]=useState(false)
  return <div className={`product-media-frame ${loaded?"is-loaded":""} ${failed?"has-error":""} ${className}`}>
    {!loaded&&!failed&&<span className="media-skeleton" aria-hidden="true"/>}
    {failed?<span className="media-fallback"><ImageOff size={28}/><small>IMAGE UNAVAILABLE</small></span>:<img src={src} alt={alt} loading={loading} onLoad={()=>setLoaded(true)} onError={()=>setFailed(true)}/>}
  </div>
}
