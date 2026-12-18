function BusinessCard({ business, onViewDetails }) {
  const rating =
    typeof business.rating === 'number' ? business.rating.toFixed(1) : 'Not rated'

  return (
    <article className="business-card">
      <div className="card-heading">
        <span className="category-badge">{business.category}</span>
        <span className="rating" aria-label={`Rating ${rating}`}>
          ★ {rating}
        </span>
      </div>
      <h3>{business.name}</h3>
      <p className="card-description">{business.description}</p>
      <dl className="card-details">
        <div>
          <dt>Location</dt>
          <dd>{business.location}</dd>
        </div>
        <div>
          <dt>Address</dt>
          <dd>{business.address}</dd>
        </div>
      </dl>
      <button
        type="button"
        className="details-button"
        onClick={() => onViewDetails(business._id)}
      >
        View Details
      </button>
    </article>
  )
}

export default BusinessCard
