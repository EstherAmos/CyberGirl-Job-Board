function SkillCard({ image, alt, number, title, text }) {
  return (
    <article className="card">
      <img src={image} alt={alt} />
      <div className="card-copy">
        <span className="card-number">{number}</span>
        <h3>{title}</h3>
        <p>{text}</p>
      </div>
    </article>
  );
}

export default SkillCard;
