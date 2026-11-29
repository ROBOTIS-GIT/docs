import React from 'react';
import MovinLogo from './movin.svg';
import styles from './styles.module.css';

export default function MovinCredit() {
  return (
    <p className={styles.credit}>
      <a href="https://www.movin3d.com/tracin" aria-label="Human motion captured with MOVIN TRACIN">
        <span>Human motion captured with</span>
        <span className={styles.product}><MovinLogo aria-hidden="true" focusable="false" /> TRACIN <span aria-hidden="true">↗</span></span>
      </a>
    </p>
  );
}
