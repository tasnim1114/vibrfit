import { useState } from "react";
import { Button } from "@/components/ui/button";
import { fashionModes } from "@shared/schema";

interface FashionModeFilterProps {
  onModeChange: (modes: string[]) => void;
}

export default function FashionModeFilter({ onModeChange }: FashionModeFilterProps) {
  const [selectedModes, setSelectedModes] = useState<string[]>([]);

  const handleModeToggle = (mode: string) => {
    let newSelectedModes: string[];
    
    if (selectedModes.includes(mode)) {
      newSelectedModes = selectedModes.filter(m => m !== mode);
    } else {
      newSelectedModes = [...selectedModes, mode];
    }
    
    setSelectedModes(newSelectedModes);
    onModeChange(newSelectedModes);
  };

  const clearAllModes = () => {
    setSelectedModes([]);
    onModeChange([]);
  };

  return (
    <section className="bg-neutral py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <h3 className="text-2xl font-bold text-center">Shop by Fashion Vibe</h3>
          {selectedModes.length > 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={clearAllModes}
              className="text-gray-600 hover:text-primary"
            >
              Clear All ({selectedModes.length})
            </Button>
          )}
        </div>
        
        <div className="flex flex-wrap justify-center gap-3">
          {fashionModes.map((mode) => (
            <Button
              key={mode}
              variant="outline"
              onClick={() => handleModeToggle(mode)}
              className={`fashion-mode-button capitalize ${
                selectedModes.includes(mode) ? 'active' : ''
              }`}
            >
              {mode}
            </Button>
          ))}
        </div>
        
        {selectedModes.length > 0 && (
          <div className="mt-4 text-center">
            <p className="text-gray-600">
              Filtering by: {selectedModes.map(mode => mode.charAt(0).toUpperCase() + mode.slice(1)).join(", ")}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
