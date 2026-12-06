export default function ProductImage({ equipment, size = "card" }) {
  return (
    <div className={`product-image product-image-${size}`}>
      {equipment.image ? (
        <img src={equipment.image} alt={equipment.nom} loading="lazy" />
      ) : (
        <span>{equipment.marque}</span>
      )}
    </div>
  );
}
