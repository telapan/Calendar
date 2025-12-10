'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { WeatherData, WeatherForecast } from '@/types';
import { getWeatherIcon, getWeatherDescription } from '@/lib/utils';

interface WeatherState {
  weather: WeatherData | null;
  isLoading: boolean;
  error: string | null;
  coordinates: { lat: number; lon: number } | null;
  temperatureUnit: 'celsius' | 'fahrenheit';
  fetchWeather: () => Promise<void>;
  setCoordinates: (lat: number, lon: number) => void;
  setTemperatureUnit: (unit: 'celsius' | 'fahrenheit') => void;
}

export const useWeatherStore = create<WeatherState>()(
  persist(
    (set, get) => ({
      weather: null,
      isLoading: false,
      error: null,
      coordinates: null,
      temperatureUnit: 'celsius',
      
      setCoordinates: (lat, lon) => {
        set({ coordinates: { lat, lon } });
      },

      setTemperatureUnit: (unit) => set({ temperatureUnit: unit }),
      
      fetchWeather: async () => {
        const { coordinates } = get();
        
        // Default to New York if no coordinates
        const lat = coordinates?.lat ?? 40.7128;
        const lon = coordinates?.lon ?? -74.006;
        
        set({ isLoading: true, error: null });
        
        try {
          // Fetch weather from Open-Meteo API (free, no API key needed)
          const response = await fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=5`
          );
          
          if (!response.ok) {
            throw new Error('Failed to fetch weather data');
          }
          
          const data = await response.json();
          
          // Get location name using reverse geocoding
          let locationName = 'Unknown Location';
          try {
            const geoResponse = await fetch(
              `https://geocoding-api.open-meteo.com/v1/search?name=&latitude=${lat}&longitude=${lon}&count=1&format=json`
            );
            // Fallback to coordinates if geocoding fails
            locationName = `${lat.toFixed(2)}°, ${lon.toFixed(2)}°`;
          } catch {
            // Ignore geocoding errors
          }
          
          const weatherData: WeatherData = {
            location: locationName,
            current: {
              temp: Math.round(data.current.temperature_2m),
              condition: getWeatherDescription(data.current.weather_code),
              icon: getWeatherIcon(data.current.weather_code),
              humidity: data.current.relative_humidity_2m,
              windSpeed: Math.round(data.current.wind_speed_10m),
            },
            forecast: data.daily.time.map((date: string, i: number): WeatherForecast => ({
              date,
              tempHigh: Math.round(data.daily.temperature_2m_max[i]),
              tempLow: Math.round(data.daily.temperature_2m_min[i]),
              condition: getWeatherDescription(data.daily.weather_code[i]),
              icon: getWeatherIcon(data.daily.weather_code[i]),
            })),
            lastUpdated: new Date().toISOString(),
          };
          
          set({ weather: weatherData, isLoading: false });
        } catch (error) {
          set({ 
            error: error instanceof Error ? error.message : 'Failed to fetch weather', 
            isLoading: false 
          });
        }
      },
    }),
    {
      name: 'weather-storage',
      partialize: (state) => ({ 
        weather: state.weather, 
        coordinates: state.coordinates,
        temperatureUnit: state.temperatureUnit,
      }),
    }
  )
);

