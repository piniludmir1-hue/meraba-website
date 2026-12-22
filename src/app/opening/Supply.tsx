import {picture,type Site} from '@/lib/studio/schema'
import {Fragment} from 'react'
import SceneMedia from './SceneMedia'
import styles from './supply.module.css'

// The exported crop of 15 excludes the second hand. Photo 13 supplies
// the contents of that carton, within its original liner and walls.
function Cartons({site}:{site:Site}) {
  return (
    <svg aria-hidden="true" className={styles.cartons} viewBox="23 32 613 537" preserveAspectRatio="xMidYMid slice">
      <defs>
        <filter id="supply-feather">
          <feGaussianBlur stdDeviation="1.25" />
        </filter>
        <mask id="supply-box">
          <path filter="url(#supply-feather)" fill="white"
            d="M439 399 L557 377 L638 371 L649 436 L681 602 L490 602 L413 578 L416 480 L430 456 Z" />
        </mask>
        <g id="supply-stock">
          <image href={picture(site,'boxes')} width="669" height="596" />
          <g mask="url(#supply-box)">
            <image href={picture(site,'liner')} x="407" y="340" width="286" height="381.33" />
          </g>
        </g>
        <filter id="supply-near">
          <feGaussianBlur stdDeviation=".84" />
        </filter>
        <filter id="supply-far">
          <feGaussianBlur stdDeviation="1.88" />
        </filter>
        <linearGradient id="supply-focus" x2="0" y2="1">
          <stop offset=".03" stopColor="white" />
          <stop offset=".83" stopColor="black" />
        </linearGradient>
        <mask id="supply-distance">
          <rect width="810" height="600" fill="url(#supply-focus)" />
        </mask>
      </defs>
      <g transform="rotate(-4 330 300)">
        <use href="#supply-stock" filter="url(#supply-near)" />
        <use href="#supply-stock" filter="url(#supply-far)" mask="url(#supply-distance)" />
      </g>
    </svg>
  )
}

// The new grip and its reflections are baked into the web asset so no
// original hand is served. The silver pair and loose film come from 14.
function WrappedPair({site}:{site:Site}) {
  return (
    <svg aria-hidden="true" className={styles.hand} viewBox="0 0 810 1080">
      <defs>
        <image id="supply-inspection" href={picture(site,'hand')} width="810" height="1080" />
        <filter id="supply-glints" colorInterpolationFilters="sRGB">
          <feColorMatrix type="luminanceToAlpha" />
          <feComponentTransfer result="highlights">
            <feFuncA type="linear" slope="3.5" intercept="-2.08" />
          </feComponentTransfer>
          <feFlood floodColor="white" />
          <feComposite in2="highlights" operator="in" />
        </filter>
        <linearGradient id="supply-film" gradientUnits="userSpaceOnUse" x2="0" y1="202" y2="405">
          <stop stopColor="#555" />
          <stop offset=".51" stopColor="#ccc" />
          <stop offset=".59" stopColor="#fff" />
        </linearGradient>
        <mask id="supply-transmission">
          <rect width="810" height="1080" fill="url(#supply-film)" />
          <path fill="white" d="M-2 318 H230 L275 330 L262 355 H-2 Z" />
          <path fill="#686868" filter="url(#supply-feather)"
            d="M284 735 L321 753 Q333 806 404 769 L570 658 Q611 634 616 619 H675 V870 H284 Z" />
          <use href="#supply-inspection" filter="url(#supply-glints)" />
        </mask>
        <mask id="supply-outline" maskUnits="userSpaceOnUse" x="0" y="0" width="810" height="1080">
          <path fill="white" filter="url(#supply-feather)"
            d="M-5 391 C18 380 55 351 91 335 Q106 322 128 322 L165 322
              L174 304 L197 247 L195 236 L202 241 L216 202 L311 269 L365 213
              L522 452 L605 590 Q618 613 617 621 L611 634 L631 642 L646 662
              L644 670 L629 685 L602 703 L588 682 L579 670 L570 686 L552 673
              L487 721 L458 751 L430 769 L441 781 L436 802 L414 819 L395 839
              Q389 852 377 848 L327 838 L305 827 L286 807 Q283 798 289 772
              Q294 759 269 716 L218 639 L161 591 Q122 609 111 628
              Q99 642 88 673 C65 714 30 786 -5 818 Z" />
        </mask>
      </defs>
      <g mask="url(#supply-outline)">
        <use href="#supply-inspection" mask="url(#supply-transmission)" />
      </g>
    </svg>
  )
}

export default function Supply({site}:{site:Site}) {
  return (
    <section className={styles.supply} id="supply" aria-labelledby="supply-title">
      <figure className={styles.scene} id="supply-model">
        <div role="img" aria-label={site.fourth.alt}>
          <SceneMedia scene={4}>
            <Cartons site={site} />
            <WrappedPair site={site} />
          </SceneMedia>
        </div>
      </figure>
      <div className={styles.copy}>
        <h2 id="supply-title" className={styles.title}>
          {site.fourth.title}{' '}
          <em>{site.fourth.italic}</em>
        </h2>
        <p className={styles.detail}>
          {site.fourth.detail.split('on-demand').map((part,i)=><Fragment key={i}>{i>0&&<span>on-demand</span>}{part}</Fragment>)}</p>
      </div>
    </section>
  )
}
