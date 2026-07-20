import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import { Bed, Bath, Grid, MapPin, Heart } from "lucide-react";
import { Property } from "../types";

interface PropertyCardProps {
  key?: any;
  property: Property;
  onViewDetails: (id: string) => void;
}

export default function PropertyCard({ property, onViewDetails }: PropertyCardProps) {
  const [isWishlisted, setIsWishlisted] = useState(false);

  useEffect(() => {
    const list = JSON.parse(localStorage.getItem("elite_wishlist") || "[]") as string[];
    setIsWishlisted(list.includes(property.id));
  }, [property.id]);

  const toggleWishlist = (e: React.MouseEvent) => {
    e.stopPropagation();
    const list = JSON.parse(localStorage.getItem("elite_wishlist") || "[]") as string[];
    let newList: string[];
    if (isWishlisted) {
      newList = list.filter((id) => id !== property.id);
    } else {
      newList = [...list, property.id];
    }
    localStorage.setItem("elite_wishlist", JSON.stringify(newList));
    setIsWishlisted(!isWishlisted);
  };

  const formattedPrice = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(property.price);

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6 }}
      whileHover={{ y: -8 }}
      onClick={() => onViewDetails(property.id)}
      className="group bg-white rounded-[20px] overflow-hidden border border-slate-100 hover:border-slate-200 shadow-sm hover:shadow-xl transition-all duration-500 cursor-pointer flex flex-col h-full"
    >
      {/* Thumbnail Container */}
      <div className="relative overflow-hidden aspect-[4/3] bg-slate-100">
        <motion.img
          src={property.thumbnail}
          alt={property.title}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover transform transition-transform duration-700 group-hover:scale-110"
        />
        
        {/* Gradients & Badges */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/40 via-transparent to-transparent" />
        
        <div className="absolute top-4 left-4 flex flex-col gap-2">
          <span className="px-3 py-1 text-xs font-semibold tracking-wider text-white uppercase rounded-full glass bg-slate-900/60 backdrop-blur-md">
            {property.propertyType}
          </span>
          <span className="px-3 py-1 text-xs font-semibold tracking-wider text-white uppercase rounded-full bg-secondary">
            For {property.purpose === "buy" ? "Sale" : "Rent"}
          </span>
        </div>

        <button
          onClick={toggleWishlist}
          className="absolute top-4 right-4 w-10 h-10 flex items-center justify-center rounded-full glass bg-white/70 hover:bg-white text-slate-700 hover:text-red-500 transition-colors duration-300 shadow-md"
        >
          <Heart className={`w-5 h-5 ${isWishlisted ? "fill-red-500 text-red-500" : ""}`} />
        </button>
      </div>

      {/* Content */}
      <div className="p-6 flex flex-col flex-grow">
        <div className="flex items-center gap-1.5 text-xs text-slate-400 mb-2">
          <MapPin className="w-3.5 h-3.5" />
          <span>{property.address}, {property.city}</span>
        </div>

        <h3 className="text-lg font-bold text-primary mb-2 line-clamp-1 group-hover:text-secondary transition-colors duration-300">
          {property.title}
        </h3>

        <p className="text-xs text-slate-500 mb-4 line-clamp-2 leading-relaxed">
          {property.description}
        </p>

        {/* Property Specs */}
        <div className="grid grid-cols-3 gap-2 py-3 px-4 bg-slate-50 rounded-[12px] text-xs font-medium text-slate-600 mb-5 mt-auto">
          <div className="flex items-center gap-1.5">
            <Bed className="w-4 h-4 text-slate-400" />
            <span>{property.bedrooms} Beds</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Bath className="w-4 h-4 text-slate-400" />
            <span>{property.bathrooms} Baths</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Grid className="w-4 h-4 text-slate-400" />
            <span>{property.area.toLocaleString()} Sq Ft</span>
          </div>
        </div>

        {/* Footer info */}
        <div className="flex items-center justify-between border-t border-slate-50 pt-4 mt-auto">
          <div>
            <span className="text-xs text-slate-400 block font-medium">Starting from</span>
            <span className="text-lg font-extrabold text-primary">
              {formattedPrice}
              {property.purpose === "rent" && <span className="text-xs text-slate-500 font-normal"> /mo</span>}
            </span>
          </div>
          <span className="text-xs font-bold text-secondary group-hover:underline flex items-center gap-1">
            Details &rarr;
          </span>
        </div>
      </div>
    </motion.div>
  );
}
