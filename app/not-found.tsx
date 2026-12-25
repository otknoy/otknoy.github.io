import Link from 'next/link'

import Footer from '../components/Footer'
import Header from '../components/Header'
import styles from './not-found.module.css'

export default function NotFound() {
  return (
    <div className={`pageContainer ${styles.page}`}>
      <Header />
      <main className={styles.content}>
        <h1>ページが見つかりません</h1>
        <p>ページが移動したか、URL が間違っている可能性があります。</p>
        <Link href="/">トップページへ戻る</Link>
      </main>
      <Footer />
    </div>
  )
}
