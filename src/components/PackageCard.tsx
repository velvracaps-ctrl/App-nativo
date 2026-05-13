import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckIcon, ZapIcon } from "@/components/icons";
import { useCurrency } from "@/hooks/useCurrency";
import { Link } from "react-router-dom";

interface PackageCardProps {
  name: string;
  description: string;
  price: number;
  duration: string;
  features: string[];
  popular?: boolean;
}

export const PackageCard = ({
  name,
  description,
  price,
  duration,
  features,
  popular,
}: PackageCardProps) => {
  const { formatPrice } = useCurrency();

  return (
    <Card
      className={`p-6 border-border hover:border-primary/50 transition-all duration-300 ${
        popular
          ? "border-2 border-accent shadow-[0_0_30px_hsl(var(--electric-orange)/0.3)]"
          : "hover:shadow-[0_0_20px_hsl(var(--neon-green)/0.2)]"
      }`}
    >
      {popular && (
        <div className="flex items-center gap-2 mb-4">
          <Badge className="bg-accent text-accent-foreground glow-orange">
            <ZapIcon className="h-3 w-3 mr-1" />
            MAIS POPULAR
          </Badge>
        </div>
      )}

      <div className="mb-4">
        <h3 className="font-bold text-xl mb-2">{name}</h3>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>

      <div className="mb-6">
        <div className="flex items-baseline gap-2">
          <span className="text-3xl font-bold text-primary">{formatPrice(price)}</span>
          <span className="text-sm text-muted-foreground">/ {duration}</span>
        </div>
      </div>

      <ul className="space-y-3 mb-6">
        {features.map((feature, idx) => (
          <li key={idx} className="flex items-start gap-2">
            <CheckIcon className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
            <span className="text-sm">{feature}</span>
          </li>
        ))}
      </ul>

      <Button
        asChild
        variant={popular ? "neon" : "outline"}
        className="w-full"
        size="lg"
      >
        <Link to="/plans" aria-label={`Adquirir pacote ${name}`}>
          Adquirir Pacote
        </Link>
      </Button>
    </Card>
  );
};