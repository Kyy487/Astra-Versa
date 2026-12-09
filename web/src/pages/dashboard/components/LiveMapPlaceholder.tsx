export function LiveMapPlaceholder() {
  return (
    <section className="dp-card dp-map-card" aria-labelledby="dp-map-title">
      <div className="dp-card-head">
        <h2 className="dp-card-title" id="dp-map-title">Posisi</h2>
      </div>

      <div className="dp-map" role="img" aria-label="Peta posisi drone">
        <div className="dp-map-road a" />
        <div className="dp-map-road b" />
        <div className="dp-map-road c" />
        <div className="dp-map-patch a" />
        <div className="dp-map-patch b" />
        <div className="dp-map-patch c" />
        <div className="dp-map-marker" />
        <div className="dp-map-label">Unit 01</div>
      </div>

      <div className="dp-map-footer">
        <span className="dp-map-coord">-6.897050, 107.636680</span>
      </div>
    </section>
  );
}
