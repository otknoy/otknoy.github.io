import Header from '../components/Header'
import Footer from '../components/Footer'
import styles from './page.module.css'

const skills = [
  {
    title: 'Backend & Architecture',
    items: ['Java', 'Spring Boot', 'Go', 'Python', 'Kotlin', 'Microservices'],
  },
  {
    title: 'Data & Messaging',
    items: ['Solr', 'Redis', 'Cassandra', 'Kafka', 'Pulsar', 'MySQL'],
  },
  {
    title: 'Platform & Observability',
    items: ['Docker', 'Kubernetes', 'Prometheus', 'Alertmanager', 'Grafana'],
  },
  {
    title: 'Research Interests',
    items: [
      'Information Retrieval',
      'Exploratory Search',
      'Human-Computer Interaction',
    ],
  },
]

const links = [
  { label: 'GitHub', href: 'https://github.com/otknoy' },
  { label: 'X / Twitter', href: 'https://twitter.com/otknoy' },
]

export default function Home() {
  return (
    <main className="pageContainer">
      <Header />

      <section className={styles.hero}>
        <h1>Naoya Otsuka</h1>
        <p className={styles.intro}>Web Engineer / Architect</p>
        <p className={styles.location}>Osaka, Japan</p>
      </section>

      <section className={styles.section} aria-labelledby="profile-title">
        <h2 id="profile-title">Profile</h2>
        <ul className={styles.profileCopy}>
          <li>主にバックエンド開発に従事する Web エンジニア</li>
          <li>
            関心領域
            <ul>
              <li>システム・アーキテクチャ設計</li>
              <li>ソフトウェアテスティング</li>
              <li>情報検索</li>
              <li>Human-Computer Interaction</li>
            </ul>
          </li>
        </ul>
      </section>

      <section className={styles.section} aria-labelledby="skills-title">
        <h2 id="skills-title">Skills</h2>
        <div className={styles.skillGrid}>
          {skills.map((skill) => (
            <div className={styles.skillGroup} key={skill.title}>
              <h3>{skill.title}</h3>
              <ul>
                {skill.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className={styles.section}>
        <h2>Links</h2>
        <div className={styles.linkList}>
          {links.map((link) => (
            <a
              href={link.href}
              key={link.label}
              rel="noreferrer"
              target="_blank"
            >
              {link.label}
            </a>
          ))}
        </div>
      </section>

      <Footer />
    </main>
  )
}
