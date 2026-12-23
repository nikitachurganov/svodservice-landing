export function ArticleArt({slug}: {slug: string}) {
  return (
    <svg className="article-art" viewBox="0 0 400 240" aria-hidden="true">
      {slug === 'kak-sozdat-opros' ? <>
        <rect width="400" height="240" fill="#f3edff"/>
        {Array.from({length: 15}, (_, i) => (
          <path key={i} d="M104 101 164 161 285 40" transform={`translate(0 ${i * 2.8})`}
            stroke={i < 9 ? '#693af2' : '#ad92ff'} strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
        ))}
      </> : slug === 'nps-csat-ces' ? <>
        <rect width="400" height="240" fill="#ecefff"/>
        {Array.from({length: 23}, (_,i) => (
          <path key={i} d={`M${85 + i*10} 189v-${49 + 75 * Math.sin(i * .25) ** 2}`}
            stroke={i < 9 ? '#4868ff' : i < 15 ? '#afbfff' : '#f88032'} strokeWidth="6" strokeLinecap="round"/>
        ))}
      </> : slug === 'opros-posle-zakaza' ? <>
        <rect width="400" height="240" fill="#fff0de"/>
        {Array.from({length: 15}, (_,i) => (
          <path key={i} d={`M-12 ${120+i*5} C130 ${120+i*5} 95 ${36+i*5} 176 ${36+i*5} S243 ${140+i*5} 308 ${140+i*5} Q360 ${140+i*5} 422 ${68+i*4}`}
            stroke={i < 10 ? '#ff7a24' : '#f94319'} strokeWidth="2.4" fill="none"/>
        ))}
        <circle cx="176" cy="36" r="13" fill="#181818"/>
      </> : <>
        <rect width="400" height="240" fill="#e1f3eb"/>
        {Array.from({length: 17}, (_,i) => (
          <g key={i} transform={`translate(200 120) rotate(${i*5})`}>
            <ellipse rx="110" ry="48" stroke={i<9 ? '#118471' : '#2c4749'} strokeWidth="1.8" fill="none"/>
          </g>
        ))}
      </>}
    </svg>
  );
}
