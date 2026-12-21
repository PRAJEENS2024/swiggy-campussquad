import { CAMPUSES } from "@/data/campuses";
import { RESTAURANTS } from "@/data/restaurants";

export interface SandboxHandlerResponse {
  summary: string;
  data: Record<string, unknown>;
}

export function handleFoodDiscoverTool(
  toolName: string,
  args: Record<string, unknown>
): SandboxHandlerResponse | null {
  switch (toolName) {
    case "get_addresses": {
      const campusId =
        typeof args.campusId === "string" ? args.campusId : undefined;
      const targetCampuses = campusId
        ? CAMPUSES.filter((c) => c.id === campusId)
        : CAMPUSES;
      const campusesToUse =
        targetCampuses.length > 0 ? targetCampuses : [CAMPUSES[0]];

      const addresses = campusesToUse.flatMap((campus) =>
        campus.gates.map((gate) => ({
          addressId: gate.id,
          label: `${campus.name} • ${gate.name}`,
          campusId: campus.id,
          campusName: campus.name,
          landmark: gate.landmark,
          hostelBlocks: gate.hostelBlocks,
          blocks: campus.blocks,
          avgSoloWaitMinutes: gate.avgWaitMinutes,
          batchedGateWaitMinutes: gate.batchedWaitMinutes,
          activePoolsCount: gate.activePoolsCount,
          lat: gate.coordinates.lat,
          lng: gate.coordinates.lng,
          verifiedCampusDropPoint: true,
        }))
      );

      return {
        summary: `Resolved ${addresses.length} verified Sri Eshwar College of Engineering hostel addresses (Blocks A–F).`,
        data: {
          addresses,
          defaultAddressId: addresses[0]?.addressId,
        },
      };
    }

    case "search_restaurants": {
      const campusId =
        typeof args.campusId === "string" ? args.campusId : "sece-coimbatore";
      const query =
        typeof args.query === "string" ? args.query.trim().toLowerCase() : "";
      const vegOnly = Boolean(args.vegOnly);
      const openOnly = args.openOnly !== false;

      const filtered = RESTAURANTS.filter((rest) => {
        if (campusId && !rest.campusIds.includes(campusId)) return false;
        if (vegOnly) {
          const hasVeg = rest.menu.some(
            (m) => m.dietaryTag === "veg" || m.dietaryTag === "jain"
          );
          if (!hasVeg) return false;
        }
        if (query) {
          const haystack = `${rest.name} ${rest.cuisine.join(" ")} ${rest.menu
            .map((m) => m.name)
            .join(" ")}`.toLowerCase();
          if (!haystack.includes(query)) return false;
        }
        return true;
      }).map((rest) => ({
        restaurantId: rest.id,
        name: rest.name,
        cuisines: rest.cuisine,
        rating: rest.rating,
        deliveryMinutes: rest.deliveryMinutes,
        distanceKm: rest.distanceKm,
        priceForTwoINR: rest.priceForTwoINR,
        discountBadge: rest.discountBadge,
        availabilityStatus: "OPEN",
        isOpen: true,
        supportsPoolDrop: true,
      }));

      return {
        summary: `Found ${filtered.length} OPEN campus-nearby kitchens${
          query ? ` matching "${query}"` : ""
        }.`,
        data: {
          campusId,
          openOnly,
          vegOnly,
          totalCount: filtered.length,
          restaurants: filtered,
        },
      };
    }

    case "search_menu": {
      const query =
        typeof args.query === "string" ? args.query.trim().toLowerCase() : "";
      const restaurantId =
        typeof args.restaurantId === "string" ? args.restaurantId : undefined;
      const vegFilter = args.vegFilter === 1 ? 1 : 0;
      const collection =
        typeof args.collection === "string" ? args.collection : undefined;

      const matches = RESTAURANTS.filter(
        (r) => !restaurantId || r.id === restaurantId
      ).flatMap((rest) =>
        rest.menu
          .filter((item) => {
            if (
              vegFilter === 1 &&
              item.dietaryTag !== "veg" &&
              item.dietaryTag !== "jain"
            ) {
              return false;
            }
            if (collection === "STORE_99" && item.priceINR > 149) {
              return false;
            }
            if (collection === "BOLT" && item.prepMinutes > 10) {
              return false;
            }
            if (query) {
              const text = `${item.name} ${item.description} ${item.category}`.toLowerCase();
              if (!text.includes(query)) return false;
            }
            return true;
          })
          .map((item) => ({
            restaurantId: rest.id,
            restaurantName: rest.name,
            menuItemId: item.id,
            name: item.name,
            priceINR: item.priceINR,
            originalPriceINR: item.originalPriceINR,
            dietaryTag: item.dietaryTag,
            prepMinutes: item.prepMinutes,
            collectionTag: collection ?? (item.prepMinutes <= 9 ? "BOLT" : "STUDENT_DEALS"),
          }))
      );

      return {
        summary: `Found ${matches.length} menu items for "${query || "all"}"${
          vegFilter === 1 ? " (Veg-only)" : ""
        }${collection ? ` in ${collection}` : ""}.`,
        data: {
          query,
          vegFilter,
          collection: collection ?? null,
          items: matches,
        },
      };
    }

    case "get_restaurant_menu": {
      const restaurantId =
        typeof args.restaurantId === "string" ? args.restaurantId : "";
      const vegOnly = Boolean(args.vegOnly);
      const restaurant =
        RESTAURANTS.find((r) => r.id === restaurantId) ?? RESTAURANTS[0];

      const items = vegOnly
        ? restaurant.menu.filter(
            (m) => m.dietaryTag === "veg" || m.dietaryTag === "jain"
          )
        : restaurant.menu;

      return {
        summary: `Loaded ${items.length} dishes for ${restaurant.name}.`,
        data: {
          restaurantId: restaurant.id,
          restaurantName: restaurant.name,
          rating: restaurant.rating,
          deliveryMinutes: restaurant.deliveryMinutes,
          discountBadge: restaurant.discountBadge,
          items,
        },
      };
    }

    default:
      return null;
  }
}
