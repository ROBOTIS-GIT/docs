import React from 'react';
import MovinLogo from './movin.svg';
import styles from './styles.module.css';

export default function MovinCredit({productOnly = false} = {}) {
  return (
    <p className={styles.credit}>
      <a href="https://www.movin3d.com/tracin" target="_blank" rel="noopener noreferrer" aria-label={productOnly ? 'MOVIN TRACIN product page' : 'Human motion captured with MOVIN TRACIN'}>
        {!productOnly && <span>Human motion captured with</span>}
        <span className={styles.product}><MovinLogo aria-hidden="true" focusable="false" /> TRACIN <span aria-hidden="true">↗</span></span>
      </a>
    </p>
  );
}
