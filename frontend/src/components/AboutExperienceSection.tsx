import { useContent } from '../context/ContentContext'
import { ArrowUpRight } from './Icons'

const PROFILE_TAGS = [
  'B / G / C 端设计',
  '设计体系 / 组件库',
  '数据可视化',
  'AI 产品设计',
  '用户研究',
  '动效 / 插画',
]

export function AboutExperienceSection() {
  const { content } = useContent()
  const { about, site, experiences } = content

  return (
    <section
      className="ae-section section"
      id="about"
      aria-labelledby="ae-heading"
    >
      <div className="ae-bg-grid" aria-hidden="true" />
      <div className="section-shell">
        <header className="ae-head" data-reveal>
          <div className="section-label">
            <span className="section-no">01</span>
            <span>ABOUT &amp; EXPERIENCE</span>
            <span className="section-line" />
            <span className="section-meta">PROFILE / 2026</span>
          </div>

          <div className="ae-head-main">
            <h2 className="ae-title" id="ae-heading">
              <span>关于我</span>
              <em>&amp;</em>
              <span className="is-outline">工作经历</span>
            </h2>
            <p>{about.lede}</p>
          </div>
        </header>

        <div className="ae-grid">
          <aside className="ae-profile" data-reveal>
            <div className="ae-photo">
              <img src={about.portrait} alt={about.portraitAlt} loading="eager" />
              <span className="ae-photo-index">PORTRAIT / 01</span>
            </div>

            <div className="ae-profile-body">
              <span className="micro-label">UI/UX DESIGNER · {site.location}</span>
              <h3>
                {site.name}
                <em>{site.nameEn}</em>
              </h3>
              <p className="ae-role">
                {site.title} <i /> {site.years} 年经验
              </p>

              <div className="ae-tags">
                {PROFILE_TAGS.map((tag) => (
                  <span key={tag}>{tag}</span>
                ))}
              </div>

              <dl className="ae-info">
                <div>
                  <dt>工作年限</dt>
                  <dd>{site.years} 年产品设计经验</dd>
                </div>
                <div>
                  <dt>毕业院校 / 专业</dt>
                  <dd>湖北工业大学 · 产品设计</dd>
                </div>
                <div>
                  <dt>邮箱</dt>
                  <dd>
                    <a href={`mailto:${site.email}`}>{site.email}</a>
                  </dd>
                </div>
                <div>
                  <dt>电话（微信同号）</dt>
                  <dd>
                    <a href={`tel:${site.phone.replace(/-/g, '')}`}>{site.phone}</a>
                  </dd>
                </div>
              </dl>

              <a
                className="ae-contact-link"
                href={`mailto:${site.email}`}
                data-cursor="MAIL"
              >
                聊聊合作 <ArrowUpRight size={15} />
              </a>
            </div>
          </aside>

          <div className="ae-timeline" data-reveal>
            <div className="ae-timeline-head">
              <div>
                <span className="micro-label">WORK EXPERIENCE</span>
                <h3>工作经历</h3>
              </div>
              <span>{String(experiences.length).padStart(2, '0')} POSITIONS</span>
            </div>

            <div className="ae-jobs">
              {experiences.map((item) => (
                <article className="ae-job" key={`${item.company}-${item.period}`}>
                  <div className="ae-job-meta">
                    <span>{item.period}</span>
                    {item.current ? <em>NOW</em> : null}
                  </div>
                  <h3>
                    {item.company}
                    <span>{item.role}</span>
                  </h3>
                  <p className="ae-summary">{item.summary}</p>
                  <ul className="ae-highlights">
                    {item.highlights.map((highlight) => (
                      <li key={highlight}>
                        <span>↳</span>
                        {highlight}
                      </li>
                    ))}
                  </ul>
                  <div className="ae-job-tags">
                    {item.tags.map((tag) => (
                      <span key={tag}>{tag}</span>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
