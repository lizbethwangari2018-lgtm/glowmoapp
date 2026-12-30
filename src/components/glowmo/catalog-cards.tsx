import { Heart, MapPin, Plus, Star, ArrowUpRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { usd, startingPrice, type Product, type Pro } from "@/data/catalog";

export function ProductCard({
  product,
  saved,
  onSave,
  onAdd,
}: {
  product: Product;
  saved: boolean;
  onSave: () => void;
  onAdd: () => void;
}) {
  return (
    <article className="product-card">
      <div className="product-photo">
        <img src={product.image} alt={product.name} loading="lazy" />
        {product.badge && <span className="product-badge">{product.badge}</span>}
        <Button
          variant="save"
          size="icon"
          className="save-button"
          aria-label={`${saved ? "Unsave" : "Save"} ${product.name}`}
          aria-pressed={saved}
          title={saved ? "Remove from saved" : "Save product"}
          onClick={onSave}
        >
          <Heart className={saved ? "saved-heart" : ""} />
        </Button>
      </div>
      <div className="product-details">
        <p className="product-brand">{product.brand}</p>
        <h3 className="product-name">{product.name}</h3>
        <p className="rating">
          <Star aria-hidden="true" />
          <span>
            {product.rating.toFixed(1)} <span>({product.reviews}) · Sample rating</span>
          </span>
        </p>
        <div className="product-bottom">
          <span className="product-price">{usd(product.price)}</span>
          <Button
            variant="cart"
            size="sm"
            onClick={onAdd}
            aria-label={`Add ${product.name} to cart`}
          >
            <Plus />
            Add to cart
          </Button>
        </div>
      </div>
    </article>
  );
}
export function ProCard({ pro, onView }: { pro: Pro; onView: () => void }) {
  return (
    <article className="pro-card">
      {pro.image ? (
        <img
          className="pro-photo"
          src={pro.image}
          alt={
            pro.type === "Salon" ? `${pro.name} salon interior` : `${pro.name}, beauty professional`
          }
          loading="lazy"
        />
      ) : (
        <div className="pro-photo pro-identity" aria-label={`${pro.name} business profile`}>
          <Sparkles />
          <span>{pro.name}</span>
        </div>
      )}
      <div className="pro-details">
        <div className="flex items-center justify-between">
          <span className="pro-type">{pro.type}</span>
          {pro.isDemo !== false ? (
            <span className="demo-badge">Demo</span>
          ) : (
            <span className="pro-type">Approved</span>
          )}
        </div>
        <h3 className="pro-name">{pro.name}</h3>
        <p className="mt-2 flex items-center gap-1 text-xs text-muted-foreground">
          <MapPin className="size-3" />
          {pro.city}
        </p>
        <div className="service-chips">
          {pro.services.slice(0, 3).map((service) => (
            <span key={service.name}>{service.name}</span>
          ))}
        </div>
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs text-muted-foreground">
            From <strong className="text-base text-foreground">{usd(startingPrice(pro))}</strong>
          </p>
          <Button variant="outline" size="sm" onClick={onView}>
            View profile
            <ArrowUpRight />
          </Button>
        </div>
      </div>
    </article>
  );
}
