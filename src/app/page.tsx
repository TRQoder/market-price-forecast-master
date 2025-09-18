"use client";

import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import PriceChart from "../components/PriceChart";

type ForecastData = {
  historical: { date: string; price: number; market?: string }[];
  forecast: { date: string; price: number }[];
};

const CROPS_LIST = [
  "Rice", "Wheat", "Maize", "Millet", "Sorghum", "Pearl Millet", "Barley",
  "Lentils", "Chickpeas", "Pigeon Pea", "Black Gram", "Green Gram",
  "Groundnut", "Mustard", "Sesame", "Sunflower", "Soybean",
  "Sugarcane", "Cotton", "Jute", "Tobacco",
  "Tomato", "Potato", "Onion", "Cauliflower", "Cabbage", "Pea", "Bean", "Brinjal", "Okra", "Spinach",
  "Carrot", "Radish", "Cucumber", "Bottle Gourd", "Ridge Gourd", "Snake Gourd", "Bitter Gourd",
  "Tea", "Coffee", "Turmeric", "Ginger", "Garlic", "Chilli", "Betel Leaf", "Arecanut", "Cashew",
  "Cardamom", "Pepper", "Rubber", "Coconut", "Apple", "Mango", "Banana", "Orange", "Grapes",
  "Guava", "Papaya", "Pomegranate", "Pineapple", "Lemon", "Lime", "Watermelon", "Muskmelon"
];

export default function Home() {
  const [crop, setCrop] = useState("");
  const [data, setData] = useState<ForecastData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const q = crop.trim().toLowerCase();
    if (q.length > 0) {
      const filtered = CROPS_LIST.filter((item) => item.toLowerCase().includes(q)).slice(0, 10);
      setSuggestions(filtered);
      setShowSuggestions(isFocused && filtered.length > 0);
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
    }
  }, [crop, isFocused]);

  const handleSuggestionClick = (suggestion: string) => {
    setCrop(suggestion);
    setShowSuggestions(false);
    setIsFocused(false);
    // Blur the input so focus-based logic does not reopen the list
    inputRef.current?.blur();
    getForecast();
  };

  const getForecast = async () => {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch(`/api/forecast?crop=${encodeURIComponent(crop)}`);
      if (!res.ok) throw new Error("Failed to fetch data");
      const json = await res.json();
      if (json.error) throw new Error(json.error);
      setData(json);
    } catch (err) {
      console.error(err);
      const errorMsg = err instanceof Error ? err.message : "Failed to fetch data";
      setError(`No data found for "${crop}". Try a different crop from suggestions or check spelling.`);
    }
    setLoading(false);
  };

  // Suggestion logic: compare last historical vs first forecast
  const getSuggestion = () => {
    if (!data) return null;
    const lastPrice = data.historical[data.historical.length - 1]?.price;
    const nextPrice = data.forecast[data.forecast.length - 1]?.price;
    if (!lastPrice || !nextPrice) return null;

    const rawPct = ((nextPrice - lastPrice) / lastPrice) * 100;
    const percentageChange = Math.max(-50, Math.min(50, rawPct)); // clamp for clearer messaging
    if (nextPrice > lastPrice)
      return `💰 Hold your crop, price may rise by ${percentageChange.toFixed(1)}% over the next 3 months.`;
    if (nextPrice < lastPrice)
      return `📉 Better to sell soon, price may drop by ${Math.abs(percentageChange).toFixed(1)}% over the next 3 months.`;
    return "ℹ️ Prices look stable.";
  };

  return (
  <div className="min-h-screen w-full bg-[radial-gradient(100%_50%_at_50%_0%,#d1fae5_0%,#e6f0ff_60%,#ffffff_100%)]">
  <div className="mx-auto px-3 sm:px-4 py-8 sm:py-10 max-w-5xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-10"
        >
          <div className="inline-flex items-center gap-2 bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-medium mb-3">
            <span>AI-powered platform</span>
          </div>
          <h1 className="text-4xl md:text-6xl font-extrabold leading-tight text-green-900">
            Smart Agriculture
            <br />
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-green-600 to-emerald-600">
              with AI Predictions
            </span>
          </h1>
          <p className="mt-3 sm:mt-4 text-gray-600 text-base sm:text-lg max-w-3xl mx-auto">
            Plan the best time to sell by tracking market trends with clean visuals and simple insights.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.15 }}
          className="bg-white/90 backdrop-blur rounded-2xl shadow-xl p-4 sm:p-6 md:p-8 mb-8 border border-green-50 text-gray-900"
        >
          <h2 className="text-2xl font-semibold text-center mb-6 text-green-700">Check Crop Price Forecast</h2>

          <div className="relative mb-4">
            <input
              type="text"
              value={crop}
              onChange={(e) => setCrop(e.target.value)}
              ref={inputRef}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setIsFocused(false)}
              onKeyDown={(e) => {
                if (e.key === "Escape") {
                  setShowSuggestions(false);
                  setIsFocused(false);
                  (e.target as HTMLInputElement).blur();
                } else if (e.key === "Enter") {
                  if (suggestions.length > 0) {
                    e.preventDefault();
                    handleSuggestionClick(suggestions[0]);
                  } else {
                    getForecast();
                  }
                }
              }}
              className="w-full p-3 sm:p-4 border-2 border-green-300 rounded-xl focus:outline-none focus:ring-4 focus:ring-green-300/70 focus:border-green-600 text-base sm:text-lg placeholder-gray-600 shadow"
              placeholder="Search any crop (e.g., Onion, Tomato, Rice...)"
            />
            {showSuggestions && suggestions.length > 0 && (
              <ul className="absolute z-10 w-full bg-white text-gray-900 border border-gray-200 rounded-xl mt-2 max-h-60 overflow-y-auto shadow-lg no-scrollbar">
                {suggestions.map((suggestion) => (
                  <li
                    key={suggestion}
                    onMouseDown={(e) => {
                      // Prevent input blur from cancelling the click
                      e.preventDefault();
                      handleSuggestionClick(suggestion);
                    }}
                    className="px-4 py-2 hover:bg-emerald-50 cursor-pointer border-b border-gray-100 last:border-b-0 flex items-center"
                  >
                    <span className="text-green-600 mr-2">🌱</span>
                    <span className="text-gray-800">{suggestion}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <motion.button
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
            onClick={getForecast}
            disabled={loading}
            className="w-full bg-gradient-to-r from-green-600 to-emerald-600 text-white py-3 sm:py-4 px-5 sm:px-6 rounded-xl font-semibold text-base sm:text-lg shadow-lg hover:shadow-xl disabled:from-gray-400 disabled:to-gray-500 focus:outline-none focus:ring-4 focus:ring-green-200 transition-all"
          >
            {loading ? "🔄 Loading Forecast..." : "🔍 Show Forecast"}
          </motion.button>
        </motion.div>

        {error && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="bg-red-50 border-l-4 border-red-400 text-red-700 p-4 rounded mb-6"
          >
            <p className="font-semibold">⚠️ {error}</p>
          </motion.div>
        )}

        {data && !error && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
            <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-4 mb-6 text-center">
              <p className="text-xl font-semibold text-emerald-800">{getSuggestion()}</p>
            </div>
            <PriceChart historical={data.historical} forecast={data.forecast} crop={crop} />
          </motion.div>
        )}
      </div>
    </div>
  );
}
