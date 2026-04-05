import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Link } from "@tanstack/react-router";
import { Heart, MapPin, RefreshCw } from "lucide-react";
import { motion } from "motion/react";

interface SwipeCompleteStateProps {
  selectedZone: string;
  likedCount: number;
  passedCount: number;
  availableZones: string[];
  onReset: () => void;
  onSelectZone: (zone: string) => void;
}

export default function SwipeCompleteState({
  selectedZone,
  likedCount,
  passedCount,
  availableZones,
  onReset,
  onSelectZone,
}: SwipeCompleteStateProps) {
  const isZoneMode = selectedZone !== "All";

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="container mx-auto max-w-md px-4 py-8"
      data-ocid="discover.empty_state"
    >
      <Card>
        <CardContent className="space-y-6 p-8 text-center">
          {/* Icon */}
          <motion.div
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.15, duration: 0.4, type: "spring" }}
            className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-primary/10"
          >
            {isZoneMode ? (
              <MapPin className="h-10 w-10 text-primary" />
            ) : (
              <Heart className="h-10 w-10 text-primary" fill="currentColor" />
            )}
          </motion.div>

          {/* Heading & stats */}
          <div>
            <h3 className="text-xl font-bold">
              {isZoneMode
                ? `You've explored all of ${selectedZone}`
                : "You've seen all of Nairobi!"}
            </h3>
            <p className="mt-2 text-sm text-muted-foreground">
              {likedCount} liked
              {" · "}
              {passedCount} passed
            </p>
          </div>

          {/* Zone suggestion chips (zone mode only) */}
          {isZoneMode && availableZones.length > 0 && (
            <div>
              <p className="mb-3 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Explore another zone
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                {availableZones.slice(0, 8).map((zone) => (
                  <button
                    key={zone}
                    type="button"
                    onClick={() => onSelectZone(zone)}
                    data-ocid="discover.zone.tab"
                    className="whitespace-nowrap rounded-full border border-border bg-background px-3 py-1.5 text-xs font-medium text-muted-foreground transition-all hover:border-primary/50 hover:text-foreground"
                  >
                    {zone}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* CTAs */}
          <div className="space-y-3">
            <Link to="/matches">
              <Button
                className="w-full gap-2"
                data-ocid="discover.matches.button"
              >
                <Heart className="h-4 w-4" />
                See your matches
              </Button>
            </Link>
            <Button
              variant="outline"
              onClick={onReset}
              className="w-full gap-2"
              data-ocid="discover.reset.button"
            >
              <RefreshCw className="h-4 w-4" />
              {isZoneMode ? "Reset & start over" : "Start over"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
