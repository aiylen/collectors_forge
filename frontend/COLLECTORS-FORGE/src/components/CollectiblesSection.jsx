import CollectibleCard from './CollectibleCard';

export default function CollectiblesSection({ id, sectionClass, tag, title, titleStyle, lineStyle, description, items, showFilter }) {
  return (
    <>
      <section className={`collectibles-section ${sectionClass}`} id={id} data-aos="fade-up">
        <div className="container">
          <div className="section-header">
            <span className="section-tag">{tag}</span>
            <h2 className="section-title" style={titleStyle}>{title}</h2>
            <div className="section-line" style={lineStyle}></div>
            {description && (
              <p className="mt-3" style={{ color: 'rgba(224,224,240,0.55)', fontSize: '0.85rem' }}>{description}</p>
            )}
          </div>
          {showFilter && (
            <div className="filter-bar">
              {['All','Funko Pops','Figures',"Collector's Ed.",'Merchandise'].map((f) => (
                <button
                  key={f}
                  className={`filter-btn${f === 'All' ? ' active' : ''}`}
                  onClick={e => {
                    e.currentTarget.closest('.filter-bar').querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
                    e.currentTarget.classList.add('active');
                  }}
                >{f}</button>
              ))}
            </div>
          )}
          <div className="row g-3">
            {items.map((item, i) => (
              <div key={i} className="col-6 col-md-4 col-lg-3" data-aos="fade-up">
                <CollectibleCard item={item} />
              </div>
            ))}
          </div>
        </div>
      </section>
      <hr className="neon-divider" />
    </>
  );
}
