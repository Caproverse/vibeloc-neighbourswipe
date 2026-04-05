import { useMemo, useState } from "react";
import { toast } from "sonner";
import SwipeCompleteState from "../components/discover/SwipeCompleteState";
import SwipeDeck from "../components/discover/SwipeDeck";
import { usePreferences } from "../hooks/usePreferences";
import { useShortlist, useSwipeFeed } from "../hooks/useShortlist";
import { getScoredRecommendations } from "../services/recommendations";
import type { Neighbourhood } from "../types/neighbourhood";

const ZONES = [
  "All",
  "CBD Core",
  "Waiyaki Way",
  "Northern Heights",
  "Ngong Road",
  "Thika Road",
  "Southern Corridor",
  "Langata Belt",
  "Eastlands",
  "Kiambu Belt",
  "Kajiado Belt",
  "Eastern Bypass",
  "Smart Cities",
];

export default function DiscoverPage() {
  const { preferences, isLoadingOnboarding } = usePreferences();
  const { addToShortlist, clearShortlist } = useShortlist();
  const { swipedIds, isLoading: isLoadingSwipes } = useSwipeFeed();
  const [selectedZone, setSelectedZone] = useState("All");
  const [likedCount, setLikedCount] = useState(0);
  const [passedCount, setPassedCount] = useState(0);

  const scoredRecommendations = useMemo(
    () => getScoredRecommendations(preferences ?? null, swipedIds),
    [preferences, swipedIds],
  );

  const filteredRecommendations = useMemo(() => {
    if (selectedZone === "All") return scoredRecommendations;
    return scoredRecommendations.filter(
      (item) => item.neighbourhood.zone === selectedZone,
    );
  }, [scoredRecommendations, selectedZone]);

  const recommendations = filteredRecommendations.map(
    (item) => item.neighbourhood,
  );

  const matchReasonsByIndex = useMemo(() => {
    const result: Record<number, string[]> = {};
    filteredRecommendations.forEach((item, idx) => {
      if (item.matchReasons.length > 0) {
        result[idx] = item.matchReasons;
      }
    });
    return result;
  }, [filteredRecommendations]);

  const handleLike = async (neighbourhood: Neighbourhood) => {
    setLikedCount((prev) => prev + 1);
    try {
      await addToShortlist(neighbourhood.id);
      toast.success(`${neighbourhood.name} added to shortlist!`);
    } catch (error) {
      toast.error("Failed to add to shortlist");
      console.error(error);
    }
  };

  const handleDislike = (_neighbourhood: Neighbourhood) => {
    setPassedCount((prev) => prev + 1);
  };

  const handleReset = async () => {
    setLikedCount(0);
    setPassedCount(0);
    try {
      await clearShortlist();
      toast.success("Swipes reset! Start fresh.");
    } catch (error) {
      toast.error("Failed to reset swipes");
      console.error(error);
    }
  };

  const handleSelectZone = (zone: string) => {
    setSelectedZone(zone);
    setLikedCount(0);
    setPassedCount(0);
  };

  if (isLoadingOnboarding || isLoadingSwipes) {
    return (
      <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center">
        <div className="text-center">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="mt-4 text-sm text-muted-foreground">
            Loading neighbourhoods...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-4">
      <div className="mb-3 text-center">
        <h1 className="text-2xl font-bold">Discover Neighbourhoods</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Swipe cards or tap the buttons below
        </p>
      </div>

      {/* Zone filter tabs */}
      <div className="-mx-4 mb-4 overflow-x-auto px-4">
        <div className="flex gap-2 pb-1" style={{ minWidth: "max-content" }}>
          {ZONES.map((zone) => (
            <button
              key={zone}
              type="button"
              onClick={() => handleSelectZone(zone)}
              data-ocid={`discover.${zone.toLowerCase().replace(/[^a-z0-9]/g, "-")}.tab`}
              className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium transition-all ${
                selectedZone === zone
                  ? "bg-primary text-primary-foreground"
                  : "border border-border bg-background text-muted-foreground hover:border-primary/50 hover:text-foreground"
              }`}
            >
              {zone}
            </button>
          ))}
        </div>
      </div>

      {recommendations.length === 0 ? (
        <SwipeCompleteState
          selectedZone={selectedZone}
          likedCount={likedCount}
          passedCount={passedCount}
          availableZones={ZONES.filter(
            (z) => z !== "All" && z !== selectedZone,
          )}
          onReset={handleReset}
          onSelectZone={handleSelectZone}
        />
      ) : (
        <SwipeDeck
          neighbourhoods={recommendations}
          onLike={handleLike}
          onDislike={handleDislike}
          matchReasonsByIndex={matchReasonsByIndex}
        />
      )}
    </div>
  );
}
