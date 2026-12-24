// One small illustration per course and service, drawn on a 280 x 176 board.
// Parts rest slightly folded away and settle into place when their card reaches the front (see .scene in styles.css).
// Amber always marks the result the course is about: the top ranking, the sale, the finished check.

// Moves from (x, y) at scale s to its place, d seconds after the card arrives.
const M = ({ x = 0, y = 0, s = 1, d = 0, children }) => (
  <g className="m" style={{ '--x': `${x}px`, '--y': `${y}px`, '--s': s, '--d': `${d}s` }}>{children}</g>
);
const Box = ({ c, x, y, w, h, r = 8 }) => <rect className={c} x={x} y={y} width={w} height={h} rx={r} />;
const Bar = ({ c = 'l', x, y, w, h = 6, d = 0 }) => <rect className={`gx ${c}`} x={x} y={y} width={w} height={h} rx={h / 2} style={{ '--d': `${d}s` }} />;
const Check = ({ x, y, r = 9, c = 'a' }) => (
  <><circle className={c} cx={x} cy={y} r={r} /><path className="k" d={`M${x - r * 0.42} ${y}l${r * 0.32} ${r * 0.34} ${r * 0.55}-${r * 0.66}`} /></>
);
const Star = ({ x, y, r = 7 }) => (
  <polygon className="a" points={Array.from({ length: 10 }, (_, i) => {
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    const q = i % 2 ? r * 0.45 : r;
    return `${(x + Math.cos(a) * q).toFixed(1)},${(y + Math.sin(a) * q).toFixed(1)}`;
  }).join(' ')} />
);
const Heart = ({ x, y, c = 'a', s = 1 }) => <path className={c} transform={`translate(${x} ${y}) scale(${s})`} d="M0 7C-13-1-8-10 0-4.500 8-10 13-1 0 7z" />;
const Hills = ({ x, y, w, h }) => (
  <><rect className="b" x={x} y={y} width={w} height={h} rx="7" /><circle className="w" cx={x + w * 0.76} cy={y + h * 0.3} r={h * 0.11} />
    <path className="w o6" d={`M${x + 6} ${y + h - 5}l${w * 0.28}-${h * 0.5} ${w * 0.2} ${h * 0.28} ${w * 0.14}-${h * 0.18} ${w * 0.28} ${h * 0.4}z`} /></>
);

const art = {
  seo: (
    <>
      <Box c="p" x={20} y={6} w={240} h={32} r={16} />
      <circle className="s" cx="40" cy="21" r="5.500" /><path className="s" d="M44 25l5 5" />
      <Bar x={60} y={19} w={118} />
      {[[92, 88, 62], [134, 70, 84]].map(([y, a, b], i) => (
        <M key={y} y={-42} d={0.12 - i * 0.06}>
          <Box c="p" x={32} y={y} w={216} h={34} r={11} /><Box c="l" x={42} y={y + 9} w={16} h={16} r={5} />
          <Bar x={68} y={y + 9} w={a} /><Bar c="l o6" x={68} y={y + 20} w={b} h={5} />
        </M>
      ))}
      <M y={84} d={0.1}>
        <Box c="w" x={20} y={48} w={240} h={38} r={12} /><Box c="b" x={32} y={58} w={18} h={18} r={6} />
        <Bar c="b" x={62} y={58} w={112} h={7} /><Bar c="n" x={62} y={71} w={140} h={5} />
        <circle className="a" cx="238" cy="67" r="11" /><path className="k" d="M238 73V61M233 66l5-5 5 5" />
      </M>
    </>
  ),
  freelance: (
    <>
      <Box c="p" x={18} y={10} w={156} h={156} r={18} />
      <circle className="w" cx="58" cy="50" r="22" /><circle className="b" cx="58" cy="44" r="7.500" /><path className="b" d="M44 63c2-15 26-15 28 0a22 22 0 0 1-28 0z" />
      <Bar c="w" x={92} y={36} w={62} h={8} /><Bar x={92} y={52} w={44} />
      {[0, 1, 2, 3, 4].map((i) => <M key={i} y={8} s={0.6} d={0.1 + i * 0.07}><Star x={44 + i * 20} y={98} r={8.5} /></M>)}
      <Bar x={36} y={120} w={118} /><Bar c="l o6" x={36} y={134} w={86} /><Bar c="l o6" x={36} y={148} w={60} />
      <M x={-26} y={26} s={0.86} d={0.12}>
        <path className="w" d="M144 62h104a14 14 0 0 1 14 14v36a14 14 0 0 1-14 14h-82l-18 16 2-16h-6a14 14 0 0 1-14-14V76a14 14 0 0 1 14-14z" />
        <Bar c="b" x={146} y={78} w={70} h={7} d={0.3} /><Bar c="n" x={146} y={92} w={84} d={0.36} /><Bar c="n" x={146} y={105} w={52} d={0.42} />
        <Check x={246} y={62} r={13} />
      </M>
    </>
  ),
  wordpress: (
    <>
      <Box c="p" x={18} y={8} w={244} h={160} r={16} />
      {[34, 46, 58].map((x) => <circle key={x} className="l" cx={x} cy="22" r="3.500" />)}
      <Bar c="l o6" x={104} y={19} w={92} />
      <path className="s o6" d="M18 36h244M66 36v132" />
      {[50, 74, 98, 122].map((y, i) => <Box key={y} c={i ? 'l o6' : 'w'} x={32} y={y} w={20} h={14} r={4} />)}
      <M x={24} y={-6} d={0.05}><Hills x={80} y={46} w={168} h={56} /></M>
      <M x={-14} y={16} d={0.14}><Box c="w" x={80} y={112} w={79} h={46} r={8} /><Bar c="b" x={90} y={122} w={44} /><Bar c="n" x={90} y={134} w={58} h={5} /><Bar c="n" x={90} y={145} w={38} h={5} /></M>
      <M x={22} y={16} d={0.22}><Box c="w" x={169} y={112} w={79} h={46} r={8} /><Bar c="b" x={179} y={122} w={36} /><Bar c="n" x={179} y={134} w={58} h={5} /><Bar c="n" x={179} y={145} w={46} h={5} /></M>
      <M s={0.4} d={0.34}><circle className="a" cx="164" cy="107" r="12" /><path className="k" d="M164 101v12M158 107h12" /></M>
    </>
  ),
  app: (
    <>
      <M x={20} y={6} d={0.04}>
        <Box c="d" x={62} y={6} w={86} h={166} r={19} /><circle className="w" cx="105" cy="18" r="3" />
        {[0, 1, 2, 3].map((r) => [0, 1, 2].map((c) => <Box key={`${r}${c}`} c={(r + c) % 3 === 0 ? 'w' : (r + c) % 3 === 1 ? 'b' : 'l'} x={74 + c * 22} y={36 + r * 26} w={17} h={17} r={5} />))}
        <Bar c="l" x={88} y={160} w={34} h={4} />
      </M>
      <M x={-20} y={12} d={0.1}>
        <Box c="w" x={134} y={22} w={86} h={150} r={19} /><Box c="k0" x={163} y={30} w={28} h={7} r={3.5} />
        <Hills x={144} y={46} w={66} h={44} /><Bar c="b" x={144} y={100} w={46} h={7} d={0.2} /><Bar c="n" x={144} y={113} w={64} d={0.25} /><Bar c="n" x={144} y={125} w={52} d={0.3} />
        <Box c="b" x={144} y={141} w={66} h={18} r={9} />
      </M>
      <M x={34} s={0.8} d={0.24}><Box c="a" x={22} y={60} w={92} h={36} r={12} /><Box c="w" x={31} y={68} w={20} h={20} r={6} /><Bar c="k0" x={59} y={70} w={44} h={6} d={0.4} /><Bar c="k0 o6" x={59} y={81} w={30} h={5} d={0.45} /></M>
    </>
  ),
  ecommerce: (
    <>
      <M x={44} d={0.06}><Box c="p" x={14} y={34} w={96} h={116} r={14} /><Box c="l o6" x={24} y={44} w={76} h={58} r={8} /><Bar x={24} y={114} w={48} /><Bar c="l o6" x={24} y={128} w={32} /></M>
      <M x={-44} d={0.06}><Box c="p" x={170} y={34} w={96} h={116} r={14} /><Box c="l o6" x={180} y={44} w={76} h={58} r={8} /><Bar x={208} y={114} w={48} /><Bar c="l o6" x={224} y={128} w={32} /></M>
      <Box c="w" x={78} y={6} w={124} h={164} r={17} /><Box c="b" x={88} y={16} w={104} h={82} r={11} />
      <path className="w" d="M118 33l13-8q9 9 18 0l13 8 12 16-12 9-5-6v35h-34V52l-5 6-12-9z" />
      <Bar c="b" x={90} y={108} w={70} h={7} d={0.16} /><Bar c="n" x={90} y={121} w={48} d={0.22} />
      <Box c="b" x={90} y={138} w={100} h={22} r={11} /><path className="s" d="M126 145h4l3 8h11l3-6h-15" /><circle className="w" cx="134" cy="156.500" r="1.500" /><circle className="w" cx="143" cy="156.500" r="1.500" />
      <M x={-10} y={14} s={0.5} d={0.26}><path className="a" d="M184 8h30a8 8 0 0 1 8 8v16a8 8 0 0 1-8 8h-30l-14-16z" /><circle className="w" cx="184" cy="24" r="3.500" /><path className="k" d="M196 20h16M196 29h10" /></M>
    </>
  ),
  amazon: (
    <>
      <ellipse className="sh" cx="140" cy="164" rx="88" ry="10" />
      <M y={-12} d={0.04}>
        <path className="w" d="M140 18l84 38-84 38-84-38z" /><path className="w o7" d="M56 56l84 38v76l-84-38z" /><path className="w o4" d="M224 56l-84 38v76l84-38z" />
        <path className="a" d="M90.500 40.400l14.300-6.500 84 38v25l-14.300 6.500v-25z" />
        <path className="w" d="M68 82l50 22.600v36L68 118z" /><path className="k" d="M75 92v18M80 94.300v18M87 97.400v18M92 99.700v18M100 103.300v18M105 105.600v18M111 108.300v18" />
      </M>
      <M x={26} y={10} s={0.7} d={0.14}><Box c="p" x={196} y={106} w={72} h={44} r={12} /><Bar c="w" x={206} y={118} w={42} /><Bar x={206} y={131} w={30} /></M>
      <M s={0.4} d={0.26}><Check x={222} y={34} r={17} c="w" /></M>
      <M x={-20} s={0.7} d={0.18}><Box c="p" x={12} y={14} w={64} h={26} r={13} /><circle className="w" cx="27" cy="27" r="5" /><Bar x={38} y={24} w={28} /></M>
    </>
  ),
  design: (
    <>
      <Box c="p" x={18} y={6} w={158} h={108} r={14} />
      <path className="s o6" d="M40 92L66 24M150 34l-30 62" />
      <path className="s dr" pathLength="1" d="M40 92C66 24 120 96 150 34" style={{ strokeWidth: 3.500 }} />
      {[[36, 88], [146, 30]].map(([x, y]) => <Box key={x} c="w" x={x} y={y} w={9} h={9} r={2} />)}
      <M x={-14} y={22} d={0.16}><circle className="a" cx="66" cy="24" r="6.500" /></M><circle className="w" cx="120" cy="96" r="4.500" />
      <M x={-16} d={0.08}><Box c="w" x={186} y={6} w={76} h={108} r={14} /><Hills x={194} y={14} w={60} h={62} /><circle className="w" cx="224" cy="45" r="13" /><path className="b" d="M220 38l11 7-11 7z" /><Bar c="b" x={196} y={86} w={42} /><Bar c="n" x={196} y={98} w={54} h={5} /></M>
      <Box c="p" x={18} y={124} w={244} h={46} r={12} />
      <Bar c="w" x={28} y={132} w={74} h={13} d={0.1} /><Bar c="b" x={106} y={132} w={50} h={13} d={0.16} /><Bar c="l" x={160} y={132} w={90} h={13} d={0.22} />
      <Bar c="l o6" x={28} y={150} w={120} h={11} d={0.14} /><Bar c="w o7" x={153} y={150} w={66} h={11} d={0.2} />
      <M x={-112} d={0.1}><path className="as" d="M186 126v44" /><path className="a" d="M180 119h12v7l-6 6-6-6z" /></M>
    </>
  ),
  digital: (
    <>
      <ellipse className="s o3" cx="140" cy="88" rx="118" ry="74" /><ellipse className="s o3" cx="140" cy="88" rx="72" ry="50" />
      <path className="s o6 dr" pathLength="1" d="M140 88L52 38" /><path className="s o6 dr" pathLength="1" d="M140 88l90-52" /><path className="s o6 dr" pathLength="1" d="M140 88l-86 54" /><path className="s o6 dr" pathLength="1" d="M140 88l88 52" />
      <M x={44} y={25} s={0.7} d={0.06}><Box c="p" x={24} y={14} w={56} h={48} r={14} /><circle className="s" cx="49" cy="36" r="8" /><path className="s" d="M55 42l7 7" /></M>
      <M x={-45} y={26} s={0.7} d={0.12}><Box c="a" x={202} y={12} w={56} h={48} r={14} /><path className="k" d="M216 46V36M226 46V28M236 46V33M246 46V22" style={{ strokeWidth: 4 }} /></M>
      <M x={43} y={-27} s={0.7} d={0.18}><Box c="p" x={26} y={118} w={56} h={48} r={14} /><Heart x={54} y={143} c="w" s={1.3} /></M>
      <M x={-44} y={-26} s={0.7} d={0.24}><Box c="p" x={200} y={116} w={56} h={48} r={14} /><rect className="s" x="214" y="130" width="28" height="20" rx="4" /><path className="s" d="M215 133l13 9 13-9" /></M>
      <circle className="w o3" cx="140" cy="88" r="43" /><circle className="w" cx="140" cy="88" r="34" />
      <path className="b" d="M122 82v13l5 1 22 11V69l-22 12z" /><path className="b" d="M129 98l3 13h7l-3-10z" /><path className="bs" d="M154 80a11 11 0 0 1 0 16M160 74a19 19 0 0 1 0 28" />
    </>
  ),
  social: (
    <>
      <M x={-6} y={6} s={0.94}><Box c="p" x={96} y={14} w={128} h={150} r={18} /></M>
      <Box c="w" x={72} y={6} w={128} h={164} r={18} /><circle className="b" cx="92" cy="26" r="9" /><Bar c="b" x={107} y={19} w={50} h={6} /><Bar c="n" x={107} y={30} w={34} h={5} />
      <Hills x={82} y={44} w={108} h={78} />
      <Heart x={93} y={136} c="b" s={0.9} /><path className="bs" d="M108 131h13v9h-7l-4 4v-4h-2z" /><Bar c="b" x={84} y={152} w={76} h={6} d={0.2} />
      <M x={-34} y={18} s={0.6} d={0.14}><path className="a" d="M196 34h52a14 14 0 0 1 14 14v14a14 14 0 0 1-14 14h-30l-14 12v-12h-8a14 14 0 0 1-14-14V48a14 14 0 0 1 14-14z" /><Heart x={205} y={56} c="k0" s={1.1} /><Bar c="k0" x={222} y={52} w={28} h={7} d={0.3} /></M>
      <M x={36} y={-8} s={0.6} d={0.22}><Box c="p" x={12} y={92} w={82} h={42} r={14} /><circle className="w" cx="30" cy="113" r="8" /><Bar c="w" x={44} y={104} w={38} d={0.36} /><Bar x={44} y={117} w={26} d={0.4} /></M>
    </>
  ),
  sem: (
    <>
      <Box c="p" x={76} y={52} w={186} h={118} r={16} /><path className="s o3" d="M92 96h154M92 122h154M92 148h154" />
      <path className="w o3" d="M92 156V146l34-10 32 6 34-26 28-6 26-32v78z" /><path className="s dr" pathLength="1" style={{ strokeWidth: 3.500 }} d="M92 146l34-10 32 6 34-26 28-6 26-32" /><M x={-26} y={32} d={0.1}><circle className="a" cx="246" cy="78" r="7" /></M>
      <M x={18} y={16} d={0.05}>
        <Box c="w" x={18} y={6} w={176} h={76} r={15} /><Box c="a" x={30} y={18} w={30} h={18} r={6} /><text className="kt" x="45" y="31.500" textAnchor="middle">Ad</text>
        <Bar c="n" x={68} y={24} w={72} /><Bar c="b" x={30} y={46} w={130} h={8} d={0.14} /><Bar c="n" x={30} y={62} w={106} h={6} d={0.2} />
      </M>
      <M x={44} y={42} d={0.2}><path className="cur" d="M156 50l30 13-12.500 4.500L168 80z" /></M>
    </>
  ),
  ghl: (
    <>
      <path className="s o6 dr" pathLength="1" d="M160 30h36" /><path className="s o6 dr" pathLength="1" d="M144 76c30 0 24 12 52 12" /><path className="s o6 dr" pathLength="1" d="M124 116c40 0 36 30 72 30" />
      <M y={10} d={0.02}><path className="w" d="M28 8h140a7 7 0 0 1 6.500 9.500L163 46a8 8 0 0 1-7 5H40a8 8 0 0 1-7-5L21.500 17.500A7 7 0 0 1 28 8z" /></M>
      {[56, 78, 100, 122, 144].map((x, i) => <g key={x}><circle className={i === 2 ? 'a' : 'b'} cx={x - 2} cy="25" r="5" /><path className={i === 2 ? 'a' : 'b'} d={`M${x - 10} 41c1-10 15-10 16 0z`} /></g>)}
      <M y={2} d={0.08}><path className="w o7" d="M46 58h104a6 6 0 0 1 5.500 8.500L146 90a8 8 0 0 1-7 5H57a8 8 0 0 1-7-5l-9.500-23.500A6 6 0 0 1 46 58z" /></M>
      <M y={-8} d={0.14}><path className="w o4" d="M66 102h64a6 6 0 0 1 5.500 8.500L128 128a8 8 0 0 1-7 5H75a8 8 0 0 1-7-5l-7.500-17.500A6 6 0 0 1 66 102z" /></M>
      <M y={-20} s={0.6} d={0.22}><Check x={98} y={155} r={15} /></M>
      <M x={-20} s={0.8} d={0.1}><Box c="p" x={196} y={10} w={68} h={42} r={13} /><rect className="s" x="216" y="22" width="28" height="19" rx="4" /><path className="s" d="M217 25l13 8 13-8" /></M>
      <M x={-20} s={0.8} d={0.16}><Box c="p" x={196} y={67} w={68} h={42} r={13} /><path className="s" d="M218 78h24a4 4 0 0 1 4 4v9a4 4 0 0 1-4 4h-13l-7 6v-6h-4a4 4 0 0 1-4-4v-9a4 4 0 0 1 4-4z" /></M>
      <M x={-20} s={0.8} d={0.22}><Box c="p" x={196} y={124} w={68} h={42} r={13} /><rect className="s" x="217" y="135" width="26" height="22" rx="4" /><path className="s" d="M217 142h26M224 132v5M236 132v5" /></M>
    </>
  ),
  data: (
    <>
      <Box c="p" x={18} y={8} w={244} h={162} r={16} /><path className="w o3" d="M34 8h212a16 16 0 0 1 16 16v14H18V24A16 16 0 0 1 34 8z" />
      <Bar c="w" x={62} y={20} w={48} /><Bar c="w" x={138} y={20} w={36} /><path className="s o3" d="M124 38v132M196 38v132M18 71h244M18 104h244M18 137h244" />
      {[54.5, 120.5, 153.5].map((y, i) => (
        <g key={y}><circle className="l" cx="40" cy={y} r="8" /><Bar x={58} y={y - 3} w={[50, 42, 54][i]} d={0.06 * i} /><Bar c="l o6" x={136} y={y - 3} w={[44, 50, 34][i]} d={0.06 * i + 0.05} />
          <M s={0.5} d={0.1 + i * 0.09}><Check x={229} y={y} r={9.5} c="w" /></M></g>
      ))}
      <M x={14} d={0.08}><Box c="w" x={8} y={69} w={264} h={37} r={12} /><circle className="b" cx="40" cy="87.500" r="10" /><Bar c="b" x={58} y={84} w={56} h={7} d={0.14} /><Bar c="n" x={136} y={84} w={50} h={7} d={0.2} /></M>
      <M s={0.4} d={0.3}><Check x={229} y={87.5} r={13} /></M>
    </>
  ),
  web: (
    <>
      <M x={-14} y={10} d={0.04}><Box c="d" x={14} y={34} w={150} h={132} r={14} />
        {[[50, 40, 'a'], [64, 66, 'b'], [64, 48, 'l'], [78, 74, 'w'], [78, 40, 'b'], [64, 30, 'l'], [50, 24, 'a']].map(([x, w, c], i) => <Bar key={i} c={c} x={x - 22} y={54 + i * 15} w={w} d={0.05 * i} />)}
      </M>
      <M x={18} y={-8} d={0.1}>
        <Box c="w" x={96} y={8} w={170} h={118} r={14} />{[110, 121, 132].map((x) => <circle key={x} className="n" cx={x} cy="21" r="3.500" />)}<Bar c="n" x={150} y={18} w={80} />
        <Hills x={108} y={36} w={68} h={50} /><Bar c="b" x={186} y={40} w={62} h={8} d={0.2} /><Bar c="n" x={186} y={56} w={68} d={0.25} /><Bar c="n" x={186} y={68} w={50} d={0.3} />
        <Bar c="n" x={108} y={98} w={90} d={0.3} /><Bar c="n" x={108} y={110} w={60} d={0.34} /><Box c="b" x={212} y={96} w={42} h={18} r={9} />
      </M>
      <M x={24} y={16} s={0.5} d={0.28}><circle className="a" cx="226" cy="140" r="22" /><path className="k" d="M218 133l-7 7 7 7M234 133l7 7-7 7M229 130l-6 20" /></M>
    </>
  ),
  etsy: (
    <>
      <M x={-20} y={8} d={0.05}><Box c="p" x={14} y={30} w={86} h={112} r={13} /><Box c="l o6" x={23} y={39} w={68} h={56} r={8} /><Bar x={23} y={106} w={50} /><Bar c="l o6" x={23} y={119} w={34} /></M>
      <Box c="w" x={74} y={8} w={118} h={158} r={16} /><Box c="b" x={84} y={18} w={98} h={78} r={10} />
      <path className="w" d="M112 42h38v28a14 14 0 0 1-14 14h-10a14 14 0 0 1-14-14z" /><path className="s" d="M150 49h7a7 7 0 0 1 0 17h-7" /><path className="bs" d="M122 36c-3-4 3-6 0-10M132 36c-3-4 3-6 0-10" transform="translate(4 3)" /><Heart x={131} y={59} c="b" s={0.8} />
      <Bar c="b" x={86} y={106} w={72} h={7} d={0.14} /><Bar c="n" x={86} y={119} w={92} d={0.2} />{[0, 1, 2, 3, 4].map((i) => <Star key={i} x={92 + i * 14} y={141} r={6} />)}
      {[[178, 20, 74, 'a'], [198, 52, 66, 'p'], [178, 84, 82, 'p'], [200, 116, 56, 'p']].map(([x, y, w, c], i) => (
        <M key={y} x={-34} s={0.8} d={0.1 + i * 0.07}><Box c={c} x={x} y={y} w={w} h={24} r={12} /><circle className={c === 'a' ? 'k0' : 'w'} cx={x + 13} cy={y + 12} r="3.500" /><Bar c={c === 'a' ? 'k0' : 'w'} x={x + 23} y={y + 9} w={w - 36} d={0.2 + i * 0.07} /></M>
      ))}
    </>
  ),
  cyber: (
    <>
      <circle className="s o3" cx="140" cy="88" r="84" /><circle className="s o3" cx="140" cy="88" r="64" />
      <M y={10} s={0.92} d={0.04}><path className="w" d="M140 10l58 20v46c0 42-26 72-58 88-32-16-58-46-58-88V30z" /><path className="b" d="M140 24l45 15.500V76c0 34-20 57-45 71z" /><path className="n" d="M140 24L95 39.500V76c0 34 20 57 45 71z" /></M>
      <M y={-6} s={0.7} d={0.16}><path className="s" d="M126 80V68a14 14 0 0 1 28 0v12" style={{ strokeWidth: 6 }} /><Box c="a" x={116} y={78} w={48} h={38} r={9} /><circle className="k0" cx="140" cy="94" r="5" /><path className="k" d="M140 96v9" style={{ strokeWidth: 4 }} /></M>
      <M x={40} y={16} s={0.6} d={0.16}><Box c="p" x={12} y={26} w={62} h={34} r={12} /><Bar c="w" x={24} y={36} w={38} /><Bar x={24} y={47} w={24} /></M>
      <M x={-40} y={-16} s={0.6} d={0.22}><Box c="p" x={206} y={104} w={62} h={40} r={12} />{[0, 1, 2, 3].map((i) => <circle key={i} className="w" cx={220 + i * 12} cy="124" r="3.500" />)}</M>
      <M x={-30} y={20} s={0.5} d={0.28}><Check x={226} y={42} r={14} c="w" /></M>
    </>
  ),
  qa: (
    <>
      <Box c="p" x={20} y={8} w={150} h={160} r={16} /><Box c="w" x={70} y={2} w={50} h={16} r={8} />
      {[38, 68, 98, 128].map((y, i) => <g key={y}><M s={0.5} d={0.06 + i * 0.08}><Check x={46} y={y + 6} r={10} c={i === 2 ? 'a' : 'w'} /></M><Bar c="w" x={66} y={y} w={[78, 62, 84, 54][i]} d={0.05 * i} /><Bar c="l o6" x={66} y={y + 11} w={[50, 70, 44, 66][i]} h={5} d={0.05 * i + 0.05} /></g>)}
      <M x={24} y={14} s={0.8} d={0.16}>
        <circle className="w" cx="206" cy="84" r="48" /><path className="s" d="M241 119l24 26" style={{ strokeWidth: 11 }} /><circle className="n" cx="206" cy="84" r="38" />
        <path className="k" d="M190 74l-12-7M188 86h-13M190 98l-11 8M222 74l12-7M224 86h13M222 98l11 8M200 62l-5-8M212 62l5-8" /><ellipse className="b" cx="206" cy="87" rx="17" ry="23" /><path className="k0" d="M190 78a17 17 0 0 1 32 0z" /><path className="k" d="M206 79v30" />
      </M>
    </>
  ),
  uiux: (
    <>
      <M x={-10} d={0.04}><Box c="p" x={14} y={14} w={96} h={148} r={14} /><path className="s o6" d="M26 30h72v42H26zM26 30l72 42M98 30L26 72M26 88h72M26 102h52M26 124h32v22H26zM66 124h32v22H66z" /></M>
      <path className="s dr" pathLength="1" d="M116 88h26M134 80l9 8-9 8" style={{ strokeWidth: 3 }} />
      <M x={20} d={0.12}><Box c="w" x={152} y={8} w={104} h={158} r={16} /><Hills x={162} y={18} w={84} h={54} /><Bar c="b" x={162} y={84} w={62} h={8} d={0.2} /><Bar c="n" x={162} y={99} w={80} d={0.25} /><Bar c="n" x={162} y={111} w={56} d={0.3} /><Box c="b" x={162} y={130} w={38} h={24} r={8} /><Box c="n" x={208} y={130} w={38} h={24} r={8} /></M>
      <M x={30} y={-30} d={0.2}><path className="s" d="M154 122h54v40h-54z" />{[[150, 118], [204, 118], [150, 158], [204, 158]].map(([x, y]) => <Box key={`${x}${y}`} c="a" x={x} y={y} w={8} h={8} r={2} />)}<path className="cur" d="M206 148l28 11-11.500 4.500L218 175z" /></M>
    </>
  ),
  pqc: (
    <>
      {[0, 1, 2, 3, 4].map((r) => [0, 1, 2, 3, 4, 5, 6].map((c) => { const x = 22 + c * 37 + (r % 2) * 12; const y = 18 + r * 35; return <g key={`${r}${c}`}>{c < 6 && <path className="s o3" d={`M${x} ${y}h37`} />}{r < 4 && <path className="s o3" d={`M${x} ${y}l${r % 2 ? -12 : 12} 35`} />}<circle className={(r * 3 + c) % 4 ? 'l o6' : 'w'} cx={x} cy={y} r="4" /></g>; }))}
      <path className="as dr" pathLength="1" d="M22 158L71 123 96 88 145 53 207 53 256 18" style={{ strokeWidth: 4 }} />
      <M x={-46} y={32} s={0.6} d={0.2}><circle className="a" cx="244" cy="18" r="13" /><path className="k" d="M238 18l4 5 8-9" /></M>
      <M y={14} s={0.75} d={0.08}><Box c="w" x={96} y={70} w={88} h={66} r={16} /><path className="s" d="M116 72V56a24 24 0 0 1 48 0v16" style={{ strokeWidth: 9 }} />
        <ellipse className="bs" cx="140" cy="103" rx="25" ry="9" /><ellipse className="bs" cx="140" cy="103" rx="25" ry="9" transform="rotate(60 140 103)" /><ellipse className="bs" cx="140" cy="103" rx="25" ry="9" transform="rotate(-60 140 103)" /><circle className="b" cx="140" cy="103" r="5" /></M>
    </>
  ),
};

export const Scene = ({ name }) => (
  <div className="scene" aria-hidden="true">
    <svg viewBox="0 0 280 176" fill="none">{art[name]}</svg>
  </div>
);
