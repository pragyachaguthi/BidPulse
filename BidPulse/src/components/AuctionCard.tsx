import { Clock, Gavel } from "lucide-react";
import { Link } from "react-router-dom";
import type { Auction } from "../types";
import { formatPrice, imageSrc, timeLeft } from "../utils";

export default function AuctionCard({ auction }: { auction: Auction }) {
  const ended =
    auction.status === "closed" ||
    new Date(auction.ends_at).getTime() <= Date.now();

  const image = imageSrc(auction.image_url);

  return (
    <Link
      to={`/auctions/${auction.id}`}
      className="block bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm hover:shadow-md transition"
    >
      <div className="relative h-44 bg-brand-moss/20 flex items-center justify-center text-brand-forest/40">
        {image ? (
          <img
            src={image}
            alt={auction.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <Gavel size={40} />
        )}
        <span
          className={`absolute bottom-2 right-2 flex items-center gap-1 rounded-full text-xs font-semibold px-2.5 py-1 ${
            ended
              ? "bg-gray-200 text-gray-700"
              : "bg-brand-rosy text-brand-forest"
          }`}
        >
          <Clock size={12} /> {ended ? "Ended" : timeLeft(auction.ends_at)}
        </span>
      </div>

      <div className="p-4">
        <p className="text-xs text-gray-500">{auction.category.name}</p>
        <h3 className="font-semibold text-brand-forest leading-snug">
          {auction.title}
        </h3>
        <div className="mt-3 pt-3 border-t border-gray-100 flex items-end justify-between">
          <div>
            <p className="text-xs text-gray-500">Current Bid</p>
            <p className="text-xl font-bold text-brand-forest">
              {formatPrice(auction.current_price)}
            </p>
          </div>
          <p className="text-xs text-gray-500">{auction.bids_count} bids</p>
        </div>
      </div>
    </Link>
  );
}