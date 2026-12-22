import {Fragment} from 'react'
export default function Lines({text,space=false}:{text:string;space?:boolean}){
 return text.split('\n').map((line,i)=><Fragment key={i}>{i>0&&<>{space&&' '}<br /></>}{line}</Fragment>)
}
