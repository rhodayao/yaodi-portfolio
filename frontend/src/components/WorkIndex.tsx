import { Link } from 'react-router-dom'
import { useContent } from '../context/ContentContext'
import { ArrowUpRight } from './Icons'
import { AiCover } from './AiCover'

export function WorkIndex() {
  const { content } = useContent()
  const projects = [...content.projects].sort((a, b) => a.order - b.order)

  return (
    <section className="work-section" id="work" aria-labelledby="work-heading">
      <div className="work-bg-word" aria-hidden="true">
        WORKS
      </div>

      <div className="section-shell">
        <header className="work-head" data-reveal>
          <div className="section-label">
            <span className="section-no">03</span>
            <span>SELECTED WORK</span>
            <span className="section-line" />
            <span className="section-meta">2024 — 2026</span>
          </div>
          <div className="work-head-main">
            <h2 id="work-heading" className="work-title">
              <span className="work-title-cn">作品</span>
              <span className="work-title-en">
                SELECTED
                <br />
                WORKS<span className="lime">®</span>
              </span>
            </h2>
            <div className="work-head-note">
              <p>
                从省级监管系统、数据可视化，到金融 AI 产品。
                <br />
                每一个项目，都是一次把复杂性翻译成清晰体验的尝试。
              </p>
              <span className="work-count">
                <b>05</b> PROJECTS / 2024—2026
              </span>
            </div>
          </div>
        </header>

        <div className="work-list">
          {projects.map((project, index) => (
            <Link
              to={`/work/${project.slug}`}
              key={project.slug}
              className="work-card"
              data-reveal
              style={{ transitionDelay: `${Math.min(index, 3) * 80}ms` }}
              data-cursor="VIEW"
              aria-label={`查看项目：${project.title}，${project.subtitle}`}
            >
              <div className="work-card-media">
                {project.coverStyle === 'ai' ? (
                  <AiCover project={project} />
                ) : (
                  <img
                    src={project.cover}
                    alt={project.coverAlt}
                    loading={index === 0 ? 'eager' : 'lazy'}
                  />
                )}
                <span className="work-card-badge">
                  CASE {String(index + 1).padStart(2, '0')}
                </span>
                <span className="work-card-view">
                  查看项目 <ArrowUpRight size={16} />
                </span>
              </div>

              <div className="work-card-body">
                <span className="work-card-index">{String(index + 1).padStart(2, '0')}</span>
                <div className="work-card-copy">
                  <h3>
                    {project.title}
                    <em>{project.titleEn}</em>
                  </h3>
                  <p>{project.summary}</p>
                </div>
                <div className="work-card-meta">
                  <span className="work-meta-label">PROJECT TYPE</span>
                  <span className="work-meta-value">{project.category}</span>
                  <span className="work-meta-label">PERIOD</span>
                  <span className="work-meta-value">{project.year}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>

        <div className="work-foot" data-reveal>
          <span className="work-foot-line" />
          <p>更多项目与设计过程，持续整理中。</p>
          <Link to="/work/bown-ai" className="work-foot-link" data-cursor="OPEN">
            最新项目 / 博闻智数 <ArrowUpRight size={16} />
          </Link>
        </div>
      </div>
    </section>
  )
}
