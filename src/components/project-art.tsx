import React from 'react';
import { Story } from '../data/project-stories';

/** Original conceptual illustrations; not representations of measurements or locations. */
const ProjectArt:React.FC<{kind:Story['kind'];compact?:boolean}> = ({kind,compact=false}) => (
  <div className={'project-art art-'+kind+(compact?' is-compact':'')} aria-hidden="true">
    <svg viewBox="0 0 640 300" preserveAspectRatio="xMidYMid slice" fill="none">
      <defs>
        <pattern id={'grid-'+kind+(compact?'c':'d')} width="32" height="32" patternUnits="userSpaceOnUse"><path d="M32 0H0V32" stroke="currentColor" strokeOpacity=".12" strokeWidth=".8"/></pattern>
      </defs>
      <rect x="0" y="0" width="640" height="300" fill={'url(#grid-'+kind+(compact?'c':'d')+')'}/>
      {kind==='network' && <>
        <circle cx="320" cy="150" r="112" stroke="#a4d4ce" strokeOpacity=".23"/>
        {Array.from({length:200},(_,idx)=><circle key={idx} cx={130+(idx%20)*20} cy={59+Math.floor(idx/20)*20} r={idx%8===0?3.4:2.1} fill={idx%8===0?'#efe0ab':'#9ed7d2'} opacity={idx%8===0?1:.62}/>)}
        <path d="M100 260H540M100 40H540" stroke="#a4d4ce" strokeOpacity=".5"/>
      </>}
      {kind==='model' && <>
        <g stroke="#b1dbd5" opacity=".55"><path d="M82 235H558M110 40V255" strokeWidth="1.3"/><path d="M110 108H558M110 170H558" strokeDasharray="4 8"/></g>
        {[0,1,2,3,4,5].map(i=><path key={i} d={`M110 ${220-i*14} C185 ${220-i*12} 203 ${34+i*17} 302 ${65+i*18} S460 ${248-i*15} 558 ${93+i*12}`} stroke={i===0?'#efd49a':'#9ed7d2'} strokeOpacity={i===0?1:.25+i*.1} strokeWidth={i===0?2.6:1.1}/>)}
        {[164,240,326,406,520].map((x,i)=><circle key={x} cx={x} cy={[190,84,83,151,156][i]} r="4" fill="#f3dcb4"/>)}
      </>}
      {kind==='learning' && <>
        <g transform="translate(320 150)">
          {[0,60,120,180,240,300].map((a,i)=><g key={a} transform={`rotate(${a})`}><path d="M0 0L95 0 145 0" stroke="#b3ddd7" opacity=".58"/><circle cx="96" cy="0" r="18" stroke="#b3ddd7" strokeWidth="1.7" fill="#193745"/><circle cx="145" cy="0" r="4" fill={i%2?'#9dd9d1':'#f0d5a2'}/></g>)}
          <circle r="34" fill="#1c4650" stroke="#f0d5a2" strokeWidth="2"/><path d="M-17 12L0-17 17 12Z" stroke="#f0d5a2" strokeWidth="2"/><circle r="68" stroke="#b3ddd7" opacity=".26" strokeDasharray="3 8"/>
        </g>
      </>}
      {kind==='outreach' && <>
        <path d="M100 210C180 46 300 46 320 150S460 250 540 90" stroke="#aad5d0" strokeWidth="2" strokeDasharray="7 11" opacity=".7"/>
        {[100,210,320,430,540].map((x,i)=><g key={x}><circle cx={x} cy={[210,81,150,224,90][i]} r={i===2?33:17} fill="#193744" stroke={i===2?'#edd6a3':'#9ed7d2'} strokeWidth="2"/><circle cx={x} cy={[210,81,150,224,90][i]} r="5" fill="#edd6a3"/></g>)}
      </>}
      {kind==='code' && <>
        <rect x="100" y="50" width="440" height="200" rx="12" fill="#163140" stroke="#9ed7d2" strokeWidth="2"/>
        <path d="M100 89H540" stroke="#9ed7d2" opacity=".55"/>{[125,145,165].map(x=><circle key={x} cx={x} cy="70" r="4" fill="#efd5a6"/>)}
        <rect x="125" y="110" width="210" height="16" rx="3" fill="#c5e3df" opacity=".8"/>
        {[0,1,2,3].map(i=><rect key={i} x="125" y={143+i*20} width={140+i%2*62} height="6" rx="3" fill="#9ed7d2" opacity=".55"/>)}
        <rect x="368" y="111" width="142" height="112" rx="4" fill="#213f4b" stroke="#94c9c5"/><path d="M392 177L417 142 446 184 486 130" stroke="#efd5a6" strokeWidth="2"/>
      </>}
    </svg>
    <div className="art-caption"><span>{kind==='network'?'200 schools · one point per school':kind==='model'?'Conceptual model · not measured data':kind==='learning'?'Collaborative learning · conceptual':kind==='outreach'?'Education outreach · conceptual':'Digital portfolio · conceptual'}</span><span>GTKA / WORK</span></div>
  </div>
);
export default ProjectArt;
