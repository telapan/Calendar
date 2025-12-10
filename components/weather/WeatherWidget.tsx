'use client';

import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { Cloud, Droplets, Wind, RefreshCw, MapPin } from 'lucide-react';
import { useWeatherStore } from '@/stores/weatherStore';
import { Card, CardHeader, CardTitle } from '@/components/ui';
import { cn } from '@/lib/utils';

interface WeatherWidgetProps {
  compact?: boolean;
  className?: string;
}

export function WeatherWidget({ compact = false, className }: WeatherWidgetProps) {
  const {
    weather,
    isLoading,
    error,
    fetchWeather,
    setCoordinates,
    temperatureUnit,
    setTemperatureUnit,
  } = useWeatherStore();

  useEffect(() => {
    // Try to get user's location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setCoordinates(position.coords.latitude, position.coords.longitude);
          fetchWeather();
        },
        () => {
          // Fallback to default location
          fetchWeather();
        }
      );
    } else {
      fetchWeather();
    }
  }, []);

  const convertTemp = (temp: number) =>
    temperatureUnit === 'celsius' ? temp : Math.round((temp * 9) / 5 + 32);

  const unitLabel = temperatureUnit === 'celsius' ? '°C' : '°F';

  if (compact) {
    return (
      <div className={cn('flex items-center gap-3', className)}>
        {weather ? (
          <>
            <span className="text-3xl">{weather.current.icon}</span>
            <div>
              <div className="text-xl font-semibold">
                {convertTemp(weather.current.temp)}
                <span className="text-sm ml-1">{unitLabel}</span>
              </div>
              <div className="text-sm text-[var(--text-secondary)]">{weather.current.condition}</div>
            </div>
          </>
        ) : isLoading ? (
          <div className="flex items-center gap-2 text-[var(--text-muted)]">
            <RefreshCw className="w-4 h-4 animate-spin" />
            <span>Loading...</span>
          </div>
        ) : (
          <span className="text-[var(--text-muted)]">Weather unavailable</span>
        )}
      </div>
    );
  }

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Cloud className="w-5 h-5 text-accent-500" />
          Weather
        </CardTitle>
        <div className="flex items-center gap-2">
          <div className="flex rounded-lg border border-[var(--border-color)] overflow-hidden text-sm">
            {(['celsius', 'fahrenheit'] as const).map((unit) => (
              <button
                key={unit}
                onClick={() => setTemperatureUnit(unit)}
                className={cn(
                  'px-2 py-1 transition-colors',
                  temperatureUnit === unit
                    ? 'bg-primary-500 text-white'
                    : 'bg-[var(--surface-secondary)] text-[var(--text-secondary)] hover:bg-[var(--border-color)]'
                )}
                aria-label={`Show temperatures in ${unit === 'celsius' ? 'Celsius' : 'Fahrenheit'}`}
              >
                {unit === 'celsius' ? '°C' : '°F'}
              </button>
            ))}
          </div>
          <button
            onClick={() => fetchWeather()}
            className="p-2 rounded-lg hover:bg-[var(--surface-secondary)] transition-colors"
            disabled={isLoading}
            aria-label="Refresh weather"
          >
            <RefreshCw className={cn('w-4 h-4 text-[var(--text-muted)]', isLoading && 'animate-spin')} />
          </button>
        </div>
      </CardHeader>

      {error ? (
        <div className="text-center py-8 text-[var(--text-muted)]">
          <Cloud className="w-12 h-12 mx-auto mb-2 opacity-50" />
          <p>Unable to load weather</p>
          <button
            onClick={() => fetchWeather()}
            className="mt-2 text-primary-500 text-sm hover:underline"
          >
            Try again
          </button>
        </div>
      ) : weather ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="space-y-4"
        >
          {/* Current weather */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <span className="text-5xl">{weather.current.icon}</span>
              <div>
                <div className="text-4xl font-semibold">
                  {convertTemp(weather.current.temp)}
                  <span className="text-2xl ml-1">{unitLabel}</span>
                </div>
                <div className="text-[var(--text-secondary)]">{weather.current.condition}</div>
              </div>
            </div>
            <div className="text-right space-y-1 text-sm">
              <div className="flex items-center justify-end gap-2 text-[var(--text-secondary)]">
                <Droplets className="w-4 h-4" />
                <span>{weather.current.humidity}%</span>
              </div>
              <div className="flex items-center justify-end gap-2 text-[var(--text-secondary)]">
                <Wind className="w-4 h-4" />
                <span>{weather.current.windSpeed} km/h</span>
              </div>
            </div>
          </div>

          {/* Location */}
          <div className="flex items-center gap-1 text-sm text-[var(--text-muted)]">
            <MapPin className="w-3 h-3" />
            <span>{weather.location}</span>
          </div>

          {/* Forecast */}
          <div className="grid grid-cols-5 gap-2 pt-4 border-t border-[var(--border-color)]">
            {weather.forecast.map((day, i) => (
              <div key={day.date} className="text-center">
                <div className="text-xs text-[var(--text-muted)] mb-1">
                  {i === 0 ? 'Today' : new Date(day.date).toLocaleDateString('en-US', { weekday: 'short' })}
                </div>
                <div className="text-2xl mb-1">{day.icon}</div>
                <div className="text-sm font-medium">
                  {convertTemp(day.tempHigh)}°
                </div>
                <div className="text-xs text-[var(--text-muted)]">
                  {convertTemp(day.tempLow)}°
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      ) : (
        <div className="flex items-center justify-center py-8">
          <RefreshCw className="w-6 h-6 animate-spin text-[var(--text-muted)]" />
        </div>
      )}
    </Card>
  );
}

