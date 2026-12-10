import styles from './GenreGlyph.module.css';

// The 64px genre icons inside button/genre, with the hover micro-animations from the Figma component
// (button/genre: hover, hover-2…hover-5 and pressed variants). The parent button sets :hover / :active.
const ARCADE = [
  'M38.8804 52.2134L30.8804 57.5464L22.8804 52.2134V41.5464L38.8804 41.5464V52.2134ZM20.2134 38.8804H9.54639L4.21338 30.8804L9.54639 22.8804L20.2134 22.8804L20.2134 38.8804ZM57.5464 30.8804L52.2134 38.8804H41.5464L41.5464 22.8804L52.2134 22.8804L57.5464 30.8804ZM36.6401 10.2935V17.9731L25.1196 17.9731L25.1196 10.2935L30.8804 6.45361L36.6401 10.2935Z',
  'M41.1201 52.2139L33.1201 57.5469L25.1201 52.2139L25.1201 41.5469L41.1201 41.5469V52.2139ZM22.4531 38.8809H11.7861L6.45313 30.8809L11.7861 22.8809L22.4531 22.8809L22.4531 38.8809ZM57.5469 30.8809L53.7061 36.6406H46.0264V25.1201H53.7061L57.5469 30.8809ZM41.1201 9.54688V20.2139L25.1201 20.2139L25.1201 9.54688L33.1201 4.21387L41.1201 9.54688Z',
  'M38.8799 53.7061L33.1201 57.5469L27.3594 53.7061V46.0264H38.8799V53.7061ZM22.4531 41.1201H11.7861L6.45313 33.1201L11.7861 25.1201L22.4531 25.1201L22.4531 41.1201ZM59.7861 33.1201L54.4531 41.1201H43.7861L43.7861 25.1201L54.4531 25.1201L59.7861 33.1201ZM41.1201 11.7861V22.4531L25.1201 22.4531L25.1201 11.7861L33.1201 6.45312L41.1201 11.7861Z',
  'M38.8804 54.4536L30.8804 59.7866L22.8804 54.4536L22.8804 43.7866L38.8804 43.7866V54.4536ZM57.5464 33.1206L52.2134 41.1206H41.5464L41.5464 25.1206H52.2134L57.5464 33.1206ZM17.9731 38.8804H10.2935L6.45361 33.1206L10.2935 27.3599L17.9731 27.3599L17.9731 38.8804ZM38.8804 11.7866V22.4536L22.8804 22.4536L22.8804 11.7866L30.8804 6.45361L38.8804 11.7866Z',
];
// each pressed frame was drawn nudged ~1.12px off-centre; these offsets put the un-pressed arms back exactly on the rest pose,
// so only the pressed arm moves (no wobble while the loop plays)
const ARCADE_FIX = ['translate(1.12 1.12)', 'translate(-1.12 1.12)', 'translate(-1.12 -1.12)', 'translate(1.12 -1.12)'];
const ARCADE_REST = 'M40.0002 53.3334L32.0002 58.6664L24.0002 53.3334V42.6664H40.0002V53.3334ZM21.3333 40.0004H10.6663L5.33325 32.0004L10.6663 24.0004H21.3333V40.0004ZM58.6663 32.0004L53.3333 40.0004H42.6663V24.0004H53.3333L58.6663 32.0004ZM40.0002 10.6664V21.3334H24.0002V10.6664L32.0002 5.33337L40.0002 10.6664Z';
const DIE = 'M58.6663 58.6664H5.33325V5.33337H58.6663V58.6664Z';
const PIP = { tl: 'M13.3333 13.3334V24.0004H24.0002V13.3334Z', tr: 'M40.0002 13.3334V24.0004H50.6663V13.3334Z', ml: 'M13.3333 26.6664V37.3334H24.0002V26.6664Z', mr: 'M40.0002 26.6664V37.3334H50.6663V26.6664Z', c: 'M26.6663 26.6664V37.3334H37.3333V26.6664Z', bl: 'M13.3333 40.0004V50.6664H24.0002V40.0004Z', br: 'M40.0002 40.0004V50.6664H50.6663V40.0004Z' };
const FACES = [['tl', 'tr', 'c', 'bl', 'br'], ['tl', 'tr', 'ml', 'mr', 'bl', 'br'], ['tl', 'br'], ['tl', 'tr', 'bl', 'br'], ['c'], ['tl', 'c', 'br']]; // rest, hover, 2, 3, 4, 5
const face = (pips) => DIE + pips.map((k) => PIP[k]).join('');
const TACTICAL = 'M32 58.667L5.33301 32L32 5.33301L58.667 32L32 58.667ZM18.8008 18.8008V32L32 18.8008L45.1992 32L32 45.1992L18.8008 32V45.1992H45.1992V18.8008H18.8008Z';
const TACTICAL_IN = 'M31.335 58.3291L4.66992 31.665L31.335 5L58 31.665L31.335 58.3291ZM31.3545 18.4697L44.5488 31.665L31.3506 44.8633L18.1514 31.665V44.8662H44.5488V18.4697H31.3545ZM18.1514 18.4697V31.665L31.3467 18.4697H18.1514Z';
const SIM = 'M21.5085 58.6663H5.33374L5.33374 43.7698L32.0007 32.0002L21.5085 58.6663ZM58.6667 43.7698V58.6663H42.4919L32.0007 32.0002L58.6667 43.7698ZM32.0007 32.0002L5.33374 20.2297L5.33374 5.33325L21.5085 5.33325L32.0007 32.0002ZM58.6667 20.2297L32.0007 32.0002L42.4919 5.33325L58.6667 5.33325V20.2297Z';
const COMBAT_L = 'M5 20.8105L16.0449 31.8564L5 42.9014L12.8096 50.7119L31.666 31.8564L12.8096 13L5 20.8105Z';
const COMBAT_R = 'M58.666 20.8105L47.6211 31.8564L58.666 42.9014L50.8564 50.7119L32 31.8564L50.8564 13L58.666 20.8105Z';
const CHEVRON = (y) => `M53.3333 ${y + 21.3333}H10.6667L32 ${y}L53.3333 ${y + 21.3333}Z`;

export default function GenreGlyph({ genre, size = 64 }) {
  const svg = (children, extra = '') => (
    <svg className={`${styles.glyph} ${styles[genre]} ${extra}`} width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">{children}</svg>
  );
  switch (genre) {
    case 'adventure': // chevrons climb: the top one leaves, the next slides up into place
      return svg(<><path className={styles.a1} d={CHEVRON(9.72)} /><path className={styles.a2} d={CHEVRON(31)} /><path className={styles.a3} d={CHEVRON(64)} /></>);
    case 'tactical': // the mark zooms through and comes back inverted
      return svg(<><path className={styles.t1} d={TACTICAL} /><path className={styles.t2} d={TACTICAL_IN} /></>);
    case 'simulation': // figma hover: the blades turn 180° and zoom 10× through the 53.3px inner frame
      return svg(<path className={styles.s1} d={SIM} />, styles.inset);
    case 'combat': // figma hover: the > and < clash, slide past each other and out, a fresh pair slides in
      return svg(<>
        <path className={styles.cl} d={COMBAT_L} /><path className={styles.cr} d={COMBAT_R} />
        <path className={styles.clIn} d={COMBAT_L} /><path className={styles.crIn} d={COMBAT_R} />
      </>);
    case 'arcade': // the d-pad gets pressed in a loop
      return svg(<><path className={styles.rest} d={ARCADE_REST} />{ARCADE.map((d, i) => <path key={i} className={`${styles.frame} ${styles['f' + i]}`} d={d} transform={ARCADE_FIX[i]} />)}</>, styles.loop4);
    case 'tabletop': // the die rolls through its faces
      return svg(<><path className={styles.rest} d={face(FACES[0])} fillRule="evenodd" />
        {FACES.slice(1).map((f, i) => <path key={i} className={`${styles.frame} ${styles['f' + i]}`} d={face(f)} fillRule="evenodd" />)}</>, styles.loop5);
    default: return null;
  }
}
